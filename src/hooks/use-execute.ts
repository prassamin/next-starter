'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { execute as runExecute, type ExecuteResult } from '@/lib/execute';

/**
 * Execution lifecycle status for {@link useExecute}.
 */
export type ExecuteStatus = 'idle' | 'loading' | 'success' | 'error';

/**
 * Configuration options for {@link useExecute}.
 */
export interface UseExecuteOptions<TData, TArgs extends any[] = []> {
  /** Invoked right before execution starts. */
  onStart?: (...args: TArgs) => void;
  /** Invoked when execution succeeds. */
  onSuccess?: (data: TData, ...args: TArgs) => void | Promise<void>;
  /** Invoked when execution throws or rejects. */
  onError?: (error: Error, ...args: TArgs) => void | Promise<void>;
  /** Invoked after `onSuccess` or `onError` settles. */
  onSettled?: (
    result: ExecuteResult<TData, Error>,
    ...args: TArgs
  ) => void | Promise<void>;
}

interface ExecuteState<TData> {
  status: ExecuteStatus;
  data: TData | null;
  error: Error | null;
}

/**
 * Return value of {@link useExecute}.
 */
export interface UseExecuteReturn<TData, TArgs extends any[] = []> {
  status: ExecuteStatus;
  isIdle: boolean;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
  data: TData | null;
  error: Error | null;
  /** Runs `fn(...args)` and resolves to `{ ok, data, error }` without throwing. */
  execute: (...args: TArgs) => Promise<ExecuteResult<TData, Error>>;
  /** Runs `fn(...args)` and resolves with `data` or throws the error. */
  executeAsync: (...args: TArgs) => Promise<TData>;
  /** Resets `status`, `data`, and `error` back to `"idle"` and invalidates in-flight state updates. */
  reset: () => void;
}

const INITIAL_STATE: ExecuteState<never> = {
  status: 'idle',
  data: null,
  error: null,
};

/**
 * React hook for running any synchronous or asynchronous function with
 * reactive `isLoading` / `data` / `error` / `status` state and lifecycle
 * callbacks (`onStart`, `onSuccess`, `onError`, `onSettled`).
 *
 * Built on {@link runExecute}. Safe for SSR, hydration, and the React Compiler,
 * with automatic unmount protection and stale-call race-condition guards.
 *
 * @param fn - Any sync or async function to wrap.
 * @param options - Optional lifecycle callbacks.
 * @returns Reactive execution state and stable `execute`, `executeAsync`, and `reset` handlers.
 *
 * @example
 * ```tsx
 * const { execute, isLoading, error } = useExecute(
 *   async (id: string) => deleteItem(id),
 *   {
 *     onSuccess: () => toast.success("Deleted"),
 *     onError: (err) => toast.danger(err.message),
 *   },
 * );
 * ```
 */
export function useExecute<TFn extends (...args: any[]) => any>(
  fn: TFn,
  options: UseExecuteOptions<Awaited<ReturnType<TFn>>, Parameters<TFn>> = {},
): UseExecuteReturn<Awaited<ReturnType<TFn>>, Parameters<TFn>> {
  type TData = Awaited<ReturnType<TFn>>;
  type TArgs = Parameters<TFn>;

  const [state, setState] = useState<ExecuteState<TData>>(INITIAL_STATE);

  const fnRef = useRef(fn);
  const optionsRef = useRef(options);
  const mountedRef = useRef(true);
  const callIdRef = useRef(0);

  useEffect(() => {
    fnRef.current = fn;
    optionsRef.current = options;
  }, [fn, options]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const reset = useCallback(() => {
    callIdRef.current += 1;
    setState(INITIAL_STATE);
  }, []);

  const run = useCallback(async (throwOnError: boolean, ...args: TArgs) => {
    const callId = ++callIdRef.current;
    const isLatest = () => mountedRef.current && callId === callIdRef.current;

    return runExecute(() => fnRef.current(...args) as TData | Promise<TData>, {
      throwOnError,
      onStart: () => {
        if (isLatest()) {
          setState((prev) => ({
            status: 'loading',
            data: prev.data,
            error: null,
          }));
        }
        optionsRef.current.onStart?.(...args);
      },
      onSuccess: async (data) => {
        if (isLatest()) {
          setState({ status: 'success', data, error: null });
        }
        await optionsRef.current.onSuccess?.(data, ...args);
      },
      onError: async (error) => {
        if (isLatest()) {
          setState({ status: 'error', data: null, error });
        }
        await optionsRef.current.onError?.(error, ...args);
      },
      onFinally: async (result) => {
        await optionsRef.current.onSettled?.(result, ...args);
      },
    });
  }, []);

  const execute = useCallback((...args: TArgs) => run(false, ...args), [run]);

  const executeAsync = useCallback(
    async (...args: TArgs): Promise<TData> => {
      const result = await run(true, ...args);
      return (result as { ok: true; data: TData }).data;
    },
    [run],
  );

  return {
    status: state.status,
    isIdle: state.status === 'idle',
    isLoading: state.status === 'loading',
    isSuccess: state.status === 'success',
    isError: state.status === 'error',
    data: state.data,
    error: state.error,
    execute,
    executeAsync,
    reset,
  };
}
