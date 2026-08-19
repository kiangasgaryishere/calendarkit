import React, { useState, useCallback, useEffect } from 'react';
import { CheckCircle, Circle, Plus, X, ChevronUp, ChevronDown, CalendarIcon, Edit, Trash2, Timer, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useDrag, useDrop } from 'react-dnd';
import { format, isSameDay, parseISO, isValid } from 'date-fns';
import TaskSorter, { SortOption } from './TaskSorter';
import { useCustomToast } from '@/lib/notifications';
import { toast } from "@/hooks/use-toast";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useNavigate } from 'react-router-dom';
import { playTaskCompletionSound } from '@/lib/soundEffects';
import { useTasks } from '@/hooks/useTasks';

type Priority = 'low' | 'medium' | 'high';

interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  date?: Date; // Optional date for scheduled tasks
}

interface TaskListProps {
  selectedDate?: Date | null;
  onAddToCalendar?: (date: Date, taskId: string, taskTitle: string, priority: string) => void;
  onRemoveFromCalendar?: (taskId: string) => void;
  onFocusTask?: (taskTitles: string[]) => void;
  onUpdatePriority?: (taskId: string, newPriority: string) => void;
}

interface DraggableTaskProps {
  task: Task;
  index: number;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, newTitle: string) => void;
  onChangePriority: (id: string) => void;
  onSetDueDate: (id: string, date: Date | undefined) => void;
  moveTask: (dragIndex: number, hoverIndex: number) => void;
  getPriorityIcon: (priority: Priority) => JSX.Element;
  isSelected: boolean;
  onSelect: (id: string, index: number, event: React.MouseEvent) => void;
  onFocusTask: (taskTitle: string) => void;
  onDuplicate: (task: Task) => void;
  onAddToCalendar?: (date: Date, taskId: string, taskTitle: string, priority: string) => void;
  showAnimation: string | null;
}

interface DragItem {
  index: number;
  id: string;
  type: string;
}

