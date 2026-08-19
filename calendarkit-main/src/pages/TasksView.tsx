import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { format, isValid, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, ArrowLeft } from 'lucide-react';
import CustomHeader from '@/components/layout/CustomHeader';
import { useCustomToast } from '@/lib/notifications';
import TaskBoard from '@/components/tasks/TaskBoard';

const TasksView = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [previousPage, setPreviousPage] = useState<string>('/');
  const { showToast } = useCustomToast();
  
  useEffect(() => {
    // Extract date from URL query parameters
    const params = new URLSearchParams(location.search);
    const dateParam = params.get('date');
    const fromParam = params.get('from');
    
    if (fromParam) {
      setPreviousPage(fromParam);
    }
    
    if (dateParam) {
      const parsedDate = parseISO(dateParam);
      if (isValid(parsedDate)) {
        setSelectedDate(parsedDate);
        
        // Show toast notification when date is loaded from URL
        showToast({
          title: `Tasks for ${format(parsedDate, 'MMMM d, yyyy')}`,
          description: "Viewing and managing tasks scheduled for this specific date"
        });
      }
    } else {
      setSelectedDate(null);
    }
  }, [location.search, showToast]);
  
  const handleBackToAllTasks = () => {
    navigate(previousPage);
  };
  
  const handleFocusTask = (taskTitle: string) => {
    localStorage.setItem('focusTasks', JSON.stringify([taskTitle]));
    navigate('/pomodoro');
    
    showToast({
      title: 'Task ready for focus',
      description: `"${taskTitle}" added to focus timer`
    });
  };
  
  return (
    <div className="space-y-6">
      <CustomHeader 
        icon={<CalendarIcon className="h-5 w-5" />}
        title={selectedDate ? `Tasks for ${format(selectedDate, 'MMMM d, yyyy')}` : 'All Tasks'}
        description={selectedDate 
          ? "Viewing and managing tasks scheduled for this specific date" 
          : "Manage your tasks and stay organized with priority-based task management"}
      />
      
      {selectedDate && (
        <div className="mb-6">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleBackToAllTasks}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to {previousPage === '/calendar' ? 'Calendar' : 'All Tasks'}</span>
          </Button>
        </div>
      )}
      
      <div className="w-full">
        <TaskBoard onFocusTask={handleFocusTask} />
      </div>
    </div>
  );
};

export default TasksView;
