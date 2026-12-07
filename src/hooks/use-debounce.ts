'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/**
 * Configuration options for {@link useDebounce} and {@link useDebouncedValue}.
 */
export interface DebounceOptions {
  /**
   * Invoke on the leading edge of the timeout.
   * @defaultValue false
   */
  leading?: boolean;
  /**
   * Invoke on the trailing edge of the timeout.
   * @defaultValue true
   */
  trailing?: boolean;
  /**
   * Maximum time (in milliseconds) the callback is allowed to be delayed before
   * it is invoked, even if calls keep arriving.
   */
  maxWait?: number;
}

/**
 * A debounced callback function with imperative control methods.
 */
export type DebouncedFunction<T extends (...args: any[]) => void> = ((
  ...args: Parameters<T>
) => void) & {
  /** Cancels any pending invocation and clears stored arguments. */
  cancel: () => void;
  /** Immediately invokes any pending call and clears active timers. */
  flush: () => void;
  /** Returns `true` if a debounced invocation is currently scheduled. */
  isPending: () => boolean;
};

const getNow = () => Date.now();

/**
 * Creates a debounced version of `fn` that delays invoking it until after
 * `wait` milliseconds have elapsed since the last time it was called.
 *
 * Safe for SSR, React hydration, and the React Compiler. Automatically
 * cancels pending timers on unmount and preserves a stable function reference
 * across renders while always reading the latest `fn` and `options`.
 *
 * @param fn - The callback function to debounce.
 * @param wait - Delay in milliseconds before invoking `fn`.
 * @param options - Optional leading, trailing, and maxWait behavior.
 * @returns A stable debounced function with `.cancel()`, `.flush()`, and `.isPending()`.
 *
 * @example
 * ```tsx
 * const debouncedSearch = useDebounce((query: string) => {
 *   fetchResults(query);
 * }, 300);
 *
 * <input onChange={(e) => debouncedSearch(e.target.value)} />
 * ```
 */
export function useDebounce<T extends (...args: any[]) => void>(
  fn: T,
  wait: number,
  options: DebounceOptions = {},
): DebouncedFunction<T> {
  const { leading = false, trailing = true, maxWait } = options;

  const fnRef = useRef(fn);
  const optionsRef = useRef({ wait, leading, trailing, maxWait });

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const maxTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastArgsRef = useRef<Parameters<T> | null>(null);
  const lastInvokeTimeRef = useRef<number>(0);

  useEffect(() => {
    fnRef.current = fn;
    optionsRef.current = { wait, leading, trailing, maxWait };
  }, [fn, wait, leading, trailing, maxWait]);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (maxTimerRef.current !== null) {
      clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }
  }, []);

  const invokePending = useCallback((time: number) => {
    const args = lastArgsRef.current;
    lastArgsRef.current = null;
    lastInvokeTimeRef.current = time;
    if (maxTimerRef.current !== null) {
      clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }
    if (args !== null) {
      fnRef.current(...args);
    }
  }, []);

  const cancel = useCallback(() => {
    clearTimers();
    lastArgsRef.current = null;
    lastInvokeTimeRef.current = 0;
  }, [clearTimers]);

  const flush = useCallback(() => {
    const hasPending =
      timerRef.current !== null && lastArgsRef.current !== null;
    clearTimers();
    if (hasPending) {
      invokePending(getNow());
    } else {
      lastArgsRef.current = null;
    }
  }, [clearTimers, invokePending]);

  const isPending = useCallback(() => {
    return timerRef.current !== null;
  }, []);

  useEffect(() => {
    return cancel;
  }, [cancel]);

  return useMemo(() => {
    const wrapped = (...args: Parameters<T>) => {
      const {
        wait: currentWait,
        leading: isLeading,
        trailing: isTrailing,
        maxWait: currentMaxWait,
      } = optionsRef.current;

      if (!isLeading && !isTrailing) return;

      const now = getNow();
      const delay = Math.max(0, currentWait);
      const isNewWindow = timerRef.current === null;

      lastArgsRef.current = args;

      if (isNewWindow) {
        lastInvokeTimeRef.current = now;
        if (isLeading) {
          lastArgsRef.current = null;
          fnRef.current(...args);
        }
      }

      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        if (optionsRef.current.trailing && lastArgsRef.current !== null) {
          invokePending(getNow());
        } else {
          lastArgsRef.current = null;
          if (maxTimerRef.current !== null) {
            clearTimeout(maxTimerRef.current);
            maxTimerRef.current = null;
          }
        }
      }, delay);

      if (
        currentMaxWait !== undefined &&
        isTrailing &&
        maxTimerRef.current === null &&
        lastArgsRef.current !== null
      ) {
        const elapsed = now - lastInvokeTimeRef.current;
        const remainingMaxWait = Math.max(0, currentMaxWait - elapsed);

        maxTimerRef.current = setTimeout(() => {
          maxTimerRef.current = null;
          if (optionsRef.current.trailing && lastArgsRef.current !== null) {
            invokePending(getNow());
          }
        }, remainingMaxWait);
      }
    };

    wrapped.cancel = cancel;
    wrapped.flush = flush;
    wrapped.isPending = isPending;
    return wrapped;
  }, [cancel, flush, invokePending, isPending]);
}

/**
 * Returns a debounced copy of `value` that only updates after `wait`
 * milliseconds have elapsed since the last change.
 *
 * Initialized with `value` so server and client renders match during hydration.
 *
 * @param value - The value to debounce.
 * @param wait - Delay in milliseconds before updating the returned value.
 * @param options - Optional leading, trailing, and maxWait behavior.
 * @returns The debounced value.
 *
 * @example
 * ```tsx
 * const [query, setQuery] = useState("");
 * const debouncedQuery = useDebouncedValue(query, 300);
 * ```
 */
export function useDebouncedValue<T>(
  value: T,
  wait: number,
  options?: DebounceOptions,
): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  const prevValueRef = useRef<T>(value);
  const update = useDebounce(setDebouncedValue, wait, options);

  useEffect(() => {
    if (Object.is(prevValueRef.current, value)) return;
    prevValueRef.current = value;
    update(value);
  }, [value, update]);

  return debouncedValue;
}
