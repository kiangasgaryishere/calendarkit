import React, { useState } from 'react';
import { 
  Settings, ChevronDown, ChevronUp, Clock, Timer, Leaf, Cpu, Flame
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

interface PomodoroSettingsProps {
  focusMinutes: number;
  breakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  onUpdateFocusTime: (minutes: number) => void;
  onUpdateBreakTime: (minutes: number) => void;
  onUpdateLongBreakTime: (minutes: number) => void;
  onUpdateSessions: (sessions: number) => void;
  petType: 'cat' | 'dog' | 'bird';
  onChangePetType: (type: 'cat' | 'dog' | 'bird') => void;
}

export const PomodoroSettings: React.FC<PomodoroSettingsProps> = ({
  focusMinutes,
  breakMinutes,
  longBreakMinutes,
  sessionsBeforeLongBreak,
  onUpdateFocusTime,
  onUpdateBreakTime,
  onUpdateLongBreakTime,
  onUpdateSessions,
  petType,
  onChangePetType
}) => {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="glass-card p-6">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full flex justify-between items-center mb-2">
            <div className="flex items-center">
              <Settings className="mr-2 h-4 w-4" />
              <span>Timer Settings</span>
            </div>
            {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </CollapsibleTrigger>
        
        <CollapsibleContent className="space-y-4 pt-3">
          <div className="space-y-4">
            <div>
              <div className="flex items-center mb-2">
                <Timer className="mr-2 h-4 w-4 text-muted-foreground" />
                <label className="text-sm font-medium">Focus Duration: {focusMinutes} min</label>
              </div>
              <Slider
                defaultValue={[focusMinutes]}
                min={5}
                max={60}
                step={5}
                onValueChange={(value) => onUpdateFocusTime(value[0])}
              />
            </div>
            
            <div>
              <div className="flex items-center mb-2">
                <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                <label className="text-sm font-medium">Short Break: {breakMinutes} min</label>
              </div>
              <Slider
                defaultValue={[breakMinutes]}
                min={1}
                max={15}
                step={1}
                onValueChange={(value) => onUpdateBreakTime(value[0])}
              />
            </div>
            
            <div>
              <div className="flex items-center mb-2">
                <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                <label className="text-sm font-medium">Long Break: {longBreakMinutes} min</label>
              </div>
              <Slider
                defaultValue={[longBreakMinutes]}
                min={5}
                max={30}
                step={5}
                onValueChange={(value) => onUpdateLongBreakTime(value[0])}
              />
            </div>
            
            <div>
              <div className="flex items-center mb-2">
                <span className="text-sm font-medium">Sessions until long break</span>
              </div>
              <Select
                value={sessionsBeforeLongBreak.toString()}
                onValueChange={(value) => onUpdateSessions(parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select sessions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2">2 sessions</SelectItem>
                  <SelectItem value="3">3 sessions</SelectItem>
                  <SelectItem value="4">4 sessions</SelectItem>
                  <SelectItem value="5">5 sessions</SelectItem>
                  <SelectItem value="6">6 sessions</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <div className="flex items-center mb-2">
                <span className="text-sm font-medium">Choose Your Pet</span>
              </div>
              <Select
                value={petType}
                onValueChange={onChangePetType}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select your pet" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cat">Cat</SelectItem>
                  <SelectItem value="dog">Dog</SelectItem>
                  <SelectItem value="bird">Bird</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};
