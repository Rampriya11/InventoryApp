import { NativeModules, Platform } from 'react-native';

const appConfig = require('../../app.json');

const API_PORT = 5000;
const ANDROID_SPECIAL_HOSTS = ['10.0.2.2', '10.0.3.2'];

const getConfiguredApiBaseUrl = () => {
  const configuredBaseUrl = appConfig?.extra?.API_BASE_URL;

  if (typeof configuredBaseUrl !== 'string' || !configuredBaseUrl.trim()) {
    return null;
  }

  return configuredBaseUrl.replace(/\/+$/, '');
};

const getConfiguredApiHost = () => {
  const configuredBaseUrl = getConfiguredApiBaseUrl();

  if (!configuredBaseUrl) {
    return null;
  }

  try {
    const match = configuredBaseUrl.match(/^https?:\/\/([^/:]+)/i);
    return match?.[1] ?? null;
  } catch (error) {
    console.warn('Unable to parse API_BASE_URL from app.json:', error);
    return null;
  }
};

const getDevServerHost = () => {
  const scriptURL = NativeModules.SourceCode?.scriptURL;

  if (!scriptURL) {
    return null;
  }

  try {
    const match = scriptURL.match(/^https?:\/\/([^/:]+)/i);
    return match?.[1] ?? null;
  } catch (error) {
    console.warn('Unable to parse Metro script URL for backend host detection:', error);
    return null;
  }
};

const getPlatformServerHost = () => {
  const serverHost = NativeModules.PlatformConstants?.ServerHost;

  if (!serverHost || typeof serverHost !== 'string') {
    return null;
  }

  return serverHost.split(':')[0] || null;
};

const buildApiBaseCandidates = () => {
  const devServerHost = getDevServerHost();
  const platformServerHost = getPlatformServerHost();
  const configuredBaseUrl = getConfiguredApiBaseUrl();
  const configuredHost = getConfiguredApiHost();
  const candidates: string[] = [];

  if (configuredBaseUrl) {
    candidates.push(configuredBaseUrl);
  }

  if (Platform.OS === 'android') {
    // `localhost` works when adb reverse is configured for a physical device.
    candidates.push(`http://localhost:${API_PORT}/api`);
    ANDROID_SPECIAL_HOSTS.forEach((host) => {
      candidates.push(`http://${host}:${API_PORT}/api`);
    });
  }

  if (devServerHost) {
    candidates.push(`http://${devServerHost}:${API_PORT}/api`);
  }

  if (platformServerHost) {
    candidates.push(`http://${platformServerHost}:${API_PORT}/api`);
  }

  if (configuredHost) {
    candidates.push(`http://${configuredHost}:${API_PORT}/api`);
  }

  if (Platform.OS !== 'android') {
    candidates.push(`http://localhost:${API_PORT}/api`);
  }

  return Array.from(new Set(candidates));
};

const API_BASE_CANDIDATES = buildApiBaseCandidates();

export const API_BASE_URL = API_BASE_CANDIDATES[0];

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

type ApiRequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
};

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}) {
  const { method = 'GET', body } = options;

  let lastNetworkError: unknown = null;

  for (const baseUrl of API_BASE_CANDIDATES) {
    try {
      const response = await fetch(`${baseUrl}${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });

      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Request failed');
      }

      return data as T;
    } catch (error) {
      const isNetworkError = error instanceof TypeError;

      if (!isNetworkError) {
        throw error;
      }

      lastNetworkError = error;
    }
  }

  const androidHelp =
    Platform.OS === 'android'
      ? ' Update `API_BASE_URL` in app.json to your laptop LAN IP (for example `http://192.168.1.10:5000/api`) or use `adb reverse tcp:5000 tcp:5000` on a USB-connected device.'
      : '';

  throw new Error(
    `Network request failed. Tried: ${API_BASE_CANDIDATES.join(', ')}. ${
      lastNetworkError instanceof Error ? lastNetworkError.message : ''
    }.${androidHelp}`.trim()
  );
}
