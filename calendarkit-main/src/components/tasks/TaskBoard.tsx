import React, { useState, useRef, useEffect } from 'react';
import { Plus, Edit, Target, Trash2, Timer, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger 
} from '@/components/ui/context-menu';
import TaskSorter from './TaskSorter';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { useCustomToast } from '@/lib/notifications';
import { useNavigate } from 'react-router-dom';
import { useTasks } from '@/hooks/useTasks';

interface Task {
  id: string;
  title: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'done';
  date?: Date;
}

interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

type SortOption = 'default' | 'dueDate' | 'priorityAsc' | 'priorityDesc';

interface TaskBoardProps {
  onFocusTask?: (taskTitle: string) => void;
}

const TaskBoard: React.FC<TaskBoardProps> = ({ onFocusTask }) => {
  const { tasks, loading, addTask, updateTask, deleteTask: deleteTaskFromDb } = useTasks();
  
  // Build columns from tasks - filter and type cast safely
  const columns: Column[] = [
    {
      id: 'todo',
      title: 'To Do',
      tasks: tasks.filter(t => t.status === 'todo' || t.status === 'in-progress').map(t => ({
        id: t.id,
        title: t.title,
        priority: t.priority,
        status: 'todo' as const,
        date: t.due_date ? new Date(t.due_date) : undefined
      }))
    },
    {
      id: 'done',
      title: 'Done',
      tasks: tasks.filter(t => t.status === 'done').map(t => ({
        id: t.id,
        title: t.title,
        priority: t.priority,
        status: 'done' as const,
        date: t.due_date ? new Date(t.due_date) : undefined
      }))
    }
  ];

  // Context menu state
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean;
    taskId: string;
    columnId: string;
  } | null>(null);

  // Editing state
  const [editingTask, setEditingTask] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useCustomToast();
  const navigate = useNavigate();

  // Sort options for each column
  const [sortOptions, setSortOptions] = useState<Record<string, SortOption>>({
    'todo': 'default',
    'done': 'default'
  });

  // Focus input when editing starts
  useEffect(() => {
    if (editingTask && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingTask]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (contextMenu && contextMenu.visible) {
        setContextMenu(null);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [contextMenu]);

  const addNewTask = async () => {
    await addTask({
      title: `New Task ${Date.now().toString().slice(-4)}`,
      priority: 'medium',
      status: 'todo',
      completed: false
    });
  };

  const getColumnBgColor = (columnId: string) => {
    switch (columnId) {
      case 'todo':
        return 'bg-purple-50 dark:bg-purple-950/20';
      case 'in-progress':
        return 'bg-blue-50 dark:bg-blue-950/20';
      case 'done':
        return 'bg-green-50 dark:bg-green-950/20';
      default:
        return 'bg-background';
    }
  };

  const moveTask = async (taskId: string, sourceColumnId: string, destinationColumnId: string) => {
    await updateTask(taskId, { 
      status: destinationColumnId as 'todo' | 'done',
      completed: destinationColumnId === 'done'
    });
  };

  // Handle right-click on task
  const handleTaskRightClick = (e: React.MouseEvent, taskId: string, columnId: string) => {
    e.preventDefault();
    setContextMenu({
      visible: true,
      taskId,
      columnId
    });
  };

  // Close context menu
  const closeContextMenu = () => {
    setContextMenu(null);
  };

  // Start editing task
  const startEditingTask = (taskId: string) => {
    const column = columns.find(col => 
      col.tasks.some(task => task.id === taskId)
    );
    
    if (column) {
      const task = column.tasks.find(t => t.id === taskId);
      if (task) {
        setEditingTask({ id: taskId, title: task.title });
        closeContextMenu();
      }
    }
  };

  // Save edited task
  const saveEditedTask = async () => {
    if (!editingTask || editingTask.title.trim() === '') return;
    
    await updateTask(editingTask.id, { title: editingTask.title });
    setEditingTask(null);
    
    showToast({
      title: "Task renamed",
      description: "Your task has been successfully renamed."
    });
  };

  // Delete task
  const deleteTask = async (taskId: string) => {
    // Find the task to get its title for the toast notification
    let taskTitle = "";
    columns.forEach(column => {
      const task = column.tasks.find(t => t.id === taskId);
      if (task) taskTitle = task.title;
    });
    
    await deleteTaskFromDb(taskId);
    closeContextMenu();
    
    showToast({
      title: "Task deleted",
      description: `"${taskTitle}" has been removed.`
    });
  };

  // Duplicate task
  const duplicateTask = async (taskId: string) => {
    // Find the task to duplicate
    const task = tasks.find(t => t.id === taskId);
    
    if (task) {
      const duplicatedTitle = `${task.title} (copy)`;
      await addTask({
        title: duplicatedTitle,
        description: task.description,
        priority: task.priority,
        status: task.status,
        completed: task.completed
      });
      
      closeContextMenu();
      
      showToast({
        title: "Task duplicated",
        description: `"${duplicatedTitle}" has been created.`
      });
    }
  };

  // Change task priority
  const changeTaskPriority = async (taskId: string, newPriority: 'low' | 'medium' | 'high') => {
    await updateTask(taskId, { priority: newPriority });
    closeContextMenu();
  };

  // Focus on task
  const focusOnTask = (taskId: string) => {
    const column = columns.find(col => 
      col.tasks.some(task => task.id === taskId)
    );
    
    if (column) {
      const task = column.tasks.find(t => t.id === taskId);
      if (task && onFocusTask) {
        onFocusTask(task.title);
        closeContextMenu();
        
        showToast({
          title: "Task focused",
          description: `"${task.title}" added to focus timer`
        });
        
        navigate('/pomodoro');
      }
    }
  };

  // Sort tasks based on the selected sort option
  const getSortedTasks = (tasks: Task[], sortOption: SortOption): Task[] => {
    if (sortOption === 'default') {
      return [...tasks];
    }
    
    return [...tasks].sort((a, b) => {
      if (sortOption === 'dueDate') {
        if (!a.date && !b.date) return 0;
        if (!a.date) return 1;
        if (!b.date) return -1;
        return new Date(a.date).getTime() - new Date(b.date).getTime();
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

  // Handle sort change for a specific column
  const handleSortChange = (columnId: string, option: SortOption) => {
    setSortOptions(prev => ({
      ...prev,
      [columnId]: option
    }));
  };

  const onDragEnd = async (result: DropResult) => {
    const { source, destination } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    // If moving to a different column, update status
    if (source.droppableId !== destination.droppableId) {
      const taskId = result.draggableId;
      await updateTask(taskId, { 
        status: destination.droppableId as 'todo' | 'done',
        completed: destination.droppableId === 'done'
      });
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading tasks...</div>;
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {columns.map((column, columnIndex) => (
            <Droppable droppableId={column.id} key={column.id}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={cn(
                    "p-4 rounded-xl border border-border/50 shadow-sm",
                    getColumnBgColor(column.id)
                  )}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold">{column.title}</h3>
                    <div className="flex items-center gap-1">
                      {column.id !== 'done' && (
                        <TaskSorter 
                          currentSort={sortOptions[column.id]} 
                          onSortChange={(option) => handleSortChange(column.id, option)}
                        />
                      )}
                      {column.id === 'todo' && (
                        <Button variant="ghost" size="icon" className="rounded-full" onClick={addNewTask}>
                          <Plus className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="min-h-[200px] rounded-lg">
                    {getSortedTasks(column.tasks, sortOptions[column.id]).map((task, taskIndex) => (
                      <Draggable key={task.id} draggableId={task.id} index={taskIndex}>
                        {(provided, snapshot) => (
                          <div>
                            <ContextMenu>
                              <ContextMenuTrigger asChild>
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={cn(
                                    "mb-2 p-3 rounded-lg bg-background/80 backdrop-blur-sm border border-border/50",
                                    "hover:bg-accent/50 cursor-pointer transition-colors",
                                    snapshot.isDragging ? "opacity-50" : ""
                                  )}
                                >
                                  <div className="flex items-center gap-2">
                                    <div 
                                      className={cn(
                                        "w-2 h-2 rounded-full cursor-pointer hover:scale-125 transition-transform",
                                        task.priority === 'high' ? "bg-priority-high" :
                                        task.priority === 'medium' ? "bg-priority-medium" :
                                        task.priority === 'low' ? "bg-priority-low" :
                                        "bg-priority-low"
                                      )}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        // Cycle through priorities: low -> medium -> high -> low
                                        const nextPriority = 
                                          task.priority === 'low' ? 'medium' :
                                          task.priority === 'medium' ? 'high' : 'low';
                                        changeTaskPriority(task.id, nextPriority);
                                      }}
                                      title={`Priority: ${task.priority} (click to change)`}
                                    />
                                    {editingTask && editingTask.id === task.id ? (
                                      <input
                                        ref={inputRef}
                                        type="text"
                                        className="flex-1 bg-transparent border-b border-border focus:outline-none"
                                        value={editingTask.title}
                                        onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                                        onBlur={saveEditedTask}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') saveEditedTask();
                                          if (e.key === 'Escape') setEditingTask(null);
                                        }}
                                      />
                                    ) : (
                                      <span 
                                        className="flex-1 cursor-text hover:text-primary"
                                        onClick={() => startEditingTask(task.id)}
                                      >
                                        {task.title}
                                      </span>
                                    )}
                                    <Trash2 
                                      className="w-4 h-4 text-destructive hover:text-destructive-dark cursor-pointer"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        deleteTask(task.id);
                                      }}
                                    />
                                  </div>
                                   {column.id === 'todo' && (
                                     <div className="mt-2 flex justify-end">
                                       <Button 
                                         variant="ghost" 
                                         size="sm" 
                                         onClick={(e) => {
                                           e.stopPropagation();
                                           moveTask(task.id, column.id, 'done');
                                         }}
                                       >
                                         Move to Done
                                       </Button>
                                     </div>
                                   )}
                                </div>
                              </ContextMenuTrigger>
                              <ContextMenuContent className="z-50">
                                <ContextMenuItem onClick={() => focusOnTask(task.id)}>
                                  <Timer className="w-4 h-4 mr-2" />
                                  Focus on this task
                                </ContextMenuItem>
                                <ContextMenuItem onClick={() => duplicateTask(task.id)}>
                                  <Copy className="w-4 h-4 mr-2" />
                                  Duplicate task
                                </ContextMenuItem>
                                <ContextMenuItem onClick={() => startEditingTask(task.id)}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Rename
                                </ContextMenuItem>
                                <ContextMenuItem onClick={() => deleteTask(task.id)}>
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete
                                </ContextMenuItem>
                              </ContextMenuContent>
                            </ContextMenu>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </div>
    </DragDropContext>
  );
};

export default TaskBoard; 