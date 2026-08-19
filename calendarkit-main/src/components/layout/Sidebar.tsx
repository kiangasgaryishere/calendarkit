import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, ClipboardList, BookOpen, Search, Settings, Timer, ChevronLeft, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  isCollapsed: boolean;
  toggleSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, toggleSidebar }) => {
  const location = useLocation();
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };
  
  const NavItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ease-out",
        "hover:bg-primary/5",
        isActive(to) 
          ? "bg-primary/5 text-primary font-medium" 
          : "text-muted-foreground"
      )}
      title={isCollapsed ? label : undefined}
    >
      <Icon className="w-5 h-5" />
      {!isCollapsed && <span>{label}</span>}
    </Link>
  );
  
  return (
    <aside className={cn(
      "border-r border-border flex flex-col h-full transition-all duration-200 ease-out mt-8",
      isCollapsed ? "w-[60px]" : "w-64"
    )}>
      <div className="flex items-center justify-between p-4">
        {!isCollapsed && (
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-9 pr-4 py-2 rounded-lg text-sm bg-secondary/50 border-none focus:outline-none focus:ring-1 focus:ring-primary/20"
            />
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="text-muted-foreground hover:text-foreground"
        >
          {isCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
        </Button>
      </div>
      
      <nav className={cn(
        "flex-1 px-2 py-4 space-y-1 flex flex-col",
        isCollapsed && "mt-2"
      )}>
        <NavItem to="/" icon={Calendar} label="Calendar" />
        <NavItem to="/tasks" icon={ClipboardList} label="Tasks" />
        <NavItem to="/knowledge" icon={BookOpen} label="Knowledge" />
        <NavItem to="/pomodoro" icon={Timer} label="Focus Timer" />
        
        {/* Spacer that pushes the settings to the bottom but keeps it in the same nav container */}
        <div className="flex-1 min-h-[20px]"></div>
        
        <NavItem to="/settings" icon={Settings} label="Settings" />
      </nav>
    </aside>
  );
};

export default Sidebar;
