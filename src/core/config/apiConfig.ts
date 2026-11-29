import { Platform } from 'react-native';

export type ApiDataMode = 'remote_http';

export type ApiSyncStatus = 'idle' | 'syncing' | 'live' | 'error';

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

/**
 * Central API configuration.
 * All storefront data loads directly from PostgreSQL via the Node/Express REST API.
 */
export const API_RUNTIME_CONFIG: ApiRuntimeConfig = {
  baseUrl: getDefaultBackendBaseUrl(),
  mode: 'remote_http',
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
