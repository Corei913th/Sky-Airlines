import { STORAGE_KEY_NAME } from '@/constants/app';

const prefix = `${STORAGE_KEY_NAME}-`;

function isBrowser() {
  return typeof window !== 'undefined';
}

export function getItem<T = string>(key: string): T | null {
  if (!isBrowser()) return null;
  const raw = window.localStorage.getItem(prefix + key);
  return raw === null ? null : (raw as T);
}

export function getJson<T = object>(key: string): T | null {
  if (!isBrowser()) return null;
  const raw = window.localStorage.getItem(prefix + key);
  if (!raw) return null;
  return JSON.parse(raw) as T;
}

export function setItem(key: string, value: string) {
  if (!isBrowser()) return;
  window.localStorage.setItem(prefix + key, value);
}

export function setJson(key: string, value: unknown) {
  if (!isBrowser()) return;
  window.localStorage.setItem(prefix + key, JSON.stringify(value));
}

export function removeItem(key: string) {
  if (!isBrowser()) return;
  window.localStorage.removeItem(prefix + key);
}
