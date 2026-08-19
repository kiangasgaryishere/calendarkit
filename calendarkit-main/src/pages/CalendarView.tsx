import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { format, addMonths, subMonths, startOfYear, endOfYear, isAfter, isBefore, isWithinInterval, isValid } from 'date-fns';
import Calendar from '@/components/calendar/Calendar';
import TaskList from '@/components/tasks/TaskList';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import CustomHeader from '@/components/layout/CustomHeader';
import { CalendarIcon } from 'lucide-react';
import { useCustomToast } from '@/lib/notifications';
import { useNavigate, useParams } from 'react-router-dom';
import { CalendarEvent } from '@/components/calendar/types';
import { useTasks } from '@/hooks/useTasks';

const CalendarView = () => {
  const navigate = useNavigate();
  const { year, month } = useParams();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const { showToast } = useCustomToast();
  const { tasks, updateTask, deleteTask } = useTasks();
  
  // Flag to prevent recursive updates
  const [isUpdatingDate, setIsUpdatingDate] = useState(false);
  
  // Parse year and month from URL params or use current date
  const getInitialDate = () => {
    try {
      if (year && month) {
        const parsedYear = parseInt(year);
        const parsedMonth = parseInt(month) - 1; // Adjust for zero-based index
        
        // Validate the parsed values
        if (isNaN(parsedYear) || isNaN(parsedMonth) || 
            parsedMonth < 0 || parsedMonth > 11 || 
            parsedYear < 1900 || parsedYear > 2100) {
          return new Date(); // Return current date if invalid
        }
        
        const date = new Date(parsedYear, parsedMonth);
        return isValid(date) ? date : new Date();
      }
    } catch (error) {
      console.error("Error parsing date from params:", error);
    }
    return new Date(); // Default to current date
  };
  
  const [currentDate, setCurrentDate] = useState(getInitialDate());
  
  // Convert database tasks to CalendarEvent format
  const calendarTasks = useMemo<CalendarEvent[]>(() => {
    return tasks
      .filter(t => t.due_date)
      .map(t => ({
        id: t.id,
        title: t.title,
        date: new Date(t.due_date!),
        type: "task" as const,
        priority: t.priority as 'low' | 'medium' | 'high'
      }));
  }, [tasks]);
  
  // Update the current date when URL params change
  useEffect(() => {
    if (!isUpdatingDate && year && month) {
      try {
        const newDate = new Date(parseInt(year), parseInt(month) - 1);
        if (isValid(newDate)) {
          setCurrentDate(newDate);
        }
      } catch (error) {
        console.error("Error updating date from URL params:", error);
      }
    }
  }, [year, month, isUpdatingDate]);

  const handleAddTaskToCalendar = async (date: Date, taskId: string, taskTitle: string, priority: string) => {
    try {
      await updateTask(taskId, {
        due_date: date.toISOString(),
        priority: priority as 'low' | 'medium' | 'high'
      });
      
      const exists = calendarTasks.some(task => task.id === taskId);
      
      showToast({
        title: exists ? "Task rescheduled" : "Task scheduled",
        description: `"${taskTitle}" ${exists ? 'rescheduled to' : 'scheduled for'} ${format(date, 'MMMM d, yyyy')}`
      });
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to schedule task"
      });
    }
  };
  
  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTask(taskId);
      showToast({
        title: "Task deleted",
        description: "Task has been removed"
      });
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to delete task"
      });
    }
  };

  const handleRemoveFromCalendar = async (taskId: string) => {
    try {
      await updateTask(taskId, { due_date: null });
      showToast({
        title: "Task removed from calendar",
        description: "Task date has been cleared"
      });
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to remove task from calendar"
      });
    }
  };
  
  const handleFocusTask = (taskTitles: string[]) => {
    localStorage.setItem('focusTasks', JSON.stringify(taskTitles));
    navigate('/pomodoro');
    
    showToast({
      title: `${taskTitles.length > 1 ? 'Tasks' : 'Task'} ready for focus`,
      description: `${taskTitles.length} ${taskTitles.length > 1 ? 'tasks' : 'task'} added to focus timer`
    });
  };

  // Update task priority in database
  const handleUpdateTaskPriority = async (taskId: string, newPriority: string) => {
    try {
      await updateTask(taskId, { priority: newPriority as 'low' | 'medium' | 'high' });
      showToast({
        title: "Priority updated",
        description: "Task priority has been updated"
      });
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to update task priority"
      });
    }
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    
    // Show toast notification when a date is selected
    showToast({
      title: "Date selected",
      description: `Viewing tasks for ${format(date, 'MMMM d, yyyy')}`
    });
  };
  
  const handleDateDoubleClick = (date: Date) => {
    // Navigate to tasks view with date parameter
    navigate(`/tasks?date=${format(date, 'yyyy-MM-dd')}&from=/calendar`);
  };
  
  // Use useCallback to prevent unnecessary re-renders
  const handleMonthChange = useCallback((newDate: Date) => {
    // Ensure the date is valid before navigation
    try {
      if (!isValid(newDate)) {
        console.error("Invalid date in month change:", newDate);
        return;
      }
      
      const year = newDate.getFullYear();
      const month = newDate.getMonth() + 1; // Convert to 1-based for URL
      
      // Prevent recursive updates
      setIsUpdatingDate(true);
      
      // Update URL when month changes
      navigate(`/calendar/${year}/${month}`);
      setCurrentDate(newDate);
      
      // Reset the updating flag after a short delay
      setTimeout(() => setIsUpdatingDate(false), 50);
    } catch (error) {
      console.error("Error navigating to month:", error);
      setIsUpdatingDate(false);
      showToast({
        title: "Navigation Error",
        description: "Unable to navigate to the selected month."
      });
    }
  }, [navigate, showToast]);
  
  // New function to handle navigation to previous year
  const handlePrevYear = useCallback(() => {
    try {
      const newDate = new Date(currentDate);
      newDate.setFullYear(newDate.getFullYear() - 1);
      
      if (isValid(newDate)) {
        handleMonthChange(newDate);
      }
    } catch (error) {
      console.error("Error navigating to previous year:", error);
      showToast({
        title: "Navigation Error",
        description: "Unable to navigate to the previous year."
      });
    }
  }, [currentDate, handleMonthChange, showToast]);
  
  // New function to handle navigation to next year
  const handleNextYear = useCallback(() => {
    try {
      const newDate = new Date(currentDate);
      newDate.setFullYear(newDate.getFullYear() + 1);
      
      if (isValid(newDate)) {
        handleMonthChange(newDate);
      }
    } catch (error) {
      console.error("Error navigating to next year:", error);
      showToast({
        title: "Navigation Error",
        description: "Unable to navigate to the next year."
      });
    }
  }, [currentDate, handleMonthChange, showToast]);
  
  return (
    <DndProvider backend={HTML5Backend}>
      <div>
        <CustomHeader 
          icon={<CalendarIcon className="h-5 w-5" />}
          title="Calendar"
          description="Manage your tasks and schedule"
        />
        
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <Calendar 
              events={calendarTasks}
              onAddEvent={handleAddTaskToCalendar}
              onDateClick={handleDateClick}
              onDateDoubleClick={handleDateDoubleClick}
              onDeleteEvent={handleDeleteTask}
              onRemoveFromCalendar={handleRemoveFromCalendar}
              onMonthChange={handleMonthChange}
              onPrevYear={handlePrevYear}
              onNextYear={handleNextYear}
              currentDate={currentDate}
              />
          </div>
          <div>
            <TaskList 
              selectedDate={selectedDate}
              onAddToCalendar={handleAddTaskToCalendar}
              onRemoveFromCalendar={handleRemoveFromCalendar}
              onFocusTask={handleFocusTask}
              onUpdatePriority={handleUpdateTaskPriority}
            />
          </div>
        </div>
      </div>
    </DndProvider>
  );
};

export default CalendarView;
