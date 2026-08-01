import { DEFAULT_PREFERENCES, usePreferencesStore } from '~/store';
import { isDarkTheme, isLightTheme } from '~/utils';

import { useMemo } from 'react';

export function usePreferences() {
  const preferences = usePreferencesStore();
  const { theme } = preferences;

  // Whether it's the default user preference settings
  const isDefault = useMemo(() => {
    return Object.entries(DEFAULT_PREFERENCES).every(([key, value]) => {
      return preferences[key as keyof typeof preferences] === value;
    });
  }, [preferences]);

  return {
    ...preferences,
    isDefault,
    isDark: isDarkTheme(theme),
    isLight: isLightTheme(theme),
  };
}
