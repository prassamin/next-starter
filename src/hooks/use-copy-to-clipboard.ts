'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Configuration options for {@link useCopyToClipboard}.
 */
export interface UseCopyToClipboardOptions {
  /**
   * Duration in milliseconds before `isCopied` resets back to `false`.
   * Set to `0` to disable automatic reset.
   * @defaultValue 2000
   */
  timeout?: number;
  /** Callback invoked after text is successfully copied. */
  onSuccess?: (text: string) => void;
  /** Callback invoked if copying fails in both Clipboard API and fallback. */
  onError?: (error: unknown) => void;
}

/**
 * Return value of {@link useCopyToClipboard}.
 */
export interface UseCopyToClipboardReturn {
  /** Copies `text` to the clipboard and resolves with `true` on success or `false` on failure. */
  copy: (text: string) => Promise<boolean>;
  /** Manually resets `isCopied` to `false` and `copiedText` to `null`. */
  reset: () => void;
  /** `true` while within the `timeout` window after a successful copy. */
  isCopied: boolean;
  /** The most recently copied string, or `null` if nothing has been copied or after `reset()`. */
  copiedText: string | null;
}

function fallbackCopy(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.setAttribute('aria-hidden', 'true');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  textarea.style.opacity = '0';

  const activeElement = document.activeElement as HTMLElement | null;
  document.body.appendChild(textarea);

  try {
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
    activeElement?.focus?.({ preventScroll: true });
  }
}

/**
 * Provides an SSR- and hydration-safe way to copy text to the system clipboard
 * with automatic `isCopied` reset, fallback support for non-secure contexts,
 * and unmount cleanup.
 *
 * @param options - Optional timeout duration and success/error callbacks.
 * @returns Clipboard state (`isCopied`, `copiedText`) and `copy` / `reset` handlers.
 *
 * @example
 * ```tsx
 * const { copy, isCopied } = useCopyToClipboard({ timeout: 2000 });
 *
 * <button onClick={() => copy("npm install next")}>
 *   {isCopied ? "Copied!" : "Copy"}
 * </button>
 * ```
 */
export function useCopyToClipboard(
  options: UseCopyToClipboardOptions = {},
): UseCopyToClipboardReturn {
  const { timeout = 2000, onSuccess, onError } = options;

  const [isCopied, setIsCopied] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const optionsRef = useRef({ timeout, onSuccess, onError });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    optionsRef.current = { timeout, onSuccess, onError };
  }, [timeout, onSuccess, onError]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return clearTimer;
  }, [clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    setIsCopied(false);
    setCopiedText(null);
  }, [clearTimer]);

  const markCopied = useCallback((text: string) => {
    setIsCopied(true);
    setCopiedText(text);
    optionsRef.current.onSuccess?.(text);

    const resetDelay = optionsRef.current.timeout;
    if (resetDelay > 0) {
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        setIsCopied(false);
      }, resetDelay);
    }
  }, []);

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      if (typeof window === 'undefined') {
        return false;
      }

      clearTimer();

      try {
        if (
          typeof navigator !== 'undefined' &&
          navigator.clipboard?.writeText
        ) {
          await navigator.clipboard.writeText(text);
        } else if (!fallbackCopy(text)) {
          throw new Error('Clipboard API is unavailable');
        }

        markCopied(text);
        return true;
      } catch (error) {
        // Attempt fallback if Clipboard API threw (e.g., permission/focus edge case)
        try {
          if (fallbackCopy(text)) {
            markCopied(text);
            return true;
          }
        } catch {
          // Fall through to onError with original error
        }

        setIsCopied(false);
        optionsRef.current.onError?.(error);
        return false;
      }
    },
    [clearTimer, markCopied],
  );

  return { copy, reset, isCopied, copiedText };
}
