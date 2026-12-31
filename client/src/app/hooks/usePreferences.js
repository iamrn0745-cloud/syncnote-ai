import { createContext, useContext, useMemo, useSyncExternalStore } from 'react';
import { appearance, writing, parsePreferences, preferenceKey } from '../preferences.mjs';

const Preferences = createContext(null);
const listeners = new Set();
let memory;
function read() {
  if (memory !== undefined) return memory;
  try {
    return localStorage.getItem(preferenceKey);
  } catch {
    return null;
  }
}
function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}
function save(changes) {
  const next = JSON.stringify({ ...parsePreferences(read()), ...changes });
  try {
    localStorage.setItem(preferenceKey, next);
    memory = undefined;
  } catch {
    memory = next;
  }
  listeners.forEach((notify) => notify());
}

const lightQuery = '(prefers-color-scheme: light)';
function watchTheme(listener) {
  const media = window.matchMedia(lightQuery);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}

export function PreferencesProvider({ children }) {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const systemLight = useSyncExternalStore(watchTheme,
    () => window.matchMedia(lightQuery).matches, () => false);
  const value = useMemo(() => {
    const prefs = parsePreferences(raw);
    return {
      prefs,
      light: prefs.theme === 'Light' || (prefs.theme === 'System' && systemLight),
      change: (key, value) => save({ [key]: value }),
      reset: () => save({ ...appearance, ...writing }),
      temporary: memory !== undefined,
    };
  }, [raw, systemLight]);
  return <Preferences.Provider value={value}>{children}</Preferences.Provider>;
}

export default function usePreferences() {
  return useContext(Preferences);
}
