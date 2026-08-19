
import React from 'react';
import { Settings } from 'lucide-react';
import { useTheme } from '@/App';
import { useNotifications } from '@/App';
import NotificationSettings from '@/components/settings/NotificationSettings';
import SoundSettings from '@/components/settings/SoundSettings';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Moon, Sun } from 'lucide-react';

const SettingsView = () => {
  const { isDarkMode, toggleTheme } = useTheme();
  const { notificationsEnabled, toggleNotifications } = useNotifications();

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col space-y-2">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-muted-foreground">
          Customize your experience and preferences
        </p>
      </div>

      <div className="glass-card p-6 space-y-8">
        {/* Appearance Settings */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium">Appearance</h2>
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
        </div>

        <Separator />

        {/* Notification Settings */}
        <NotificationSettings 
          notificationsEnabled={notificationsEnabled} 
          onToggleNotifications={toggleNotifications} 
        />

        <Separator />

        {/* Sound Settings */}
        <SoundSettings />
      </div>
    </div>
  );
};

export default SettingsView;