const DraggableTask: React.FC<DraggableTaskProps> = ({ 
  task, 
  index,
  onToggle, 
  onDelete, 
  onRename,
  onChangePriority,
  onSetDueDate,
  moveTask,
  getPriorityIcon,
  isSelected,
  onSelect,
  onFocusTask,
  onDuplicate,
  onAddToCalendar,
  showAnimation
}) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [newTitle, setNewTitle] = useState(task.title);
  const [isInlineEditing, setIsInlineEditing] = useState(false);
  const [dateSelectorOpen, setDateSelectorOpen] = useState(false);
  
  const [{ handlerId }, drop] = useDrop<DragItem, void, { handlerId: string | symbol | null }>({
    accept: 'TASK_REORDER',
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    hover(item, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;
      
      if (dragIndex === hoverIndex) {
        return;
      }
      
      const hoverBoundingRect = ref.current?.getBoundingClientRect();
      
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      
      const clientOffset = monitor.getClientOffset();
      
      const hoverClientY = clientOffset ? clientOffset.y - hoverBoundingRect.top : 0;
      
      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }
      
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }
      
      moveTask(dragIndex, hoverIndex);
      
      item.index = hoverIndex;
    },
  });
  
  const [{ isDraggingForReorder }, dragReorder] = useDrag({
    type: 'TASK_REORDER',
    item: () => {
      return { id: task.id, index };
    },
    collect: (monitor) => ({
      isDraggingForReorder: monitor.isDragging(),
    }),
  });
  
  const [{ isDraggingToCalendar }, dragToCalendar] = useDrag({
    type: 'TASK',
    item: { id: task.id, title: task.title, priority: task.priority },
    collect: (monitor) => ({
      isDraggingToCalendar: monitor.isDragging(),
    }),
  });
  
  const isDragging = isDraggingForReorder || isDraggingToCalendar;
  
  const opacity = isDragging ? 0.4 : 1;
  
  dragReorder(drop(ref));

  const handleRenameSubmit = () => {
    if (newTitle.trim() !== '') {
      onRename(task.id, newTitle);
      setIsRenaming(false);
      setIsInlineEditing(false);
      toast({
        title: "Task renamed",
        description: "Your task has been successfully renamed.",
      });
    }
  };

  const handleTaskNameClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsInlineEditing(true);
    setNewTitle(task.title);
  };

  if (isRenaming) {
    return (
      <Dialog open={isRenaming} onOpenChange={setIsRenaming}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rename Task</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Input 
              value={newTitle} 
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Enter new task name"
              className="w-full"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleRenameSubmit();
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRenaming(false)}>Cancel</Button>
            <Button onClick={handleRenameSubmit}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div
          ref={ref}
          style={{ opacity: isDragging ? 0.4 : 1 }}
          data-handler-id={handlerId}
          className={cn(
            "flex items-center gap-2 p-3 rounded-lg transition-all duration-200",
            "hover:bg-secondary/50",
            isDragging && "opacity-50",
            isSelected && "bg-secondary/70",
            showAnimation === task.id && "task-complete-animation",
            "cursor-move"
          )}
          onClick={(e) => onSelect(task.id, index, e)}
        >
          <Button
            size="icon"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onToggle(task.id);
            }}
            className="rounded-full h-6 w-6 p-0 cursor-pointer"
          >
            <Circle className="w-5 h-5 text-muted-foreground" />
          </Button>
          
          <div className="flex-1" ref={dragToCalendar}>
            {isInlineEditing ? (
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                autoFocus
                className="h-6 p-0 pl-1"
                onBlur={handleRenameSubmit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleRenameSubmit();
                  } else if (e.key === 'Escape') {
                    setIsInlineEditing(false);
                  }
                }}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span 
                onClick={(e) => {
                  e.stopPropagation();
                  handleTaskNameClick(e);
                }}
                className="cursor-text hover:bg-secondary/30 px-1 py-0.5 rounded"
              >
                {task.title}
              </span>
            )}
          </div>

          <Popover open={dateSelectorOpen} onOpenChange={setDateSelectorOpen}>
            <PopoverTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full h-6 w-6 p-1 text-muted-foreground hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  setDateSelectorOpen(true);
                }}
              >
                <CalendarIcon className="w-4 h-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <div className="p-2 flex items-center justify-between border-b">
                <span className="text-sm font-medium">Pick a date</span>
                {task.date && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => {
                      onSetDueDate(task.id, undefined);
                      setDateSelectorOpen(false);
                    }}
                    className="h-7 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    Clear
                  </Button>
                )}
              </div>
              <Calendar
                mode="single"
                selected={task.date}
                onSelect={(date) => {
                  onSetDueDate(task.id, date || undefined);
                  if (date && onAddToCalendar) {
                    onAddToCalendar(date, task.id, task.title, task.priority);
                  }
                  setDateSelectorOpen(false);
                }}
                className={cn("p-3 pointer-events-auto")}
                initialFocus
              />
              <div className="p-2 border-t grid grid-cols-4 gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="justify-start text-xs"
                  onClick={() => {
                    const today = new Date();
                    onSetDueDate(task.id, today);
                    if (onAddToCalendar) {
                      onAddToCalendar(today, task.id, task.title, task.priority);
                    }
                    setDateSelectorOpen(false);
                  }}
                >
                  Today
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="justify-start text-xs"
                  onClick={() => {
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    onSetDueDate(task.id, tomorrow);
                    if (onAddToCalendar) {
                      onAddToCalendar(tomorrow, task.id, task.title, task.priority);
                    }
                    setDateSelectorOpen(false);
                  }}
                >
                  Tomorrow
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="justify-start text-xs"
                  onClick={() => {
                    const nextWeek = new Date();
                    nextWeek.setDate(nextWeek.getDate() + 7);
                    onSetDueDate(task.id, nextWeek);
                    if (onAddToCalendar) {
                      onAddToCalendar(nextWeek, task.id, task.title, task.priority);
                    }
                    setDateSelectorOpen(false);
                  }}
                >
                  Next week
                </Button>
              </div>
            </PopoverContent>
          </Popover>
          
          <Button
            size="icon"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onChangePriority(task.id);
            }}
            className="rounded-full h-6 w-6 p-1"
          >
            {getPriorityIcon(task.priority)}
          </Button>
          
          <Button
            size="icon"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            className="rounded-full h-6 w-6 p-1 hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="z-50">
        <ContextMenuItem onClick={() => onFocusTask(task.title)}>
          <Timer className="w-4 h-4 mr-2" />
          Focus on this task
        </ContextMenuItem>
        <ContextMenuItem onClick={() => onDuplicate(task)}>
          <Copy className="w-4 h-4 mr-2" />
          Duplicate task
        </ContextMenuItem>
        <ContextMenuItem onClick={() => setIsRenaming(true)}>
          <Edit className="w-4 h-4 mr-2" />
          Rename
        </ContextMenuItem>
        <ContextMenuItem onClick={() => onDelete(task.id)}>
          <Trash2 className="w-4 h-4 mr-2" />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};

