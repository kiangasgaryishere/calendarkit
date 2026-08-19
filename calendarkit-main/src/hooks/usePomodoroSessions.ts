import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface PomodoroSession {
  id: string;
  user_id: string;
  task_id?: string;
  session_type: 'focus' | 'short_break' | 'long_break';
  duration: number;
  completed: boolean;
  started_at: string;
  completed_at?: string;
  created_at: string;
}

export function usePomodoroSessions() {
  const [sessions, setSessions] = useState<PomodoroSession[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchSessions = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('pomodoro_sessions')
        .select('*')
        .order('started_at', { ascending: false });

      if (error) throw error;
      setSessions((data as PomodoroSession[]) || []);
    } catch (error: any) {
      toast({
        title: "Error fetching sessions",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [user]);

  const startSession = async (
    session_type: 'focus' | 'short_break' | 'long_break',
    duration: number,
    task_id?: string
  ) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('pomodoro_sessions')
        .insert([{
          user_id: user.id,
          session_type,
          duration,
          task_id,
          completed: false,
        }])
        .select()
        .single();

      if (error) throw error;
      setSessions([data as PomodoroSession, ...sessions]);
      return data;
    } catch (error: any) {
      toast({
        title: "Error starting session",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const completeSession = async (id: string) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('pomodoro_sessions')
        .update({
          completed: true,
          completed_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setSessions(sessions.map(s => s.id === id ? (data as PomodoroSession) : s));
      return data;
    } catch (error: any) {
      toast({
        title: "Error completing session",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return {
    sessions,
    loading,
    startSession,
    completeSession,
    refetch: fetchSessions,
  };
}
