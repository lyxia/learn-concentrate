import { useState, useEffect } from 'react';
import { UserStats, Plant } from '../types';

const STORAGE_KEY = 'focusGardenStats';

const INITIAL_STATS: UserStats = {
  totalFocusMinutes: 0,
  plantsCollected: [],
  totalCoins: 0
};

export const useUserStats = () => {
  const [userStats, setUserStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_STATS;
  });

  // 持久化到 localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userStats));
  }, [userStats]);

  // 更新金币
  const updateCoins = (amount: number) => {
    setUserStats(prev => ({
      ...prev,
      totalCoins: (prev.totalCoins || 0) + amount
    }));
  };

  // 添加植物
  const addPlant = (plant: Plant) => {
    setUserStats(prev => ({
      ...prev,
      plantsCollected: [plant, ...prev.plantsCollected]
    }));
  };

  // 增加专注时间
  const addFocusMinutes = (minutes: number) => {
    setUserStats(prev => ({
      ...prev,
      totalFocusMinutes: prev.totalFocusMinutes + minutes
    }));
  };

  return {
    userStats,
    updateCoins,
    addPlant,
    addFocusMinutes
  };
};
