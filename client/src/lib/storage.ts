/**
 * Local Storage Utilities
 * Handles persistence of app state to browser local storage
 */

import { AppState, Task, TimetableEvent, AppSettings, Notification, Habit, HabitCompletion } from '@/types';

const STORAGE_KEYS = {
  TASKS: 'trackly_tasks',
  TIMETABLE: 'trackly_timetable',
  SETTINGS: 'trackly_settings',
  NOTIFICATIONS: 'trackly_notifications',
  HABITS: 'trackly_habits',
  HABIT_COMPLETIONS: 'trackly_habit_completions',
  LAST_SYNC: 'trackly_last_sync',
};

// ============================================================================
// TASKS
// ============================================================================

export const saveTasks = (tasks: Task[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (error) {
    console.error('Failed to save tasks:', error);
  }
};

export const loadTasks = (): Task[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.TASKS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load tasks:', error);
    return [];
  }
};

// ============================================================================
// TIMETABLE
// ============================================================================

export const saveTimetable = (events: TimetableEvent[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.TIMETABLE, JSON.stringify(events));
  } catch (error) {
    console.error('Failed to save timetable:', error);
  }
};

export const loadTimetable = (): TimetableEvent[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.TIMETABLE);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load timetable:', error);
    return [];
  }
};

// ============================================================================
// SETTINGS
// ============================================================================

export const saveSettings = (settings: AppSettings): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings:', error);
  }
};

export const loadSettings = (): AppSettings => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data
      ? JSON.parse(data)
      : {
          theme: 'light',
          notifications: {
            taskReminders: true,
            classReminders: true,
            overdueAlerts: true,
            reminderMinutesBefore: 15,
          },
          language: 'en',
          weekStartDay: 'Monday',
        };
  } catch (error) {
    console.error('Failed to load settings:', error);
    return {
      theme: 'light',
      notifications: {
        taskReminders: true,
        classReminders: true,
        overdueAlerts: true,
        reminderMinutesBefore: 15,
      },
      language: 'en',
      weekStartDay: 'Monday',
    };
  }
};

// ============================================================================
// NOTIFICATIONS
// ============================================================================

export const saveNotifications = (notifications: Notification[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  } catch (error) {
    console.error('Failed to save notifications:', error);
  }
};

export const loadNotifications = (): Notification[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load notifications:', error);
    return [];
  }
};

// ============================================================================
// HABITS
// ============================================================================

export const saveHabits = (habits: Habit[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits));
  } catch (error) {
    console.error('Failed to save habits:', error);
  }
};

export const loadHabits = (): Habit[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.HABITS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load habits:', error);
    return [];
  }
};

export const saveHabitCompletions = (habitCompletions: HabitCompletion[]): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.HABIT_COMPLETIONS, JSON.stringify(habitCompletions));
  } catch (error) {
    console.error('Failed to save habit completions:', error);
  }
};

export const loadHabitCompletions = (): HabitCompletion[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.HABIT_COMPLETIONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load habit completions:', error);
    return [];
  }
};

// ============================================================================
// EXPORT / IMPORT
// ============================================================================

export const exportAppData = (): AppState => {
  return {
    tasks: loadTasks(),
    timetableEvents: loadTimetable(),
    settings: loadSettings(),
    notifications: loadNotifications(),
    habits: loadHabits(),
    habitCompletions: loadHabitCompletions(),
    lastSyncTime: new Date().toISOString(),
  };
};

export const importAppData = (data: AppState): void => {
  try {
    saveTasks(data.tasks);
    saveTimetable(data.timetableEvents);
    saveSettings(data.settings);
    saveNotifications(data.notifications);
    saveHabits(data.habits);
    saveHabitCompletions(data.habitCompletions);
  } catch (error) {
    console.error('Failed to import app data:', error);
    throw error;
  }
};

export const downloadAppData = (): void => {
  const data = exportAppData();
  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `trackly-backup-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

export const clearAllData = (): void => {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.error('Failed to clear data:', error);
  }
};
