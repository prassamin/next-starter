'use client';

import { useRef, useState } from 'react';
import { cn } from '@heroui/react';
import { AnimatePresence, motion } from 'framer-motion';
import { LuCheck, LuCopy } from 'react-icons/lu';

import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';

export interface CopyButtonProps {
  /** Text value to copy to the clipboard. */
  value: string;
  /** Optional static label shown beside the icon. */
  label?: string;
  /** Optional label shown while `isCopied` is true. */
  copiedLabel?: string;
  /** Duration in ms before reverting back to the copy icon (default: 2000). */
  timeout?: number;
  /** Visual size preset. */
  size?: 'sm' | 'md' | 'lg';
  /** Visual style preset. */
  variant?: 'ghost' | 'surface';
  /** Additional classes for the button. */
  className?: string;
  /** Accessible label (defaults to "Copy to clipboard"). */
  'aria-label'?: string;
  /** Callback invoked after a successful copy. */
  onCopy?: (text: string) => void;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

const SIZE_CLASSES = {
  sm: 'h-7 px-2 text-xs gap-1.5',
  md: 'h-8.5 px-2.5 text-xs gap-2',
  lg: 'h-10 px-3.5 text-sm gap-2',
} as const;

const ICON_SIZES = {
  sm: 'size-3',
  md: 'size-3.5',
  lg: 'size-4',
} as const;

const BOUNCE_SPRING = {
  type: 'spring',
  stiffness: 500,
  damping: 15,
  mass: 0.7,
} as const;

/**
 * Tactile copy-to-clipboard button with Framer Motion bouncy spring toggle,
 * click ripple effect, and a self-drawing checkmark animation.
 */
export function CopyButton({
  value,
  label,
  copiedLabel,
  timeout = 1000,
  size = 'md',
  variant = 'surface',
  className,
  'aria-label': ariaLabel = 'Copy to clipboard',
  onCopy,
}: CopyButtonProps) {
  const { copy, isCopied } = useCopyToClipboard({
    timeout,
    onSuccess: onCopy,
  });

  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextRippleId = useRef(0);

  const displayLabel = isCopied ? (copiedLabel ?? label) : label;
  const iconOnly = !displayLabel;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const isKeyboard = event.clientX === 0 && event.clientY === 0;
    const x = isKeyboard ? rect.width / 2 : event.clientX - rect.left;
    const y = isKeyboard ? rect.height / 2 : event.clientY - rect.top;
    const rippleSize = Math.max(rect.width, rect.height) * 2.2;

    const id = ++nextRippleId.current;
    setRipples((prev) => [...prev, { id, x, y, size: rippleSize }]);
    copy(value);
  };

  return (
    <motion.button
      type='button'
      onClick={handleClick}
      aria-label={isCopied ? 'Copied' : ariaLabel}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.88 }}
      transition={{ type: 'spring', stiffness: 550, damping: 18 }}
      className={cn(
        'relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full font-medium transition-colors select-none',
        SIZE_CLASSES[size],
        iconOnly && 'aspect-square px-0',
        variant === 'surface'
          ? 'border border-border bg-surface text-muted hover:bg-surface-secondary hover:text-foreground'
          : 'text-muted hover:bg-surface-secondary/70 hover:text-foreground',
        className,
      )}
    >
      {ripples.map((ripple) => (
        <motion.span
          key={ripple.id}
          aria-hidden='true'
          initial={{ scale: 0, opacity: 0.35 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          onAnimationComplete={() =>
            setRipples((prev) => prev.filter((item) => item.id !== ripple.id))
          }
          style={{
            width: ripple.size,
            height: ripple.size,
            left: ripple.x - ripple.size / 2,
            top: ripple.y - ripple.size / 2,
          }}
          className='pointer-events-none absolute rounded-full bg-current'
        />
      ))}

      <span className='relative z-10 flex items-center justify-center'>
        <AnimatePresence mode='popLayout' initial={false}>
          {isCopied ? (
            <motion.span
              key='check'
              initial={{ opacity: 0, scale: 0.3, rotate: -25 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.3, rotate: 15 }}
              transition={BOUNCE_SPRING}
              className='flex items-center justify-center'
            >
              <LuCheck className={ICON_SIZES[size]} />
            </motion.span>
          ) : (
            <motion.span
              key='copy'
              initial={{ opacity: 0, scale: 0.3, rotate: 20 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.3, rotate: -20 }}
              transition={BOUNCE_SPRING}
              className='flex items-center justify-center'
            >
              <LuCopy className={ICON_SIZES[size]} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>

      {displayLabel && (
        <AnimatePresence mode='popLayout' initial={false}>
          <motion.span
            key={displayLabel}
            initial={{ opacity: 0, y: 6, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.9 }}
            transition={BOUNCE_SPRING}
            className='relative z-10'
          >
            {displayLabel}
          </motion.span>
        </AnimatePresence>
      )}
    </motion.button>
  );
}
