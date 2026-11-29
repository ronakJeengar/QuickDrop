import { API_RUNTIME_CONFIG } from '../../core/config/apiConfig';

let activeAuthToken: string | null = null;

export function setApiAuthToken(token: string | null): void {
  activeAuthToken = token ? token.trim() : null;
}

export function getApiAuthToken(): string | null {
  return activeAuthToken;
}

export class HttpClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, message: string, code = 'HTTP_ERROR') {
    super(message);
    this.name = 'HttpClientError';
    this.status = status;
    this.code = code;
  }
}

export interface HttpRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  baseUrl?: string;
}

/**
 * Shared fetch JSON helper with timeout cancellation and structured error mapping.
 */
export async function httpRequest<T>(
  path: string,
  options: HttpRequestOptions = {},
): Promise<T> {
  const root = (options.baseUrl ?? API_RUNTIME_CONFIG.baseUrl).replace(
    /\/+$/,
    '',
  );
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${root}${normalizedPath}`;
  const timeoutMs = options.timeoutMs ?? API_RUNTIME_CONFIG.timeoutMs;

  const hasAbortController = typeof AbortController !== 'undefined';
  const controller = hasAbortController ? new AbortController() : null;

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  if (controller) {
    timeoutId = setTimeout(() => {
      controller.abort();
    }, timeoutMs);
    const maybeNodeTimer = timeoutId as unknown as { unref?: () => void };
    maybeNodeTimer.unref?.();
  }

  try {
    const response = await fetch(url, {
      method: options.method ?? 'GET',
      headers: {
        Accept: 'application/json',
        ...(options.body !== undefined
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...(activeAuthToken
          ? { Authorization: `Bearer ${activeAuthToken}` }
          : {}),
        ...options.headers,
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller?.signal,
    });

    if (response.status === 204) {
      return undefined as T;
    }

    const rawText = await response.text();
    let parsed: Record<string, unknown> | null = null;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      const errorObj =
        parsed && typeof parsed.error === 'object' && parsed.error !== null
          ? (parsed.error as { message?: string; code?: string })
          : null;
      const msg =
        errorObj?.message ||
        (typeof parsed?.message === 'string' ? parsed.message : null) ||
        `Request failed with status ${response.status}`;
      throw new HttpClientError(
        response.status,
        msg,
        errorObj?.code ?? `HTTP_${response.status}`,
      );
    }

    return parsed as T;
  } catch (err) {
    if (err instanceof HttpClientError) {
      throw err;
    }
    const isAbort =
      err instanceof Error &&
      (err.name === 'AbortError' || err.message.includes('abort'));
    throw new HttpClientError(
      0,
      isAbort
        ? `Request timed out after ${timeoutMs}ms`
        : err instanceof Error
          ? err.message
          : 'Network error',
      isAbort ? 'TIMEOUT' : 'NETWORK_ERROR',
    );
  } finally {
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
    }
  }
}
