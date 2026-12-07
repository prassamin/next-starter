'use client';

import { useHydrated, useTheme as useWrkszTheme } from '@wrksz/themes/client';
import { useCallback } from 'react';

export function useTheme() {
  const mounted = useHydrated();
  const context = useWrkszTheme();

  const isDark = mounted && context.resolvedTheme === 'dark';
  const isLight = mounted && context.resolvedTheme === 'light';

  const toggleTheme = useCallback(() => {
    context.setTheme(context.resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [context]);

  return {
    ...context,
    mounted,
    isDark,
    isLight,
    toggleTheme,
  };
}
