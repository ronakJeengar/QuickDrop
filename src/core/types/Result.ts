import { AppError } from '../errors/AppError';

export type DataSourceOrigin = 'static_mock' | 'backend_api';

export interface ResponseMeta {
  source: DataSourceOrigin;
  timestamp: string;
}

export type Result<T, E = AppError> =
  | { ok: true; data: T; meta: ResponseMeta }
  | { ok: false; error: E; meta: ResponseMeta };

export type AsyncResult<T, E = AppError> = Promise<Result<T, E>>;

export function okResult<T>(
  data: T,
  source: DataSourceOrigin = 'static_mock',
): Result<T, never> {
  return {
    ok: true,
    data,
    meta: {
      source,
      timestamp: new Date().toISOString(),
    },
  };
}

export function errResult<E = AppError>(
  error: E,
  source: DataSourceOrigin = 'static_mock',
): Result<never, E> {
  return {
    ok: false,
    error,
    meta: {
      source,
      timestamp: new Date().toISOString(),
    },
  };
}
