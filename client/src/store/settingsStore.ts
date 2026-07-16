/**
 * Settings Store
 * Manages application settings and notifications
 */

import { create } from 'zustand';
import { AppSettings, Notification, NotificationSettings } from '@/types';
import { generateId } from '@/lib/utils';

interface SettingsStoreState {
  settings: AppSettings;
  notifications: Notification[];

  // Settings operations
  updateSettings: (updates: Partial<AppSettings>) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  updateNotificationSettings: (updates: Partial<NotificationSettings>) => void;

  // Notification operations
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void;
  markNotificationAsRead: (id: string) => void;
  deleteNotification: (id: string) => void;
  clearAllNotifications: () => void;

  // Queries
  getUnreadNotifications: () => Notification[];
  getUnreadCount: () => number;
}

const defaultSettings: AppSettings = {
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

export const useSettingsStore = create<SettingsStoreState>((set, get) => ({
  settings: defaultSettings,
  notifications: [],

  updateSettings: (updates) => {
    set((state) => ({
      settings: { ...state.settings, ...updates },
    }));
  },

  setTheme: (theme) => {
    get().updateSettings({ theme });
  },

  updateNotificationSettings: (updates) => {
    set((state) => ({
      settings: {
        ...state.settings,
        notifications: {
          ...state.settings.notifications,
          ...updates,
        },
      },
    }));
  },

  addNotification: (notificationData) => {
    const newNotification: Notification = {
      ...notificationData,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      notifications: [newNotification, ...state.notifications],
    }));
  },

  markNotificationAsRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map((notif) =>
        notif.id === id ? { ...notif, read: true } : notif
      ),
    }));
  },

  deleteNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((notif) => notif.id !== id),
    }));
  },

  clearAllNotifications: () => {
    set({ notifications: [] });
  },

  getUnreadNotifications: () => {
    return get().notifications.filter((notif) => !notif.read);
  },

  getUnreadCount: () => {
    return get().getUnreadNotifications().length;
  },
}));
