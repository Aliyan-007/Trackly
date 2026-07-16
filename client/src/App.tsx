import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, Redirect } from "wouter";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./contexts/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import Home from "./pages/Home";
import { useAppInit } from "./hooks/useAppInit";
import { useStorePersist } from "./hooks/useStorePersist";

// Placeholder pages - will be replaced with actual implementations
import Dashboard from "./pages/Dashboard";
import Timetable from "./pages/Timetable";
import Tasks from "./pages/Tasks";
import HabitTrackerPage from "./pages/HabitTracker";
import Settings from "./pages/Settings";

function Router() {
  const { user } = useAuth();

  return (
    <Switch>
      <Route path="/">
        {user ? <Redirect to="/app/dashboard" /> : <Home />}
      </Route>
      
      <Route path="/app/:rest*">
        <ProtectedRoute>
          <Switch>
            <Route path="/app/dashboard" component={Dashboard} />
            <Route path="/app/timetable" component={Timetable} />
            <Route path="/app/tasks" component={Tasks} />
            <Route path="/app/habit-tracker" component={HabitTrackerPage} />
            <Route path="/app/settings" component={Settings} />
            <Route component={NotFound} />
          </Switch>
        </ProtectedRoute>
      </Route>

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  useAppInit();
  useStorePersist();

  return (
    <TooltipProvider>
      <Toaster />
      <Router />
    </TooltipProvider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ThemeProvider defaultTheme="light" switchable>
          <AppContent />
        </ThemeProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
