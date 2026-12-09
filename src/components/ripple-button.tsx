'use client';

import { useRef, useState } from 'react';
import { Button, type ButtonProps, cn } from '@heroui/react';
import { motion } from 'framer-motion';

export interface RippleButtonProps extends ButtonProps {
  /** Custom ripple color class (defaults to `bg-current`). */
  rippleClassName?: string;
  /** Ripple animation duration in seconds (default: `0.45`). */
  rippleDuration?: number;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

/**
 * HeroUI {@link Button} enhanced with a Framer Motion click/press ripple effect.
 *
 * Supports all standard HeroUI `ButtonProps` (`variant`, `size`, `isPending`,
 * `isDisabled`, `onPress`, etc.) and keyboard activation.
 */
export function RippleButton({
  children,
  className,
  onPress,
  rippleClassName,
  rippleDuration = 0.45,
  ...props
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextRippleId = useRef(0);

  const handlePress: NonNullable<ButtonProps['onPress']> = (event) => {
    const target = event.target as HTMLElement | null;
    if (target) {
      const rect = target.getBoundingClientRect();
      const isKeyboard = event.pointerType === 'keyboard';
      const x = isKeyboard ? rect.width / 2 : event.x;
      const y = isKeyboard ? rect.height / 2 : event.y;
      const size = Math.max(rect.width, rect.height) * 2.2;

      const id = ++nextRippleId.current;
      setRipples((prev) => [...prev, { id, x, y, size }]);
    }

    onPress?.(event);
  };

  return (
    <Button
      {...props}
      onPress={handlePress}
      className={cn('relative overflow-hidden', className)}
    >
      {(renderProps) => (
        <>
          {ripples.map((ripple) => (
            <motion.span
              key={ripple.id}
              aria-hidden='true'
              initial={{ scale: 0, opacity: 0.35 }}
              animate={{ scale: 1, opacity: 0 }}
              transition={{ duration: rippleDuration, ease: 'easeOut' }}
              onAnimationComplete={() =>
                setRipples((prev) =>
                  prev.filter((item) => item.id !== ripple.id),
                )
              }
              style={{
                width: ripple.size,
                height: ripple.size,
                left: ripple.x - ripple.size / 2,
                top: ripple.y - ripple.size / 2,
              }}
              className={cn(
                'pointer-events-none absolute rounded-full bg-current',
                rippleClassName,
              )}
            />
          ))}
          {typeof children === 'function' ? children(renderProps) : children}
        </>
      )}
    </Button>
  );
}
