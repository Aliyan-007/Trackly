import { supabase } from './supabase';
import { Task, TimetableEvent, AppSettings, Notification } from '@/types';

/**
 * Supabase Storage Utilities
 * Handles persistence of app state to Supabase database
 */

export const syncTasks = async (tasks: Task[]) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from('tasks')
    .upsert(tasks.map(t => ({ ...t, user_id: user.id })));
  
  if (error) console.error('Error syncing tasks:', error);
};

export const fetchTasks = async (): Promise<Task[]> => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('createdAt', { ascending: false });

  if (error) {
    console.error('Error fetching tasks:', error);
    return [];
  }
  return data as Task[];
};

export const syncTimetable = async (events: TimetableEvent[]) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from('timetable_events')
    .upsert(events.map(e => ({ ...e, user_id: user.id })));
  
  if (error) console.error('Error syncing timetable:', error);
};

export const fetchTimetable = async (): Promise<TimetableEvent[]> => {
  const { data, error } = await supabase
    .from('timetable_events')
    .select('*');

  if (error) {
    console.error('Error fetching timetable:', error);
    return [];
  }
  return data as TimetableEvent[];
};

export const syncSettings = async (settings: AppSettings) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from('user_settings')
    .upsert({ user_id: user.id, settings });
  
  if (error) console.error('Error syncing settings:', error);
};

export const fetchSettings = async (): Promise<AppSettings | null> => {
  const { data, error } = await supabase
    .from('user_settings')
    .select('settings')
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows found"
    console.error('Error fetching settings:', error);
    return null;
  }
  return data?.settings as AppSettings || null;
};
