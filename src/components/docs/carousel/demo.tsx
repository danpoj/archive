'use client'

import { images } from '@/lib/constants'
import { Carousel } from './primitive'

export const CarouselDemo_1 = () => {
  return (
    <Carousel
      position='right'
      images={images.map((image) => image.url)}
      className='max-w-xl'
    />
  )
}
