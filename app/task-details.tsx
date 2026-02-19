import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  Flame,
  Trophy,
  Calendar,
  Edit3,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Check,
  Shield,
  ShieldOff,
  Zap,
  Target,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTasks } from '@/providers/TaskProvider';
import { useTheme } from '@/hooks/useTheme';
import { CalendarHeatmap } from '@/components/CalendarHeatmap';
import { ProgressRing } from '@/components/ProgressRing';
import { getIconComponent } from '@/components/IconPicker';
import { isCompletedToday, getCompletionRate } from '@/utils/streaks';
import { DAY_LABELS } from '@/constants/colors';

export default function TaskDetailScreen() {
  const { tasks, toggleCompletion, deleteTask } = useTasks();
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const task = useMemo(() => tasks.find((t) => t.id === id), [tasks, id]);

  const now = new Date();
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const [calYear, setCalYear] = useState(now.getFullYear());

  const completed = task ? isCompletedToday(task.completionDates) : false;
  const weeklyRate = task ? getCompletionRate(task.completionDates, 7) : 0;
  const monthlyRate = task ? getCompletionRate(task.completionDates, 30) : 0;
  const TaskIcon = task ? getIconComponent(task.icon) : null;
  const primaryColor = task?.gradient.colors[0] ?? '#F59E0B';

  const handleToggle = useCallback(() => {
    if (!id) return;
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    toggleCompletion(id);
  }, [id, toggleCompletion]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      'Delete Habit',
      'This will permanently delete this habit and all its progress.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (id) deleteTask(id);
            router.back();
          },
        },
      ]
    );
  }, [id, deleteTask, router]);

  const handleEdit = useCallback(() => {
    if (!id) return;
    router.push({ pathname: '/edit-task' as any, params: { id } });
  }, [id, router]);

  const goToPrevMonth = useCallback(() => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  }, [calMonth]);

  const goToNextMonth = useCallback(() => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  }, [calMonth]);

  if (!task) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft size={22} color={colors.text} />
          </TouchableOpacity>
        </View>
        <Text style={[styles.errorText, { color: colors.textSecondary }]}>Task not found</Text>
      </View>
    );
  }

  const goalProgress = task.goalDays !== null
    ? Math.min(Math.round((task.currentStreak / task.goalDays) * 100), 100)
    : null;

  const isWeeklySubset = task.scheduleDays.length < 7;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleEdit} style={styles.actionBtn}>
            <Edit3 size={18} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.actionBtn}>
            <Trash2 size={18} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.taskHeader}>
          <LinearGradient
            colors={task.gradient.colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconCircle}
          >
            {TaskIcon && <TaskIcon size={22} color="#fff" />}
          </LinearGradient>
          <View style={styles.taskHeaderInfo}>
            <Text style={[styles.taskName, { color: colors.text }]}>{task.name}</Text>
            <View style={styles.badgeRow}>
              {task.category ? (
                <View style={[styles.badge, { backgroundColor: colors.surfaceElevated }]}>
                  <Text style={[styles.badgeText, { color: colors.textSecondary }]}>{task.category}</Text>
                </View>
              ) : null}
              <View style={[styles.badge, { backgroundColor: task.type === 'avoidance' ? colors.danger + '15' : colors.success + '15' }]}>
                {task.type === 'avoidance' ? (
                  <ShieldOff size={10} color={colors.danger} />
                ) : (
                  <Zap size={10} color={colors.success} />
                )}
                <Text style={[styles.badgeText, { color: task.type === 'avoidance' ? colors.danger : colors.success }]}>
                  {task.type === 'avoidance' ? 'Avoidance' : 'Positive'}
                </Text>
              </View>
              {task.graceEnabled && (
                <View style={[styles.badge, { backgroundColor: primaryColor + '15' }]}>
                  <Shield size={10} color={primaryColor} />
                  <Text style={[styles.badgeText, { color: primaryColor }]}>{task.graceDaysAllowed}d grace</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {isWeeklySubset && (
          <View style={[styles.scheduleCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.scheduleTitle, { color: colors.textSecondary }]}>SCHEDULE</Text>
            <View style={styles.scheduleDays}>
              {DAY_LABELS.map((label, idx) => {
                const active = task.scheduleDays.includes(idx as any);
                return (
                  <View
                    key={label}
                    style={[
                      styles.scheduleDayDot,
                      {
                        backgroundColor: active ? primaryColor + '20' : colors.surfaceElevated,
                        borderColor: active ? primaryColor : 'transparent',
                      },
                    ]}
                  >
                    <Text style={[styles.scheduleDayText, { color: active ? primaryColor : colors.textTertiary }]}>
                      {label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {goalProgress !== null && (
          <View style={[styles.goalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.goalHeader}>
              <Target size={16} color={primaryColor} />
              <Text style={[styles.goalTitle, { color: colors.text }]}>
                Goal: {task.goalDays} day streak
              </Text>
            </View>
            <View style={[styles.goalBarBg, { backgroundColor: colors.surfaceElevated }]}>
              <LinearGradient
                colors={task.gradient.colors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.goalBarFill, { width: `${goalProgress}%` }]}
              />
            </View>
            <Text style={[styles.goalLabel, { color: colors.textSecondary }]}>
              {task.currentStreak} / {task.goalDays} days ({goalProgress}%)
            </Text>
          </View>
        )}

        <TouchableOpacity
          onPress={handleToggle}
          activeOpacity={0.8}
          style={[
            styles.checkInBtn,
            completed
              ? { backgroundColor: primaryColor + '15', borderColor: primaryColor, borderWidth: 1.5 }
              : { borderWidth: 0 },
          ]}
          testID="task-detail-toggle"
        >
          {!completed && (
            <LinearGradient
              colors={task.gradient.colors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          )}
          <View style={styles.checkInInner}>
            {completed ? (
              <>
                <Check size={20} color={primaryColor} strokeWidth={2.5} />
                <Text style={[styles.checkInText, { color: primaryColor }]}>Completed today</Text>
              </>
            ) : (
              <>
                <Check size={20} color="#fff" strokeWidth={2.5} />
                <Text style={[styles.checkInText, { color: '#fff' }]}>
                  {task.type === 'avoidance' ? 'Mark as avoided' : 'Check in for today'}
                </Text>
              </>
            )}
          </View>
        </TouchableOpacity>

        <View style={styles.statsGrid}>
          <View style={[styles.statBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Flame size={20} color={primaryColor} />
            <Text style={[styles.statBoxValue, { color: colors.text }]}>{task.currentStreak}</Text>
            <Text style={[styles.statBoxLabel, { color: colors.textSecondary }]}>Current</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Trophy size={20} color="#F59E0B" />
            <Text style={[styles.statBoxValue, { color: colors.text }]}>{task.longestStreak}</Text>
            <Text style={[styles.statBoxLabel, { color: colors.textSecondary }]}>Longest</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Calendar size={20} color={colors.success} />
            <Text style={[styles.statBoxValue, { color: colors.text }]}>{task.completionDates.length}</Text>
            <Text style={[styles.statBoxLabel, { color: colors.textSecondary }]}>Total</Text>
          </View>
        </View>

        <View style={styles.ratesRow}>
          <View style={[styles.rateCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.rateLabel, { color: colors.textSecondary }]}>7-day rate</Text>
            <ProgressRing progress={weeklyRate} size={56} strokeWidth={5} color={primaryColor}>
              <Text style={[styles.rateVal, { color: primaryColor }]}>{weeklyRate}%</Text>
            </ProgressRing>
          </View>
          <View style={[styles.rateCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.rateLabel, { color: colors.textSecondary }]}>30-day rate</Text>
            <ProgressRing progress={monthlyRate} size={56} strokeWidth={5} color={colors.success}>
              <Text style={[styles.rateVal, { color: colors.success }]}>{monthlyRate}%</Text>
            </ProgressRing>
          </View>
        </View>

        <View style={[styles.calendarCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.calendarNav}>
            <TouchableOpacity onPress={goToPrevMonth}>
              <ChevronLeft size={20} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity onPress={goToNextMonth}>
              <ChevronRight size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
          <CalendarHeatmap
            completionDates={task.completionDates}
            color={primaryColor}
            year={calYear}
            month={calMonth}
          />
        </View>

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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  backBtn: {
    padding: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    padding: 4,
  },
  content: {
    paddingHorizontal: 20,
  },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskHeaderInfo: {
    flex: 1,
  },
  taskName: {
    fontSize: 24,
    fontWeight: '800' as const,
    letterSpacing: -0.3,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '500' as const,
  },
  scheduleCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 14,
  },
  scheduleTitle: {
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  scheduleDays: {
    flexDirection: 'row',
    gap: 6,
  },
  scheduleDayDot: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  scheduleDayText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  goalCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
    gap: 10,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  goalTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
  },
  goalBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  goalBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  goalLabel: {
    fontSize: 12,
  },
  checkInBtn: {
    borderRadius: 14,
    marginBottom: 18,
    overflow: 'hidden',
  },
  checkInInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  checkInText: {
    fontSize: 16,
    fontWeight: '700' as const,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6,
  },
  statBoxValue: {
    fontSize: 22,
    fontWeight: '800' as const,
  },
  statBoxLabel: {
    fontSize: 11,
  },
  ratesRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  rateCard: {
    flex: 1,
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  rateLabel: {
    fontSize: 12,
  },
  rateVal: {
    fontSize: 11,
    fontWeight: '700' as const,
  },
  calendarCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  calendarNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  errorText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
});
