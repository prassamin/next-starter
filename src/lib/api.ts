export type QueryParamPrimitive = string | number | boolean;
export type QueryParamValue =
  QueryParamPrimitive | readonly QueryParamPrimitive[] | null | undefined;
export type QueryParams = Record<string, QueryParamValue>;

export interface ApiRequestOptions extends Omit<
  RequestInit,
  'body' | 'method'
> {
  /** Query parameters appended to the URL (nullish values are omitted). */
  params?: QueryParams;
  /** Request body. Plain objects/arrays are JSON-serialized automatically. */
  body?: unknown;
  /** Optional request timeout in milliseconds. */
  timeout?: number;
}

/**
 * Error thrown by {@link api} / {@link request} on non-2xx HTTP responses.
 */
export class ApiError extends Error {
  public readonly status: number;
  public readonly statusText: string;
  public readonly data: unknown;
  public readonly url: string;

  constructor(
    status: number,
    statusText: string,
    data: unknown,
    url: string,
    message?: string,
  ) {
    super(message ?? extractErrorMessage(data, status, statusText));
    this.name = 'ApiError';
    this.status = status;
    this.statusText = statusText;
    this.data = data;
    this.url = url;
  }
}

function extractErrorMessage(
  data: unknown,
  status: number,
  statusText: string,
): string {
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>;
    if (typeof record.message === 'string' && record.message) {
      return record.message;
    }
    if (typeof record.error === 'string' && record.error) {
      return record.error;
    }
  }
  if (typeof data === 'string' && data.trim()) {
    return data;
  }
  return statusText ? `HTTP ${status}: ${statusText}` : `HTTP ${status}`;
}

function buildUrl(url: string, params?: QueryParams): string {
  if (!params) return url;

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        searchParams.append(key, String(item));
      }
    } else {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  if (!query) return url;

  return url.includes('?') ? `${url}&${query}` : `${url}?${query}`;
}

function isRawBody(body: unknown): body is BodyInit {
  return (
    typeof body === 'string' ||
    body instanceof FormData ||
    body instanceof URLSearchParams ||
    body instanceof Blob ||
    body instanceof ArrayBuffer ||
    ArrayBuffer.isView(body) ||
    (typeof ReadableStream !== 'undefined' && body instanceof ReadableStream)
  );
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (
    response.status === 204 ||
    response.headers.get('content-length') === '0'
  ) {
    return undefined;
  }

  const contentType = (
    response.headers.get('content-type') ?? ''
  ).toLowerCase();
  if (
    contentType.includes('application/json') ||
    contentType.includes('+json')
  ) {
    const text = await response.text();
    if (!text) return undefined;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  return response.text();
}

/**
 * Typed wrapper around native `fetch` that preserves Next.js caching options,
 * auto-serializes JSON bodies, supports query params and timeouts, and throws
 * {@link ApiError} on non-2xx responses.
 *
 * @example
 * ```ts
 * const user = await request<User>('/api/users/1');
 * ```
 */
export async function request<T = unknown>(
  url: string,
  options: ApiRequestOptions & { method?: string } = {},
): Promise<T> {
  const {
    params,
    body,
    timeout,
    headers: initHeaders,
    signal,
    ...rest
  } = options;

  const targetUrl = buildUrl(url, params);
  const headers = new Headers(initHeaders);

  let resolvedBody: BodyInit | undefined;
  if (body !== undefined) {
    if (isRawBody(body)) {
      resolvedBody = body;
    } else {
      resolvedBody = JSON.stringify(body);
      if (!headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
    }
  }

  let controller: AbortController | undefined;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  let onExternalAbort: (() => void) | undefined;
  let resolvedSignal = signal ?? undefined;

  if (timeout !== undefined) {
    controller = new AbortController();
    resolvedSignal = controller.signal;

    if (signal) {
      if (signal.aborted) {
        controller.abort(signal.reason);
      } else {
        onExternalAbort = () => controller?.abort(signal.reason);
        signal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }

    timeoutId = setTimeout(
      () => {
        controller?.abort(
          new DOMException('Request timed out', 'TimeoutError'),
        );
      },
      Math.max(0, timeout),
    );
  }

  try {
    const response = await fetch(targetUrl, {
      ...rest,
      headers,
      body: resolvedBody,
      signal: resolvedSignal,
    });

    const data = await parseResponseBody(response);

    if (!response.ok) {
      throw new ApiError(
        response.status,
        response.statusText,
        data,
        response.url || targetUrl,
      );
    }

    return data as T;
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
    if (signal && onExternalAbort) {
      signal.removeEventListener('abort', onExternalAbort);
    }
  }
}

/**
 * Convenience HTTP methods built on {@link request}.
 *
 * @example
 * ```ts
 * const posts = await api.get<Post[]>('/api/posts', { params: { page: 1 } });
 * const created = await api.post<Post>('/api/posts', { title: 'Hello' });
 * ```
 */
export const api = {
  get: <T = unknown>(url: string, options?: Omit<ApiRequestOptions, 'body'>) =>
    request<T>(url, { ...options, method: 'GET' }),

  post: <T = unknown>(
    url: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'body'>,
  ) => request<T>(url, { ...options, method: 'POST', body }),

  put: <T = unknown>(
    url: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'body'>,
  ) => request<T>(url, { ...options, method: 'PUT', body }),

  patch: <T = unknown>(
    url: string,
    body?: unknown,
    options?: Omit<ApiRequestOptions, 'body'>,
  ) => request<T>(url, { ...options, method: 'PATCH', body }),

  delete: <T = unknown>(url: string, options?: ApiRequestOptions) =>
    request<T>(url, { ...options, method: 'DELETE' }),
};
