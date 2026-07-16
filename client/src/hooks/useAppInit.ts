/**
 * useAppInit Hook
 * Initializes app state from local storage on mount
 */

import { useEffect } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { useTimetableStore } from '@/store/timetableStore';
import { useSettingsStore } from '@/store/settingsStore';
import { loadTasks, loadTimetable, loadSettings, loadNotifications, loadHabits, loadHabitCompletions } from '@/lib/storage';
import { fetchTasks, fetchTimetable, fetchSettings } from '@/lib/supabaseStorage';
import { useAuth } from '@/contexts/AuthContext';
import { useHabitStore, DEFAULT_HABITS } from '@/store/habitStore';

export function useAppInit() {
  const { user } = useAuth();

  useEffect(() => {
    const initApp = async () => {
      if (user) {
        // Load from Supabase
        const [tasks, timetableEvents, settings] = await Promise.all([
          fetchTasks(),
          fetchTimetable(),
          fetchSettings()
        ]);

        if (tasks.length > 0) useTaskStore.setState({ tasks });
        if (timetableEvents.length > 0) useTimetableStore.setState({ events: timetableEvents });
        if (settings) useSettingsStore.setState({ settings });
      } else {
        // Fallback to local storage
        const tasks = loadTasks();
        useTaskStore.setState({ tasks });

        const timetableEvents = loadTimetable();
        useTimetableStore.setState({ events: timetableEvents });

        const settings = loadSettings();
        useSettingsStore.setState({ settings });

        const notifications = loadNotifications();
        useSettingsStore.setState({ notifications });

        const habits = loadHabits();
        useHabitStore.setState({ habits: habits.length > 0 ? habits : DEFAULT_HABITS });

        const habitCompletions = loadHabitCompletions();
        useHabitStore.setState({ completions: habitCompletions });
      }
    };

    initApp();
  }, [user]);
}
