import { useCallback, useEffect, useRef, useState } from 'react';

const PREFIX = 'gitaclarity.v2.';

/**
 * Small localStorage-backed state hook. Safe when storage is unavailable
 * (private mode, quota errors) — falls back to in-memory state.
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const storageKey = PREFIX + key;
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initial;
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });

  const initialRef = useRef(initial);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      /* ignore quota / privacy errors */
    }
  }, [storageKey, value]);

  const reset = useCallback(() => {
    setValue(initialRef.current);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  return [value, setValue, reset] as const;
}