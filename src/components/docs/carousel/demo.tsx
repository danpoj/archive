'use client'

import { images } from '@/lib/constants'
import { Carousel } from './primitive'

export const CarouselDemo_1 = () => {
  return (
    <Carousel
      position='left'
      images={images.map((image) => image.url)}
      className='max-w-120'
    />
  )
}

export const CarouselDemo_2 = () => {
  return (
    <Carousel
      position='right'
      images={images.map((image) => image.url)}
      className='max-w-120'
    />
  )
}

export const CarouselDemo_3 = () => {
  return (
    <Carousel
      position='top'
      images={images.map((image) => image.url)}
      className='max-w-120'
    />
  )
}

export const CarouselDemo_4 = () => {
  return (
    <Carousel
      position='bottom'
      images={images.map((image) => image.url)}
      className='max-w-120'
    />
  )
}

export const CarouselDemo_5 = () => {
  return (
    <Carousel
      images={images.map((image) => image.url)}
      className='max-w-120'
    />
  )
}
