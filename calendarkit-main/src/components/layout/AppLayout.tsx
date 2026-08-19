import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';
import Header from './Header';
import Sidebar from './Sidebar';
import { Calendar, ClipboardList, Timer, BookOpen, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const AppLayout = () => {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const location = useLocation();
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const isActive = (path: string) => {
    return location.pathname === path || 
      (path !== '/' && location.pathname.startsWith(path));
  };
  
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header toggleSidebar={toggleSidebar} />
      
      <div className="flex flex-1 overflow-hidden pt-16">
        <Sidebar isCollapsed={!sidebarOpen} toggleSidebar={toggleSidebar} />
        
        <main className={cn(
          "flex-1 overflow-y-auto p-6 pb-20 md:pb-6 transition-all duration-300",
          !sidebarOpen && "md:pl-[76px]"
        )}>
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border py-2 px-6 flex items-center justify-around">
          <Link 
            to="/" 
            className={cn(
              "flex flex-col items-center gap-1 p-2",
              isActive('/') ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Calendar className="h-5 w-5" />
            <span className="text-xs">Calendar</span>
          </Link>
          
          <Link 
            to="/tasks" 
            className={cn(
              "flex flex-col items-center gap-1 p-2",
              isActive('/tasks') ? "text-primary" : "text-muted-foreground"
            )}
          >
            <ClipboardList className="h-5 w-5" />
            <span className="text-xs">Tasks</span>
          </Link>
          
          <Link 
            to="/knowledge" 
            className={cn(
              "flex flex-col items-center gap-1 p-2",
              isActive('/knowledge') ? "text-primary" : "text-muted-foreground"
            )}
          >
            <BookOpen className="h-5 w-5" />
            <span className="text-xs">Notes</span>
          </Link>
          
          <Link 
            to="/settings" 
            className={cn(
              "flex flex-col items-center gap-1 p-2",
              isActive('/settings') ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Settings className="h-5 w-5" />
            <span className="text-xs">Settings</span>
          </Link>
        </nav>
      )}
    </div>
  );
};

export default AppLayout;
