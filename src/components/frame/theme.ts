import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark' | 'system';

const KEY = 'thaman-theme';
const listeners = new Set<() => void>();

function read(): Theme {
  try {
    const kept = localStorage.getItem(KEY);
    return kept === 'light' || kept === 'dark' ? kept : 'system';
  } catch {
    return 'system'; // no storage in some private windows
  }
}

function show(theme: Theme) {
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}

export function setTheme(theme: Theme) {
  try {
    if (theme === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    // The choice then holds until the page is loaded again.
  }
  show(theme);
  listeners.forEach((tell) => {
    tell();
  });
}

function subscribe(tell: () => void) {
  const device = matchMedia('(prefers-color-scheme: dark)');
  const follow = () => {
    show(read());
    tell();
  };
  listeners.add(tell);
  device.addEventListener('change', follow);
  return () => {
    listeners.delete(tell);
    device.removeEventListener('change', follow);
  };
}

/** What the visitor chose. The class on <html> is set before the first paint by a small script in the root. */
export const useTheme = (): Theme => useSyncExternalStore(subscribe, read, () => 'system');

const isDark = () => document.documentElement.classList.contains('dark');

/** Is the page dark now? For what cannot take its colours from the tokens, such as a map. */
export const useIsDark = (): boolean => useSyncExternalStore(subscribe, isDark, () => false);
