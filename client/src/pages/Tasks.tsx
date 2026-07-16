import { useState, useMemo } from 'react';
import AppLayout from '@/components/layouts/AppLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useTaskStore } from '@/store/taskStore';
import { Task, TaskPriority, TaskStatus } from '@/types';
import { Plus, Trash2, Edit2, CheckCircle2, Circle, Archive, RotateCcw, Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  subject: z.string().min(1, 'Subject is required'),
  dueDate: z.string().optional(),
  dueTime: z.string().optional(),
  priority: z.string().default('medium'),
  tags: z.string().optional(),
  notes: z.string().optional(),
  recurrence: z.string().default('none'),
});

type TaskFormData = z.infer<typeof taskSchema>;

const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];
const RECURRENCE_OPTIONS = ['none', 'daily', 'weekly', 'biweekly', 'monthly'];

export default function Tasks() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('pending');

  const tasks = useTaskStore((state) => state.tasks);
  const addTask = useTaskStore((state) => state.addTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const completeTask = useTaskStore((state) => state.completeTask);
  const archiveTask = useTaskStore((state) => state.archiveTask);
  const restoreTask = useTaskStore((state) => state.restoreTask);
  const addSubtask = useTaskStore((state) => state.addSubtask);
  const toggleSubtask = useTaskStore((state) => state.toggleSubtask);
  const deleteSubtask = useTaskStore((state) => state.deleteSubtask);

  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      subject: '',
      dueDate: '',
      dueTime: '',
      priority: 'medium',
      tags: '',
      notes: '',
      recurrence: 'none',
    },
  });

  const onSubmit = (data: TaskFormData) => {
    const tags = data.tags ? data.tags.split(',').map((t) => t.trim()) : [];

    if (editingId) {
      updateTask(editingId, {
        ...data,
        tags,
        recurrence: data.recurrence as any,
        priority: data.priority as TaskPriority,
      });
      toast.success('Task updated');
      setEditingId(null);
    } else {
      addTask({
        title: data.title,
        description: data.description || '',
        subject: data.subject,
        dueDate: data.dueDate || '',
        dueTime: data.dueTime,
        priority: data.priority as TaskPriority,
        status: 'pending',
        tags,
        notes: data.notes || '',
        subtasks: [],
        recurrence: data.recurrence as any,
      });
      toast.success('Task added');
    }

    form.reset();
    setIsOpen(false);
  };

  const handleEdit = (task: Task) => {
    setEditingId(task.id);
    form.reset({
      ...task,
      tags: task.tags.join(', '),
    });
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setEditingId(null);
    form.reset();
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (filterStatus !== 'all' && task.status !== filterStatus) return false;
      if (filterPriority !== 'all' && task.priority !== filterPriority) return false;
      if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  }, [tasks, filterStatus, filterPriority, searchQuery]);

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500/20 text-red-700 dark:text-red-400';
      case 'medium':
        return 'bg-amber-500/20 text-amber-700 dark:text-amber-400';
      case 'low':
        return 'bg-green-500/20 text-green-700 dark:text-green-400';
    }
  };

  return (
    <AppLayout currentPage="tasks">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Tasks</h1>
            <p className="text-muted-foreground mt-2">Manage your assignments and deadlines</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingId(null);
                form.reset();
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingId ? 'Edit Task' : 'Add New Task'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <Label>Title</Label>
                  <Input {...form.register('title')} placeholder="Task title" />
                </div>

                <div>
                  <Label>Description</Label>
                  <Textarea {...form.register('description')} placeholder="Task description" rows={3} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Subject</Label>
                    <Input {...form.register('subject')} placeholder="e.g., Mathematics" />
                  </div>
                  <div>
                    <Label>Priority</Label>
                    <Select value={form.watch('priority')} onValueChange={(value) => form.setValue('priority', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PRIORITIES.map((p) => (
                          <SelectItem key={p} value={p}>
                            {p.charAt(0).toUpperCase() + p.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Due Date</Label>
                    <Input type="date" {...form.register('dueDate')} />
                  </div>
                  <div>
                    <Label>Due Time</Label>
                    <Input type="time" {...form.register('dueTime')} />
                  </div>
                </div>

                <div>
                  <Label>Recurrence</Label>
                  <Select value={form.watch('recurrence')} onValueChange={(value) => form.setValue('recurrence', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RECURRENCE_OPTIONS.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt.charAt(0).toUpperCase() + opt.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Tags</Label>
                  <Input {...form.register('tags')} placeholder="Separate with commas" />
                </div>

                <div>
                  <Label>Notes</Label>
                  <Textarea {...form.register('notes')} placeholder="Additional notes" rows={3} />
                </div>

                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={handleClose}>
                    Cancel
                  </Button>
                  <Button type="submit">{editingId ? 'Update' : 'Add'} Task</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex gap-4 flex-wrap">
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => (
              <Card key={task.id} className="p-4 border-border/50 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => {
                      if (task.status === 'pending') {
                        completeTask(task.id);
                        toast.success('Task completed');
                      } else if (task.status === 'completed') {
                        restoreTask(task.id);
                        toast.success('Task restored');
                      }
                    }}
                    className="mt-1 flex-shrink-0"
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <Circle className="w-6 h-6 text-muted-foreground hover:text-foreground transition-colors" />
                    )}
                  </button>

                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className={`font-semibold text-foreground ${task.status === 'completed' ? 'line-through opacity-60' : ''}`}>
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                        )}
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button
                          onClick={() => handleEdit(task)}
                          className="p-2 hover:bg-secondary rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (task.status === 'archived') {
                              deleteTask(task.id);
                              toast.success('Task deleted');
                            } else {
                              archiveTask(task.id);
                              toast.success('Task archived');
                            }
                          }}
                          className="p-2 hover:bg-secondary rounded-lg transition-colors"
                        >
                          {task.status === 'archived' ? (
                            <Trash2 className="w-4 h-4" />
                          ) : (
                            <Archive className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mt-3 flex-wrap">
                      <span className="text-xs font-medium text-muted-foreground">{task.subject}</span>
                      <span className={`text-xs font-semibold px-2 py-1 rounded ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                      {task.dueDate && (
                        <span className="text-xs text-muted-foreground">Due: {task.dueDate}</span>
                      )}
                      {task.tags.length > 0 && (
                        <div className="flex gap-1">
                          {task.tags.map((tag) => (
                            <span key={tag} className="text-xs bg-secondary px-2 py-1 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {task.subtasks.length > 0 && (
                      <div className="mt-3 space-y-2 pl-2 border-l-2 border-border">
                        {task.subtasks.map((subtask) => (
                          <div key={subtask.id} className="flex items-center gap-2">
                            <Checkbox
                              checked={subtask.completed}
                              onCheckedChange={() => toggleSubtask(task.id, subtask.id)}
                            />
                            <span className={`text-sm ${subtask.completed ? 'line-through opacity-60' : ''}`}>
                              {subtask.title}
                            </span>
                            <button
                              onClick={() => deleteSubtask(task.id, subtask.id)}
                              className="ml-auto p-1 hover:bg-secondary rounded"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <Card className="p-12 border-border/50 text-center">
              <p className="text-muted-foreground">No tasks found. Create one to get started!</p>
            </Card>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
