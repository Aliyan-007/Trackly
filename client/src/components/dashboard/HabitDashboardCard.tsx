import { useMemo } from 'react';
import { Link } from 'wouter';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useHabitStore, HABIT_DAY_KEYS } from '@/store/habitStore';
import { BarChart, Bar, ResponsiveContainer, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { TrendingUp, Sparkles } from 'lucide-react';

export default function HabitDashboardCard() {
  const habits = useHabitStore((state) => state.habits);
  const completions = useHabitStore((state) => state.completions);
  const weekStart = useHabitStore((state) => state.weekStart);

  const summary = useMemo(() => {
    const entries = completions.filter((entry) => entry.weekStart === weekStart);
    const completed = HABIT_DAY_KEYS.reduce((acc, day) => {
      let dayCount = 0;
      habits.forEach((habit) => {
        const entry = entries.find((item) => item.habitId === habit.id);
        if (entry?.completions[day]) {
          dayCount += 1;
        }
      });
      return acc + dayCount;
    }, 0);

    const totalCells = habits.length * 7;
    const percent = totalCells === 0 ? 0 : Math.round((completed / totalCells) * 100);

    const chartData = HABIT_DAY_KEYS.map((day) => {
      let dayCount = 0;
      habits.forEach((habit) => {
        const entry = entries.find((item) => item.habitId === habit.id);
        if (entry?.completions[day]) {
          dayCount += 1;
        }
      });
      return { day, completed: dayCount };
    });

    return { percent, completed, chartData };
  }, [completions, habits, weekStart]);

  return (
    <Card className="border-border/60 bg-card/70 p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Habit streak</p>
          <h3 className="mt-1 text-lg font-semibold text-foreground">Weekly consistency</h3>
        </div>
        <div className="rounded-full bg-primary/10 p-2 text-primary">
          <Sparkles className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-4xl font-semibold text-foreground">{summary.percent}%</p>
          <p className="mt-1 text-sm text-muted-foreground">{summary.completed} habits completed this week</p>
        </div>
        <div className="rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-medium text-emerald-600">
          <TrendingUp className="mr-1 inline h-4 w-4" />
          Strong routine
        </div>
      </div>

      <div className="mt-5 h-36">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={summary.chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
            <XAxis dataKey="day" stroke="var(--color-muted-foreground)" tick={{ fontSize: 12 }} />
            <YAxis stroke="var(--color-muted-foreground)" />
            <Tooltip />
            <Bar dataKey="completed" radius={[6, 6, 0, 0]} fill="#8b5cf6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <Link href="/app/habit-tracker">
        <Button variant="outline" className="mt-5 w-full justify-center">
          Open full habit report
        </Button>
      </Link>
    </Card>
  );
}
