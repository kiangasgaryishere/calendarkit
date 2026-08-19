
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import NotificationSettings from './NotificationSettings';
import SoundSettings from './SoundSettings';
import { useTheme } from '@/App';
import { Moon, Sun } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notificationsEnabled: boolean;
  onToggleNotifications: (enabled: boolean) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onOpenChange,
  notificationsEnabled,
  onToggleNotifications
}) => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Customize your application preferences
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4 space-y-6">
          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {isDarkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              <Label htmlFor="dark-mode">Dark Mode</Label>
            </div>
            <Switch
              id="dark-mode"
              checked={isDarkMode}
              onCheckedChange={toggleTheme}
            />
          </div>
          
          <Separator />
          
          {/* Notification Settings */}
          <NotificationSettings 
            notificationsEnabled={notificationsEnabled} 
            onToggleNotifications={onToggleNotifications} 
          />
          
          <Separator />
          
          {/* Sound Settings */}
          <SoundSettings />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsModal;
