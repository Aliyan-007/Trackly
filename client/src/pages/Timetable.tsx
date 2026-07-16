import { useState, useMemo } from 'react';
import AppLayout from '@/components/layouts/AppLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useTimetableStore } from '@/store/timetableStore';
import { TimetableEvent, DayOfWeek, EventCategory } from '@/types';
import { Plus, Trash2, Edit2, AlertCircle } from 'lucide-react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

const eventSchema = z.object({
  subject: z.string().min(1, 'Subject is required'),
  day: z.string().min(1, 'Day is required'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format'),
  location: z.string().optional(),
  category: z.string().default('class'),
  notes: z.string().optional(),
  color: z.string().default('#3B82F6'),
});

type EventFormData = z.infer<typeof eventSchema>;

const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const CATEGORIES: EventCategory[] = ['class', 'lab', 'tutorial', 'seminar', 'other'];
const COLORS = ['#3B82F6', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

export default function Timetable() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const events = useTimetableStore((state) => state.events);
  const addEvent = useTimetableStore((state) => state.addEvent);
  const updateEvent = useTimetableStore((state) => state.updateEvent);
  const deleteEvent = useTimetableStore((state) => state.deleteEvent);
  const checkConflict = useTimetableStore((state) => state.checkConflict);
  const getConflictingEvents = useTimetableStore((state) => state.getConflictingEvents);

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      subject: '',
      day: 'Monday',
      startTime: '09:00',
      endTime: '10:00',
      location: '',
      category: 'class',
      notes: '',
      color: '#3B82F6',
    },
  });

  const onSubmit: SubmitHandler<EventFormData> = (data) => {
    const hasConflict = checkConflict(
      data.day as DayOfWeek,
      data.startTime,
      data.endTime,
      editingId || undefined
    );

    if (hasConflict) {
      const conflicts = getConflictingEvents(
        data.day as DayOfWeek,
        data.startTime,
        data.endTime,
        editingId || undefined
      );
      toast.error(`Time conflict with ${conflicts[0]?.subject}`);
      return;
    }

    if (editingId) {
      updateEvent(editingId, data as Partial<TimetableEvent>);
      toast.success('Event updated');
      setEditingId(null);
    } else {
      addEvent(data as Omit<TimetableEvent, 'id' | 'createdAt' | 'updatedAt'>);
      toast.success('Event added');
    }

    form.reset();
    setIsOpen(false);
  };

  const handleEdit = (event: TimetableEvent) => {
    setEditingId(event.id);
    form.reset(event);
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setEditingId(null);
    form.reset();
  };

  const eventsByDay = useMemo(() => {
    const grouped: Record<DayOfWeek, TimetableEvent[]> = {
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
      Saturday: [],
      Sunday: [],
    };

    events.forEach((event) => {
      grouped[event.day].push(event);
    });

    Object.keys(grouped).forEach((day) => {
      grouped[day as DayOfWeek].sort((a, b) => a.startTime.localeCompare(b.startTime));
    });

    return grouped;
  }, [events]);

  return (
    <AppLayout currentPage="timetable">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Weekly Timetable</h1>
            <p className="text-muted-foreground mt-2">Manage your class schedule</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingId(null);
                form.reset();
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Add Event
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingId ? 'Edit Event' : 'Add New Event'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <Label>Subject</Label>
                  <Input {...form.register('subject')} placeholder="e.g., Mathematics" />
                  {form.formState.errors.subject && (
                    <p className="text-sm text-destructive mt-1">{form.formState.errors.subject.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Day</Label>
                    <Select value={form.watch('day')} onValueChange={(value) => form.setValue('day', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DAYS.map((day) => (
                          <SelectItem key={day} value={day}>
                            {day}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Category</Label>
                    <Select value={form.watch('category')} onValueChange={(value) => form.setValue('category', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat.charAt(0).toUpperCase() + cat.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Start Time</Label>
                    <Input type="time" {...form.register('startTime')} />
                  </div>
                  <div>
                    <Label>End Time</Label>
                    <Input type="time" {...form.register('endTime')} />
                  </div>
                </div>

                <div>
                  <Label>Location</Label>
                  <Input {...form.register('location')} placeholder="e.g., Room 101" />
                </div>

                <div>
                  <Label>Color</Label>
                  <div className="flex gap-2 flex-wrap">
                    {COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className={`w-8 h-8 rounded-lg border-2 transition-all ${
                          form.watch('color') === color ? 'border-foreground scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => form.setValue('color', color)}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Notes</Label>
                  <Textarea {...form.register('notes')} placeholder="Add any notes..." rows={3} />
                </div>

                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={handleClose}>
                    Cancel
                  </Button>
                  <Button type="submit">{editingId ? 'Update' : 'Add'} Event</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
          {DAYS.map((day) => (
            <Card key={day} className="p-4 border-border/50">
              <h2 className="font-semibold text-foreground mb-4 text-center">{day}</h2>
              <div className="space-y-2 min-h-96">
                {eventsByDay[day].length > 0 ? (
                  eventsByDay[day].map((event) => (
                    <div
                      key={event.id}
                      className="p-3 rounded-lg text-white text-sm break-words group hover:shadow-md transition-shadow"
                      style={{ backgroundColor: event.color }}
                    >
                      <p className="font-semibold text-xs opacity-90">{event.startTime}</p>
                      <p className="font-medium mt-1">{event.subject}</p>
                      {event.location && <p className="text-xs opacity-75 mt-1">{event.location}</p>}
                      <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEdit(event)}
                          className="p-1 hover:bg-white/20 rounded"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => {
                            deleteEvent(event.id);
                            toast.success('Event deleted');
                          }}
                          className="p-1 hover:bg-white/20 rounded"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground text-center py-8">No events</p>
                )}
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-6 border-border/50">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground">Conflict Detection</p>
              <p className="text-sm text-muted-foreground mt-1">
                Trackly automatically detects time conflicts when adding or editing events. You will be notified if there is an overlap.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
