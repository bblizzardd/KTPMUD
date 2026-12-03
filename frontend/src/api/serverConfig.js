// Quản lý địa chỉ Backend khi chạy trên ứng dụng Android (Capacitor).
// Trên Web vẫn trả chuỗi rỗng để gọi cùng origin (/api/v1 và /ws/alerts).

export const DEFAULT_NATIVE_SERVER = 'https://antam-test.onrender.com';

export const SERVER_PRESETS = [
  { label: 'Máy ảo (Local)', url: 'http://10.0.2.2:8080' },
  { label: 'Render Demo', url: 'https://antam-test.onrender.com' }
];

const SERVER_STORAGE_KEY = 'antam.v1.serverUrl';
const listeners = new Set();

export function isNativeApp() {
  return Boolean(typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.());
}

export function normalizeServerOrigin(raw) {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return '';
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Địa chỉ máy chủ phải bắt đầu bằng http:// hoặc https://');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Địa chỉ máy chủ phải bắt đầu bằng http:// hoặc https://');
  }
  return parsed.origin;
}

export function getServerOrigin() {
  if (!isNativeApp()) return '';
  let stored = '';
  try {
    stored = typeof localStorage !== 'undefined' ? localStorage.getItem(SERVER_STORAGE_KEY) || '' : '';
  } catch {
    stored = '';
  }
  const envOrigin = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_API_ORIGIN : '';
  const candidate = stored || envOrigin || DEFAULT_NATIVE_SERVER;
  try {
    return normalizeServerOrigin(candidate) || DEFAULT_NATIVE_SERVER;
  } catch {
    return DEFAULT_NATIVE_SERVER;
  }
}

export function setServerOrigin(raw) {
  const normalized = normalizeServerOrigin(raw);
  try {
    if (typeof localStorage !== 'undefined') {
      if (normalized) localStorage.setItem(SERVER_STORAGE_KEY, normalized);
      else localStorage.removeItem(SERVER_STORAGE_KEY);
    }
  } catch {
    // Bỏ qua nếu môi trường không cho lưu trữ cục bộ.
  }
  const effective = getServerOrigin();
  listeners.forEach((fn) => fn(effective));
  return effective;
}

export function onServerOriginChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getApiBase() {
  return `${getServerOrigin()}/api/v1`;
}

export function getWsUrl() {
  const origin = getServerOrigin();
  if (origin) return `${origin.replace(/^http/, 'ws')}/ws/alerts`;
  return `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws/alerts`;
}
