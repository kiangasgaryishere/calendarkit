
import React from 'react';
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface NotificationSettingsProps {
  notificationsEnabled: boolean;
  onToggleNotifications: (enabled: boolean) => void;
}

const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  notificationsEnabled,
  onToggleNotifications
}) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Notification Settings</h3>
      <div className="flex items-center space-x-2">
        <Switch 
          id="notifications" 
          checked={notificationsEnabled} 
          onCheckedChange={onToggleNotifications} 
        />
        <Label htmlFor="notifications">Enable notifications for user actions</Label>
      </div>
      <p className="text-sm text-muted-foreground">
        Toggle this option to show or hide notification toasts when you complete actions like adding tasks or events.
      </p>
    </div>
  );
};

export default NotificationSettings;
