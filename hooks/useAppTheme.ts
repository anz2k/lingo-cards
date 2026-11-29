import { useColorScheme } from 'react-native';
import { darkColors, lightColors, ThemeColors, ThemePreference } from '../constants/theme';
import { useLingoStore } from '../store/useLingoStore';

export function useAppTheme(): {
  colors: ThemeColors;
  isDark: boolean;
  preference: ThemePreference;
} {
  const systemScheme = useColorScheme();
  const preference = useLingoStore((state) => state.themePreference);

  const isDark =
    preference === 'dark' || (preference === 'system' && systemScheme === 'dark');

  return {
    colors: isDark ? darkColors : lightColors,
    isDark,
    preference,
  };
}
