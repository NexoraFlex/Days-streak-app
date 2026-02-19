import React, { useEffect, useState, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import createContextHook from '@nkzw/create-context-hook';
import { Task, AppSettings, DEFAULT_SETTINGS, WeekDay, TaskGradient } from '@/types/task';
import { TASK_GRADIENTS } from '@/constants/colors';
import {
  calculateCurrentStreak,
  calculateLongestStreak,
  isCompletedToday,
  getTodayString,
  generateId,
  formatDateString,
} from '@/utils/streaks';

const TASKS_KEY = 'days_streak_tasks';
const SETTINGS_KEY = 'days_streak_settings';

function migrateTask(t: any): Task {
  if (t.gradient && t.icon) return t as Task;

  const gradient: TaskGradient = t.gradient ?? TASK_GRADIENTS.find(g => g.colors[0] === t.color) ?? TASK_GRADIENTS[0];
  return {
    ...t,
    gradient,
    icon: t.icon ?? 'Flame',
    scheduleDays: t.scheduleDays ?? [0, 1, 2, 3, 4, 5, 6],
    goalDays: t.goalDays ?? null,
    completedGoal: t.completedGoal ?? false,
  };
}

export const [TaskProvider, useTasks] = createContextHook(() => {
  const queryClient = useQueryClient();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  const tasksQuery = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(TASKS_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored) as any[];
      return parsed.map(migrateTask);
    },
  });

  const settingsQuery = useQuery({
    queryKey: ['settings'],
    queryFn: async () => {
      const stored = await AsyncStorage.getItem(SETTINGS_KEY);
      return stored ? (JSON.parse(stored) as AppSettings) : DEFAULT_SETTINGS;
    },
  });

  useEffect(() => {
    if (tasksQuery.data) {
      setTasks(tasksQuery.data);
    }
  }, [tasksQuery.data]);

  useEffect(() => {
    if (settingsQuery.data) {
      setSettings(settingsQuery.data);
    }
  }, [settingsQuery.data]);

  const syncTasks = useMutation({
    mutationFn: async (updated: Task[]) => {
      await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(updated));
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  const syncSettings = useMutation({
    mutationFn: async (updated: AppSettings) => {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
  });

  const addTask = useCallback((task: Omit<Task, 'id' | 'completionDates' | 'currentStreak' | 'longestStreak' | 'graceDaysUsed' | 'archived' | 'completedGoal'> & { initialStreak?: number }) => {
    const { initialStreak, ...taskData } = task;
    const backfilledDates: string[] = [];
    if (initialStreak && initialStreak > 0) {
      for (let i = 1; i <= initialStreak; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        backfilledDates.push(formatDateString(d));
      }
    }
    const newTask: Task = {
      ...taskData,
      id: generateId(),
      completionDates: backfilledDates,
      currentStreak: initialStreak ?? 0,
      longestStreak: initialStreak ?? 0,
      graceDaysUsed: 0,
      archived: false,
      completedGoal: false,
    };
    const updated = [...tasks, newTask];
    setTasks(updated);
    syncTasks.mutate(updated);
    return newTask;
  }, [tasks]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    const updated = tasks.map((t) => (t.id === id ? { ...t, ...updates } : t));
    setTasks(updated);
    syncTasks.mutate(updated);
  }, [tasks]);

  const deleteTask = useCallback((id: string) => {
    const updated = tasks.filter((t) => t.id !== id);
    setTasks(updated);
    syncTasks.mutate(updated);
  }, [tasks]);

  const toggleCompletion = useCallback((id: string) => {
    const today = getTodayString();
    const updated = tasks.map((t) => {
      if (t.id !== id) return t;

      let newDates: string[];
      if (t.completionDates.includes(today)) {
        newDates = t.completionDates.filter((d) => d !== today);
      } else {
        newDates = [...t.completionDates, today];
      }

      const { streak, graceDaysUsed } = calculateCurrentStreak(
        newDates,
        t.graceEnabled,
        t.graceDaysAllowed
      );
      const longest = calculateLongestStreak(
        newDates,
        t.graceEnabled,
        t.graceDaysAllowed
      );

      const newLongest = Math.max(t.longestStreak, longest);
      const reachedGoal = t.goalDays !== null && streak >= t.goalDays && !t.completedGoal;

      return {
        ...t,
        completionDates: newDates,
        currentStreak: streak,
        longestStreak: newLongest,
        graceDaysUsed,
        completedGoal: reachedGoal ? true : t.completedGoal,
        archived: reachedGoal ? true : t.archived,
      };
    });
    setTasks(updated);
    syncTasks.mutate(updated);
  }, [tasks]);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    const updated = { ...settings, ...updates };
    setSettings(updated);
    syncSettings.mutate(updated);
  }, [settings]);

  const activeTasks = useMemo(() => tasks.filter((t) => !t.archived), [tasks]);
  const completedGoalTasks = useMemo(() => tasks.filter((t) => t.completedGoal), [tasks]);

  const todayDayOfWeek = new Date().getDay() as WeekDay;
  const todaysTasks = useMemo(
    () => activeTasks.filter((t) => t.scheduleDays.includes(todayDayOfWeek)),
    [activeTasks, todayDayOfWeek]
  );

  const completedTodayCount = useMemo(
    () => todaysTasks.filter((t) => isCompletedToday(t.completionDates)).length,
    [todaysTasks]
  );

  return {
    tasks,
    activeTasks,
    todaysTasks,
    completedGoalTasks,
    settings,
    isLoading: tasksQuery.isLoading || settingsQuery.isLoading,
    completedTodayCount,
    addTask,
    updateTask,
    deleteTask,
    toggleCompletion,
    updateSettings,
  };
});
