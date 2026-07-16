import { create } from 'zustand';
import { Habit, HabitCompletion, HabitDayKey } from '@/types';

export const HABIT_DAY_KEYS: HabitDayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const createDefaultCompletions = (): Record<HabitDayKey, boolean> => ({
  Mon: false,
  Tue: false,
  Wed: false,
  Thu: false,
  Fri: false,
  Sat: false,
  Sun: false,
});

export const getWeekStart = (date = new Date()): string => {
  const normalized = new Date(date);
  const day = normalized.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  normalized.setDate(normalized.getDate() + diff);
  normalized.setHours(0, 0, 0, 0);

  const year = normalized.getFullYear();
  const month = `${normalized.getMonth() + 1}`.padStart(2, '0');
  const dayOfMonth = `${normalized.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${dayOfMonth}`;
};

export const DEFAULT_HABITS: Habit[] = [
  { id: 'study-1h', name: 'Study for 1 hour', category: 'Study' },
  { id: 'assignment', name: 'Complete assignment', category: 'Study' },
  { id: 'revise-notes', name: 'Revise notes', category: 'Study' },
  { id: 'attend-class', name: 'Attend class', category: 'Routine' },
  { id: 'practice-coding', name: 'Practice coding', category: 'Skill' },
  { id: 'read-textbook', name: 'Read textbook', category: 'Study' },
  { id: 'exercise', name: 'Exercise', category: 'Wellness' },
  { id: 'drink-water', name: 'Drink water', category: 'Wellness' },
  { id: 'sleep-early', name: 'Sleep early', category: 'Wellness' },
  { id: 'review-schedule', name: 'Review tomorrow’s schedule', category: 'Planning' },
];

interface HabitStoreState {
  habits: Habit[];
  completions: HabitCompletion[];
  weekStart: string;
  toggleCompletion: (habitId: string, day: HabitDayKey) => void;
  setWeekStart: (weekStart: string) => void;
  resetWeek: () => void;
}

export const useHabitStore = create<HabitStoreState>((set, get) => ({
  habits: DEFAULT_HABITS,
  completions: [],
  weekStart: getWeekStart(),
  toggleCompletion: (habitId, day) => {
    const weekStart = get().weekStart;
    const existing = get().completions.find(
      (entry) => entry.habitId === habitId && entry.weekStart === weekStart
    );

    const updatedCompletions = existing
      ? { ...existing.completions, [day]: !existing.completions[day] }
      : {
          ...createDefaultCompletions(),
          [day]: true,
        };

    set((state) => {
      const filtered = state.completions.filter(
        (entry) => !(entry.habitId === habitId && entry.weekStart === weekStart)
      );

      return {
        completions: [
          ...filtered,
          {
            habitId,
            weekStart,
            completions: updatedCompletions,
          },
        ],
      };
    });
  },
  setWeekStart: (weekStart) => set({ weekStart }),
  resetWeek: () => {
    set((state) => ({
      completions: state.completions.filter((entry) => entry.weekStart !== state.weekStart),
    }));
  },
}));
