/**
 * Discriminated result returned by {@link execute}.
 */
export type ExecuteResult<TData, TError = Error> =
  | { ok: true; data: TData; error: null }
  | { ok: false; data: null; error: TError };

/**
 * Configuration options for {@link execute}.
 */
export interface ExecuteOptions<TData> {
  /** Invoked synchronously right before `fn` runs. */
  onStart?: () => void;
  /** Invoked when `fn` completes without throwing. */
  onSuccess?: (data: TData) => void | Promise<void>;
  /** Invoked when `fn` throws or rejects. */
  onError?: (error: Error) => void | Promise<void>;
  /** Invoked after `onSuccess` or `onError` settles, receiving the final result. */
  onFinally?: (result: ExecuteResult<TData, Error>) => void | Promise<void>;
  /**
   * When `true`, re-throws the error after `onError` and `onFinally`
   * complete instead of returning `{ ok: false, data: null, error }`.
   * @defaultValue false
   */
  throwOnError?: boolean;
}

function toError(error: unknown): Error {
  if (error instanceof Error) {
    return error;
  }
  return new Error(typeof error === 'string' ? error : String(error));
}

/**
 * Executes any synchronous or asynchronous function with standardized
 * lifecycle hooks (`onStart`, `onSuccess`, `onError`, `onFinally`) and a
 * discriminated `{ ok, data, error }` result.
 *
 * @param fn - Any sync or async function to execute.
 * @param options - Lifecycle callbacks and throw behavior.
 * @returns A promise resolving to `{ ok: true, data, error: null }` or `{ ok: false, data: null, error }`.
 *
 * @example
 * ```ts
 * const result = await execute(() => saveProfile(formData), {
 *   onSuccess: () => toast.success("Saved!"),
 *   onError: (err) => toast.danger(err.message),
 * });
 * ```
 */
export async function execute<TFn extends () => any>(
  fn: TFn,
  options: ExecuteOptions<Awaited<ReturnType<TFn>>> = {},
): Promise<ExecuteResult<Awaited<ReturnType<TFn>>, Error>> {
  type TData = Awaited<ReturnType<TFn>>;

  const {
    onStart,
    onSuccess,
    onError,
    onFinally,
    throwOnError = false,
  } = options;

  let result: ExecuteResult<TData, Error>;
  let caughtError: Error | undefined;
  let hasError = false;

  onStart?.();

  try {
    const data = (await fn()) as TData;
    result = { ok: true, data, error: null };
    await onSuccess?.(data);
  } catch (err) {
    const error = toError(err);
    result = { ok: false, data: null, error };
    hasError = true;
    caughtError = error;
    await onError?.(error);
  }

  await onFinally?.(result);

  if (hasError && throwOnError) {
    throw caughtError;
  }

  return result;
}
