
import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, RefreshCw, Clock, Settings, 
  ChevronRight, Check, List, Timer as TimerIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format } from 'date-fns';
import { useCustomToast } from '@/lib/notifications';
import TaskSelector from '@/components/pomodoro/TaskSelector';
import PetGrowth from '@/components/pomodoro/PetGrowth';
import { PomodoroStats } from '@/components/pomodoro/PomodoroStats';
import { PomodoroSettings } from '@/components/pomodoro/PomodoroSettings';
import CustomHeader from '@/components/layout/CustomHeader';
import Stopwatch from '@/components/pomodoro/Stopwatch';

const PomodoroView = () => {
  // Pomodoro settings
  const [focusTime, setFocusTime] = useState(25 * 60); // 25 minutes
  const [breakTime, setBreakTime] = useState(5 * 60); // 5 minutes
  const [longBreakTime, setLongBreakTime] = useState(15 * 60); // 15 minutes
  const [sessionsBeforeLongBreak, setSessionsBeforeLongBreak] = useState(4);
  
  // Pomodoro state
  const [timeRemaining, setTimeRemaining] = useState(focusTime);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [isLongBreak, setIsLongBreak] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [currentTask, setCurrentTask] = useState<string | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  
  // Stats
  const [todayPomos, setTodayPomos] = useState(0);
  const [totalPomos, setTotalPomos] = useState(0);
  const [todayFocusMinutes, setTodayFocusMinutes] = useState(0);
  const [totalFocusMinutes, setTotalFocusMinutes] = useState(0);
  
  // Pet growth state
  const [petLevel, setPetLevel] = useState(1);
  const [petExperience, setPetExperience] = useState(0);
  const [petType, setPetType] = useState<'cat' | 'dog' | 'bird'>('cat');
  
  const timerRef = useRef<number | null>(null);
  const { showToast } = useCustomToast();
  
  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // Toggle timer active state
  const toggleTimer = () => {
    setIsActive(!isActive);
    if (!isActive && !currentTask) {
      showToast({
        title: "No task selected",
        description: "Consider selecting a task to focus on"
      });
    }
  };
  
  // Reset the timer
  const resetTimer = () => {
    setIsActive(false);
    if (isBreak) {
      if (isLongBreak) {
        setTimeRemaining(longBreakTime);
      } else {
        setTimeRemaining(breakTime);
      }
    } else {
      setTimeRemaining(focusTime);
    }
  };
  
  // Handle task selection
  const handleTaskSelection = (taskTitle: string | string[]) => {
    if (Array.isArray(taskTitle)) {
      setSelectedTasks(taskTitle);
      setCurrentTask(taskTitle[0]);
      setCurrentTaskIndex(0);
    } else {
      setSelectedTasks([taskTitle]);
      setCurrentTask(taskTitle);
      setCurrentTaskIndex(0);
    }
  };

  // Move to next task when session completes
  const moveToNextTask = () => {
    if (selectedTasks.length <= 1) return;
    
    const nextIndex = (currentTaskIndex + 1) % selectedTasks.length;
    setCurrentTaskIndex(nextIndex);
    setCurrentTask(selectedTasks[nextIndex]);
  };
  
  // Complete a session
  const completeSession = () => {
    setIsActive(false);
    
    if (isBreak) {
      // After break, prepare for next focus session
      setIsBreak(false);
      setTimeRemaining(focusTime);
      
      if (isLongBreak) {
        setIsLongBreak(false);
      }
      
      // Move to next task if multiple tasks are selected
      if (!isLongBreak && selectedTasks.length > 1) {
        moveToNextTask();
      }
    } else {
      // After focus session, prepare for break
      setIsBreak(true);
      
      // Update session count
      const newSessionsCompleted = sessionsCompleted + 1;
      setSessionsCompleted(newSessionsCompleted);
      
      // Update stats
      setTodayPomos(prev => prev + 1);
      setTotalPomos(prev => prev + 1);
      setTodayFocusMinutes(prev => prev + Math.floor(focusTime / 60));
      setTotalFocusMinutes(prev => prev + Math.floor(focusTime / 60));
      
      // Increase pet experience
      setPetExperience(prev => {
        const newExp = prev + 1;
        if (newExp >= 5) {
          setPetLevel(prevLevel => prevLevel + 1);
          return 0;
        }
        return newExp;
      });
      
      // Determine if it's time for a long break
      if (newSessionsCompleted % sessionsBeforeLongBreak === 0) {
        setIsLongBreak(true);
        setTimeRemaining(longBreakTime);
        
        showToast({
          title: "Long break time!",
          description: "You've completed several focus sessions. Take a longer break!"
        });
      } else {
        setTimeRemaining(breakTime);
        
        showToast({
          title: "Break time!",
          description: "Good job! Take a short break before the next session."
        });
      }
    }
  };
  
  // Timer effect
  useEffect(() => {
    if (isActive) {
      timerRef.current = window.setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setTimeout(() => completeSession(), 500);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);
  
  // Update timer when settings change
  useEffect(() => {
    if (!isActive) {
      if (isBreak) {
        if (isLongBreak) {
          setTimeRemaining(longBreakTime);
        } else {
          setTimeRemaining(breakTime);
        }
      } else {
        setTimeRemaining(focusTime);
      }
    }
  }, [focusTime, breakTime, longBreakTime]);
  
  // Check for tasks from calendar on component mount
  useEffect(() => {
    const focusTasksJson = localStorage.getItem('focusTasks');
    if (focusTasksJson) {
      try {
        const focusTasks = JSON.parse(focusTasksJson);
        if (Array.isArray(focusTasks) && focusTasks.length > 0) {
          handleTaskSelection(focusTasks);
          
          // Clear the localStorage after loading
          localStorage.removeItem('focusTasks');
          
          showToast({
            title: `${focusTasks.length > 1 ? 'Tasks' : 'Task'} loaded`,
            description: `Ready to focus on ${focusTasks.length > 1 ? 'your tasks' : 'your task'}`
          });
        }
      } catch (error) {
        console.error('Error parsing focus tasks:', error);
      }
    }
  }, []);
  
  return (
    <div className="space-y-6">
      <div>
        <CustomHeader
          title="Focus Timer"
          description="Boost your productivity with Pomodoro sessions"
          icon={<TimerIcon />}
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 flex flex-col items-center justify-center">
            <Tabs defaultValue="pomo" className="w-full">
              <TabsList className="grid w-[200px] grid-cols-2 mx-auto mb-8">
                <TabsTrigger value="pomo">Pomodoro</TabsTrigger>
                <TabsTrigger value="stopwatch">Stopwatch</TabsTrigger>
              </TabsList>
              
              <TabsContent value="pomo" className="w-full flex flex-col items-center">
                <div className="text-sm font-medium text-muted-foreground mb-4">
                  {isBreak ? (isLongBreak ? "Long Break" : "Short Break") : "Focus"}
                </div>
                
                <div className="relative mb-8 flex items-center justify-center">
                  <div className="relative">
                    <PetGrowth 
                      level={petLevel} 
                      petType={petType} 
                      isActive={isActive} 
                      isBreak={isBreak}
                      progress={timeRemaining / (isBreak ? (isLongBreak ? longBreakTime : breakTime) : focusTime)}
                    />
                    
                    {/* Time display inside the pet animation */}
                    <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-background/40 backdrop-blur-sm px-2 py-0.5 rounded text-sm font-medium">
                      {formatTime(timeRemaining)}
                    </div>
                  </div>
                </div>
                
                {currentTask && (
                  <div className="mb-6 text-center">
                    <span className="text-sm text-muted-foreground">
                      {selectedTasks.length > 1 
                        ? `Currently focusing on (${currentTaskIndex + 1}/${selectedTasks.length}):`
                        : 'Currently focusing on:'}
                    </span>
                    <div className="font-medium">{currentTask}</div>
                  </div>
                )}
                
                <div className="flex gap-3 mb-4">
                  <Button 
                    onClick={toggleTimer} 
                    size="lg"
                    className={`${isActive ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600'} text-white px-8`}
                  >
                    {isActive ? <Pause className="mr-2" /> : <Play className="mr-2" />}
                    {isActive ? 'Pause' : 'Start'}
                  </Button>
                  
                  <Button 
                    onClick={resetTimer} 
                    variant="outline" 
                    size="lg"
                  >
                    <RefreshCw className="mr-2" />
                    Reset
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="stopwatch" className="w-full">
                <Stopwatch />
              </TabsContent>
            </Tabs>
          </div>
          
          <TaskSelector
            onSelectTask={handleTaskSelection}
            currentTask={currentTask}
          />
        </div>
        
        <div className="space-y-6">
          <PomodoroStats
            todayPomos={todayPomos}
            totalPomos={totalPomos}
            todayFocusMinutes={todayFocusMinutes}
            totalFocusMinutes={totalFocusMinutes}
          />
          
          <PomodoroSettings
            focusMinutes={focusTime / 60}
            breakMinutes={breakTime / 60}
            longBreakMinutes={longBreakTime / 60}
            sessionsBeforeLongBreak={sessionsBeforeLongBreak}
            onUpdateFocusTime={(mins) => setFocusTime(mins * 60)}
            onUpdateBreakTime={(mins) => setBreakTime(mins * 60)}
            onUpdateLongBreakTime={(mins) => setLongBreakTime(mins * 60)}
            onUpdateSessions={(sessions) => setSessionsBeforeLongBreak(sessions)}
            petType={petType}
            onChangePetType={setPetType}
          />
        </div>
      </div>
    </div>
  );
};

export default PomodoroView;
