export type ApiDataMode = 'static_mock' | 'remote_http';

export interface ApiRuntimeConfig {
  baseUrl: string;
  mode: ApiDataMode;
  timeoutMs: number;
}

/**
 * Central API configuration.
 * Switch `mode` to `'remote_http'` and inject HTTP transport when connecting a live backend.
 */
export const API_RUNTIME_CONFIG: ApiRuntimeConfig = {
  baseUrl: 'https://api.quickdrop.local/v1',
  mode: 'static_mock',
  timeoutMs: 10000,
};
