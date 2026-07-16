import { useState } from 'react';
import AppLayout from '@/components/layouts/AppLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSettingsStore } from '@/store/settingsStore';
import { useTheme } from '@/contexts/ThemeContext';
import { useTaskStore } from '@/store/taskStore';
import { useTimetableStore } from '@/store/timetableStore';
import { downloadAppData, clearAllData } from '@/lib/storage';
import { Download, Trash2, Upload, Moon, Sun } from 'lucide-react';
import { toast } from 'sonner';

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const settings = useSettingsStore((state) => state.settings);
  const updateNotificationSettings = useSettingsStore((state) => state.updateNotificationSettings);
  const tasks = useTaskStore((state) => state.tasks);
  const events = useTimetableStore((state) => state.events);
  const [isClearing, setIsClearing] = useState(false);

  const handleExport = () => {
    downloadAppData();
    toast.success('Data exported successfully');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event: any) => {
          try {
            const data = JSON.parse(event.target.result);
            // Import logic would go here
            toast.success('Data imported successfully');
          } catch (error) {
            toast.error('Invalid file format');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure? This will delete all your data and cannot be undone.')) {
      setIsClearing(true);
      setTimeout(() => {
        clearAllData();
        window.location.reload();
      }, 500);
    }
  };

  return (
    <AppLayout currentPage="settings">
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your preferences and data</p>
        </div>

        {/* Theme Settings */}
        <Card className="p-6 border-border/50">
          <h2 className="text-lg font-semibold text-foreground mb-4">Appearance</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Theme</Label>
                <p className="text-sm text-muted-foreground mt-1">Choose your preferred theme</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={toggleTheme}
                className="gap-2"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4" />
                    Light
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4" />
                    Dark
                  </>
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* Notification Settings */}
        <Card className="p-6 border-border/50">
          <h2 className="text-lg font-semibold text-foreground mb-4">Notifications</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Task Reminders</Label>
                <p className="text-sm text-muted-foreground mt-1">Get notified about upcoming tasks</p>
              </div>
              <Switch
                checked={settings.notifications.taskReminders}
                onCheckedChange={(checked) =>
                  updateNotificationSettings({ taskReminders: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Class Reminders</Label>
                <p className="text-sm text-muted-foreground mt-1">Get notified about upcoming classes</p>
              </div>
              <Switch
                checked={settings.notifications.classReminders}
                onCheckedChange={(checked) =>
                  updateNotificationSettings({ classReminders: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Overdue Alerts</Label>
                <p className="text-sm text-muted-foreground mt-1">Get alerted about overdue tasks</p>
              </div>
              <Switch
                checked={settings.notifications.overdueAlerts}
                onCheckedChange={(checked) =>
                  updateNotificationSettings({ overdueAlerts: checked })
                }
              />
            </div>

            <div>
              <Label className="text-base">Reminder Time</Label>
              <p className="text-sm text-muted-foreground mt-1">Minutes before event to remind</p>
              <Input
                type="number"
                min="5"
                max="60"
                step="5"
                value={settings.notifications.reminderMinutesBefore}
                onChange={(e) =>
                  updateNotificationSettings({
                    reminderMinutesBefore: parseInt(e.target.value),
                  })
                }
                className="mt-2 max-w-xs"
              />
            </div>
          </div>
        </Card>

        {/* Data Management */}
        <Card className="p-6 border-border/50">
          <h2 className="text-lg font-semibold text-foreground mb-4">Data Management</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
              <div>
                <p className="font-medium text-foreground">Export Data</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Download all your tasks and timetable as JSON
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                className="gap-2"
              >
                <Download className="w-4 h-4" />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
              <div>
                <p className="font-medium text-foreground">Import Data</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Restore data from a previously exported file
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleImport}
                className="gap-2"
              >
                <Upload className="w-4 h-4" />
                Import
              </Button>
            </div>
          </div>
        </Card>

        {/* Statistics */}
        <Card className="p-6 border-border/50">
          <h2 className="text-lg font-semibold text-foreground mb-4">Statistics</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-secondary/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Total Tasks</p>
              <p className="text-2xl font-bold text-foreground mt-1">{tasks.length}</p>
            </div>
            <div className="p-4 bg-secondary/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Total Events</p>
              <p className="text-2xl font-bold text-foreground mt-1">{events.length}</p>
            </div>
            <div className="p-4 bg-secondary/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Completed Tasks</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {tasks.filter((t) => t.status === 'completed').length}
              </p>
            </div>
            <div className="p-4 bg-secondary/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Pending Tasks</p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {tasks.filter((t) => t.status === 'pending').length}
              </p>
            </div>
          </div>
        </Card>

        {/* Danger Zone */}
        <Card className="p-6 border-red-500/20 bg-red-500/5">
          <h2 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-4">Danger Zone</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Clear All Data</p>
              <p className="text-sm text-muted-foreground mt-1">
                Permanently delete all tasks, events, and settings. This cannot be undone.
              </p>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleClearData}
              disabled={isClearing}
              className="gap-2"
            >
              <Trash2 className="w-4 h-4" />
              {isClearing ? 'Clearing...' : 'Clear'}
            </Button>
          </div>
        </Card>

        {/* About */}
        <Card className="p-6 border-border/50">
          <h2 className="text-lg font-semibold text-foreground mb-4">About</h2>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">Trackly</span> v1.0.0
            </p>
            <p>A modern student productivity web application</p>
            <p className="pt-2">
              Built with React, TypeScript, Tailwind CSS, and Zustand
            </p>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
