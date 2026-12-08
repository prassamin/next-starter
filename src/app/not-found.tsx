import type { Metadata } from 'next';
import { LuArrowLeft } from 'react-icons/lu';

import { Link } from '@/components/link';

export const metadata: Metadata = {
   title: {
    absolute: 'Page Not Found',
  },
  description: 'This page could not be found.',
};

function Halftone404() {
  return (
    <svg
      role='img'
      aria-label='404'
      viewBox='0 0 800 300'
      className='h-auto w-full max-w-3xl text-foreground select-none'
    >
      <defs>
        {/* Fine halftone dot grid */}
        <pattern
          id='halftone-dots'
          width='5'
          height='5'
          patternUnits='userSpaceOnUse'
        >
          <circle cx='2.5' cy='2.5' r='1' fill='currentColor' />
        </pattern>

        {/* Soft radial fade for the ambient dot field */}
        <radialGradient id='ambient-fade' cx='50%' cy='48%' r='52%'>
          <stop offset='0%' stopColor='white' stopOpacity='1' />
          <stop offset='70%' stopColor='white' stopOpacity='0.5' />
          <stop offset='100%' stopColor='white' stopOpacity='0' />
        </radialGradient>

        <mask id='ambient-mask'>
          <rect width='800' height='300' fill='url(#ambient-fade)' />
        </mask>

        {/* Subtle diagonal spotlight across the 404 */}
        <radialGradient id='text-sheen' cx='46%' cy='36%' r='54%'>
          <stop offset='0%' stopColor='white' stopOpacity='0.85' />
          <stop offset='55%' stopColor='white' stopOpacity='0.55' />
          <stop offset='100%' stopColor='white' stopOpacity='0.22' />
        </radialGradient>

        {/* Giant 404 cutout mask */}
        <mask id='halftone-404-mask'>
          <rect width='800' height='300' fill='black' />
          <text
            x='400'
            y='162'
            textAnchor='middle'
            dominantBaseline='middle'
            fill='url(#text-sheen)'
            fontSize='268'
            fontWeight='700'
            letterSpacing='12'
            style={{ fontFamily: 'var(--font-sans)' }}
          >
            404
          </text>
        </mask>
      </defs>

      {/* Subtle ambient dot field */}
      <rect
        width='800'
        height='300'
        fill='url(#halftone-dots)'
        mask='url(#ambient-mask)'
        className='opacity-[0.11] dark:opacity-[0.07]'
      />

      {/* Giant halftone 404 */}
      <rect
        width='800'
        height='300'
        fill='url(#halftone-dots)'
        mask='url(#halftone-404-mask)'
        className='opacity-80 dark:opacity-55'
      />
    </svg>
  );
}

export default function NotFound() {
  return (
    <main className='relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-20'>
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0'
      />

      <div className='relative z-10 flex w-full max-w-3xl flex-col items-center gap-8 text-center'>
        <Halftone404 />

        <div className='space-y-2'>
          <h1 className='text-lg font-semibold tracking-tight text-foreground sm:text-xl'>
            This page could not be found.
          </h1>
          <p className='max-w-sm text-sm text-muted'>
            The route you requested doesn&apos;t exist or may have been moved.
          </p>
        </div>

        <Link
          href='/'
          underline='none'
          className='group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-xs font-medium text-background transition-opacity hover:opacity-85'
        >
          <LuArrowLeft className='size-3.5 transition-transform group-hover:-translate-x-0.5' />
          <span>Back to home</span>
        </Link>
      </div>
    </main>
  );
}
