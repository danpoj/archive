'use client'

import { cn } from '@/lib/utils'
import { useEffect, useRef, useState, type ReactNode } from 'react'

const getScrollParent = (el: HTMLElement): HTMLElement | null => {
  let node = el.parentElement
  while (node) {
    if (/(auto|scroll)/.test(getComputedStyle(node).overflowY)) return node
    node = node.parentElement
  }
  return null
}

export const StickyHeader = ({
  children,
  className,
  threshold = 100,
}: {
  children?: ReactNode
  className?: string
  threshold?: number
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  const [height, setHeight] = useState<number | null>(null)
  const [fixed, setFixed] = useState(false)

  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    const ro = new ResizeObserver(() => setHeight(header.offsetHeight))
    ro.observe(header)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const root = getScrollParent(wrapper)

    const update = () => {
      const rootTop = root ? root.getBoundingClientRect().top : 0
      // 헤더 원래 위치에서 스크롤된 거리
      const scrolled = rootTop - wrapper.getBoundingClientRect().top
      setFixed(scrolled > 0 && scrolled >= threshold)
    }

    update()
    const target: HTMLElement | Window = root ?? window
    target.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      target.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [threshold])

  return (
    <div
      ref={wrapperRef}
      className='not-prose w-full'
      style={{ height: fixed && height !== null ? height : undefined }}
    >
      <header
        ref={headerRef}
        className={cn(
          'inset-x-0 top-0 z-50 flex h-16 w-full items-center justify-between gap-4 border-b bg-background/80 px-6 backdrop-blur',
          fixed ? 'fixed' : 'relative',
          className,
        )}
      >
        {children}
      </header>
    </div>
  )
}
