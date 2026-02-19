import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X, Check, ShieldOff, Zap, ChevronDown, ChevronUp } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTasks } from '@/providers/TaskProvider';
import { useTheme } from '@/hooks/useTheme';
import { GradientPicker } from '@/components/ColorPicker';
import { IconPicker } from '@/components/IconPicker';
import { TASK_GRADIENTS, CATEGORIES, DAY_LABELS } from '@/constants/colors';
import { TaskType, WeekDay, TaskGradient } from '@/types/task';

export default function AddTaskScreen() {
  const { addTask, settings } = useTasks();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [gradient, setGradient] = useState<TaskGradient>(TASK_GRADIENTS[0]);
  const [icon, setIcon] = useState('Flame');
  const [category, setCategory] = useState('');
  const [type, setType] = useState<TaskType>('positive');
  const [graceEnabled, setGraceEnabled] = useState(settings.defaultGraceEnabled);
  const [graceDays, setGraceDays] = useState(settings.defaultGraceDays);
  const [scheduleDays, setScheduleDays] = useState<WeekDay[]>([0, 1, 2, 3, 4, 5, 6]);
  const [goalDays, setGoalDays] = useState<string>('');
  const [initialStreak, setInitialStreak] = useState<string>('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const canSave = name.trim().length > 0;

  const toggleDay = useCallback((day: WeekDay) => {
    setScheduleDays((prev) => {
      if (prev.includes(day)) {
        if (prev.length <= 1) return prev;
        return prev.filter((d) => d !== day);
      }
      return [...prev, day].sort();
    });
  }, []);

  const handleSave = useCallback(() => {
    if (!canSave) return;

    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const parsedGoal = goalDays.trim() ? parseInt(goalDays, 10) : null;

    const parsedStreak = initialStreak.trim() ? parseInt(initialStreak, 10) : 0;

    addTask({
      name: name.trim(),
      gradient,
      icon,
      category,
      type,
      createdAt: new Date().toISOString(),
      graceEnabled,
      graceDaysAllowed: graceDays,
      reminderEnabled: false,
      reminderTime: '09:00',
      scheduleDays,
      goalDays: parsedGoal && parsedGoal > 0 ? parsedGoal : null,
      initialStreak: parsedStreak > 0 ? parsedStreak : undefined,
    });

    router.back();
  }, [canSave, name, gradient, icon, category, type, graceEnabled, graceDays, scheduleDays, goalDays, initialStreak, addTask, router]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
            <X size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>New Habit</Text>
          <TouchableOpacity
            onPress={handleSave}
            style={[styles.saveBtn, { backgroundColor: canSave ? gradient.colors[0] : colors.border }]}
            disabled={!canSave}
          >
            <Check size={18} color={canSave ? '#fff' : colors.textTertiary} strokeWidth={2.5} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.label, { color: colors.textSecondary }]}>NAME</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            placeholder="e.g. Morning workout"
            placeholderTextColor={colors.textTertiary}
            value={name}
            onChangeText={setName}
            autoFocus
            testID="task-name-input"
          />

          <Text style={[styles.label, { color: colors.textSecondary }]}>CURRENT STREAK</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            placeholder="Already on a streak? Enter days (optional)"
            placeholderTextColor={colors.textTertiary}
            value={initialStreak}
            onChangeText={setInitialStreak}
            keyboardType="number-pad"
            testID="initial-streak-input"
          />
          <Text style={[styles.hint, { color: colors.textTertiary }]}>
            Enter your streak count up to yesterday
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>COLOR</Text>
          <GradientPicker selected={gradient.id} onSelect={setGradient} />

          <Text style={[styles.label, { color: colors.textSecondary }]}>ICON</Text>
          <IconPicker selected={icon} onSelect={setIcon} accentColor={gradient.colors[0]} />

          <Text style={[styles.label, { color: colors.textSecondary, marginTop: 20 }]}>TYPE</Text>
          <View style={styles.typeRow}>
            <TouchableOpacity
              onPress={() => setType('positive')}
              style={[
                styles.typeOption,
                {
                  backgroundColor: type === 'positive' ? colors.success + '15' : colors.surface,
                  borderColor: type === 'positive' ? colors.success : colors.border,
                },
              ]}
            >
              <Zap size={18} color={type === 'positive' ? colors.success : colors.textTertiary} />
              <Text style={[styles.typeLabel, { color: type === 'positive' ? colors.success : colors.text }]}>
                Positive Habit
              </Text>
              <Text style={[styles.typeDesc, { color: colors.textTertiary }]}>Do something daily</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setType('avoidance')}
              style={[
                styles.typeOption,
                {
                  backgroundColor: type === 'avoidance' ? colors.danger + '15' : colors.surface,
                  borderColor: type === 'avoidance' ? colors.danger : colors.border,
                },
              ]}
            >
              <ShieldOff size={18} color={type === 'avoidance' ? colors.danger : colors.textTertiary} />
              <Text style={[styles.typeLabel, { color: type === 'avoidance' ? colors.danger : colors.text }]}>
                Avoidance
              </Text>
              <Text style={[styles.typeDesc, { color: colors.textTertiary }]}>Avoid something</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.label, { color: colors.textSecondary }]}>SCHEDULE</Text>
          <View style={styles.daysRow}>
            {DAY_LABELS.map((label, idx) => {
              const day = idx as WeekDay;
              const active = scheduleDays.includes(day);
              return (
                <TouchableOpacity
                  key={label}
                  onPress={() => toggleDay(day)}
                  style={[
                    styles.dayChip,
                    {
                      backgroundColor: active ? gradient.colors[0] + '20' : colors.surface,
                      borderColor: active ? gradient.colors[0] : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayChipText,
                      { color: active ? gradient.colors[0] : colors.textTertiary },
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={[styles.hint, { color: colors.textTertiary }]}>
            {scheduleDays.length === 7 ? 'Every day' : `${scheduleDays.length} days per week`}
          </Text>

          <Text style={[styles.label, { color: colors.textSecondary }]}>CATEGORY</Text>
          <View style={styles.categoryGrid}>
            <TouchableOpacity
              onPress={() => setCategory('')}
              style={[
                styles.categoryChip,
                {
                  backgroundColor: category === '' ? gradient.colors[0] + '15' : colors.surface,
                  borderColor: category === '' ? gradient.colors[0] : colors.border,
                },
              ]}
            >
              <Text style={[styles.categoryText, { color: category === '' ? gradient.colors[0] : colors.text }]}>
                None
              </Text>
            </TouchableOpacity>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: category === cat ? gradient.colors[0] + '15' : colors.surface,
                    borderColor: category === cat ? gradient.colors[0] : colors.border,
                  },
                ]}
              >
                <Text style={[styles.categoryText, { color: category === cat ? gradient.colors[0] : colors.text }]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            onPress={() => setShowAdvanced(!showAdvanced)}
            style={styles.advancedToggle}
          >
            <Text style={[styles.advancedToggleText, { color: gradient.colors[0] }]}>
              {showAdvanced ? 'Hide Advanced' : 'Advanced Options'}
            </Text>
            {showAdvanced ? (
              <ChevronUp size={16} color={gradient.colors[0]} />
            ) : (
              <ChevronDown size={16} color={gradient.colors[0]} />
            )}
          </TouchableOpacity>

          {showAdvanced && (
            <View style={[styles.advancedCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.advancedRow}>
                <View style={styles.advancedInfo}>
                  <Text style={[styles.advancedLabel, { color: colors.text }]}>Grace / Freeze Days</Text>
                  <Text style={[styles.advancedDesc, { color: colors.textTertiary }]}>
                    Allow missing a day without resetting streak
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setGraceEnabled(!graceEnabled)}
                  style={[
                    styles.toggleBtn,
                    { backgroundColor: graceEnabled ? gradient.colors[0] : colors.border },
                  ]}
                >
                  <Text style={[styles.toggleBtnText, { color: graceEnabled ? '#fff' : colors.textTertiary }]}>
                    {graceEnabled ? 'ON' : 'OFF'}
                  </Text>
                </TouchableOpacity>
              </View>
              {graceEnabled && (
                <View style={styles.graceRow}>
                  <Text style={[styles.graceLabel, { color: colors.textSecondary }]}>Days allowed:</Text>
                  {[1, 2, 3].map((n) => (
                    <TouchableOpacity
                      key={n}
                      onPress={() => setGraceDays(n)}
                      style={[
                        styles.graceChip,
                        {
                          backgroundColor: graceDays === n ? gradient.colors[0] : colors.surfaceElevated,
                          borderColor: graceDays === n ? gradient.colors[0] : colors.border,
                        },
                      ]}
                    >
                      <Text style={[styles.graceChipText, { color: graceDays === n ? '#fff' : colors.text }]}>
                        {n}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <View style={[styles.separator, { backgroundColor: colors.border }]} />

              <View style={styles.advancedRow}>
                <View style={styles.advancedInfo}>
                  <Text style={[styles.advancedLabel, { color: colors.text }]}>Streak Goal</Text>
                  <Text style={[styles.advancedDesc, { color: colors.textTertiary }]}>
                    Auto-complete and archive after reaching goal
                  </Text>
                </View>
              </View>
              <TextInput
                style={[styles.goalInput, { backgroundColor: colors.surfaceElevated, borderColor: colors.border, color: colors.text }]}
                placeholder="e.g. 30 (leave empty for no goal)"
                placeholderTextColor={colors.textTertiary}
                value={goalDays}
                onChangeText={setGoalDays}
                keyboardType="number-pad"
                testID="goal-days-input"
              />
            </View>
          )}

          <View style={{ height: 60 }} />
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
  },
  saveBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '600' as const,
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 16,
    marginLeft: 2,
  },
  input: {
    fontSize: 16,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  typeOption: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    gap: 4,
  },
  typeLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    marginTop: 4,
  },
  typeDesc: {
    fontSize: 11,
  },
  daysRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dayChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  dayChipText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  hint: {
    fontSize: 12,
    marginTop: 6,
    marginLeft: 2,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '500' as const,
  },
  advancedToggle: {
    paddingVertical: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  advancedToggleText: {
    fontSize: 14,
    fontWeight: '600' as const,
  },
  advancedCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  advancedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  advancedInfo: {
    flex: 1,
    marginRight: 12,
  },
  advancedLabel: {
    fontSize: 15,
    fontWeight: '500' as const,
  },
  advancedDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  toggleBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
  },
  toggleBtnText: {
    fontSize: 12,
    fontWeight: '700' as const,
  },
  graceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  graceLabel: {
    fontSize: 13,
  },
  graceChip: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  graceChipText: {
    fontSize: 14,
    fontWeight: '600' as const,
  },
  separator: {
    height: 1,
  },
  goalInput: {
    fontSize: 15,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
});
