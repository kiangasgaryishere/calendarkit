import React, { useState } from 'react';
import Calendar from '@/components/calendar/Calendar';
import TaskList from '@/components/tasks/TaskList';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Timer } from 'lucide-react';
import { format } from 'date-fns';
import { useCustomToast } from '@/lib/notifications';
import CustomHeader from '@/components/layout/CustomHeader';
import { CalendarEvent } from '@/components/calendar/types';

const Index = () => {
  const navigate = useNavigate();
  const { showToast } = useCustomToast();
  
  const [events, setEvents] = useState<CalendarEvent[]>([
    { id: '1', title: 'Team Meeting', date: new Date(2023, 4, 15), type: 'meeting', priority: 'high' },
    { id: '2', title: 'Project Review', date: new Date(2023, 4, 20), type: 'meeting', priority: 'medium' },
  ]);

  const handleAddEvent = (date: Date, taskId: string, taskTitle: string, priority: string) => {
    console.log('Adding task to calendar:', taskId, 'Date:', date, 'Title:', taskTitle, 'Priority:', priority);
    
    // Create a new event from the dropped task
    const newEvent: CalendarEvent = {
      id: `event-${Date.now()}`,
      title: taskTitle || `Task #${taskId}`,
      date: date,
      type: 'task',
      priority: priority as 'low' | 'medium' | 'high' || 'medium',
    };

    setEvents(prevEvents => [...prevEvents, newEvent]);
    showToast({
      title: "Task scheduled",
      description: `Task "${taskTitle}" has been added to ${date.toLocaleDateString()}`,
    });
  };

  const handleFocusTask = (taskTitles: string[]) => {
    // Store the selected tasks in localStorage to be accessed by the PomodoroView
    localStorage.setItem('focusTasks', JSON.stringify(taskTitles));
    
    // Navigate to the Pomodoro timer
    navigate('/pomodoro');
    
    showToast({
      title: `${taskTitles.length > 1 ? 'Tasks' : 'Task'} ready for focus`,
      description: `${taskTitles.length} ${taskTitles.length > 1 ? 'tasks' : 'task'} added to focus timer`
    });
  };

  // Custom calendar that navigates to tasks with 'from' parameter
  const CustomCalendar = () => {
    const handleDateDoubleClick = (day: Date) => {
      navigate(`/tasks?date=${format(day, 'yyyy-MM-dd')}&from=/`);
    };
    
    return (
      <Calendar 
        events={events} 
        onAddEvent={handleAddEvent} 
        onDateDoubleClick={handleDateDoubleClick}
      />
    );
  };

  return (
    <div className="space-y-8">
      <CustomHeader />
      
      <section className="mb-8 animate-fade-in" style={{ '--index': '0' } as React.CSSProperties}>
        <div className="glass-card p-8 text-center">
          <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full mb-4">
            Welcome to CalendarKit
          </span>
          <h1 className="text-4xl font-bold mb-4">
            Your all-in-one productivity suite
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
            Seamlessly manage your calendar, tasks, and knowledge in one elegant, minimalist interface.
            Designed with clarity and efficiency in mind.
          </p>
        </div>
      </section>
      
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="col-span-2 animate-fade-in" style={{ '--index': '1' } as React.CSSProperties}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-medium">Calendar</h2>
            <Link to="/calendar">
              <Button variant="ghost" size="sm" className="gap-1">
                <span>View full calendar</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <CustomCalendar />
        </div>
        
        <div className="animate-fade-in" style={{ '--index': '2' } as React.CSSProperties}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-medium">Tasks</h2>
            <Link to="/tasks">
              <Button variant="ghost" size="sm" className="gap-1">
                <span>View all tasks</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <TaskList onFocusTask={handleFocusTask} />
        </div>
      </section>
      
      <section className="animate-fade-in" style={{ '--index': '3' } as React.CSSProperties}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-medium">Focus Timer</h2>
          <Link to="/pomodoro">
            <Button variant="ghost" size="sm" className="gap-1">
              <span>Open focus timer</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
        <div className="glass-card p-6 flex flex-col items-center justify-center">
          <Timer className="w-12 h-12 mb-4 text-primary opacity-70" />
          <h3 className="text-lg font-medium mb-2">Pomodoro Timer</h3>
          <p className="text-muted-foreground text-center mb-4">
            Boost your productivity with our fun and engaging Pomodoro timer. Watch your virtual pet grow as you focus!
          </p>
          <Link to="/pomodoro">
            <Button>Start Focus Session</Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Index;
