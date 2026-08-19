import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, ClipboardList, BookOpen, Menu, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTheme } from '@/App';
import { useAuth } from '@/contexts/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const Header = ({ toggleSidebar }: { toggleSidebar?: () => void }) => {
  const location = useLocation();
  const isMobile = useIsMobile();
  const { isDarkMode } = useTheme();
  const { user, signOut } = useAuth();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  
  // Throttle function to limit how often the scroll handler fires
  const throttle = (callback: Function, delay: number) => {
    let lastCall = 0;
    return function(...args: any[]) {
      const now = new Date().getTime();
      if (now - lastCall < delay) {
        return;
      }
      lastCall = now;
      return callback(...args);
    };
  };
  
  // Memoize the scroll handler with useCallback
  const handleScroll = useCallback(
    throttle(() => {
      const currentScrollY = window.scrollY;
      
      // Determine if scrolling up or down
      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        // Scrolling down & past threshold
        setIsVisible(false);
      } else {
        // Scrolling up or at the top
        setIsVisible(true);
      }
      
      // Update last scroll position
      setLastScrollY(currentScrollY);
    }, 150), // Throttle to 150ms
    [lastScrollY]
  );
  
  useEffect(() => {
    // Add scroll event listener with throttled handler
    window.addEventListener('scroll', handleScroll);
    
    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [handleScroll]);
  
  const isActive = (path: string) => {
    return location.pathname === path;
  };
  
  const NavLink = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => (
    <Link 
      to={to} 
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 active-tap",
        "hover:bg-primary/5",
        isActive(to) ? "text-primary font-medium" : "text-muted-foreground"
      )}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </Link>
  );
  
  return (
    <header className={cn(
      "h-16 glass fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 sm:px-6 transition-transform duration-300",
      isDarkMode ? "dark" : "",
      isVisible ? "translate-y-0" : "-translate-y-full"
    )}>
      <div className="flex items-center gap-2">
        {isMobile && toggleSidebar && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleSidebar}
            className="mr-2 mobile-touch-target active-tap"
          >
            <Menu className="w-5 h-5" />
          </Button>
        )}
        <Link to="/" className="flex items-center gap-2 mobile-touch-target active-tap">
          <span className="font-semibold text-lg">CalendarKit</span>
        </Link>
      </div>
      
      {!isMobile && (
        <nav className="flex items-center gap-2">
          <NavLink to="/" icon={Calendar} label="Calendar" />
          <NavLink to="/tasks" icon={ClipboardList} label="Tasks" />
          <NavLink to="/knowledge" icon={BookOpen} label="Knowledge" />
        </nav>
      )}
      
      <div className="flex items-center gap-2">
        {/* User profile dropdown */}
        {!isMobile && user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="ghost" className="rounded-full mobile-touch-target active-tap">
                <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                  {user.email?.[0].toUpperCase() || 'U'}
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => signOut()}>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
};

export default Header;
