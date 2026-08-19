
import React, { ReactNode } from 'react';
import { useNotifications } from '@/App';

interface CustomHeaderProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
}

const CustomHeader: React.FC<CustomHeaderProps> = ({ title, description, icon }) => {
  const { notificationsEnabled, toggleNotifications } = useNotifications();

  return (
    <div className="flex items-center justify-between px-4 py-2 mb-4 relative">
      {title && (
        <div className="flex items-center gap-3 max-w-[80%]">
          {icon && <div className="text-primary">{icon}</div>}
          <div className="overflow-hidden">
            <h1 className="text-xl font-semibold truncate">{title}</h1>
            {description && <p className="text-sm text-muted-foreground truncate">{description}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomHeader;
