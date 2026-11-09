'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'

export type Position = 'left' | 'right' | 'top' | 'bottom'

const SETTLE_DISTANCE = 0.002
const MAX_FRAME_SECONDS = 1 / 30

const ROOT_DIRECTION: Record<Position, string> = {
  left: 'flex-row',
  right: 'flex-row-reverse',
  top: 'flex-col',
  bottom: 'flex-col-reverse',
}

export const Carousel = ({
  images,
  className,
  position = null,
  speed = 25,
}: {
  images: string[]
  className?: string
  position?: Position | null
  speed?: number
}) => {
  const isVertical = position === 'left' || position === 'right'

  const [index, setIndex] = useState(0)
  const [ready, setReady] = useState(false)
  const total = images.length

  const scrollRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([])
  const dragRef = useRef<{
    pointerId: number
    startX: number
    startLeft: number
  } | null>(null)

  const rafRef = useRef<number | null>(null)
  const posRef = useRef(0)
  const velRef = useRef(0)
  const targetRef = useRef(0)
  const lastTimeRef = useRef(0)

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const clampSlide = (s: number) => Math.min(total + 1, Math.max(0, s))
  const nearestSlide = (el: HTMLDivElement) =>
    clampSlide(Math.round(el.scrollLeft / el.clientWidth))
  const logicalIndex = (s: number) => (((s - 1) % total) + total) % total

  const thumbCenter = (k: number) => {
    const thumb = thumbRefs.current[k]
    if (!thumb) return 0
    return isVertical
      ? thumb.offsetTop + thumb.offsetHeight / 2
      : thumb.offsetLeft + thumb.offsetWidth / 2
  }

  const scrollListTo = (pos: number) => {
    const list = listRef.current
    if (!list) return
    if (isVertical) list.scrollTop = pos - list.clientHeight / 2
    else list.scrollLeft = pos - list.clientWidth / 2
  }

  const syncThumbList = (el: HTMLDivElement) => {
    const f = Math.min(
      total - 1,
      Math.max(0, el.scrollLeft / el.clientWidth - 1),
    )
    const a = Math.floor(f)
    const b = Math.min(total - 1, a + 1)
    scrollListTo(thumbCenter(a) + (thumbCenter(b) - thumbCenter(a)) * (f - a))
  }

  const isAnimating = () => rafRef.current !== null

  const finish = (el: HTMLDivElement) => {
    rafRef.current = null
    velRef.current = 0
    let s = Math.round(posRef.current)
    if (s >= total + 1) s -= total
    else if (s <= 0) s += total
    el.scrollLeft = s * el.clientWidth
    el.style.scrollSnapType = ''
    targetRef.current = s
    setIndex(logicalIndex(s))
  }

  const tick = (now: number) => {
    const el = scrollRef.current
    if (!el) {
      rafRef.current = null
      return
    }

    const dt = Math.max(
      0,
      Math.min((now - lastTimeRef.current) / 1000, MAX_FRAME_SECONDS),
    )
    lastTimeRef.current = now

    const v = velRef.current
    const acc =
      speed * speed * (targetRef.current - posRef.current) - 2 * speed * v
    velRef.current = v + acc * dt
    posRef.current += velRef.current * dt

    if (posRef.current >= total + 1) {
      posRef.current -= total
      targetRef.current -= total
    } else if (posRef.current < 0) {
      posRef.current += total
      targetRef.current += total
    }

    el.scrollLeft = posRef.current * el.clientWidth

    if (Math.abs(targetRef.current - posRef.current) < SETTLE_DISTANCE) {
      finish(el)
      return
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  const beginMove = (el: HTMLDivElement) => {
    if (isAnimating()) return
    posRef.current = el.scrollLeft / el.clientWidth
    velRef.current = 0
    targetRef.current = Math.round(posRef.current)
    el.style.scrollSnapType = 'none'
  }

  const commitTarget = () => {
    const i = logicalIndex(targetRef.current)
    setIndex(i)
    scrollListTo(thumbCenter(i))
    if (!isAnimating()) {
      lastTimeRef.current = performance.now()
      rafRef.current = requestAnimationFrame(tick)
    }
  }

  const stopAnimation = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    velRef.current = 0
  }

  const moveBy = (step: 1 | -1) => {
    const el = scrollRef.current
    if (!el) return
    beginMove(el)
    targetRef.current += step
    commitTarget()
  }

  const goToIndex = (i: number) => {
    const el = scrollRef.current
    if (!el) return
    beginMove(el)
    targetRef.current = i + 1
    commitTarget()
  }

  const onScroll = () => {
    const el = scrollRef.current
    if (!el?.clientWidth || isAnimating()) return
    setIndex(logicalIndex(nearestSlide(el)))
    syncThumbList(el)
  }

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollLeft = el.clientWidth
    setReady(true)
  }, [total])

  const first = images[0]
  const last = images[total - 1]
  if (!first || !last) return null

  const slides = [last, ...images, first]

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current
    if (!el || e.pointerType !== 'mouse' || e.button !== 0) return

    stopAnimation()
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startLeft: el.scrollLeft,
    }
    el.setPointerCapture(e.pointerId)
    el.style.scrollSnapType = 'none'
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current
    const drag = dragRef.current
    if (el && drag?.pointerId === e.pointerId) {
      el.scrollLeft = drag.startLeft - (e.clientX - drag.startX)
    }
  }

  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current
    if (el && dragRef.current?.pointerId === e.pointerId) {
      dragRef.current = null
      beginMove(el)
      commitTarget()
    }
  }

  return (
    <div
      className={cn(
        'not-prose flex w-full gap-3',
        position && ROOT_DIRECTION[position],
        className,
      )}
    >
      {position && (
        <div
          className={cn(
            'relative shrink-0',
            isVertical ? 'w-20 self-stretch' : 'h-20 w-full',
          )}
        >
          <div
            ref={listRef}
            className={cn(
              'absolute inset-0 flex gap-2 scrollbar-none [&::-webkit-scrollbar]:hidden',
              isVertical
                ? 'flex-col overflow-y-auto'
                : 'flex-row overflow-x-auto',
            )}
          >
            {images.map((image, i) => (
              <button
                key={i}
                ref={(el: HTMLButtonElement | null) => {
                  thumbRefs.current[i] = el
                }}
                type='button'
                aria-label={`${i + 1}번째 이미지로 이동`}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => goToIndex(i)}
                className={cn(
                  'inline-flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 bg-transparent p-0 aspect-3/4 outline-none transition-all select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 active:translate-y-px',
                  isVertical ? 'h-auto w-full' : 'h-full w-auto',
                  i === index
                    ? 'border-foreground'
                    : 'border-transparent opacity-60 hover:opacity-100',
                )}
              >
                <img
                  src={image}
                  alt='image'
                  draggable={false}
                  className='size-full object-cover'
                />
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        className={cn(
          'group/carousel relative aspect-3/4 overflow-hidden rounded-xl bg-muted',
          isVertical ? 'flex-1' : 'w-full',
        )}
      >
        {!ready && (
          <img
            src={first}
            alt=''
            aria-hidden='true'
            draggable={false}
            className='pointer-events-none absolute inset-0 size-full object-cover'
          />
        )}
        <div
          ref={scrollRef}
          onScroll={onScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          className={cn(
            'absolute inset-0 flex snap-x snap-mandatory overflow-x-auto select-none cursor-grab active:cursor-grabbing scrollbar-none [&::-webkit-scrollbar]:hidden',
            !ready && 'invisible',
          )}
        >
          {slides.map((image, s) => (
            <div
              key={s}
              aria-hidden={s === 0 || s === total + 1}
              className='size-full shrink-0 snap-start'
            >
              <img
                src={image}
                alt='image'
                draggable={false}
                className='pointer-events-none size-full object-cover'
              />
            </div>
          ))}
        </div>

        <Button
          type='button'
          variant='secondary'
          size='icon-lg'
          aria-label='이전 이미지'
          onClick={() => moveBy(-1)}
          className='absolute inset-y-0 left-3 my-auto rounded-full opacity-0 transition-opacity select-none group-hover/carousel:opacity-100 focus-visible:opacity-100 active:translate-y-0'
        >
          <IconChevronLeft />
        </Button>

        <Button
          type='button'
          variant='secondary'
          size='icon-lg'
          aria-label='다음 이미지'
          onClick={() => moveBy(1)}
          className='absolute inset-y-0 right-3 my-auto rounded-full opacity-0 transition-opacity select-none group-hover/carousel:opacity-100 focus-visible:opacity-100 active:translate-y-0'
        >
          <IconChevronRight />
        </Button>

        <div className='pointer-events-none absolute right-3 bottom-3 rounded-full bg-black/50 px-2.5 py-1 text-xs font-medium text-white tabular-nums'>
          {index + 1} / {total}
        </div>
      </div>
    </div>
  )
}
