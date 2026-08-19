// Volume is stored as a value between 0 and 1
const getSoundVolume = (): number => {
  const storedVolume = localStorage.getItem('taskSoundVolume');
  return storedVolume ? parseFloat(storedVolume) : 0.5; // Default to 0.5 (50%)
};

// Sound enabled status
const isSoundEnabled = (): boolean => {
  const enabled = localStorage.getItem('taskSoundEnabled');
  // Default to true for new users (null means it hasn't been set yet)
  return enabled === null ? true : enabled === 'true';
};

// Task completion sound
export const playTaskCompletionSound = (): void => {
  if (!isSoundEnabled()) return;
  
  try {
    const audio = new Audio('/sounds/smooth-completed-notify-starting-alert-274739.mp3');
    audio.volume = getSoundVolume();
    audio.play().catch(error => {
      console.error('Error playing sound:', error);
    });
  } catch (error) {
    console.error('Error creating audio:', error);
  }
};

// Set sound volume
export const setSoundVolume = (volume: number): void => {
  localStorage.setItem('taskSoundVolume', volume.toString());
};

// Toggle sound enabled/disabled
export const toggleSoundEnabled = (enabled: boolean): void => {
  localStorage.setItem('taskSoundEnabled', enabled.toString());
};

// Get current sound settings
export const getSoundSettings = (): { enabled: boolean; volume: number } => {
  return {
    enabled: isSoundEnabled(),
    volume: getSoundVolume()
  };
};
