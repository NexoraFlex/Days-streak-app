import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/colors';
import { useTasks } from '@/providers/TaskProvider';

export function useTheme() {
  const systemScheme = useColorScheme();
  const { settings } = useTasks();

  const isDark = useMemo(() => {
    if (settings.theme === 'system') return systemScheme === 'dark';
    return settings.theme === 'dark';
  }, [settings.theme, systemScheme]);

  const colors = isDark ? Colors.dark : Colors.light;

  return { isDark, colors };
}
