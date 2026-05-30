import { useState, useEffect, useRef, useCallback } from 'react';
import type { PomodoroSettings, SessionRecord } from '../../../shared/types';

const DEFAULT_SETTINGS: PomodoroSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  soundEnabled: true,
};

export function useTimer(_history: SessionRecord[], onSaveSession: (record: SessionRecord) => void) {
  const [settings, setSettings] = useState<PomodoroSettings>(DEFAULT_SETTINGS);
  const [mode, setMode] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const [timeRemaining, setTimeRemaining] = useState(settings.focusMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const intervalRef = useRef<number | null>(null);

  // Initialize timer when mode/settings change
  useEffect(() => {
    if (!isRunning) {
      const mins = mode === 'focus'
        ? settings.focusMinutes
        : mode === 'longBreak'
          ? settings.longBreakMinutes
          : settings.shortBreakMinutes;
      setTimeRemaining(mins * 60);
    }
  }, [mode, settings.focusMinutes, settings.shortBreakMinutes, settings.longBreakMinutes, isRunning]);

  // Timer tick
  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = window.setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          setIsRunning(false);

          if (mode === 'focus') {
            setSessionCount(c => c + 1);
            onSaveSession({
              date: new Date().toISOString().slice(0, 10),
              type: 'focus',
              durationMinutes: settings.focusMinutes,
              completedAt: new Date().toISOString(),
            });
          }

          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, mode, settings.focusMinutes, onSaveSession]);

  const start = useCallback(() => setIsRunning(true), []);
  const pause = useCallback(() => setIsRunning(false), []);
  const reset = useCallback(() => {
    setIsRunning(false);
    const mins = mode === 'focus'
      ? settings.focusMinutes
      : mode === 'longBreak'
        ? settings.longBreakMinutes
        : settings.shortBreakMinutes;
    setTimeRemaining(mins * 60);
  }, [mode, settings]);

  const switchMode = useCallback((newMode: 'focus' | 'shortBreak' | 'longBreak') => {
    setIsRunning(false);
    setMode(newMode);
  }, []);

  const formatTime = useCallback((seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }, []);

  const progress = (() => {
    const total = (mode === 'focus'
      ? settings.focusMinutes
      : mode === 'longBreak'
        ? settings.longBreakMinutes
        : settings.shortBreakMinutes) * 60;
    return total > 0 ? (total - timeRemaining) / total : 0;
  })();

  const toggleSettings = useCallback((newSettings: Partial<PomodoroSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  return {
    mode,
    timeRemaining,
    isRunning,
    sessionCount,
    settings,
    progress,
    formatTime,
    start,
    pause,
    reset,
    switchMode,
    toggleSettings,
  };
}
