import { useEffect, useState } from 'react';
import { ThemePreference } from '../types';

const STORAGE_KEY = 'theravada-theme';

function readStoredPreference(): ThemePreference {
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : 'auto';
  } catch {
    return 'auto';
  }
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(() =>
    readStoredPreference()
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = (pref: ThemePreference) => {
      const isDark =
        pref === 'dark' || (pref === 'auto' && media.matches);
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    };

    apply(preference);

    const onMediaChange = () => {
      if (preference === 'auto') apply('auto');
    };
    media.addEventListener('change', onMediaChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) {
        const next = readStoredPreference();
        setPreference(next);
        apply(next);
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      media.removeEventListener('change', onMediaChange);
      window.removeEventListener('storage', onStorage);
    };
  }, [preference]);

  const updatePreference = (next: ThemePreference) => {
    setPreference(next);
    try {
      if (next === 'auto') {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, next);
      }
    } catch {
      // Preference still updates for active session
    }
  };

  return { preference, updatePreference };
}
