import React from 'react';
import { PlantStage, UserStats } from '../types';
import { PlantVisual } from './PlantVisual';

interface OnboardingViewProps {
  userStats: UserStats;
  onStart: () => void;
  onViewGallery: () => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  userStats,
  onStart,
  onViewGallery
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center space-y-8 animate-fade-in bg-green-50">
      <div className="w-48 h-48 bg-green-100 rounded-full flex items-center justify-center mb-4 shadow-lg border-4 border-green-200">
        <PlantVisual stage={PlantStage.FLOWER} type="money-tree" />
      </div>
      <h1 className="text-4xl font-extrabold text-green-800">欢迎来到专注花园</h1>
      <p className="text-xl text-green-700 max-w-md">
        把做作业的时间变成一个美丽的花园。每专注10分钟，就能种出一株摇钱树，还能摇出金币哦！
      </p>
      <button
        onClick={onStart}
        className="bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold py-4 px-12 rounded-full text-2xl shadow-lg transform transition hover:scale-105"
      >
        开始种植
      </button>
      {userStats.plantsCollected.length > 0 && (
        <button
          onClick={onViewGallery}
          className="text-green-600 underline font-semibold"
        >
          查看我的花园
        </button>
      )}
    </div>
  );
};
