import React, { useState, useEffect, useRef } from 'react';
import { Task } from '../types';
import { PlantVisual } from './PlantVisual';
import { PlantStage } from '../types';

interface RestingViewProps {
  task: Task;
  restDurationSeconds: number;
  onRestComplete: () => void;
}

const WATERING_ANIMATION_DURATION = 3000; // 3 seconds for watering animation

// Circular Progress Component
const CircularProgress: React.FC<{
  progress: number;
  size?: number;
  strokeWidth?: number;
  children?: React.ReactNode;
}> = ({ progress, size = 240, strokeWidth = 12, children }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#3b82f6"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s linear' }}
        />
      </svg>
      {/* Center content */}
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
};

// Water Drop Component
const WaterDrop: React.FC<{ delay: number; left: string }> = ({ delay, left }) => (
  <div
    className="absolute text-3xl animate-water-drop"
    style={{
      left,
      top: '0',
      animationDelay: `${delay}ms`,
      opacity: 0,
    }}
  >
    💧
  </div>
);

type Phase = 'watering' | 'waitingToRest' | 'resting' | 'waitingToFocus';

export const RestingView: React.FC<RestingViewProps> = ({
  task,
  restDurationSeconds,
  onRestComplete,
}) => {
  const [phase, setPhase] = useState<Phase>('watering');
  const [restTimeLeft, setRestTimeLeft] = useState(restDurationSeconds);
  const [plantProgress, setPlantProgress] = useState(
    task.completedChunks > 0 ? (task.completedChunks - 1) / task.totalChunks : 0
  );
  const targetProgress = task.completedChunks / task.totalChunks;
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Phase 1: Watering animation → waitingToRest
  useEffect(() => {
    // Animate plant progress during watering
    const progressTimer = setTimeout(() => {
      setPlantProgress(targetProgress);
    }, 500);

    // Transition to waitingToRest after watering animation
    const phaseTimer = setTimeout(() => {
      setPhase('waitingToRest');
    }, WATERING_ANIMATION_DURATION);

    return () => {
      clearTimeout(progressTimer);
      clearTimeout(phaseTimer);
    };
  }, [targetProgress]);

  // Phase 3: Rest countdown → waitingToFocus
  useEffect(() => {
    if (phase !== 'resting') return;

    timerRef.current = setInterval(() => {
      setRestTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setPhase('waitingToFocus');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase]);

  // Handle start rest button click
  const handleStartRest = () => {
    setPhase('resting');
  };

  // Handle start next focus button click
  const handleStartNextFocus = () => {
    onRestComplete();
  };

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const restProgress = (restDurationSeconds - restTimeLeft) / restDurationSeconds;

  return (
    <div className="flex flex-col min-h-screen bg-sky-50 relative overflow-hidden">
      {/* Header */}
      <header className="p-6 text-center z-10">
        {(phase === 'watering' || phase === 'waitingToRest') && (
          <>
            <h2 className="text-2xl font-bold text-sky-900 mb-2">太棒了！</h2>
            <p className="text-sky-600">
              完成第 {task.completedChunks}/{task.totalChunks} 个时段
            </p>
          </>
        )}
        {phase === 'resting' && (
          <>
            <h2 className="text-2xl font-bold text-sky-900 mb-2">休息一下 ☕</h2>
            <p className="text-sky-600">准备下一个时段</p>
          </>
        )}
        {phase === 'waitingToFocus' && (
          <>
            <h2 className="text-2xl font-bold text-sky-900 mb-2">休息完毕！</h2>
            <p className="text-sky-600">准备好了吗？</p>
          </>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center z-10">
        {(phase === 'watering' || phase === 'waitingToRest') && (
          // Watering Animation Phase
          <div className="relative">
            {/* Water drops - only during watering */}
            {phase === 'watering' && (
              <div className="absolute -top-16 left-0 right-0 h-20">
                <WaterDrop delay={0} left="30%" />
                <WaterDrop delay={200} left="50%" />
                <WaterDrop delay={400} left="70%" />
                <WaterDrop delay={600} left="40%" />
                <WaterDrop delay={800} left="60%" />
              </div>
            )}

            {/* Plant with growing progress */}
            <div className="w-64 h-64 relative">
              <PlantVisual
                stage={PlantStage.FLOWER}
                type="money-tree"
                progress={plantProgress}
              />
            </div>
          </div>
        )}
        {phase === 'resting' && (
          // Rest Countdown Phase
          <CircularProgress progress={restProgress} size={240} strokeWidth={12}>
            <div className="text-center">
              <div className="text-5xl font-mono font-bold text-sky-700 tabular-nums">
                {formatTime(restTimeLeft)}
              </div>
            </div>
          </CircularProgress>
        )}
        {phase === 'waitingToFocus' && (
          // Ready to start next focus
          <div className="text-center">
            <p className="text-sky-600 text-lg">下一时段: 第 {task.completedChunks + 1}/{task.totalChunks}</p>
          </div>
        )}
      </main>

      {/* Footer - Action buttons */}
      <div className="p-8 z-10 flex flex-col items-center gap-4">
        {phase === 'waitingToRest' && (
          <button
            onClick={handleStartRest}
            className="w-full max-w-xs bg-sky-500 hover:bg-sky-600 text-white font-bold py-4 px-8 rounded-2xl shadow-lg transition transform active:scale-95"
          >
            开始休息
          </button>
        )}
        {phase === 'resting' && (
          <button
            onClick={handleStartNextFocus}
            className="text-sky-400 font-bold hover:text-sky-600 transition underline decoration-2 underline-offset-4"
          >
            跳过休息
          </button>
        )}
        {phase === 'waitingToFocus' && (
          <button
            onClick={handleStartNextFocus}
            className="w-full max-w-xs bg-green-500 hover:bg-green-600 text-white font-bold py-4 px-8 rounded-2xl shadow-lg transition transform active:scale-95"
          >
            开始下一阶段专注
          </button>
        )}
      </div>

      {/* CSS for water drop animation */}
      <style>{`
        @keyframes water-drop {
          0% {
            opacity: 1;
            transform: translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateY(200px);
          }
        }
        .animate-water-drop {
          animation: water-drop 1.5s ease-in forwards;
        }
      `}</style>
    </div>
  );
};
