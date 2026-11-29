import { Platform } from 'react-native';

export type ApiDataMode = 'static_mock' | 'remote_http';

export type ApiSyncStatus = 'idle' | 'syncing' | 'live' | 'fallback';

export interface ApiRuntimeConfig {
  baseUrl: string;
  mode: ApiDataMode;
  timeoutMs: number;
}

export function getDefaultBackendBaseUrl(): string {
  // Android emulators route host loopback traffic via 10.0.2.2
  return Platform.OS === 'android'
    ? 'http://10.0.2.2:4000'
    : 'http://127.0.0.1:4000';
}

const isTestEnvironment =
  typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';

/**
 * Central API configuration.
 * Defaults to live Node/PostgreSQL backend in app runtime (with seamless mock fallback)
 * and keeps Jest tests fast/hermetic in `'static_mock'` unless explicitly switched.
 */
export const API_RUNTIME_CONFIG: ApiRuntimeConfig = {
  baseUrl: getDefaultBackendBaseUrl(),
  mode: isTestEnvironment ? 'static_mock' : 'remote_http',
  timeoutMs: 6000,
};

export function configureApiRuntime(patch: Partial<ApiRuntimeConfig>): void {
  if (typeof patch.baseUrl === 'string' && patch.baseUrl.trim()) {
    API_RUNTIME_CONFIG.baseUrl = patch.baseUrl.trim().replace(/\/+$/, '');
  }
  if (patch.mode) {
    API_RUNTIME_CONFIG.mode = patch.mode;
  }
  if (typeof patch.timeoutMs === 'number' && patch.timeoutMs > 0) {
    API_RUNTIME_CONFIG.timeoutMs = patch.timeoutMs;
  }
}
