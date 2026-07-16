/**
 * useStorePersist Hook
 * Automatically persists store changes to local storage
 */

import { useEffect } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { useTimetableStore } from '@/store/timetableStore';
import { useSettingsStore } from '@/store/settingsStore';
import { saveTasks, saveTimetable, saveSettings, saveNotifications, saveHabits, saveHabitCompletions } from '@/lib/storage';
import { syncTasks, syncTimetable, syncSettings } from '@/lib/supabaseStorage';
import { useAuth } from '@/contexts/AuthContext';
import { useHabitStore } from '@/store/habitStore';

export function useStorePersist() {
  const { user } = useAuth();
  const tasks = useTaskStore((state) => state.tasks);
  const events = useTimetableStore((state) => state.events);
  const settings = useSettingsStore((state) => state.settings);
  const notifications = useSettingsStore((state) => state.notifications);
  const habits = useHabitStore((state) => state.habits);
  const habitCompletions = useHabitStore((state) => state.completions);

  // Subscribe to task changes
  useEffect(() => {
    saveTasks(tasks);
    if (user) syncTasks(tasks);
  }, [tasks, user]);

  // Subscribe to timetable changes
  useEffect(() => {
    saveTimetable(events);
    if (user) syncTimetable(events);
  }, [events, user]);

  // Subscribe to settings changes
  useEffect(() => {
    saveSettings(settings);
    if (user) syncSettings(settings);
  }, [settings, user]);

  // Subscribe to notifications changes
  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  useEffect(() => {
    saveHabitCompletions(habitCompletions);
  }, [habitCompletions]);
}
