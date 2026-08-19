import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowDownAZ, ArrowUpAZ, Calendar, Check, SortDesc } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from '@/lib/utils';

export type SortOption = 'default' | 'dueDate' | 'priorityAsc' | 'priorityDesc';

interface TaskSorterProps {
  currentSort: SortOption;
  onSortChange: (option: SortOption) => void;
  className?: string;
}

const TaskSorter: React.FC<TaskSorterProps> = ({ currentSort, onSortChange, className }) => {
  // Always use the same icon regardless of sort option
  const sortIcon = <SortDesc className="h-4 w-4" />;

  const getSortLabel = (option: SortOption) => {
    switch (option) {
      case 'default':
        return 'Default Order';
      case 'dueDate':
        return 'Due Date (Earliest First)';
      case 'priorityAsc':
        return 'Priority (Low to High)';
      case 'priorityDesc':
        return 'Priority (High to Low)';
      default:
        return 'Sort Tasks';
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon"
          className={cn("text-white hover:bg-accent/20", className)}
          aria-label="Sort tasks"
          title={`Sort tasks (Current: ${getSortLabel(currentSort)})`}
        >
          {sortIcon}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuLabel>Sort Options</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem 
            onClick={() => onSortChange('default')}
            className="flex items-center justify-between"
          >
            <div className="flex items-center">
              <SortDesc className="h-4 w-4 mr-2" />
              <span>Default Order</span>
            </div>
            {currentSort === 'default' && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
          
          <DropdownMenuItem 
            onClick={() => onSortChange('dueDate')}
            className="flex items-center justify-between"
          >
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-2" />
              <span>Due Date (Earliest First)</span>
            </div>
            {currentSort === 'dueDate' && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Priority</DropdownMenuLabel>
          
          <DropdownMenuItem 
            onClick={() => onSortChange('priorityAsc')}
            className="flex items-center justify-between"
          >
            <div className="flex items-center">
              <ArrowUpAZ className="h-4 w-4 mr-2" />
              <span>Low to High</span>
            </div>
            {currentSort === 'priorityAsc' && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
          
          <DropdownMenuItem 
            onClick={() => onSortChange('priorityDesc')}
            className="flex items-center justify-between"
          >
            <div className="flex items-center">
              <ArrowDownAZ className="h-4 w-4 mr-2" />
              <span>High to Low</span>
            </div>
            {currentSort === 'priorityDesc' && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default TaskSorter;
