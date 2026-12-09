'use client';

import { cn } from '@heroui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { LuMoon, LuSun } from 'react-icons/lu';

import { useTheme } from '@/hooks/use-theme';

export interface ThemeToggleProps {
  /** Visual size preset. */
  size?: 'sm' | 'md' | 'lg';
  /** Visual style preset. */
  variant?: 'ghost' | 'surface';
  /** Enable circular View Transitions API sweep on supported browsers (default: true). */
  viewTransition?: boolean;
  /** Additional classes for the button. */
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'size-7',
  md: 'size-8.5',
  lg: 'size-10',
} as const;

const ICON_SIZES = {
  sm: 'size-3.5',
  md: 'size-3.5',
  lg: 'size-4',
} as const;

const BOUNCE_SPRING = {
  type: 'spring',
  stiffness: 480,
  damping: 16,
  mass: 0.75,
} as const;

/**
 * Hydration-safe theme toggle with Framer Motion spring icon morphing and
 * an optional circular View Transitions API reveal from the click origin.
 */
export function ThemeToggle({
  size = 'md',
  variant = 'surface',
  viewTransition = true,
  className,
}: ThemeToggleProps) {
  const { mounted, isDark, toggleTheme } = useTheme();

  const handleToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (!viewTransition || prefersReducedMotion || !doc.startViewTransition) {
      toggleTheme();
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const isKeyboard = event.clientX === 0 && event.clientY === 0;
    const x = isKeyboard ? rect.left + rect.width / 2 : event.clientX;
    const y = isKeyboard ? rect.top + rect.height / 2 : event.clientY;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = doc.startViewTransition(() => {
      toggleTheme();
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 420,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    });
  };

  const baseClasses = cn(
    'relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full transition-colors select-none',
    SIZE_CLASSES[size],
    variant === 'surface'
      ? 'border border-border bg-surface text-muted hover:bg-surface-secondary hover:text-foreground'
      : 'text-muted hover:bg-surface-secondary/70 hover:text-foreground',
    className,
  );

  if (!mounted) {
    return (
      <span
        aria-hidden='true'
        className={cn(baseClasses, 'pointer-events-none')}
      />
    );
  }

  return (
    <motion.button
      type='button'
      onClick={handleToggle}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.88 }}
      transition={{ type: 'spring', stiffness: 550, damping: 18 }}
      className={baseClasses}
    >
      <AnimatePresence mode='popLayout' initial={false}>
        {isDark ? (
          <motion.span
            key='sun'
            initial={{ opacity: 0, scale: 0.35, rotate: -90 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.35, rotate: 90 }}
            transition={BOUNCE_SPRING}
            className='flex items-center justify-center'
          >
            <LuSun className={ICON_SIZES[size]} />
          </motion.span>
        ) : (
          <motion.span
            key='moon'
            initial={{ opacity: 0, scale: 0.35, rotate: 90 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.35, rotate: -90 }}
            transition={BOUNCE_SPRING}
            className='flex items-center justify-center'
          >
            <LuMoon className={ICON_SIZES[size]} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
