import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { getDaysInMonth, getWeekday, formatDateString } from '@/utils/streaks';

interface CalendarHeatmapProps {
  completionDates: string[];
  color: string;
  year: number;
  month: number;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function CalendarHeatmapInner({ completionDates, color, year, month }: CalendarHeatmapProps) {
  const { colors } = useTheme();
  const dateSet = useMemo(() => new Set(completionDates), [completionDates]);

  const daysInMonth = getDaysInMonth(year, month);
  const firstWeekday = getWeekday(year, month, 1);
  const today = formatDateString(new Date());

  const monthName = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const cells = useMemo(() => {
    const result: Array<{ day: number; dateStr: string; completed: boolean; isToday: boolean } | null> = [];
    for (let i = 0; i < firstWeekday; i++) {
      result.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      result.push({
        day: d,
        dateStr,
        completed: dateSet.has(dateStr),
        isToday: dateStr === today,
      });
    }
    return result;
  }, [year, month, daysInMonth, firstWeekday, dateSet, today]);

  return (
    <View style={styles.container}>
      <Text style={[styles.monthTitle, { color: colors.text }]}>{monthName}</Text>
      <View style={styles.weekdayRow}>
        {WEEKDAYS.map((d, i) => (
          <View key={i} style={styles.weekdayCell}>
            <Text style={[styles.weekdayText, { color: colors.textTertiary }]}>{d}</Text>
          </View>
        ))}
      </View>
      <View style={styles.grid}>
        {cells.map((cell, i) => (
          <View key={i} style={styles.dayCell}>
            {cell ? (
              <View
                style={[
                  styles.dayDot,
                  {
                    backgroundColor: cell.completed ? color : colors.surfaceElevated,
                    borderColor: cell.isToday ? color : 'transparent',
                    borderWidth: cell.isToday ? 2 : 0,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    {
                      color: cell.completed
                        ? '#fff'
                        : cell.isToday
                        ? color
                        : colors.textSecondary,
                    },
                  ]}
                >
                  {cell.day}
                </Text>
              </View>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}

export const CalendarHeatmap = React.memo(CalendarHeatmapInner);

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    marginBottom: 10,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekdayText: {
    fontSize: 11,
    fontWeight: '500' as const,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  dayDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 12,
    fontWeight: '500' as const,
  },
});
