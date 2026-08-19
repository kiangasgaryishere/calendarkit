import React from 'react';
import { Timer, Calendar, Cat } from 'lucide-react';
import { format } from 'date-fns';

interface PomodoroStatsProps {
  todayPomos: number;
  totalPomos: number;
  todayFocusMinutes: number;
  totalFocusMinutes: number;
}

export const PomodoroStats: React.FC<PomodoroStatsProps> = ({
  todayPomos,
  totalPomos,
  todayFocusMinutes,
  totalFocusMinutes,
}) => {
  return (
    <div className="glass-card p-6">
      <h3 className="text-lg font-medium mb-4">Overview</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-secondary/30 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Today</span>
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
              {format(new Date(), 'MMM d')}
            </span>
          </div>
          <div className="text-2xl font-bold">{todayPomos}</div>
          <div className="text-sm text-muted-foreground">sessions</div>
        </div>
        
        <div className="bg-secondary/30 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Pets Grown</span>
            <Cat className="h-4 w-4 text-primary" />
          </div>
          <div className="text-2xl font-bold">{totalPomos}</div>
          <div className="text-sm text-muted-foreground">total</div>
        </div>
      </div>
      
      <div className="mt-6">
        <h3 className="text-lg font-medium mb-3 flex items-center justify-between">
          <span>Focus Record</span>
        </h3>
        
        {todayPomos === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <div className="flex justify-center items-center mb-3">
              <Timer className="w-12 h-12 opacity-20" />
            </div>
            <p>No focus record yet</p>
            <p className="text-sm mt-1">Complete your first session to see stats</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                <span>Today</span>
              </div>
              <div className="flex items-center">
                <span className="text-sm mr-3">{todayPomos} sessions</span>
                <span className="font-medium">{todayFocusMinutes} min</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
