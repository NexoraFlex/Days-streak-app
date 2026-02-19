import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BarChart3,
  TrendingUp,
  Award,
  Moon,
  Sun,
  Smartphone,
  Shield,
  Trash2,
  ChevronRight,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTasks } from '@/providers/TaskProvider';
import { useTheme } from '@/hooks/useTheme';

export default function SettingsScreen() {
  const { settings, updateSettings, tasks } = useTasks();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const handleClearData = useCallback(() => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your habits and progress. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('days_streak_tasks');
            await AsyncStorage.removeItem('days_streak_settings');
            if (Platform.OS !== 'web') {
              Alert.alert('Done', 'All data cleared. Restart the app.');
            }
          },
        },
      ]
    );
  }, []);

  const themeOptions: Array<{ value: 'light' | 'dark' | 'system'; label: string; icon: React.ReactNode }> = [
    { value: 'light', label: 'Light', icon: <Sun size={16} color={colors.text} /> },
    { value: 'dark', label: 'Dark', icon: <Moon size={16} color={colors.text} /> },
    { value: 'system', label: 'Auto', icon: <Smartphone size={16} color={colors.text} /> },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>APPEARANCE</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.themeRow}>
            {themeOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                onPress={() => updateSettings({ theme: option.value })}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor: settings.theme === option.value ? colors.accent + '20' : 'transparent',
                    borderColor: settings.theme === option.value ? colors.accent : colors.border,
                  },
                ]}
              >
                {option.icon}
                <Text style={[
                  styles.themeLabel,
                  { color: settings.theme === option.value ? colors.accent : colors.text },
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>FEATURES</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <BarChart3 size={18} color={colors.accent} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>Statistics Dashboard</Text>
            </View>
            <Switch
              value={settings.statsEnabled}
              onValueChange={(v) => updateSettings({ statsEnabled: v })}
              trackColor={{ false: colors.border, true: colors.accent + '60' }}
              thumbColor={settings.statsEnabled ? colors.accent : colors.textTertiary}
            />
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <TrendingUp size={18} color={colors.success} />
              <Text style={[styles.settingLabel, { color: colors.text }]}>Weekly & Monthly Analytics</Text>
            </View>
            <Switch
              value={settings.analyticsEnabled}
              onValueChange={(v) => updateSettings({ analyticsEnabled: v })}
              trackColor={{ false: colors.border, true: colors.success + '60' }}
              thumbColor={settings.analyticsEnabled ? colors.success : colors.textTertiary}
            />
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Award size={18} color="#8B5CF6" />
              <Text style={[styles.settingLabel, { color: colors.text }]}>Achievement Badges</Text>
            </View>
            <Switch
              value={settings.achievementsEnabled}
              onValueChange={(v) => updateSettings({ achievementsEnabled: v })}
              trackColor={{ false: colors.border, true: '#8B5CF6' + '60' }}
              thumbColor={settings.achievementsEnabled ? '#8B5CF6' : colors.textTertiary}
            />
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>DEFAULTS</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Shield size={18} color={colors.accent} />
              <View>
                <Text style={[styles.settingLabel, { color: colors.text }]}>Grace Days (Default)</Text>
                <Text style={[styles.settingDesc, { color: colors.textTertiary }]}>
                  Allow {settings.defaultGraceDays} missed day{settings.defaultGraceDays !== 1 ? 's' : ''} for new tasks
                </Text>
              </View>
            </View>
            <Switch
              value={settings.defaultGraceEnabled}
              onValueChange={(v) => updateSettings({ defaultGraceEnabled: v })}
              trackColor={{ false: colors.border, true: colors.accent + '60' }}
              thumbColor={settings.defaultGraceEnabled ? colors.accent : colors.textTertiary}
            />
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>DATA</Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Total Habits</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>{tasks.length}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Storage</Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>Local only</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <TouchableOpacity onPress={handleClearData} style={styles.dangerRow}>
            <Trash2 size={18} color={colors.danger} />
            <Text style={[styles.dangerText, { color: colors.danger }]}>Clear All Data</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.footerText, { color: colors.textTertiary }]}>
          Days Streak v1.0{'\n'}All data stored locally on your device.
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800' as const,
    letterSpacing: -0.5,
  },
  content: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600' as const,
    letterSpacing: 0.8,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  themeRow: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
  },
  themeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500' as const,
  },
  settingDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 0.5,
    marginLeft: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  infoLabel: {
    fontSize: 15,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '500' as const,
  },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  dangerText: {
    fontSize: 15,
    fontWeight: '500' as const,
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 30,
    lineHeight: 18,
  },
});
