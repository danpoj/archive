'use client'

import { Badge } from '@/components/ui/badge'
import { images, words } from '@/lib/constants'
import { Draggable } from './primitive'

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
