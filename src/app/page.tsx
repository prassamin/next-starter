'use client';

import { useId } from 'react';
import {
  SiBun,
  SiFramer,
  SiHeroui,
  SiNextdotjs,
  SiReact,
  SiTailwindcss,
  SiTypescript,
} from 'react-icons/si';

import { CopyButton } from '@/components/copy-button';
import { Link } from '@/components/link';
import { ThemeToggle } from '@/components/theme-toggle';
import { APP_NAME, CREATOR, CREATOR_LINK, META_DESCRIPTION } from '@/config';

function HalftoneHero() {
  const uid = useId().replace(/:/g, '');
  const dotsId = `halftone-dots-${uid}`;
  const ambientFadeId = `ambient-fade-${uid}`;
  const ambientMaskId = `ambient-mask-${uid}`;
  const sheenId = `text-sheen-${uid}`;
  const textMaskId = `halftone-mask-${uid}`;

  return (
    <svg
      role='img'
      aria-label='NEXT'
      viewBox='0 0 800 280'
      className='h-auto w-full max-w-3xl text-foreground select-none'
    >
      <defs>
        <pattern id={dotsId} width='5' height='5' patternUnits='userSpaceOnUse'>
          <circle cx='2.5' cy='2.5' r='1' fill='currentColor' />
        </pattern>

        <radialGradient id={ambientFadeId} cx='50%' cy='48%' r='52%'>
          <stop offset='0%' stopColor='white' stopOpacity='1' />
          <stop offset='70%' stopColor='white' stopOpacity='0.5' />
          <stop offset='100%' stopColor='white' stopOpacity='0' />
        </radialGradient>

        <mask id={ambientMaskId}>
          <rect width='800' height='280' fill={`url(#${ambientFadeId})`} />
        </mask>

        <radialGradient id={sheenId} cx='46%' cy='36%' r='54%'>
          <stop offset='0%' stopColor='white' stopOpacity='0.85' />
          <stop offset='55%' stopColor='white' stopOpacity='0.55' />
          <stop offset='100%' stopColor='white' stopOpacity='0.22' />
        </radialGradient>

        <mask id={textMaskId}>
          <rect width='800' height='280' fill='black' />
          <text
            x='400'
            y='152'
            textAnchor='middle'
            dominantBaseline='middle'
            fill={`url(#${sheenId})`}
            fontSize='232'
            fontWeight='700'
            letterSpacing='14'
            style={{ fontFamily: 'var(--font-sans)' }}
          >
            NEXT
          </text>
        </mask>
      </defs>

      <rect
        width='800'
        height='280'
        fill={`url(#${dotsId})`}
        mask={`url(#${ambientMaskId})`}
        className='opacity-[0.11] dark:opacity-[0.07]'
      />

      <rect
        width='800'
        height='280'
        fill={`url(#${dotsId})`}
        mask={`url(#${textMaskId})`}
        className='opacity-80 dark:opacity-55'
      />
    </svg>
  );
}

export default function Home() {
  const STARTER_PATH = 'src/app/page.tsx';
  return (
    <main className='relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-20'>
      <div className='relative z-10 flex w-full max-w-3xl flex-col items-center gap-8 text-center'>
        <HalftoneHero />

        <div className='space-y-2'>
          <h1 className='text-lg font-semibold tracking-tight text-foreground sm:text-xl'>
            {APP_NAME}
          </h1>
          <p className='max-w-md text-sm text-muted'>{META_DESCRIPTION}</p>
        </div>

        <div className='flex flex-wrap items-center justify-center gap-3'>
          <div className='inline-flex items-center gap-2 rounded-full border border-border bg-surface py-1 pr-1.5 pl-4 font-mono text-xs text-foreground'>
            <span className='text-muted'>edit</span>
            <span>{STARTER_PATH}</span>
            <CopyButton value={STARTER_PATH} size='sm' variant='ghost' />
          </div>

          <ThemeToggle />
        </div>

        <div className='flex flex-col items-center gap-3 pt-4'>
          <span className='font-mono text-[10px] tracking-[0.2em] text-muted/70 uppercase'>
            Powered by
          </span>
          <div className='flex flex-wrap items-center justify-center gap-2'>
            {[
              {
                name: 'Next.js 16',
                href: 'https://nextjs.org/docs',
                icon: SiNextdotjs,
              },
              {
                name: 'React 19',
                href: 'https://react.dev',
                icon: SiReact,
              },
              {
                name: 'TypeScript',
                href: 'https://www.typescriptlang.org',
                icon: SiTypescript,
              },
              {
                name: 'Tailwind v4',
                href: 'https://tailwindcss.com',
                icon: SiTailwindcss,
              },
              {
                name: 'HeroUI v3',
                href: 'https://v3.heroui.com/docs/react',
                icon: SiHeroui,
              },
              {
                name: 'Framer Motion',
                href: 'https://motion.dev',
                icon: SiFramer,
              },
              {
                name: 'Bun',
                href: 'https://bun.sh',
                icon: SiBun,
              },
            ].map(({ name, href, icon: Icon }) => (
              <Link
                key={name}
                href={href}
                underline='none'
                className='inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-surface/60 px-3 py-1.5 text-xs text-muted transition-colors hover:border-border hover:bg-surface-secondary hover:text-foreground'
              >
                <Icon className='size-3.5' />
                <span>{name}</span>
              </Link>
            ))}
          </div>
        </div>

        <p className='pt-2 text-xs text-muted/80'>
          Template by <Link href={CREATOR_LINK}>{CREATOR}</Link>
        </p>
      </div>
    </main>
  );
}
