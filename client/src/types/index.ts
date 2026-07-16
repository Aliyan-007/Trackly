/**
 * Core Type Definitions
 */

export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'completed';
export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
export type EventCategory = 'class' | 'study' | 'exam' | 'other';
export type HabitDayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface Task {
  id: string;
  title: string;
  description?: string;
  subject: string;
  priority: Priority;
  status: TaskStatus;
  dueDate?: string;
  tags: string[];
  subtasks: { id: string; title: string; completed: boolean }[];
  createdAt: string;
  updatedAt: string;
}

export interface TimetableEvent {
  id: string;
  subject: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
  location?: string;
  category: EventCategory;
  color: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationSettings {
  taskReminders: boolean;
  classReminders: boolean;
  overdueAlerts: boolean;
  reminderMinutesBefore: number;
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  notifications: NotificationSettings;
  language: string;
  weekStartDay: DayOfWeek;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  read: boolean;
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  category?: string;
}

export interface HabitCompletion {
  habitId: string;
  weekStart: string;
  completions: Record<HabitDayKey, boolean>;
}

export interface AppState {
  tasks: Task[];
  timetableEvents: TimetableEvent[];
  settings: AppSettings;
  notifications: Notification[];
  habits: Habit[];
  habitCompletions: HabitCompletion[];
  lastSyncTime: string;
}
