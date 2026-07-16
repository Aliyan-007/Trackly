import { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { useHabitStore, HABIT_DAY_KEYS } from '@/store/habitStore';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line } from 'recharts';
import { AlertTriangle, CalendarDays, CheckCircle2, Sparkles } from 'lucide-react';
import { HabitDayKey } from '@/types';

const dayLabels: Record<HabitDayKey, string> = {
  Mon: 'Mon',
  Tue: 'Tue',
  Wed: 'Wed',
  Thu: 'Thu',
  Fri: 'Fri',
  Sat: 'Sat',
  Sun: 'Sun',
};

const formatWeekLabel = (weekStart: string): string => {
  const start = new Date(`${weekStart}T00:00:00`);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);

  return `${start.toLocaleDateString('en', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en', { month: 'short', day: 'numeric' })}`;
};

const getPreviousWeekStart = (weekStart: string, offset: number): string => {
  const start = new Date(`${weekStart}T00:00:00`);
  start.setDate(start.getDate() - offset * 7);

  const year = start.getFullYear();
  const month = `${start.getMonth() + 1}`.padStart(2, '0');
  const day = `${start.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function HabitTrackerPanel() {
  const habits = useHabitStore((state) => state.habits);
  const completions = useHabitStore((state) => state.completions);
  const weekStart = useHabitStore((state) => state.weekStart);
  const toggleCompletion = useHabitStore((state) => state.toggleCompletion);

  const analytics = useMemo(() => {
    const entries = completions.filter((entry) => entry.weekStart === weekStart);
    const totalCells = habits.length * HABIT_DAY_KEYS.length;

    let completedCount = 0;
    const dailyTotals = HABIT_DAY_KEYS.map((day) => {
      let dayCount = 0;
      habits.forEach((habit) => {
        const entry = entries.find((item) => item.habitId === habit.id);
        if (entry?.completions[day]) {
          dayCount += 1;
          completedCount += 1;
        }
      });
      return { day, completed: dayCount };
    });

    const missedItems = habits.flatMap((habit) => {
      const entry = entries.find((item) => item.habitId === habit.id);
      return HABIT_DAY_KEYS.filter((day) => !entry?.completions[day]).map((day) => ({
        habitName: habit.name,
        day,
      }));
    });

    const completionRate = totalCells === 0 ? 0 : Math.round((completedCount / totalCells) * 100);

    const bestDay = [...dailyTotals].sort((a, b) => b.completed - a.completed)[0];
    const weakestDay = [...dailyTotals].sort((a, b) => a.completed - b.completed)[0];

    const historyData = Array.from({ length: 4 }, (_, index) => {
      const labelWeekStart = getPreviousWeekStart(weekStart, 3 - index);
      const weekEntries = completions.filter((entry) => entry.weekStart === labelWeekStart);
      let weekCompleted = 0;
      weekEntries.forEach((entry) => {
        weekCompleted += Object.values(entry.completions).filter(Boolean).length;
      });
      const total = habits.length * 7;
      return {
        week: formatWeekLabel(labelWeekStart),
        percent: total === 0 ? 0 : Math.round((weekCompleted / total) * 100),
      };
    });

    return {
      completedCount,
      missedCount: totalCells - completedCount,
      completionRate,
      dailyTotals,
      missedItems,
      bestDay,
      weakestDay,
      historyData,
    };
  }, [completions, habits, weekStart]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Habit Tracker</p>
          <h1 className="text-3xl font-semibold text-foreground">Build stronger weekly habits</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Track your routine for <span className="font-semibold text-foreground">{formatWeekLabel(weekStart)}</span> and review your progress instantly.
          </p>
        </div>
        <Badge variant="secondary" className="w-fit rounded-full px-3 py-1">
          <Sparkles className="mr-2 h-3.5 w-3.5" />
          Weekly focus plan
        </Badge>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
        <Card className="border-border/60 bg-card/70 p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Your habits</h2>
              <p className="mt-1 text-sm text-muted-foreground">Check off each task as you complete it.</p>
            </div>
            <div className="rounded-full bg-primary/10 p-2 text-primary">
              <CalendarDays className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {habits.map((habit) => {
              const entry = completions.find(
                (item) => item.habitId === habit.id && item.weekStart === weekStart
              );
              const completed = HABIT_DAY_KEYS.every((day) => entry?.completions[day] === true);

              return (
                <div
                  key={habit.id}
                  className={`rounded-2xl border p-3 transition-all duration-200 ${completed ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-border/60 bg-background/60 hover:shadow-sm'}`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium text-foreground">{habit.name}</p>
                      <p className="text-sm text-muted-foreground">{habit.category}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {HABIT_DAY_KEYS.map((day) => {
                        const isCompleted = entry?.completions[day] ?? false;
                        return (
                          <label
                            key={`${habit.id}-${day}`}
                            className="flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-2.5 py-1.5 text-xs font-medium text-muted-foreground"
                          >
                            <Checkbox
                              checked={isCompleted}
                              onCheckedChange={() => toggleCompletion(habit.id, day)}
                              aria-label={`${habit.name} ${day}`}
                            />
                            <span>{dayLabels[day]}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <Card className="border-border/60 bg-card/70 p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Completion</p>
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
              <p className="mt-4 text-3xl font-semibold text-foreground">{analytics.completionRate}%</p>
              <p className="mt-1 text-sm text-muted-foreground">Of the weekly habit checklist completed.</p>
            </Card>
            <Card className="border-border/60 bg-card/70 p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">Completed</p>
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <p className="mt-4 text-3xl font-semibold text-foreground">{analytics.completedCount}</p>
              <p className="mt-1 text-sm text-muted-foreground">Habit checkboxes ticked this week.</p>
            </Card>
          </div>

          <Card className="border-border/60 bg-card/70 p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Weekly overview</h3>
                <p className="text-sm text-muted-foreground">Daily momentum at a glance.</p>
              </div>
              <div className="rounded-full bg-secondary/70 px-3 py-1 text-sm font-medium text-foreground">
                {analytics.bestDay?.day} • {analytics.bestDay?.completed}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={analytics.dailyTotals}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                <XAxis dataKey="day" stroke="var(--color-muted-foreground)" />
                <YAxis stroke="var(--color-muted-foreground)" />
                <Tooltip />
                <Bar dataKey="completed" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card className="border-border/60 bg-card/70 p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h3 className="text-lg font-semibold text-foreground">Missed tasks</h3>
          </div>
          <div className="space-y-2">
            {analytics.missedItems.length > 0 ? (
              analytics.missedItems.slice(0, 8).map((item, index) => (
                <div key={`${item.habitName}-${item.day}-${index}`} className="flex items-center justify-between rounded-xl border border-border/60 bg-background/60 px-3 py-2 text-sm">
                  <span className="text-foreground">{item.habitName}</span>
                  <span className="text-muted-foreground">{item.day}</span>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-border/70 px-3 py-4 text-sm text-muted-foreground">
                Everything is on track this week — great work.
              </div>
            )}
          </div>
        </Card>

        <Card className="border-border/60 bg-card/70 p-4 shadow-sm sm:p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-foreground">Insights</h3>
            <p className="text-sm text-muted-foreground">Simple notes to keep momentum high.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-border/60 bg-background/60 p-4">
              <p className="text-sm text-muted-foreground">Overall completion</p>
              <p className="mt-2 text-2xl font-semibold text-foreground">{analytics.completionRate}%</p>
              <p className="mt-1 text-sm text-muted-foreground">You completed {analytics.completedCount} of {habits.length * 7} habit slots this week.</p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-background/60 p-4">
              <p className="text-sm text-muted-foreground">Best day</p>
              <p className="mt-2 text-2xl font-semibold text-foreground">{analytics.bestDay?.day ?? '—'}</p>
              <p className="mt-1 text-sm text-muted-foreground">{analytics.bestDay?.completed ?? 0} habits completed.</p>
            </div>
            <div className="rounded-2xl border border-border/60 bg-background/60 p-4 md:col-span-2">
              <p className="text-sm text-muted-foreground">Consistency trend</p>
              <div className="mt-4 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.historyData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                    <XAxis dataKey="week" stroke="var(--color-muted-foreground)" tick={{ fontSize: 12 }} />
                    <YAxis stroke="var(--color-muted-foreground)" />
                    <Tooltip />
                    <Line type="monotone" dataKey="percent" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <Card className="border-border/60 bg-card/70 p-4 shadow-sm sm:p-6">
          <h3 className="text-lg font-semibold text-foreground">Completion split</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie dataKey="value" data={[{ name: 'Completed', value: analytics.completedCount }, { name: 'Missed', value: analytics.missedCount }]} cx="50%" cy="50%" outerRadius={90} innerRadius={60} paddingAngle={4}>
                  <Cell fill="#10b981" />
                  <Cell fill="#f59e0b" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="border-border/60 bg-card/70 p-4 shadow-sm sm:p-6">
          <h3 className="text-lg font-semibold text-foreground">Quick advice</h3>
          <div className="mt-4 space-y-3 text-sm text-muted-foreground">
            <p>• You completed {analytics.completionRate}% of your weekly habits.</p>
            <p>• Your best day was {analytics.bestDay?.day ?? '—'} with {analytics.bestDay?.completed ?? 0} completed habits.</p>
            <p>• You missed {analytics.missedItems.slice(0, 3).map((item) => `${item.habitName} on ${item.day}`).join(', ')}.</p>
            <p>• Try improving consistency on weekends to keep your streak strong.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
