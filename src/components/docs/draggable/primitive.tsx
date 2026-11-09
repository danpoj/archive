'use client'

import { cn } from '@/lib/utils'
import { ComponentProps, useRef } from 'react'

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
