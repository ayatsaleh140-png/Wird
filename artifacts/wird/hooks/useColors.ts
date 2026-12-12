import colors from '@/constants/colors';
import { useThemeModeOptional } from '@/context/SettingsContext';

/**
 * Returns the design tokens for the active user-selected theme mode (light or dark).
 */
export function useColors() {
  const themeMode = useThemeModeOptional();
  const palette = themeMode === 'dark' ? colors.dark : colors.light;
  return { ...palette, radius: colors.radius };
}
