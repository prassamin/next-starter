'use client';

import { useEffect, useId } from 'react';
import { Geist, Geist_Mono } from 'next/font/google';
import { ThemeProvider } from '@wrksz/themes/next';
import { LuRotateCw } from 'react-icons/lu';

import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

function Halftone500() {
  const uid = useId().replace(/:/g, '');
  const dotsId = `halftone-dots-${uid}`;
  const ambientFadeId = `ambient-fade-${uid}`;
  const ambientMaskId = `ambient-mask-${uid}`;
  const sheenId = `text-sheen-${uid}`;
  const textMaskId = `halftone-mask-${uid}`;

  return (
    <svg
      role='img'
      aria-label='500'
      viewBox='0 0 800 300'
      className='h-auto w-full max-w-3xl text-foreground select-none'
    >
      <defs>
        <pattern
          id={dotsId}
          width='5'
          height='5'
          patternUnits='userSpaceOnUse'
        >
          <circle cx='2.5' cy='2.5' r='1' fill='currentColor' />
        </pattern>

        <radialGradient id={ambientFadeId} cx='50%' cy='48%' r='52%'>
          <stop offset='0%' stopColor='white' stopOpacity='1' />
          <stop offset='70%' stopColor='white' stopOpacity='0.5' />
          <stop offset='100%' stopColor='white' stopOpacity='0' />
        </radialGradient>

        <mask id={ambientMaskId}>
          <rect width='800' height='300' fill={`url(#${ambientFadeId})`} />
        </mask>

        <radialGradient id={sheenId} cx='46%' cy='36%' r='54%'>
          <stop offset='0%' stopColor='white' stopOpacity='0.85' />
          <stop offset='55%' stopColor='white' stopOpacity='0.55' />
          <stop offset='100%' stopColor='white' stopOpacity='0.22' />
        </radialGradient>

        <mask id={textMaskId}>
          <rect width='800' height='300' fill='black' />
          <text
            x='400'
            y='162'
            textAnchor='middle'
            dominantBaseline='middle'
            fill={`url(#${sheenId})`}
            fontSize='268'
            fontWeight='700'
            letterSpacing='12'
            style={{ fontFamily: 'var(--font-sans)' }}
          >
            500
          </text>
        </mask>
      </defs>

      <rect
        width='800'
        height='300'
        fill={`url(#${dotsId})`}
        mask={`url(#${ambientMaskId})`}
        className='opacity-[0.11] dark:opacity-[0.07]'
      />

      <rect
        width='800'
        height='300'
        fill={`url(#${dotsId})`}
        mask={`url(#${textMaskId})`}
        className='opacity-80 dark:opacity-55'
      />
    </svg>
  );
}

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html
      lang='en'
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className='flex min-h-full flex-col bg-background text-foreground'>
        <title>Something went wrong</title>
        <ThemeProvider
          attribute='class'
          defaultTheme='dark'
          enableSystem
          disableTransitionOnChange
        >
          <main className='relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-20'>
            <div className='relative z-10 flex w-full max-w-3xl flex-col items-center gap-8 text-center'>
              <Halftone500 />

              <div className='space-y-2'>
                <h1 className='text-lg font-semibold tracking-tight text-foreground sm:text-xl'>
                  Something went wrong.
                </h1>
                <p className='max-w-sm text-sm text-muted'>
                  A critical error occurred while rendering the application.
                </p>
              </div>

              <button
                type='button'
                onClick={() => retry()}
                className='group inline-flex cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-xs font-medium text-background transition-opacity hover:opacity-85'
              >
                <LuRotateCw className='size-3.5 transition-transform group-hover:rotate-45' />
                <span>Try again</span>
              </button>
            </div>
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
