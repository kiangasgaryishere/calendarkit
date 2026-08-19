import React, { useState, useEffect, useCallback } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addYears, subYears, addMonths, subMonths, isValid, startOfWeek, endOfWeek, addDays } from 'date-fns';
import { ChevronLeft, ChevronRight, Trash2, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useCustomToast } from '@/lib/notifications';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";  
import { playTaskCompletionSound } from '@/lib/soundEffects';
import { CalendarEvent } from './types';
import { useDrop } from 'react-dnd';

interface CalendarProps {
  events: CalendarEvent[];
  onAddEvent: (date: Date, taskId: string, taskTitle: string, priority: string) => void;
  onDateClick?: (date: Date) => void;
  onDateDoubleClick: (date: Date) => void;
  onDeleteEvent?: (taskId: string) => void;
  onRemoveFromCalendar?: (taskId: string) => void;
  onMonthChange?: (newDate: Date) => void;
  onPrevYear?: () => void;
  onNextYear?: () => void;
  currentDate?: Date;
}

const Calendar: React.FC<CalendarProps> = ({ 
  events, 
  onAddEvent, 
  onDateClick,
  onDateDoubleClick, 
  onDeleteEvent, 
  onRemoveFromCalendar,
  onMonthChange,
  onPrevYear,
  onNextYear,
  currentDate
}) => {
  // Ensure we always have a valid date, defaulting to today
  const getValidDate = (date: Date | undefined): Date => {
    if (!date || !isValid(date)) {
      return new Date();
    }
    return date;
  };

  const [currentMonth, setCurrentMonth] = useState(getValidDate(currentDate));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showAnimation, setShowAnimation] = useState<string | null>(null);
  const { showToast } = useCustomToast();
  
  // Flag to prevent recursive updates between parent and child
  const [isUpdatingMonth, setIsUpdatingMonth] = useState(false);
  
  // Update internal state when currentDate prop changes
  useEffect(() => {
    if (currentDate && isValid(currentDate) && !isUpdatingMonth) {
      setCurrentMonth(currentDate);
    }
  }, [currentDate, isUpdatingMonth]);
  
  // Safely notify parent of date changes without causing recursive updates
  const notifyParentOfChange = useCallback((newDate: Date) => {
    if (onMonthChange && isValid(newDate)) {
      setIsUpdatingMonth(true);
      try {
        onMonthChange(newDate);
      } catch (error) {
        console.error('Error in month change notification:', error);
      } finally {
        // Reset the flag after a short delay to ensure state updates have propagated
        setTimeout(() => setIsUpdatingMonth(false), 50);
      }
    }
  }, [onMonthChange]);
  
  // Add useEffect to handle month changes
  useEffect(() => {
    // Keep this simple - just focused on handling the month change
    // and avoiding any unintended navigation side effects
    
    // Optionally reset selected date when month changes
    if (selectedDate) {
      const selectedMonth = selectedDate.getMonth();
      const selectedYear = selectedDate.getFullYear();
      const currentMonthValue = currentMonth.getMonth();
      const currentYear = currentMonth.getFullYear();
      
      if (selectedMonth !== currentMonthValue || selectedYear !== currentYear) {
        setSelectedDate(null);
      }
    }
  }, [currentMonth, selectedDate]);
  
  const handleDayClick = (day: Date) => {
    if (!isValid(day)) return;
    
    setSelectedDate(day);
    if (onDateClick) {
      onDateClick(day);
    }
  };
  
  const handlePrevMonth = (e: React.MouseEvent) => {
    // Ensure we prevent all forms of navigation
    e.preventDefault();
    e.stopPropagation();
    
    try {
      // Use the date-fns function to safely handle month boundaries
      const newDate = subMonths(currentMonth, 1);
      if (isValid(newDate)) {
        setCurrentMonth(newDate);
        notifyParentOfChange(newDate);
      }
    } catch (error) {
      console.error('Error navigating to previous month:', error);
      showToast({
        title: 'Navigation Error',
        description: 'Unable to navigate to the previous month'
      });
    }
  };
  
  const handleNextMonth = (e: React.MouseEvent) => {
    // Ensure we prevent all forms of navigation
    e.preventDefault();
    e.stopPropagation();
    
    try {
      // Use the date-fns function to safely handle month boundaries
      const newDate = addMonths(currentMonth, 1);
      if (isValid(newDate)) {
        setCurrentMonth(newDate);
        notifyParentOfChange(newDate);
      }
    } catch (error) {
      console.error('Error navigating to next month:', error);
      showToast({
        title: 'Navigation Error',
        description: 'Unable to navigate to the next month'
      });
    }
  };
  
  const handlePrevYearClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      if (onPrevYear) {
        onPrevYear();
      } else {
        // Fallback if parent doesn't provide year navigation
        const newDate = subYears(currentMonth, 1);
        if (isValid(newDate)) {
          setCurrentMonth(newDate);
          notifyParentOfChange(newDate);
        }
      }
    } catch (error) {
      console.error('Error navigating to previous year:', error);
      showToast({
        title: 'Navigation Error',
        description: 'Unable to navigate to the previous year'
      });
    }
  };
  
  const handleNextYearClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      if (onNextYear) {
        onNextYear();
      } else {
        // Fallback if parent doesn't provide year navigation
        const newDate = addYears(currentMonth, 1);
        if (isValid(newDate)) {
          setCurrentMonth(newDate);
          notifyParentOfChange(newDate);
        }
      }
    } catch (error) {
      console.error('Error navigating to next year:', error);
      showToast({
        title: 'Navigation Error',
        description: 'Unable to navigate to the next year'
      });
    }
  };
  
  const handleTaskDelete = (taskId: string, taskTitle: string) => {
    if (onDeleteEvent) {
      onDeleteEvent(taskId);
      
      // Show toast notification
      showToast({
        title: "Task Deleted",
        description: `"${taskTitle}" has been removed from the calendar`
      });
    }
  };
  
  const renderDay = (day: Date, isCurrentMonth: boolean, isPadding: boolean) => {
    if (!isValid(day)) return null;
    
    const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;
    const isTodayDate = isToday(day);
    const formattedDate = format(day, 'd');
    
    // Filter events for this day
    const dayEvents = events.filter(event => 
      event.date && isSameDay(new Date(event.date), day)
    );
    
    // Set up drop functionality
    const [{ isOver }, drop] = useDrop({
      accept: 'TASK',
      drop: (item: { id: string; title: string; priority: string }) => {
        onAddEvent(day, item.id, item.title, item.priority);
        return { result: 'added' };
      },
      collect: monitor => ({
        isOver: !!monitor.isOver(),
      }),
    });
    
    // Determine if this day is in the last two columns (Friday or Saturday)
    const isRightEdge = day.getDay() >= 5;
    
    return (
      <div
        ref={drop}
        className={cn(
          "h-24 p-1 border border-border/40 transition-all duration-200 ease-in-out relative",
          "hover:bg-accent/20 hover:shadow-md hover:z-10",
          "active:scale-[0.98] active:shadow-sm",
          "cursor-pointer",
          isCurrentMonth ? "bg-background/80" : "bg-muted/50",
          isPadding && "opacity-50",
          isOver && "bg-accent/30",
          isSelected && "",
          isTodayDate && "bg-accent/10",
          dayEvents.length > 0 && "task-indicator"
        )}
        onClick={() => !isPadding && handleDayClick(day)}
        onDoubleClick={() => !isPadding && onDateDoubleClick(day)}
      >
        <div className="flex justify-between items-start">
          <span
            className={cn(
              "inline-flex h-6 w-6 items-center justify-center rounded-full text-sm",
              "transition-colors duration-200",
              isSelected ? "bg-white text-[#0f172a] font-medium" : 
              isTodayDate ? "bg-primary text-primary-foreground font-medium" : ""
            )}
          >
            {formattedDate}
          </span>
          
          {dayEvents.length > 0 && (
            <span className="text-xs text-muted-foreground px-1 rounded-sm bg-background/50">
              {dayEvents.length} {dayEvents.length === 1 ? 'task' : 'tasks'}
            </span>
          )}
        </div>
        
        <div className="flex flex-wrap gap-1 mt-1">
          {Object.entries(
            dayEvents.reduce((acc, event) => {
              const priority = event.priority || 'medium';
              if (!acc[priority]) {
                acc[priority] = { count: 0, events: [] };
              }
              acc[priority].count += 1;
              acc[priority].events.push(event);
              return acc;
            }, {} as Record<string, { count: number; events: typeof dayEvents }>)
          ).map(([priority, { count, events }]) => (
            <div 
              key={priority}
              className="relative group"
            >
              <div 
                className={cn(
                  "task-dot transition-all duration-300 w-4 h-4 rounded-full flex items-center justify-center text-[12px] font-semibold cursor-pointer",
                  "hover:scale-110 hover:shadow-md",
                  "active:scale-95",
                  priority === 'high' ? "bg-priority-high [&>span]:text-white" : 
                  priority === 'medium' ? "bg-priority-medium [&>span]:text-black" : 
                  "bg-priority-low [&>span]:text-black"
                )}
                title={events.map(e => e.title).join('\n')}
              >
                {count > 1 && <span>{count}</span>}
              </div>
              
              <div className={cn(
                "hidden group-hover:block absolute z-50 mt-1 bg-background/95 backdrop-blur-sm border border-border rounded-md shadow-lg p-2 min-w-[200px] max-w-[250px] animate-in fade-in-50",
                // Smart positioning logic based on grid position
                isRightEdge ? "right-0 slide-in-from-right-1" : "left-0 slide-in-from-left-1",
                // Adjust vertical position to avoid viewport edges
                "max-h-[200px] overflow-y-auto"
              )}>
                <div className="text-xs font-medium mb-1 flex justify-between items-center sticky top-0 bg-background pb-1 border-b border-border/50">
                  <span>Tasks:</span>
                  <span className="text-muted-foreground">{format(day, 'MMM d')}</span>
                </div>
                {events.map(event => (
                  <div key={event.id} className="flex items-center justify-between text-sm py-1.5 hover:bg-accent/50 rounded-sm px-2 transition-colors duration-200 group/task">
                    <span className="truncate max-w-[150px] group-hover/task:text-primary">{event.title}</span>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTaskDelete(event.id, event.title);
                      }}
                      className="text-destructive hover:text-destructive/80 transition-colors duration-200 opacity-80 hover:opacity-100 ml-2 p-1 hover:bg-background/80 rounded"
                      aria-label={`Delete task ${event.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };
  
  const renderHeader = () => {
    if (!isValid(currentMonth)) return null;
    
    return (
      <div className="flex items-center justify-between mb-0 bg-blue-950 rounded-t-lg p-4 text-white">
        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={handlePrevYearClick}
            className="flex items-center justify-center w-8 h-8 rounded-full text-white hover:bg-white/10 focus:ring-1 focus:ring-white/20 transition-colors"
            aria-label="Previous year"
            title={`View ${format(subYears(currentMonth, 1), 'yyyy')}`}
          >
            <ChevronsLeft className="h-5 w-5" />
          </button>
          
          <button 
            type="button"
            onClick={handlePrevMonth}
            className="flex items-center justify-center w-8 h-8 rounded-full text-white hover:bg-white/10 focus:ring-1 focus:ring-white/20 transition-colors"
            aria-label="Previous month"
            title={`View ${format(subMonths(currentMonth, 1), 'MMMM yyyy')}`}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>
        
        <h2 className="text-xl font-semibold text-center mx-2">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        
        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={handleNextMonth}
            className="flex items-center justify-center w-8 h-8 rounded-full text-white hover:bg-white/10 focus:ring-1 focus:ring-white/20 transition-colors"
            aria-label="Next month"
            title={`View ${format(addMonths(currentMonth, 1), 'MMMM yyyy')}`}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          
          <button 
            type="button"
            onClick={handleNextYearClick}
            className="flex items-center justify-center w-8 h-8 rounded-full text-white hover:bg-white/10 focus:ring-1 focus:ring-white/20 transition-colors"
            aria-label="Next year"
            title={`View ${format(addYears(currentMonth, 1), 'yyyy')}`}
          >
            <ChevronsRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  };
  
  const renderDaysOfWeek = () => {
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    return (
      <div className="grid grid-cols-7 bg-blue-950 text-white">
        {daysOfWeek.map((day, index) => (
          <div 
            key={index} 
            className="h-10 flex items-center justify-center text-sm font-medium transition-colors duration-200"
          >
            {day}
          </div>
        ))}
      </div>
    );
  };
  
  const renderCalendarDays = () => {
    try {
      // Get the first and last day of the current month
      const monthStart = startOfMonth(currentMonth);
      const monthEnd = endOfMonth(monthStart);
      
      if (!isValid(monthStart) || !isValid(monthEnd)) {
        console.error("Invalid month start or end date");
        return (
          <div className="p-4 text-center text-muted-foreground">
            Error loading calendar. Please refresh.
          </div>
        );
      }
      
      // Create a date range that includes padding days from previous/next months
      // Use date-fns functions instead of manual date manipulations
      const calendarStart = startOfWeek(monthStart);
      const calendarEnd = endOfWeek(monthEnd);
      
      if (!isValid(calendarStart) || !isValid(calendarEnd)) {
        console.error("Invalid start or end date for calendar range");
        return (
          <div className="p-4 text-center text-muted-foreground">
            Error loading calendar days. Please try a different month.
          </div>
        );
      }
      
      // Generate array of all days to display
      const dateRange = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
      
      // Correctly capture the current month and year for comparison
      const currentMonthValue = currentMonth.getMonth();
      const currentYearValue = currentMonth.getFullYear();
      
      return (
        <div className="grid grid-cols-7 bg-blue-950/5">
          {dateRange.map((day) => {
            if (!isValid(day)) return null;
            
            // Check if this day belongs to the current month
            const isCurrentMonth = day.getMonth() === currentMonthValue && day.getFullYear() === currentYearValue;
            const isPadding = !isCurrentMonth;
            
            // Generate a unique key for each day to ensure proper re-rendering
            const dayKey = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
            
            return (
              <React.Fragment key={dayKey}>
                {renderDay(day, isCurrentMonth, isPadding)}
              </React.Fragment>
            );
          })}
        </div>
      );
    } catch (error) {
      console.error("Error rendering calendar days:", error);
      return (
        <div className="p-8 text-center text-muted-foreground">
          <p>There was an error displaying the calendar.</p>
          <Button 
            onClick={() => setCurrentMonth(new Date())} 
            variant="outline" 
            className="mt-4"
          >
            Reset to Current Month
          </Button>
        </div>
      );
    }
  };
  
  return (
    <div 
      className="animate-fade-in rounded-lg overflow-hidden border border-border/40"
      key={`calendar-${currentMonth.getFullYear()}-${currentMonth.getMonth()}`}
      onClick={(e) => e.stopPropagation()}
    >
      {renderHeader()}
      {renderDaysOfWeek()}
      {renderCalendarDays()}
      
      <style>
        {`
        .task-dot {
          min-width: 24px;
          min-height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        /* Ensure popups don't get cut off at viewport edges */
        .group:hover {
          position: relative;
          z-index: 50;
        }
        
        /* Subtle indicator for days with tasks */
        .task-indicator::after {
          content: '';
          position: absolute;
          top: 0;
          right: 0;
          width: 6px;
          height: 6px;
          background-color: var(--primary);
          border-radius: 50%;
          margin: 4px;
        }
        `}
      </style>
    </div>
  );
};

export default Calendar;
