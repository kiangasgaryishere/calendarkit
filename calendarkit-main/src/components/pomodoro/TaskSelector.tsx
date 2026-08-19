import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Plus, List, CheckCircle, Focus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";

interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  date?: Date;
}

interface TaskSelectorProps {
  onSelectTask: (taskTitle: string | string[]) => void;
  currentTask: string | null;
}

const TaskSelector: React.FC<TaskSelectorProps> = ({ onSelectTask, currentTask }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [lastSelectedIndex, setLastSelectedIndex] = useState<number | null>(null);
  const navigate = useNavigate();
  
  // Mock tasks for demo purposes
  useEffect(() => {
    setTasks([
      { id: '1', title: 'Complete project proposal', completed: false, priority: 'high' },
      { id: '2', title: 'Review meeting notes', completed: false, priority: 'medium' },
      { id: '3', title: 'Update documentation', completed: false, priority: 'low' },
      { id: '4', title: 'Prepare presentation', completed: false, priority: 'high' },
      { id: '5', title: 'Research new technologies', completed: false, priority: 'medium' },
    ]);
  }, []);
  
  // Initialize selectedTasks if currentTask is set
  useEffect(() => {
    if (currentTask && !selectedTasks.includes(currentTask)) {
      setSelectedTasks([currentTask]);
    }
  }, [currentTask]);
  
  const getPriorityClass = (priority: 'low' | 'medium' | 'high') => {
    switch (priority) {
      case 'high': return 'bg-priority-high';
      case 'medium': return 'bg-priority-medium';
      case 'low': return 'bg-priority-low';
      default: return 'bg-gray-400';
    }
  };
  
  const handleTaskClick = (taskTitle: string, index: number, event: React.MouseEvent) => {
    if (event.shiftKey && lastSelectedIndex !== null) {
      // Multi-select with shift key
      const startIdx = Math.min(lastSelectedIndex, index);
      const endIdx = Math.max(lastSelectedIndex, index);
      
      const tasksToSelect = tasks
        .slice(startIdx, endIdx + 1)
        .map(task => task.title);
      
      // Toggle selection for the range
      const allSelected = tasksToSelect.every(title => selectedTasks.includes(title));
      
      if (allSelected) {
        // Deselect the range
        setSelectedTasks(prev => prev.filter(title => !tasksToSelect.includes(title)));
      } else {
        // Select the range
        setSelectedTasks(prev => [...new Set([...prev, ...tasksToSelect])]);
      }
    } else {
      // Single select
      setSelectedTasks(prev => {
        if (event.ctrlKey || event.metaKey) {
          // Toggle selection with Ctrl/Cmd key
          return prev.includes(taskTitle)
            ? prev.filter(title => title !== taskTitle)
            : [...prev, taskTitle];
        } else {
          // Replace selection
          return [taskTitle];
        }
      });
    }
    
    setLastSelectedIndex(index);
  };
  
  const startFocusOnSelectedTasks = () => {
    if (selectedTasks.length > 0) {
      onSelectTask(selectedTasks.length === 1 ? selectedTasks[0] : selectedTasks);
    }
  };
  
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-medium">Tasks</h2>
        <div className="flex gap-2">
          {selectedTasks.length > 0 && (
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-1"
              onClick={startFocusOnSelectedTasks}
            >
              <Focus className="w-4 h-4 mr-1" />
              <span>Focus on {selectedTasks.length > 1 ? `${selectedTasks.length} tasks` : 'task'}</span>
            </Button>
          )}
          <Button 
            variant="ghost" 
            size="sm" 
            className="gap-1"
            onClick={() => navigate('/tasks')}
          >
            <span>View all tasks</span>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
      
      {tasks.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <List className="mx-auto h-12 w-12 mb-3 opacity-20" />
          <p>No tasks available.</p>
          <Button 
            variant="outline" 
            size="sm" 
            className="mt-4"
            onClick={() => navigate('/tasks')}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add a task
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task, index) => (
            <ContextMenu key={task.id}>
              <ContextMenuTrigger>
                <div 
                  className={`
                    flex items-center gap-2 p-3 rounded-lg transition-all duration-200
                    hover:bg-secondary/50 cursor-pointer
                    ${selectedTasks.includes(task.title) ? 'bg-secondary/70' : ''}
                  `}
                  onClick={(e) => handleTaskClick(task.title, index, e)}
                >
                  <div className={`w-2 h-2 rounded-full ${getPriorityClass(task.priority)}`} />
                  <span className="flex-1">{task.title}</span>
                  {selectedTasks.includes(task.title) && (
                    <CheckCircle className="w-4 h-4 text-primary" />
                  )}
                </div>
              </ContextMenuTrigger>
              <ContextMenuContent>
                <ContextMenuItem onClick={() => {
                  setSelectedTasks([task.title]);
                  onSelectTask(task.title);
                }}>
                  Focus on this task
                </ContextMenuItem>
              </ContextMenuContent>
            </ContextMenu>
          ))}
        </div>
      )}
      
      <div className="mt-4 text-xs text-muted-foreground">
        <p>Tip: Hold Shift to select multiple tasks, or right-click for more options.</p>
      </div>
    </div>
  );
};

export default TaskSelector;
