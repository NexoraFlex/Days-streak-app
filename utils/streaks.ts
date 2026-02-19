export function getTodayString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function getYesterdayString(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function formatDateString(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function parseDateString(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function calculateCurrentStreak(
  completionDates: string[],
  graceEnabled: boolean,
  graceDaysAllowed: number
): { streak: number; graceDaysUsed: number } {
  if (completionDates.length === 0) return { streak: 0, graceDaysUsed: 0 };

  const sorted = [...completionDates].sort().reverse();
  const today = getTodayString();
  const yesterday = getYesterdayString();

  if (sorted[0] !== today && sorted[0] !== yesterday) {
    if (!graceEnabled) return { streak: 0, graceDaysUsed: 0 };

    const lastDate = parseDateString(sorted[0]);
    const todayDate = parseDateString(today);
    const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays - 1 > graceDaysAllowed) return { streak: 0, graceDaysUsed: 0 };
  }

  let streak = 0;
  let graceDaysUsed = 0;
  const dateSet = new Set(completionDates);

  const startDate = parseDateString(today);

  if (!dateSet.has(today)) {
    if (graceEnabled && dateSet.has(yesterday)) {
      // today not done yet but yesterday was - streak continues
    } else if (!graceEnabled && !dateSet.has(yesterday)) {
      return { streak: 0, graceDaysUsed: 0 };
    }
  }

  let currentDate = new Date(startDate);
  let consecutiveMisses = 0;

  for (let i = 0; i < 1000; i++) {
    const dateStr = formatDateString(currentDate);

    if (dateSet.has(dateStr)) {
      streak++;
      consecutiveMisses = 0;
    } else {
      if (graceEnabled && graceDaysUsed < graceDaysAllowed) {
        graceDaysUsed++;
        consecutiveMisses++;
      } else {
        break;
      }
    }

    currentDate.setDate(currentDate.getDate() - 1);
  }

  return { streak, graceDaysUsed };
}

export function calculateLongestStreak(
  completionDates: string[],
  graceEnabled: boolean,
  graceDaysAllowed: number
): number {
  if (completionDates.length === 0) return 0;

  const sorted = [...completionDates].sort();
  let longest = 1;
  let current = 1;
  let graceUsed = 0;

  for (let i = 1; i < sorted.length; i++) {
    const prev = parseDateString(sorted[i - 1]);
    const curr = parseDateString(sorted[i]);
    const diffDays = Math.floor((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      current++;
    } else if (diffDays === 0) {
      continue;
    } else if (graceEnabled && diffDays - 1 <= graceDaysAllowed - graceUsed) {
      graceUsed += diffDays - 1;
      current++;
    } else {
      current = 1;
      graceUsed = 0;
    }

    if (current > longest) longest = current;
  }

  return longest;
}

export function isCompletedToday(completionDates: string[]): boolean {
  return completionDates.includes(getTodayString());
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getWeekday(year: number, month: number, day: number): number {
  return new Date(year, month, day).getDay();
}

export function getCompletionRate(completionDates: string[], days: number): number {
  const now = new Date();
  let count = 0;
  const dateSet = new Set(completionDates);

  for (let i = 0; i < days; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    if (dateSet.has(formatDateString(d))) count++;
  }

  return days > 0 ? Math.round((count / days) * 100) : 0;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}
