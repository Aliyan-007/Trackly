import { useState } from 'react';
import { Link } from 'wouter';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Calendar, CheckSquare2, BarChart3, Zap, Sparkles, ShieldCheck, Clock3 } from 'lucide-react';

export default function Home() {
  const { signInWithGoogle, signUpWithEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<{ type: 'success' | 'error' | 'idle'; message: string }>({
    type: 'idle',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const features = [
    {
      icon: Calendar,
      title: 'Weekly Timetable',
      description: 'Plan classes, study sessions, and campus events in a clear weekly view with a simple student-first layout.',
      href: '/app/timetable',
    },
    {
      icon: CheckSquare2,
      title: 'Task Manager',
      description: 'Keep assignments, priorities, and deadlines organized in one calm workspace that helps you stay ahead.',
      href: '/app/tasks',
    },
    {
      icon: BarChart3,
      title: 'Productivity Dashboard',
      description: 'See your progress through helpful charts and useful insights that make your week easier to understand.',
      href: '/app/dashboard',
    },
    {
      icon: Zap,
      title: 'Smart Habits',
      description: 'Track routines like studying, exercise, and sleep with a modern habit board that encourages consistency.',
      href: '/app/habit-tracker',
    },
  ];

  const highlights = [
    {
      icon: Sparkles,
      title: 'Built for students',
      text: 'Trackly brings your timetable, assignments, and habits together so your academic week feels manageable.',
    },
    {
      icon: ShieldCheck,
      title: 'Private and reliable',
      text: 'Your data stays in your browser, so you can revisit your progress without friction.',
    },
    {
      icon: Clock3,
      title: 'Fast to use',
      text: 'Spend less time organizing and more time learning with streamlined daily planning.',
    },
  ];

  const handleEmailSignUp = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus({ type: 'idle', message: '' });

    if (!email.trim() || !password.trim()) {
      setStatus({ type: 'error', message: 'Please enter both your email and a password.' });
      return;
    }

    setIsSubmitting(true);
    try {
      await signUpWithEmail(email.trim(), password);
      setStatus({
        type: 'success',
        message: 'Your account is being created. Check your inbox if email confirmation is enabled.',
      });
      setEmail('');
      setPassword('');
    } catch (error) {
      setStatus({
        type: 'error',
        message: error instanceof Error ? error.message : 'Something went wrong while creating your account.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/">
            <a className="flex items-center gap-2 transition-opacity hover:opacity-80">
              <img src="/logo.png" alt="Trackly logo" className="h-8 w-8 rounded-lg object-contain" />
              <span className="text-xl font-bold text-foreground">Trackly</span>
            </a>
          </Link>
          <Button onClick={signInWithGoogle}>Continue with Google</Button>
        </div>
      </nav>

      <section className="relative overflow-hidden pb-24 pt-20 sm:pb-32 sm:pt-32">
        <div
          className="absolute inset-0 -z-10 opacity-40"
          style={{
            backgroundImage: 'url(/manus-storage/trackly-hero-bg_5c039ce0.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />

        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                  Student productivity, simplified
                </div>
                <h1 className="text-4xl font-bold leading-tight text-foreground sm:text-5xl lg:text-6xl">
                  Plan better, study smarter, and build steady habits.
                </h1>
                <p className="max-w-2xl text-lg text-muted-foreground sm:text-xl">
                  Trackly combines your timetable, task list, and weekly habit tracking into one focused workspace for students who want clarity without overwhelm.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button size="lg" className="w-full sm:w-auto" onClick={signInWithGoogle}>
                  Continue with Google
                </Button>
                <Button size="lg" variant="outline" className="w-full sm:w-auto" onClick={() => window.location.assign('/register.html')}>
                  Sign up with email
                </Button>
              </div>

              <div className="flex items-center gap-4 pt-2">
                <div className="flex -space-x-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-10 w-10 rounded-full border-2 border-background bg-gradient-to-br from-primary to-primary/60" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">Trusted by students who want calm, consistent progress.</p>
              </div>
            </div>

            <Card className="border-border/60 bg-card/80 p-6 shadow-lg shadow-primary/5">
              <div className="mb-4">
                <p className="text-sm font-semibold text-primary">Quick start</p>
                <h2 className="mt-1 text-2xl font-semibold text-foreground">Create your account in seconds</h2>
              </div>

              <form onSubmit={handleEmailSignUp} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground" htmlFor="landing-email">Email</label>
                  <input
                    id="landing-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-0 focus:border-primary"
                    placeholder=""
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground" htmlFor="landing-password">Password</label>
                  <input
                    id="landing-password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                    placeholder=""
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating account...' : 'Create account with email'}
                </Button>
              </form>

              {status.message ? (
                <p className={`mt-4 text-sm ${status.type === 'error' ? 'text-red-600' : 'text-emerald-600'}`}>
                  {status.message}
                </p>
              ) : null}
            </Card>
          </div>
        </div>
      </section>

      <section className="bg-card/50 py-20 sm:py-28">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">Why Trackly stands out</h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              It is more than a planner. Trackly is a calm command center for your week as a student.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {highlights.map((item, index) => {
              const Icon = item.icon;
              return (
                <Card key={index} className="border-border/60 bg-background/70 p-6">
                  <div className="mb-4 inline-flex rounded-full bg-primary/10 p-2 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">Everything you need to stay on track</h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              From daily planning to long-term habits, Trackly helps you keep every part of student life in one place.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <a key={index} href={feature.href} className="block">
                  <Card className="h-full border-border/50 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                    <div className="mb-4">
                      <Icon className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-foreground">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </Card>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 to-primary/5 p-8 text-center sm:p-12">
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">Ready to make your week feel lighter?</h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              Start with a simple sign-up, connect with Google if you prefer, and turn your study routine into something sustainable.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button size="lg" onClick={signInWithGoogle}>Continue with Google</Button>
              <Button size="lg" variant="outline" onClick={() => window.location.assign('/register.html')}>
                Create account
              </Button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-card/50 py-12">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 grid gap-8 md:grid-cols-4">
            <div>
              <div className="mb-4 flex items-center gap-2">
                <img src="/logo.png" alt="Trackly logo" className="h-6 w-6 rounded-md object-contain" />
                <span className="font-bold text-foreground">Trackly</span>
              </div>
              <p className="text-sm text-muted-foreground">A calm productivity workspace for modern students.</p>
            </div>

            <div>
              <h4 className="mb-4 font-semibold text-foreground">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="/app/timetable" className="transition-colors hover:text-foreground">Timetable</a></li>
                <li><a href="/app/dashboard" className="transition-colors hover:text-foreground">Dashboard</a></li>
                <li><a href="/app/habit-tracker" className="transition-colors hover:text-foreground">Habit Tracker</a></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 font-semibold text-foreground">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#about" className="transition-colors hover:text-foreground">About</a></li>
                <li><a href="#features" className="transition-colors hover:text-foreground">Features</a></li>
                <li><a href="mailto:hello@trackly.app" className="transition-colors hover:text-foreground">Contact</a></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 font-semibold text-foreground">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="transition-colors hover:text-foreground">Privacy</a></li>
                <li><a href="#" className="transition-colors hover:text-foreground">Terms</a></li>
                <li><a href="#" className="transition-colors hover:text-foreground">Cookies</a></li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
            <p className="text-sm text-muted-foreground">&copy; 2024 Trackly. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-muted-foreground transition-colors hover:text-foreground">Twitter</a>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="text-muted-foreground transition-colors hover:text-foreground">GitHub</a>
              <a href="https://discord.com" target="_blank" rel="noreferrer" className="text-muted-foreground transition-colors hover:text-foreground">Discord</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
