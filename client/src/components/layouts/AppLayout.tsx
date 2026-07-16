/**
 * App Layout
 * Main layout wrapper for authenticated app pages
 */

import { ReactNode } from 'react';
import { Link } from 'wouter';
import { Menu, X, Moon, Sun, Settings, LogOut, User } from 'lucide-react';
import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AppLayoutProps {
  children: ReactNode;
  currentPage?: 'dashboard' | 'timetable' | 'tasks' | 'habit-tracker' | 'settings';
}

const LOGO_URL = '/logo.png';

export default function AppLayout({ children, currentPage }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();

  const navItems = [
    { label: 'Dashboard', href: '/app/dashboard', id: 'dashboard' },
    { label: 'Timetable', href: '/app/timetable', id: 'timetable' },
    { label: 'Tasks', href: '/app/tasks', id: 'tasks' },
    { label: 'Habit Tracker', href: '/app/habit-tracker', id: 'habit-tracker' },
    { label: 'Settings', href: '/app/settings', id: 'settings' },
  ];

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 bg-card border-r border-border transition-transform duration-300 ease-out lg:relative lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <Link href="/app/dashboard">
            <div className="p-6 border-b border-border flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
                <img src={LOGO_URL} alt="Trackly logo" className="h-7 w-7 rounded-lg object-contain" />
              </div>
              <span className="text-lg font-bold text-foreground">Trackly</span>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => (
              <Link key={item.id} href={item.href}>
                <a
                  className={cn(
                    'flex items-center px-4 py-3 rounded-xl transition-all duration-200 group',
                    currentPage === item.id
                      ? 'bg-primary text-primary-foreground font-semibold shadow-sm shadow-primary/20'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  )}
                >
                  <span className={cn(
                    "w-1.5 h-1.5 rounded-full mr-3 transition-all",
                    currentPage === item.id ? "bg-primary-foreground scale-100" : "bg-transparent scale-0 group-hover:bg-primary/40 group-hover:scale-100"
                  )} />
                  {item.label}
                </a>
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-border space-y-2">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              className="w-full justify-start gap-2"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4" />
                  Light Mode
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" />
                  Dark Mode
                </>
              )}
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-background/80 backdrop-blur-md border-b border-border px-6 py-4 flex items-center justify-between lg:justify-end sticky top-0 z-30">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
            >
              {sidebarOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
            <Link href="/app/dashboard">
              <a className="flex items-center gap-2">
                <img src={LOGO_URL} alt="Trackly logo" className="h-7 w-7 rounded-lg object-contain" />
                <span className="text-sm font-semibold text-foreground">Trackly</span>
              </a>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 mr-2 px-3 py-1 bg-secondary rounded-full">
              <User className="w-4 h-4" />
              <span className="text-xs font-medium truncate max-w-[150px]">
                {user?.email}
              </span>
            </div>
            <Link href="/app/settings">
              <button className="p-2 hover:bg-secondary rounded-lg transition-colors" title="Settings">
                <Settings className="w-5 h-5" />
              </button>
            </Link>
            <button 
              onClick={signOut}
              className="p-2 hover:bg-destructive/10 text-destructive rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <div className="p-6 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
