import React, { useState } from 'react';
import { Cloud } from 'lucide-react';
import { Task } from '../types';

const CloudDecor = ({ className }: { className?: string }) => (
  <div className={className}>
    <Cloud fill="currentColor" size={64} strokeWidth={1} />
  </div>
);

// Circular Progress Component
const CircularProgress: React.FC<{
  progress: number;
  size?: number;
  strokeWidth?: number;
  children?: React.ReactNode;
}> = ({ progress, size = 280, strokeWidth = 12, children }) => {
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
          stroke="#0ea5e9"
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

interface FocusingViewProps {
  task: Task | undefined;
  aiMessage: string;
  formattedTime: string;
  progress: number;
  showDistractionWarning: boolean;
  onResume: () => void;
  onQuit: () => void;
  onEarlyComplete: () => void;
}

export const FocusingView: React.FC<FocusingViewProps> = ({
  task,
  aiMessage,
  formattedTime,
  progress,
  showDistractionWarning,
  onResume,
  onQuit,
  onEarlyComplete
}) => {
  const [showEarlyCompleteConfirm, setShowEarlyCompleteConfirm] = useState(false);
  const currentChunk = task ? task.completedChunks + 1 : 1;
  const totalChunks = task?.totalChunks || 1;

  return (
    <div className="flex flex-col min-h-screen bg-sky-50 relative overflow-hidden">
      {/* Distraction Overlay */}
      {showDistractionWarning && (
        <div className="absolute inset-0 z-50 bg-black/60 flex items-center justify-center backdrop-blur-sm animate-fade-in">
          <div className="bg-white p-8 rounded-3xl max-w-xs text-center shadow-2xl mx-4">
            <div className="text-6xl mb-4">🥀</div>
            <h2 className="text-2xl font-bold text-red-600 mb-2">哎呀！</h2>
            <p className="text-gray-600 mb-6">你的摇钱树需要你的关注才能生长。请留在这个页面！</p>
            <button
              onClick={onResume}
              className="w-full bg-green-500 text-white font-bold py-3 rounded-xl shadow-lg hover:bg-green-600"
            >
              拯救植物！
            </button>
          </div>
        </div>
      )}

      {/* Early Complete Confirmation Overlay */}
      {showEarlyCompleteConfirm && (
        <div className="absolute inset-0 z-50 bg-black/60 flex items-center justify-center backdrop-blur-sm animate-fade-in">
          <div className="bg-white p-8 rounded-3xl max-w-xs text-center shadow-2xl mx-4">
            <h2 className="text-2xl font-bold text-green-600 mb-2">提前完成？</h2>
            <p className="text-gray-600 mb-6">确定要提前完成任务吗？</p>
            <div className="space-y-3">
              <button
                onClick={() => {
                  setShowEarlyCompleteConfirm(false);
                  onEarlyComplete();
                }}
                className="w-full bg-green-500 text-white font-bold py-3 rounded-xl shadow-lg hover:bg-green-600"
              >
                确认完成
              </button>
              <button
                onClick={() => setShowEarlyCompleteConfirm(false)}
                className="w-full bg-gray-200 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-300"
              >
                继续专注
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Focus UI */}
      <header className="p-6 text-center z-10">
        <div className="inline-block bg-white/50 backdrop-blur px-4 py-2 rounded-full mb-4 shadow-sm">
          <span className="text-sky-800 font-bold uppercase tracking-wider text-sm">正在种植</span>
        </div>
        <h2 className="text-3xl font-extrabold text-sky-900 mb-2">{task?.title}</h2>
        {aiMessage && (
          <div className="bg-yellow-100 border border-yellow-200 text-yellow-800 px-4 py-2 rounded-xl inline-block text-sm font-medium animate-pulse shadow-sm">
            {aiMessage}
          </div>
        )}
      </header>

      <main className="flex-1 flex flex-col items-center justify-center z-10 relative">
        {/* Circular Progress with Timer */}
        <CircularProgress progress={progress} size={280} strokeWidth={12}>
          <div className="text-center">
            <div className="text-6xl font-mono font-bold text-sky-700 tabular-nums tracking-tighter">
              {formattedTime}
            </div>
            <p className="text-sky-500 mt-1 font-medium text-sm">后收获</p>
          </div>
        </CircularProgress>

        {/* Chunk Progress Indicator */}
        <div className="mt-8 text-sky-600 font-medium">
          第 {currentChunk}/{totalChunks} 个时段
        </div>
      </main>

      <div className="p-8 z-10 flex flex-col items-center space-y-4">
        <button
          onClick={() => setShowEarlyCompleteConfirm(true)}
          className="bg-green-500 text-white font-bold px-8 py-3 rounded-xl shadow-lg hover:bg-green-600 transition"
        >
          提前完成
        </button>
        <button
          onClick={onQuit}
          className="text-sky-400 font-bold hover:text-sky-600 transition underline decoration-2 underline-offset-4"
        >
          放弃（植物将停止生长）
        </button>
      </div>

      {/* Background Clouds */}
      <CloudDecor className="absolute top-20 left-10 text-white/40 transform scale-150 animate-pulse" />
      <CloudDecor className="absolute top-40 right-10 text-white/30 transform scale-125" />
    </div>
  );
};
