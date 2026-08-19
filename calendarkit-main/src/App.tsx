import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, RouterProvider, createBrowserRouter, Navigate } from "react-router-dom";
import { HTML5Backend } from "react-dnd-html5-backend";
import { DndProvider } from "react-dnd";
import { useState, createContext, useContext, useEffect } from "react";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import AppLayout from "@/components/layout/AppLayout";
import Index from "@/pages/Index";
import CalendarView from "@/pages/CalendarView";
import TasksView from "@/pages/TasksView";
import KnowledgeView from "@/pages/KnowledgeView";
import NoteEditor from "@/components/knowledge/NoteEditor";
import PomodoroView from "@/pages/PomodoroView";
import NotFound from "@/pages/NotFound";
import SettingsView from "@/pages/SettingsView";
import AuthPage from "@/pages/AuthPage";

const queryClient = new QueryClient();

// Create notification context
interface NotificationContextType {
  notificationsEnabled: boolean;
  toggleNotifications: (enabled: boolean) => void;
}

export const NotificationContext = createContext<NotificationContextType>({
  notificationsEnabled: true,
  toggleNotifications: () => {}
});

export const useNotifications = () => useContext(NotificationContext);

// Create theme context
interface ThemeContextType {
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextType>({
  isDarkMode: false,
  toggleTheme: () => {}
});

export const useTheme = () => useContext(ThemeContext);

// Protected route component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
}

function App() {
  const [isDarkMode, setIsDarkMode] = useState(
    localStorage.getItem('darkMode') === 'true'
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    localStorage.getItem('notificationsEnabled') === 'true'
  );

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Initialize notifications setting in localStorage if not set
  useEffect(() => {
    if (localStorage.getItem('notificationsEnabled') === null) {
      localStorage.setItem('notificationsEnabled', 'false');
    }
  }, []);

  const toggleNotifications = (enabled: boolean) => {
    setNotificationsEnabled(enabled);
    localStorage.setItem('notificationsEnabled', enabled.toString());
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <AuthProvider>
      <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
        <NotificationContext.Provider value={{ notificationsEnabled, toggleNotifications }}>
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>
              <DndProvider backend={HTML5Backend}>
                <RouterProvider
                  router={createBrowserRouter([
                    {
                      path: '/auth',
                      element: <AuthPage />,
                    },
                    {
                      path: '/',
                      element: (
                        <ProtectedRoute>
                          <AppLayout />
                        </ProtectedRoute>
                      ),
                      errorElement: <NotFound />,
                      children: [
                        {
                          index: true,
                          element: <CalendarView />,
                        },
                        {
                          path: 'calendar',
                          element: <CalendarView />,
                        },
                        {
                          path: 'calendar/:year/:month',
                          element: <CalendarView />,
                        },
                        {
                          path: 'tasks',
                          element: <TasksView />,
                        },
                        {
                          path: 'knowledge',
                          element: <KnowledgeView />,
                        },
                        {
                          path: 'pomodoro',
                          element: <PomodoroView />,
                        },
                        {
                          path: 'settings',
                          element: <SettingsView />,
                        }
                      ],
                    },
                  ])}
                />
              </DndProvider>
              <Toaster />
              <Sonner />
            </TooltipProvider>
          </QueryClientProvider>
        </NotificationContext.Provider>
      </ThemeContext.Provider>
    </AuthProvider>
  );
}

export default App;
