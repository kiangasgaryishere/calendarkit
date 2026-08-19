
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RefreshCw, Flag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

const Stopwatch = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0); // in milliseconds
  const [laps, setLaps] = useState<number[]>([]);
  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  // Format time as MM:SS.MS
  const formatTime = (timeMs: number) => {
    const minutes = Math.floor(timeMs / 60000);
    const seconds = Math.floor((timeMs % 60000) / 1000);
    const milliseconds = Math.floor((timeMs % 1000) / 10);
    
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
  };

  // Toggle timer
  const toggleTimer = () => {
    if (isRunning) {
      // Stop the timer
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setIsRunning(false);
    } else {
      // Start the timer
      const startTime = Date.now() - elapsedTime;
      startTimeRef.current = startTime;
      
      intervalRef.current = window.setInterval(() => {
        setElapsedTime(Date.now() - startTime);
      }, 10); // update every 10ms for more precise display
      
      setIsRunning(true);
    }
  };

  // Reset the timer
  const resetTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsRunning(false);
    setElapsedTime(0);
    setLaps([]);
  };

  // Record a lap
  const recordLap = () => {
    if (isRunning) {
      setLaps(prevLaps => [...prevLaps, elapsedTime]);
    }
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Format lap time (difference from previous lap)
  const formatLapTime = (index: number) => {
    const lapTime = index === 0 
      ? laps[0] 
      : laps[index] - laps[index - 1];
    
    return formatTime(lapTime);
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="text-4xl font-mono mb-6 mt-4">
        {formatTime(elapsedTime)}
      </div>

      <div className="flex gap-3 mb-6">
        <Button 
          onClick={toggleTimer}
          size="lg"
          className={`${isRunning ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600'} text-white px-8`}
        >
          {isRunning ? <Pause className="mr-2" /> : <Play className="mr-2" />}
          {isRunning ? 'Pause' : 'Start'}
        </Button>
        
        <Button 
          onClick={resetTimer} 
          variant="outline" 
          size="lg"
        >
          <RefreshCw className="mr-2" />
          Reset
        </Button>
        
        <Button
          onClick={recordLap}
          disabled={!isRunning}
          variant="outline"
          size="lg"
        >
          <Flag className="mr-2" />
          Lap
        </Button>
      </div>

      {laps.length > 0 && (
        <div className="w-full max-w-md border rounded-lg overflow-hidden">
          <div className="bg-secondary/50 py-2 px-4 text-sm font-medium flex justify-between">
            <span>Lap</span>
            <span>Time</span>
            <span>Total</span>
          </div>
          
          <ScrollArea className="h-[200px]">
            <div className="divide-y">
              {laps.map((lap, index) => (
                <div key={index} className="flex justify-between py-2 px-4 text-sm">
                  <span>#{laps.length - index}</span>
                  <span>{formatLapTime(index)}</span>
                  <span>{formatTime(lap)}</span>
                </div>
              )).reverse()}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
};

export default Stopwatch;
