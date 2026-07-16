import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, isBefore, startOfDay } from 'date-fns';
import { Task, RecurrencePattern } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Generate a unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Check if a task is overdue
 */
export function isTaskOverdue(task: Task): boolean {
  if (task.status !== 'pending' || !task.dueDate) return false;
  const dueDate = startOfDay(parseISO(task.dueDate));
  const today = startOfDay(new Date());
  return isBefore(dueDate, today);
}

/**
 * Get all instances of a recurring task for a given date range
 */
export function getRecurringTasksForDate(
  task: Task,
  targetDate: Date
): Task[] {
  if (task.recurrence === 'none' || !task.dueDate) return [task];

  const instances: Task[] = [];
  let currentDate = parseISO(task.dueDate);
  const endDate = task.recurrenceEndDate ? parseISO(task.recurrenceEndDate) : new Date(currentDate.getFullYear() + 1, 11, 31);

  while (isBefore(currentDate, endDate)) {
    if (format(currentDate, 'yyyy-MM-dd') === format(targetDate, 'yyyy-MM-dd')) {
      instances.push({
        ...task,
        dueDate: format(currentDate, 'yyyy-MM-dd'),
      });
    }

    // Increment based on recurrence pattern
    switch (task.recurrence) {
      case 'daily':
        currentDate.setDate(currentDate.getDate() + 1);
        break;
      case 'weekly':
        currentDate.setDate(currentDate.getDate() + 7);
        break;
      case 'biweekly':
        currentDate.setDate(currentDate.getDate() + 14);
        break;
      case 'monthly':
        currentDate.setMonth(currentDate.getMonth() + 1);
        break;
      default:
        break;
    }
  }

  return instances;
}

/**
 * Format time string (HH:mm) to readable format
 */
export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':');
  const hour = parseInt(hours, 10);
  const minute = parseInt(minutes, 10);
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`;
}

/**
 * Get day index (0-6) for a day name
 */
export function getDayIndex(day: string): number {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days.indexOf(day);
}

/**
 * Check for time slot conflicts
 */
export function hasTimeConflict(
  startTime1: string,
  endTime1: string,
  startTime2: string,
  endTime2: string
): boolean {
  const toMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const start1 = toMinutes(startTime1);
  const end1 = toMinutes(endTime1);
  const start2 = toMinutes(startTime2);
  const end2 = toMinutes(endTime2);

  return !(end1 <= start2 || end2 <= start1);
}
