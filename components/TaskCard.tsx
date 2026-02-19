import React, { useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Flame, Shield, ShieldOff, Check, Target } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { Task } from '@/types/task';
import { isCompletedToday } from '@/utils/streaks';
import { useTheme } from '@/hooks/useTheme';
import { getIconComponent } from '@/components/IconPicker';
import { DAY_LABELS } from '@/constants/colors';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onPress: (id: string) => void;
}

function TaskCardInner({ task, onToggle, onPress }: TaskCardProps) {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const checkAnim = useRef(new Animated.Value(0)).current;
  const completed = isCompletedToday(task.completionDates);
  const TaskIcon = getIconComponent(task.icon);
  const primaryColor = task.gradient.colors[0];

  const handleToggle = useCallback(() => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 200,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(checkAnim, {
      toValue: completed ? 0 : 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    onToggle(task.id);
  }, [task.id, completed, onToggle]);

  const handlePress = useCallback(() => {
    onPress(task.id);
  }, [task.id, onPress]);

  const checkOpacity = checkAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const isWeeklySubset = task.scheduleDays.length < 7;
  const scheduleLabel = isWeeklySubset
    ? task.scheduleDays.map((d) => DAY_LABELS[d]).join(', ')
    : null;

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={handlePress}
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: completed ? primaryColor + '40' : colors.border,
          },
        ]}
        testID={`task-card-${task.id}`}
      >
        <View style={styles.gradientAccent}>
          <LinearGradient
            colors={task.gradient.colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.gradientStrip}
          />
        </View>
        <View style={styles.cardContent}>
          <View style={styles.leftSection}>
            <TouchableOpacity
              onPress={handleToggle}
              style={[
                styles.checkButton,
                {
                  borderColor: completed ? primaryColor : colors.textTertiary,
                  backgroundColor: completed ? primaryColor : 'transparent',
                },
              ]}
              testID={`task-toggle-${task.id}`}
            >
              {completed && (
                <Animated.View style={{ opacity: checkOpacity }}>
                  <Check size={14} color="#fff" strokeWidth={3} />
                </Animated.View>
              )}
            </TouchableOpacity>

            <View style={styles.taskInfo}>
              <View style={styles.nameRow}>
                {TaskIcon && (
                  <TaskIcon size={14} color={completed ? primaryColor : colors.textSecondary} />
                )}
                <Text
                  style={[
                    styles.taskName,
                    { color: colors.text },
                    completed && styles.taskNameCompleted,
                  ]}
                  numberOfLines={1}
                >
                  {task.name}
                </Text>
              </View>
              <View style={styles.metaRow}>
                {task.category ? (
                  <Text style={[styles.category, { color: colors.textTertiary }]}>
                    {task.category}
                  </Text>
                ) : null}
                {task.type === 'avoidance' && (
                  <View style={[styles.typeBadge, { backgroundColor: colors.danger + '20' }]}>
                    <ShieldOff size={10} color={colors.danger} />
                    <Text style={[styles.typeText, { color: colors.danger }]}>Avoid</Text>
                  </View>
                )}
                {scheduleLabel && (
                  <Text style={[styles.scheduleText, { color: colors.textTertiary }]}>
                    {scheduleLabel}
                  </Text>
                )}
              </View>
            </View>
          </View>

          <View style={styles.rightSection}>
            {task.goalDays !== null ? (
              <View style={styles.goalContainer}>
                <Target size={12} color={primaryColor} />
                <Text style={[styles.goalText, { color: primaryColor }]}>
                  {task.currentStreak}/{task.goalDays}
                </Text>
              </View>
            ) : task.currentStreak > 0 ? (
              <View style={styles.streakContainer}>
                <Flame size={16} color={primaryColor} />
                <Text style={[styles.streakCount, { color: primaryColor }]}>
                  {task.currentStreak}
                </Text>
              </View>
            ) : (
              <Text style={[styles.streakZero, { color: colors.textTertiary }]}>0</Text>
            )}
            {task.graceEnabled && (
              <Shield size={10} color={colors.textTertiary} />
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export const TaskCard = React.memo(TaskCardInner);

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  gradientAccent: {
    width: 4,
  },
  gradientStrip: {
    flex: 1,
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  checkButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  taskName: {
    fontSize: 16,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
    flex: 1,
  },
  taskNameCompleted: {
    opacity: 0.5,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  category: {
    fontSize: 12,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '600' as const,
  },
  scheduleText: {
    fontSize: 10,
  },
  rightSection: {
    alignItems: 'flex-end',
    gap: 4,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  streakCount: {
    fontSize: 18,
    fontWeight: '700' as const,
  },
  streakZero: {
    fontSize: 18,
    fontWeight: '700' as const,
  },
  goalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  goalText: {
    fontSize: 14,
    fontWeight: '700' as const,
  },
});
