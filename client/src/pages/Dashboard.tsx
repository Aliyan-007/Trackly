import { useMemo } from 'react';
import AppLayout from '@/components/layouts/AppLayout';
import { Card } from '@/components/ui/card';
import { useTaskStore } from '@/store/taskStore';
import { useTimetableStore } from '@/store/timetableStore';
import { CheckCircle2, Clock, AlertCircle, Calendar, TrendingUp } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
} from 'recharts';
import { format, parseISO, startOfDay, isToday } from 'date-fns';
import HabitDashboardCard from '@/components/dashboard/HabitDashboardCard';

export default function Dashboard() {
  const tasks = useTaskStore((state) => state.tasks);
  const events = useTimetableStore((state) => state.events);

  // Calculate statistics
  const stats = useMemo(() => {
    const total = tasks.length;
    const pending = tasks.filter((t) => t.status === 'pending').length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const overdue = tasks.filter((t) => {
      if (t.status !== 'pending' || !t.dueDate) return false;
      const dueDate = startOfDay(parseISO(t.dueDate));
      const today = startOfDay(new Date());
      return dueDate < today;
    }).length;

    const todayEvents = events.filter((e) => {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return days[new Date().getDay()] === e.day;
    });

    const upcomingDeadlines = tasks
      .filter((t) => t.status === 'pending' && t.dueDate)
      .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
      .slice(0, 5);

    return { total, pending, completed, overdue, todayEvents, upcomingDeadlines };
  }, [tasks, events]);

  // Productivity trend data (last 7 days)
  const productivityData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayTasks = tasks.filter((t) => t.dueDate === dateStr);
      const completed = dayTasks.filter((t) => t.status === 'completed').length;
      const pending = dayTasks.filter((t) => t.status === 'pending').length;

      data.push({
        date: format(date, 'EEE'),
        completed,
        pending,
      });
    }
    return data;
  }, [tasks]);

  // Priority breakdown
  const priorityData = useMemo(() => {
    const high = tasks.filter((t) => t.priority === 'high').length;
    const medium = tasks.filter((t) => t.priority === 'medium').length;
    const low = tasks.filter((t) => t.priority === 'low').length;
    return [
      { name: 'High', value: high, color: '#EF4444' },
      { name: 'Medium', value: medium, color: '#F59E0B' },
      { name: 'Low', value: low, color: '#10B981' },
    ];
  }, [tasks]);

  // Subject distribution
  const subjectData = useMemo(() => {
    const subjects: Record<string, number> = {};
    tasks.forEach((t) => {
      subjects[t.subject] = (subjects[t.subject] || 0) + 1;
    });
    return Object.entries(subjects).map(([subject, count]) => ({
      subject,
      count,
    }));
  }, [tasks]);

  const COLORS = ['#3B82F6', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6'];

  return (
    <AppLayout currentPage="dashboard">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Welcome back! Here's your productivity overview.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6 border-border/50 card-hover">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Tasks</p>
                <p className="text-3xl font-bold text-foreground">{stats.total}</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-lg">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
            </div>
          </Card>

          <Card className="p-6 border-border/50 card-hover">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Pending</p>
                <p className="text-3xl font-bold text-foreground">{stats.pending}</p>
              </div>
              <div className="p-3 bg-blue-500/10 rounded-lg">
                <Clock className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </Card>

          <Card className="p-6 border-border/50 card-hover">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Completed</p>
                <p className="text-3xl font-bold text-foreground">{stats.completed}</p>
              </div>
              <div className="p-3 bg-green-500/10 rounded-lg">
                <CheckCircle2 className="w-6 h-6 text-green-500" />
              </div>
            </div>
          </Card>

          <Card className="p-6 border-border/50 card-hover">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Overdue</p>
                <p className="text-3xl font-bold text-foreground">{stats.overdue}</p>
              </div>
              <div className="p-3 bg-red-500/10 rounded-lg">
                <AlertCircle className="w-6 h-6 text-red-500" />
              </div>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-6">
          <HabitDashboardCard />
          <Card className="p-6 border-border/50 card-hover">
            <h2 className="text-lg font-semibold text-foreground mb-4">Today at a glance</h2>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>• {stats.completed} tasks completed already.</p>
              <p>• {stats.pending} tasks still need attention.</p>
              <p>• {stats.todayEvents.length} classes are scheduled for today.</p>
            </div>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Productivity Trend */}
          <Card className="p-6 border-border/50 card-hover">
            <h2 className="text-lg font-semibold text-foreground mb-4">Weekly Productivity</h2>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={productivityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis stroke="var(--color-muted-foreground)" />
                <YAxis stroke="var(--color-muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-card)',
                    border: `1px solid var(--color-border)`,
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="completed"
                  stackId="1"
                  stroke="#10B981"
                  fill="#10B981"
                  opacity={0.6}
                />
                <Area
                  type="monotone"
                  dataKey="pending"
                  stackId="1"
                  stroke="#F59E0B"
                  fill="#F59E0B"
                  opacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Priority Breakdown */}
          <Card className="p-6 border-border/50 card-hover">
            <h2 className="text-lg font-semibold text-foreground mb-4">Priority Breakdown</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Subject Distribution */}
          {subjectData.length > 0 && (
            <Card className="p-6 border-border/50 card-hover">
              <h2 className="text-lg font-semibold text-foreground mb-4">Tasks by Subject</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={subjectData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis stroke="var(--color-muted-foreground)" />
                  <YAxis stroke="var(--color-muted-foreground)" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      border: `1px solid var(--color-border)`,
                    }}
                  />
                  <Bar dataKey="count" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          )}

          {/* Upcoming Deadlines */}
          <Card className="p-6 border-border/50 card-hover">
            <h2 className="text-lg font-semibold text-foreground mb-4">Upcoming Deadlines</h2>
            <div className="space-y-3">
              {stats.upcomingDeadlines.length > 0 ? (
                stats.upcomingDeadlines.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start justify-between p-3 bg-secondary/50 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-foreground text-sm">{task.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {task.subject} • {task.dueDate}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded ${
                        task.priority === 'high'
                          ? 'bg-red-500/20 text-red-700 dark:text-red-400'
                          : task.priority === 'medium'
                          ? 'bg-amber-500/20 text-amber-700 dark:text-amber-400'
                          : 'bg-green-500/20 text-green-700 dark:text-green-400'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No upcoming deadlines
                </p>
              )}
            </div>
          </Card>
        </div>

        {/* Today's Classes */}
        {stats.todayEvents.length > 0 && (
          <Card className="p-6 border-border/50 card-hover">
            <h2 className="text-lg font-semibold text-foreground mb-4">Today's Classes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stats.todayEvents.map((event) => (
                <div
                  key={event.id}
                  className="p-4 rounded-lg border-l-4"
                  style={{ borderLeftColor: event.color }}
                >
                  <p className="font-semibold text-foreground">{event.subject}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {event.startTime} - {event.endTime}
                  </p>
                  {event.location && (
                    <p className="text-sm text-muted-foreground">{event.location}</p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
