import AppLayout from '@/components/layouts/AppLayout';
import HabitTrackerPanel from '@/components/habits/HabitTrackerPanel';

export default function HabitTrackerPage() {
  return (
    <AppLayout currentPage="habit-tracker">
      <HabitTrackerPanel />
    </AppLayout>
  );
}
