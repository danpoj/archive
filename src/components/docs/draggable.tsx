'use client'

import { images, words } from '@/lib/constants'
import { ComponentProps, useRef } from 'react'
import { Badge } from '../ui/badge'
import { cn } from 'cn'

export const Draggable = ({
  children,
  className,
  ...props
}: ComponentProps<'div'>) => {
  const ref = useRef<HTMLDivElement>(null!)
  const data = useRef({ active: false, startX: 0, scrollLeft: 0 })

  return (
    <div
      {...props}
      ref={ref}
      onPointerDown={(e) => {
        data.current = {
          active: true,
          startX: e.clientX,
          scrollLeft: ref.current.scrollLeft,
        }
      }}
      onPointerEnter={() => {
        data.current.active = false
      }}
      onPointerMove={(e) => {
        if (!data.current.active) return
        const dx = e.clientX - data.current.startX
        ref.current.scrollLeft = data.current.scrollLeft - dx
      }}
      onPointerUp={() => {
        data.current.active = false
      }}
      className={cn(
        'not-prose flex overflow-x-auto scroll-fade-x scroll-fade-4 scrollbar-none cursor-grab active:cursor-grabbing select-none',
        className,
      )}
    >
      {children}
    </div>
  )
}

export const DraggableDemo_1 = () => {
  return (
    <Draggable className='p-2 gap-3'>
      {images.map((image) => (
        <div
          key={image.id}
          className='relative w-62 h-82 shrink-0 rounded-lg overflow-hidden'
        >
          <img
            src={image.url}
            draggable={false}
            className='size-full object-cover'
          />
          <div className='absolute inset-x-0 bottom-0 bg-linear-to-t from-black to-transparent text-white p-4 pt-16'>
            <p className='font-bold text-white/90'>{image.title}</p>
            <p className='text-white/70 text-sm'>{image.description}</p>
          </div>
        </div>
      ))}
    </Draggable>
  )
}

export const DraggableDemo_2 = () => {
  return (
    <Draggable className='p-2 gap-2'>
      {words.map((word) => (
        <Badge key={word.id} variant='outline'>
          {word.text}
        </Badge>
      ))}
    </Draggable>
  )
}
