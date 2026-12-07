'use client';

import { AppProgressProvider as ProgressProvider } from '@bprogress/next';
import { Toast } from '@heroui/react';
import { ThemeProvider } from '@wrksz/themes/next';

import { ConfirmProvider } from './confirm-provider';

export function RootProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute='class'
      defaultTheme='dark'
      enableSystem
      disableTransitionOnChange
    >
      <ConfirmProvider>
        <ProgressProvider
          height='2px'
          color='var(--accent)'
          options={{ showSpinner: false }}
        >
          {children}
        </ProgressProvider>
      </ConfirmProvider>
      <Toast.Provider placement='bottom end' />
    </ThemeProvider>
  );
}
