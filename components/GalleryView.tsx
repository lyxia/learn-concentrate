import React, { useState, useMemo } from 'react';
import { Home, Coins, ChevronDown, ChevronRight, Clock, Play, CheckCircle } from 'lucide-react';
import { Plant, UserStats } from '../types';

interface GalleryViewProps {
  userStats: UserStats;
  onBack: () => void;
}

// 按日期分组植物
const groupPlantsByDate = (plants: Plant[]): [string, Plant[]][] => {
  const groups: Record<string, Plant[]> = {};

  plants.forEach(plant => {
    const dateKey = new Date(plant.completedAt).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(plant);
  });

  // 按日期降序排列（最新的在前）
  return Object.entries(groups).sort((a, b) => {
    const dateA = new Date(a[1][0].completedAt);
    const dateB = new Date(b[1][0].completedAt);
    return dateB.getTime() - dateA.getTime();
  });
};

// 格式化时间为 HH:MM
const formatTime = (isoString: string): string => {
  return new Date(isoString).toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
};

export const GalleryView: React.FC<GalleryViewProps> = ({
  userStats,
  onBack
}) => {
  // 获取今天的日期字符串
  const todayKey = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // 折叠状态（默认展开今天）
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set([todayKey]));

  // 按日期分组
  const groupedPlants = useMemo(() =>
    groupPlantsByDate(userStats.plantsCollected),
    [userStats.plantsCollected]
  );

  // 切换折叠状态
  const toggleDate = (dateKey: string) => {
    setExpandedDates(prev => {
      const next = new Set(prev);
      if (next.has(dateKey)) {
        next.delete(dateKey);
      } else {
        next.add(dateKey);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-green-50 flex flex-col">
      <header className="bg-white p-4 shadow-sm flex items-center gap-4 sticky top-0 z-10">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-full transition"
        >
          <Home size={24} className="text-gray-600" />
        </button>
        <h2 className="text-xl font-bold text-green-800 flex-1">我的花园成就</h2>
        <div className="bg-yellow-100 px-3 py-1 rounded-full flex items-center gap-1 text-yellow-800 font-bold border border-yellow-200">
          <Coins size={16} />
          <span>{userStats.totalCoins || 0}</span>
        </div>
      </header>

      <main className="p-4 flex flex-col gap-4">
        {/* Summary Card */}
        <div className="bg-gradient-to-br from-green-500 to-teal-600 rounded-2xl p-5 text-white shadow-lg">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-green-100 font-medium mb-1 text-sm">总专注时间</p>
              <p className="text-3xl font-bold tracking-tight">
                {Math.round(userStats.totalFocusMinutes)} <span className="text-base font-normal opacity-80">分钟</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-green-100 font-medium mb-1 text-sm">植物总数</p>
              <p className="text-2xl font-bold tracking-tight">
                {userStats.plantsCollected.length} <span className="text-base font-normal opacity-80">棵</span>
              </p>
            </div>
          </div>
        </div>

        {/* Date Groups */}
        {groupedPlants.length > 0 ? (
          groupedPlants.map(([dateKey, plants]) => {
            const isExpanded = expandedDates.has(dateKey);
            const dayCoins = plants.reduce((sum, p) => sum + (p.earnedCoins || 0), 0);

            return (
              <div key={dateKey} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                {/* Date Header */}
                <button
                  onClick={() => toggleDate(dateKey)}
                  className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition"
                >
                  <div className="flex items-center gap-2">
                    {isExpanded ? (
                      <ChevronDown size={20} className="text-gray-500" />
                    ) : (
                      <ChevronRight size={20} className="text-gray-500" />
                    )}
                    <span className="font-bold text-gray-700">{dateKey}</span>
                    <span className="text-sm text-gray-500">({plants.length}个任务)</span>
                  </div>
                  <div className="flex items-center gap-1 text-yellow-600 font-medium text-sm">
                    <Coins size={14} />
                    <span>{dayCoins}</span>
                  </div>
                </button>

                {/* Plants List */}
                {isExpanded && (
                  <div className="divide-y divide-gray-100">
                    {plants.map((plant) => (
                      <div key={plant.id} className="p-4">
                        {/* Task Name & Coins */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">🌳</span>
                            <span className="font-bold text-gray-800">{plant.taskName}</span>
                          </div>
                          <div className="flex items-center gap-1 bg-yellow-100 px-2 py-0.5 rounded-full text-yellow-700 font-bold text-sm">
                            <Coins size={12} />
                            <span>{plant.earnedCoins || 0}</span>
                          </div>
                        </div>

                        {/* Time Details */}
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="flex items-center gap-1.5 text-gray-500">
                            <Clock size={14} className="text-gray-400" />
                            <span>创建: {formatTime(plant.createdAt)}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-500">
                            <Play size={14} className="text-green-500" />
                            <span>开始: {formatTime(plant.startedAt)}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-500">
                            <CheckCircle size={14} className="text-blue-500" />
                            <span>完成: {formatTime(plant.completedAt)}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-600 font-medium">
                            <span className="text-gray-400">⏱</span>
                            <span>耗时: {plant.durationMinutes}分钟</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 text-gray-400 bg-white rounded-2xl border-2 border-dashed border-gray-200">
            <p className="mb-2 text-4xl">🌱</p>
            <p>还没有植物哦，快去完成任务吧！</p>
          </div>
        )}
      </main>
    </div>
  );
};
