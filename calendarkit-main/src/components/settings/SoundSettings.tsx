
import React from 'react';
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { getSoundSettings, setSoundVolume, toggleSoundEnabled } from '@/lib/soundEffects';

interface SoundSettingsProps {
  onUpdate?: () => void;
}

const SoundSettings: React.FC<SoundSettingsProps> = ({ onUpdate }) => {
  const [settings, setSettings] = React.useState(getSoundSettings());

  const handleToggleSound = (enabled: boolean) => {
    toggleSoundEnabled(enabled);
    setSettings({ ...settings, enabled });
    if (onUpdate) onUpdate();
  };

  const handleVolumeChange = (value: number[]) => {
    const volume = value[0];
    setSoundVolume(volume);
    setSettings({ ...settings, volume });
    if (onUpdate) onUpdate();
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">Sound Settings</h3>
      
      <div className="flex items-center justify-between space-x-4">
        <div className="flex flex-col space-y-1">
          <Label htmlFor="completion-sound">Completion Sound</Label>
          <span className="text-sm text-muted-foreground">
            Play a sound when tasks are completed
          </span>
        </div>
        <Switch 
          id="completion-sound" 
          checked={settings.enabled} 
          onCheckedChange={handleToggleSound}
        />
      </div>

      <div className="space-y-3">
        <div className="flex justify-between">
          <Label htmlFor="sound-volume">Reminder Volume</Label>
          <span className="text-sm text-muted-foreground">
            {Math.round(settings.volume * 100)}%
          </span>
        </div>
        <Slider
          id="sound-volume"
          disabled={!settings.enabled}
          value={[settings.volume]}
          onValueChange={handleVolumeChange}
          max={1}
          step={0.01}
          className={!settings.enabled ? "opacity-50" : ""}
        />
      </div>
    </div>
  );
};

export default SoundSettings;