const TaskList: React.FC<TaskListProps> = ({ 
  selectedDate, 
  onAddToCalendar, 
  onRemoveFromCalendar, 
  onFocusTask,
  onUpdatePriority
}) => {
  const { tasks: dbTasks, addTask, updateTask, deleteTask: deleteTaskFromDb } = useTasks();
  
  const [newTask, setNewTask] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [showCompleted, setShowCompleted] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('default');
  const [newTaskDate, setNewTaskDate] = useState<Date | undefined>(undefined);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const { showToast } = useCustomToast();
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [lastSelectedIndex, setLastSelectedIndex] = useState<number | null>(null);
  const navigate = useNavigate();
  const [showAnimation, setShowAnimation] = useState<string | null>(null);
  
  // Convert database tasks to local Task format
  const tasks: Task[] = dbTasks.map(t => ({
    id: t.id,
    title: t.title,
    completed: t.completed || false,
    priority: t.priority,
    date: t.due_date ? new Date(t.due_date) : undefined
  }));
  
  const sortTasks = (tasks: Task[]): Task[] => {
    if (sortOption === 'default') {
      return [...tasks];
    }
    
    return [...tasks].sort((a, b) => {
      if (sortOption === 'dueDate') {
        if (!a.date && !b.date) return 0;
        if (!a.date) return 1;
        if (!b.date) return -1;
        return a.date.getTime() - b.date.getTime();
      }
      
      const priorityValues = { low: 1, medium: 2, high: 3 };
      if (sortOption === 'priorityAsc') {
        return priorityValues[a.priority] - priorityValues[b.priority];
      } else if (sortOption === 'priorityDesc') {
        return priorityValues[b.priority] - priorityValues[a.priority];
      }
      
      return 0;
    });
  };
  
  const filteredTasks = selectedDate 
    ? tasks.filter(task => {
        if (!task.date) return false;
        return isSameDay(new Date(task.date), selectedDate);
      })
    : tasks;
  
  const sortedActiveTasks = sortTasks(filteredTasks.filter((task) => !task.completed));
  const completedTasks = filteredTasks.filter((task) => task.completed);
  
  const moveTask = useCallback((dragIndex: number, hoverIndex: number) => {
    // For database-driven tasks, we don't support manual reordering
    // Tasks are ordered by creation date or user can sort them
    console.log('Task reordering not supported with database sync');
  }, []);
  
  const handleAddTask = async () => {
    if (newTask.trim() === '') return;
    
    try {
      const taskData = await addTask({
        title: newTask,
        priority: newPriority,
        status: 'todo',
        completed: false,
        due_date: (newTaskDate || selectedDate)?.toISOString()
      });
      
      if (taskData && (newTaskDate || selectedDate) && onAddToCalendar) {
        onAddToCalendar(
          newTaskDate || selectedDate!, 
          taskData.id, 
          taskData.title, 
          taskData.priority
        );
      }
      
      setNewTask('');
      setNewTaskDate(undefined);
      
      showToast({
        title: "Task added",
        description: `New task "${newTask}" has been added.`,
      });
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to add task"
      });
    }
  };
  
  const handleToggleTask = async (id: string) => {
    try {
      const task = tasks.find(t => t.id === id);
      if (!task) return;
      
      const newCompleted = !task.completed;
      await updateTask(id, { 
        completed: newCompleted,
        status: newCompleted ? 'done' : 'todo'
      });
      
      if (newCompleted) {
        playTaskCompletionSound();
        setShowAnimation(id);
        setTimeout(() => setShowAnimation(null), 1000);
        
        showToast({
          title: "Task completed",
          description: `"${task.title}" marked as completed.`,
        });
      }
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to update task"
      });
    }
  };
  
  const handleDeleteTask = async (id: string) => {
    try {
      const taskToDelete = tasks.find(task => task.id === id);
      await deleteTaskFromDb(id);
      
      if (onRemoveFromCalendar) {
        onRemoveFromCalendar(id);
      }
      
      if (taskToDelete) {
        showToast({
          title: "Task deleted",
          description: `"${taskToDelete.title}" has been removed.`,
        });
      }
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to delete task"
      });
    }
  };

  const handleRenameTask = async (id: string, newTitle: string) => {
    try {
      await updateTask(id, { title: newTitle });
      
      showToast({
        title: "Task renamed",
        description: "Your task has been successfully renamed.",
      });
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to rename task"
      });
    }
  };
  
  const handleChangePriority = async (id: string) => {
    try {
      const task = tasks.find(t => t.id === id);
      if (!task) return;
      
      const priorities: Priority[] = ['low', 'medium', 'high'];
      const currentIndex = priorities.indexOf(task.priority);
      const nextIndex = (currentIndex + 1) % priorities.length;
      const newPriority = priorities[nextIndex];
      
      await updateTask(id, { priority: newPriority });
      
      showToast({
        title: "Priority updated",
        description: `Task priority changed to ${newPriority}.`,
      });
      
      // Update priority in calendar if the task is scheduled
      if (onUpdatePriority && task.date) {
        onUpdatePriority(id, newPriority);
      }
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to update priority"
      });
    }
  };

  const handleSetDueDate = async (id: string, date: Date | undefined) => {
    try {
      const task = tasks.find(t => t.id === id);
      if (!task) return;
      
      await updateTask(id, { due_date: date?.toISOString() || null });
      
      showToast({
        title: date ? "Due date set" : "Due date cleared",
        description: date 
          ? `Task due date set to ${format(date, 'MMM d, yyyy')}` 
          : "Due date has been removed from task",
      });
      
      if (date && onAddToCalendar) {
        onAddToCalendar(date, task.id, task.title, task.priority);
      }
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to update due date"
      });
    }
  };
  
  const handleRemoveFromCalendar = async (taskId: string) => {
    try {
      if (onRemoveFromCalendar) {
        onRemoveFromCalendar(taskId);
        await updateTask(taskId, { due_date: null });
        
        showToast({
          title: "Removed from calendar",
          description: "Task removed from calendar but kept in your task list.",
        });
      }
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to remove task from calendar"
      });
    }
  };
  
  const handleDuplicateTask = async (task: Task) => {
    try {
      const duplicatedTaskData = await addTask({
        title: `${task.title} (copy)`,
        priority: task.priority,
        status: 'todo',
        completed: false,
        due_date: task.date?.toISOString()
      });
      
      if (duplicatedTaskData && task.date && onAddToCalendar) {
        onAddToCalendar(
          task.date, 
          duplicatedTaskData.id, 
          duplicatedTaskData.title, 
          duplicatedTaskData.priority
        );
      }
      
      showToast({
        title: "Task duplicated",
        description: `"${task.title}" has been duplicated.`,
      });
    } catch (error) {
      showToast({
        title: "Error",
        description: "Failed to duplicate task"
      });
    }
  };
  
  const getPriorityIcon = (priority: Priority) => {
    const baseClasses = "w-2 h-2 rounded-full";
    
    switch (priority) {
      case 'high':
        return <div className={`${baseClasses} bg-priority-high`} />;
      case 'medium':
        return <div className={`${baseClasses} bg-priority-medium`} />;
      case 'low':
        return <div className={`${baseClasses} bg-priority-low`} />;
    }
  };
  
  const handleTaskSelection = (taskId: string, index: number, event: React.MouseEvent) => {
    if (event.shiftKey && lastSelectedIndex !== null) {
      const startIdx = Math.min(lastSelectedIndex, index);
      const endIdx = Math.max(lastSelectedIndex, index);
      
      const tasksToSelect = sortedActiveTasks
        .slice(startIdx, endIdx + 1)
        .map(task => task.id);
      
      const allSelected = tasksToSelect.every(id => selectedTasks.includes(id));
      
      if (allSelected) {
        setSelectedTasks(prev => prev.filter(id => !tasksToSelect.includes(id)));
      } else {
        setSelectedTasks(prev => [...new Set([...prev, ...tasksToSelect])]);
      }
    } else {
      setSelectedTasks(prev => {
        if (event.ctrlKey || event.metaKey) {
          return prev.includes(taskId)
            ? prev.filter(id => id !== taskId)
            : [...prev, taskId];
        } else {
          return [taskId];
        }
      });
    }
    
    setLastSelectedIndex(index);
  };
  
  const handleFocusTask = (taskTitle: string) => {
    if (onFocusTask) {
      onFocusTask([taskTitle]);
      navigate('/pomodoro');
    }
  };
  
  return (
    <div className="animate-fade-in glass-card p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-medium">
          {selectedDate 
            ? `Tasks for ${format(selectedDate, 'MMMM d, yyyy')}` 
            : 'Tasks'}
        </h2>
        <div className="flex items-center gap-2">
          <TaskSorter 
            currentSort={sortOption} 
            onSortChange={(option) => setSortOption(option)} 
          />
          {selectedTasks.length > 0 && (
            <Button 
              variant="outline" 
              size="sm"
              className="gap-1"
              onClick={() => {
                const selectedTaskTitles = selectedTasks.map(id => tasks.find(task => task.id === id)?.title).filter(Boolean) as string[];
                onFocusTask(selectedTaskTitles);
              }}
            >
              <Timer className="w-4 h-4 mr-1" />
              <span>Focus on {selectedTasks.length > 1 ? `${selectedTasks.length} tasks` : 'task'}</span>
            </Button>
          )}
        </div>
      </div>
      
      <div className="mb-6">
        <div className="flex gap-2">
          <div className="flex-1">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder={selectedDate 
                ? `Add a task for ${format(selectedDate, 'MMM d')}...` 
                : "Add a new task..."}
              className="w-full px-4 py-2 rounded-lg bg-background border border-border focus:outline-none focus:ring-1 focus:ring-primary"
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddTask();
              }}
            />
          </div>
          
          <div className="flex gap-1">
            <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button 
                  size="icon"
                  variant="ghost"
                  className={cn(
                    "rounded-lg",
                    newTaskDate && "text-primary"
                  )}
                >
                  <CalendarIcon className="w-5 h-5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <div className="p-2 flex items-center justify-between border-b">
                  <span className="text-sm font-medium">Pick a date</span>
                  {newTaskDate && (
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        setNewTaskDate(undefined);
                        setDatePickerOpen(false);
                      }}
                      className="h-7 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      Clear
                    </Button>
                  )}
                </div>
                <Calendar
                  mode="single"
                  selected={newTaskDate}
                  onSelect={(date) => {
                    setNewTaskDate(date || undefined);
                    if (date) setDatePickerOpen(false);
                  }}
                  className={cn("p-3 pointer-events-auto")}
                  initialFocus
                />
                <div className="p-2 border-t grid grid-cols-4 gap-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="justify-start text-xs"
                    onClick={() => {
                      const today = new Date();
                      setNewTaskDate(today);
                      setDatePickerOpen(false);
                    }}
                  >
                    Today
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="justify-start text-xs"
                    onClick={() => {
                      const tomorrow = new Date();
                      tomorrow.setDate(tomorrow.getDate() + 1);
                      setNewTaskDate(tomorrow);
                      setDatePickerOpen(false);
                    }}
                  >
                    Tomorrow
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="justify-start text-xs"
                    onClick={() => {
                      const nextWeek = new Date();
                      nextWeek.setDate(nextWeek.getDate() + 7);
                      setNewTaskDate(nextWeek);
                      setDatePickerOpen(false);
                    }}
                  >
                    Next week
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
            
            <Button
              size="icon"
              variant="ghost"
              onClick={() => handleAddTask()}
              className="rounded-lg"
            >
              <Plus className="w-5 h-5" />
            </Button>
            
            <Button
              size="icon"
              variant="ghost"
              onClick={() => {
                const priorities: Priority[] = ['low', 'medium', 'high'];
                const currentIndex = priorities.indexOf(newPriority);
                const nextIndex = (currentIndex + 1) % priorities.length;
                setNewPriority(priorities[nextIndex]);
              }}
              className="rounded-lg"
            >
              {getPriorityIcon(newPriority)}
            </Button>
          </div>
        </div>
      </div>
      
      {selectedDate && filteredTasks.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <CalendarIcon className="mx-auto h-14 w-14 mb-4 opacity-20" />
          <p className="text-lg">No tasks scheduled for {format(selectedDate, 'MMMM d, yyyy')}.</p>
          <p className="text-sm mt-2">Add a new task above to get started.</p>
        </div>
      )}
      
      {sortedActiveTasks.length > 0 && (
        <div className="space-y-2">
          {sortedActiveTasks.map((task, index) => (
            <DraggableTask
              key={task.id}
              task={task}
              index={index}
              onToggle={handleToggleTask}
              onDelete={handleDeleteTask}
              onRename={handleRenameTask}
              onChangePriority={handleChangePriority}
              onSetDueDate={handleSetDueDate}
              moveTask={moveTask}
              getPriorityIcon={getPriorityIcon}
              isSelected={selectedTasks.includes(task.id)}
              onSelect={handleTaskSelection}
              onFocusTask={handleFocusTask}
              onDuplicate={handleDuplicateTask}
              onAddToCalendar={onAddToCalendar}
              showAnimation={showAnimation}
            />
          ))}
        </div>
      )}
      
      {completedTasks.length > 0 && (
        <div className="mt-6">
          <Button
            variant="ghost"
            onClick={() => setShowCompleted(!showCompleted)}
            className="text-muted-foreground text-sm w-full justify-between mb-2"
          >
            <span>Completed ({completedTasks.length})</span>
            {showCompleted ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
          
          {showCompleted && (
            <div className="space-y-2">
              {completedTasks.map((task) => (
                <div
                  key={task.id}
                  className={cn(
                    "flex items-center gap-2 p-3 rounded-lg transition-all duration-200",
                    "hover:bg-secondary/50 text-muted-foreground"
                  )}
                >
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleToggleTask(task.id)}
                    className="rounded-full h-6 w-6 p-0"
                  >
                    <CheckCircle className="w-5 h-5" />
                  </Button>
                  
                  <div className="flex-1">
                    <span className="line-through">{task.title}</span>
                  </div>
                  
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDeleteTask(task.id)}
                    className="rounded-full h-6 w-6 p-1 hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      {selectedTasks.length > 0 && (
        <div className="mt-4 text-xs text-muted-foreground">
          <p>Tip: Hold Shift to select multiple tasks, or right-click for more options.</p>
        </div>
      )}
      
      <div className="mt-4 text-sm text-muted-foreground">
        <p>Tip: Drag tasks to the calendar to schedule them for specific dates.</p>
      </div>
    </div>
  );
};

export default TaskList;
