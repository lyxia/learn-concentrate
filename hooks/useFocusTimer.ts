import { useState, useEffect, useRef, useCallback } from 'react';
import { PlantStage } from '../types';

const WARNING_TIMEOUT_MS = 10000;

interface UseFocusTimerOptions {
  onComplete: () => void;
  focusChunkMinutes: number;
}

export const useFocusTimer = ({ onComplete, focusChunkMinutes }: UseFocusTimerOptions) => {
  const totalSeconds = focusChunkMinutes * 60;
  const [timeLeft, setTimeLeft] = useState<number>(totalSeconds);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [plantStage, setPlantStage] = useState<PlantStage>(PlantStage.SEED);
  const [showDistractionWarning, setShowDistractionWarning] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastVisibilityChange = useRef<number>(Date.now());
  const onCompleteRef = useRef(onComplete);
  const hasCompletedRef = useRef(false);  // 防止 onComplete 重复调用

  // Keep onComplete ref updated
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Visibility Check (Anti-Distraction)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!isRunning) return;

      if (document.hidden) {
        lastVisibilityChange.current = Date.now();
      } else {
        const timeAway = Date.now() - lastVisibilityChange.current;
        if (timeAway > WARNING_TIMEOUT_MS) {
          setShowDistractionWarning(true);
          setIsRunning(false);
          setPlantStage(PlantStage.WILTED);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isRunning]);

  // Timer Logic
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          const currentSeconds = prev - 1;
          const elapsed = totalSeconds - currentSeconds;
          const newProgress = Math.min(1, Math.max(0, elapsed / totalSeconds));

          if (!showDistractionWarning) {
            setProgress(newProgress);
            setPlantStage(PlantStage.FLOWER);
          }

          return currentSeconds;
        });
      }, 1000);
    } else if (timeLeft <= 0 && isRunning && !hasCompletedRef.current) {
      console.log('=== Timer completed, calling onComplete ===');
      console.log('hasCompletedRef.current was:', hasCompletedRef.current);
      hasCompletedRef.current = true;  // 标记已完成，防止重复调用
      console.log('hasCompletedRef.current set to:', hasCompletedRef.current);
      setProgress(1);
      setIsRunning(false);
      if (timerRef.current) clearInterval(timerRef.current);
      onCompleteRef.current();
    } else if (timeLeft <= 0 && isRunning && hasCompletedRef.current) {
      console.log('=== Timer: BLOCKED duplicate onComplete call ===');
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timeLeft, showDistractionWarning, totalSeconds]);

  const start = useCallback(() => {
    hasCompletedRef.current = false;  // 重置完成标记
    setTimeLeft(totalSeconds);
    setProgress(0);
    setPlantStage(PlantStage.SEED);
    setIsRunning(true);
    setShowDistractionWarning(false);
  }, [totalSeconds]);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  const resumeFromDistraction = useCallback(() => {
    setShowDistractionWarning(false);
    setIsRunning(true);
    setPlantStage(PlantStage.FLOWER);
  }, []);

  const formatTime = (seconds: number): string => {
    if (seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const getElapsedSeconds = useCallback(() => {
    return totalSeconds - timeLeft;
  }, [totalSeconds, timeLeft]);

  return {
    timeLeft,
    formattedTime: formatTime(timeLeft),
    isRunning,
    progress,
    plantStage,
    showDistractionWarning,
    start,
    stop,
    resumeFromDistraction,
    getElapsedSeconds
  };
};
