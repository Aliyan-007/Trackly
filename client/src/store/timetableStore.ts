/**
 * Timetable Store
 * Manages all timetable-related state and operations
 */

import { create } from 'zustand';
import { TimetableEvent, DayOfWeek } from '@/types';
import { generateId, hasTimeConflict } from '@/lib/utils';

interface TimetableStoreState {
  events: TimetableEvent[];

  // Event operations
  addEvent: (event: Omit<TimetableEvent, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateEvent: (id: string, updates: Partial<TimetableEvent>) => void;
  deleteEvent: (id: string) => void;
  moveEvent: (id: string, newDay: DayOfWeek, newStartTime: string, newEndTime: string) => void;

  // Queries
  getEventById: (id: string) => TimetableEvent | undefined;
  getEventsByDay: (day: DayOfWeek) => TimetableEvent[];
  getEventsBySubject: (subject: string) => TimetableEvent[];
  getTodayEvents: () => TimetableEvent[];
  getAllEvents: () => TimetableEvent[];

  // Conflict detection
  checkConflict: (day: DayOfWeek, startTime: string, endTime: string, excludeId?: string) => boolean;
  getConflictingEvents: (day: DayOfWeek, startTime: string, endTime: string, excludeId?: string) => TimetableEvent[];
}

export const useTimetableStore = create<TimetableStoreState>((set, get) => ({
  events: [],

  addEvent: (eventData) => {
    const now = new Date().toISOString();
    const newEvent: TimetableEvent = {
      ...eventData,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({ events: [...state.events, newEvent] }));
  },

  updateEvent: (id, updates) => {
    set((state) => ({
      events: state.events.map((event) =>
        event.id === id
          ? { ...event, ...updates, updatedAt: new Date().toISOString() }
          : event
      ),
    }));
  },

  deleteEvent: (id) => {
    set((state) => ({
      events: state.events.filter((event) => event.id !== id),
    }));
  },

  moveEvent: (id, newDay, newStartTime, newEndTime) => {
    get().updateEvent(id, {
      day: newDay,
      startTime: newStartTime,
      endTime: newEndTime,
    });
  },

  getEventById: (id) => {
    return get().events.find((event) => event.id === id);
  },

  getEventsByDay: (day) => {
    return get().events.filter((event) => event.day === day);
  },

  getEventsBySubject: (subject) => {
    return get().events.filter((event) => event.subject === subject);
  },

  getTodayEvents: () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = days[new Date().getDay()];
    return get().getEventsByDay(today as DayOfWeek);
  },

  getAllEvents: () => {
    return get().events;
  },

  checkConflict: (day, startTime, endTime, excludeId) => {
    const dayEvents = get().getEventsByDay(day);
    return dayEvents.some(
      (event) =>
        event.id !== excludeId &&
        hasTimeConflict(event.startTime, event.endTime, startTime, endTime)
    );
  },

  getConflictingEvents: (day, startTime, endTime, excludeId) => {
    const dayEvents = get().getEventsByDay(day);
    return dayEvents.filter(
      (event) =>
        event.id !== excludeId &&
        hasTimeConflict(event.startTime, event.endTime, startTime, endTime)
    );
  },
}));
