'use client';

import { useCallback, useSyncExternalStore } from 'react';

/**
 * Default Tailwind CSS breakpoint widths (in pixels).
 */
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

/**
 * Subscribes to a CSS media query using `window.matchMedia` in an SSR- and
 * hydration-safe manner via `useSyncExternalStore`.
 *
 * Server renders and initial client hydration return `defaultValue` (`false` by
 * default) to prevent hydration mismatches, then immediately sync to the
 * actual media query match on the client.
 *
 * @param query - Any valid CSS media query string (e.g. `"(min-width: 768px)"`).
 * @param defaultValue - Value returned during SSR and initial hydration.
 * @returns `true` if the media query currently matches, otherwise `false`.
 *
 * @example
 * ```tsx
 * const isCompact = useMediaQuery("(max-width: 767px)");
 * const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
 * ```
 */
export function useMediaQuery(query: string, defaultValue = false): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === 'undefined') {
        return () => {};
      }

      const mql = window.matchMedia(query);
      mql.addEventListener('change', onStoreChange);
      return () => mql.removeEventListener('change', onStoreChange);
    },
    [query],
  );

  const getSnapshot = useCallback((): boolean => {
    if (typeof window === 'undefined') {
      return defaultValue;
    }
    return window.matchMedia(query).matches;
  }, [query, defaultValue]);

  const getServerSnapshot = useCallback((): boolean => {
    return defaultValue;
  }, [defaultValue]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Convenience wrapper around {@link useMediaQuery} for Tailwind breakpoints
 * or custom pixel widths.
 *
 * - `"min"` (default): matches `(min-width: <px>px)` (mobile-first, `>=` breakpoint).
 * - `"max"`: matches `(max-width: <px - 1>px)` (strictly `<` breakpoint).
 *
 * @param breakpoint - A Tailwind breakpoint key (`"sm" | "md" | "lg" | "xl" | "2xl"`) or custom pixel width.
 * @param direction - `"min"` for `>=` or `"max"` for `<` (default: `"min"`).
 * @param defaultValue - Value returned during SSR and initial hydration.
 * @returns `true` if the breakpoint query currently matches.
 *
 * @example
 * ```tsx
 * const isDesktop = useBreakpoint("lg"); // >= 1024px
 * const isBelowTablet = useBreakpoint(900, "max"); // < 900px
 * ```
 */
export function useBreakpoint(
  breakpoint: Breakpoint | number,
  direction: 'min' | 'max' = 'min',
  defaultValue = false,
): boolean {
  const px =
    typeof breakpoint === 'number' ? breakpoint : BREAKPOINTS[breakpoint];
  const query =
    direction === 'min' ? `(min-width: ${px}px)` : `(max-width: ${px - 1}px)`;

  return useMediaQuery(query, defaultValue);
}
