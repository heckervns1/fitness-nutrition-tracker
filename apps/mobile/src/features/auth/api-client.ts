import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const TOKEN_KEY = 'fittrack.session-token';
let sessionToken: string | null = null;

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
  }
}

const loopbackHosts = new Set(['127.0.0.1', 'localhost']);
const REQUEST_TIMEOUT_MS = 20_000;

export function getApiBaseUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/$/, '');
  // Ban web deploy chung origin voi API (Next.js phuc vu ca hai) -> goi duong dan tuong doi, cookie same-site.
  if (Platform.OS === 'web' && (configured === 'same-origin' || (!configured && typeof window !== 'undefined' && !loopbackHosts.has(window.location.hostname)))) {
    return '';
  }
  if (configured && configured !== 'same-origin') {
    // Web can mo bang localhost hoac 127.0.0.1. Dong bo hostname de cookie SameSite k bi mat sau reload.
    if (Platform.OS === 'web' && typeof window !== 'undefined' && loopbackHosts.has(window.location.hostname)) {
      try {
        const url = new URL(configured);
        if (loopbackHosts.has(url.hostname)) {
          url.hostname = window.location.hostname;
          return url.origin;
        }
      } catch {
        // Api request se hien loi ket noi ro rang neu env sai.
      }
    }
    return configured;
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined') return `${window.location.protocol}//${window.location.hostname}:3000`;
  return Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://127.0.0.1:3000';
}

export async function loadStoredToken() {
  if (Platform.OS === 'web') return null;
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setStoredToken(token: string | null) {
  sessionToken = token;
  if (Platform.OS === 'web') return;
  if (token) {
    await SecureStore.setItemAsync(TOKEN_KEY, token, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  } else {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }
}

export function setMemoryToken(token: string | null) {
  sessionToken = token;
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  headers.set('X-Client-Platform', Platform.OS);
  const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;
  if (init.body && !isFormData && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (sessionToken) headers.set('Authorization', `Bearer ${sessionToken}`);

  let response: Response;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, { ...init, headers, credentials: 'include', signal: init.signal ?? controller.signal });
  } catch {
    throw new ApiError(`Không kết nối được máy chủ${getApiBaseUrl() ? ` tại ${getApiBaseUrl()}` : ''}. Kiểm tra mạng rồi thử lại.`, 0);
  } finally {
    clearTimeout(timeout);
  }
  const body = response.status === 204 ? null : await response.json().catch(() => null) as { error?: string; code?: string } | null;
  if (!response.ok) throw new ApiError(body?.error ?? 'Yêu cầu không thành công.', response.status, body?.code);
  return body as T;
}
