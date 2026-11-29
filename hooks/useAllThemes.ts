import { useState, useEffect, useCallback } from 'react';
import { Theme } from '../types';
import { THEMES } from '../themes';
import { getThemes } from '../services/db';

interface UseAllThemesResult {
  /** All themes: DB custom themes first, then built-in THEMES. UI-ready to display. */
  allThemes: Theme[];
  /** Resolve a theme by ID. Falls back to THEMES[0] if not found anywhere. */
  resolveTheme: (id: string) => Theme;
  /** Call this after saving a new custom theme to trigger a re-fetch. */
  refreshThemes: () => void;
  isLoading: boolean;
}

/**
 * Single source of truth for ALL themes (built-in + DB-saved custom).
 * Components should use this instead of importing THEMES directly.
 */
export const useAllThemes = (): UseAllThemesResult => {
  const [customThemes, setCustomThemes] = useState<Theme[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    getThemes()
      .then((saved) => {
        if (!cancelled) {
          // Filter out any saved themes whose ID matches a built-in (avoid duplication)
          const builtInIds = new Set(THEMES.map((t) => t.id));
          setCustomThemes(saved.filter((t) => !builtInIds.has(t.id)));
        }
      })
      .catch((err) => {
        console.error('useAllThemes: failed to load custom themes from DB', err);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => { cancelled = true; };
  }, [refreshKey]);

  const allThemes = [...customThemes, ...THEMES];

  const resolveTheme = useCallback(
    (id: string): Theme => {
      return allThemes.find((t) => t.id === id) ?? THEMES[0];
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [customThemes]
  );

  const refreshThemes = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  return { allThemes, resolveTheme, refreshThemes, isLoading };
};
