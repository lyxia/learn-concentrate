import React, { useState } from 'react';
import { Play, Plus, Check, Trophy, Clock, Coins, Settings } from 'lucide-react';
import { Task, UserStats, AppSettings } from '../types';
import { SettingsModal } from './SettingsModal';

interface PlanningViewProps {
  tasks: Task[];
  activeTaskIndex: number;
  userStats: UserStats;
  settings: AppSettings;
  onAddTask: (title: string, minutes: number) => Promise<void>;
  onSelectTask: (index: number) => void;
  onStartFocus: () => void;
  onViewGallery: () => void;
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
  onResetSettings: () => void;
}

export const PlanningView: React.FC<PlanningViewProps> = ({
  tasks,
  activeTaskIndex,
  userStats,
  settings,
  onAddTask,
  onSelectTask,
  onStartFocus,
  onViewGallery,
  onUpdateSettings,
  onResetSettings
}) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskMinutes, setNewTaskMinutes] = useState(settings.taskDurationOptions[1]?.toString() || '20');
  const [showSettings, setShowSettings] = useState(false);

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) return;
    await onAddTask(newTaskTitle, parseInt(newTaskMinutes) || 10);
    setNewTaskTitle('');
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <header className="bg-green-100 p-6 shadow-sm flex justify-between items-center sticky top-0 z-10">
        <h2 className="text-2xl font-bold text-green-800">规划你的花园</h2>
        <div className="flex items-center gap-3">
          <div className="bg-yellow-100 px-3 py-1 rounded-full flex items-center gap-1 text-yellow-800 font-bold border border-yellow-200 shadow-sm">
            <Coins size={16} />
            <span>{userStats.totalCoins || 0}</span>
          </div>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 bg-white rounded-full shadow text-gray-600 hover:bg-gray-50 transition"
          >
            <Settings size={24} />
          </button>
          <button
            onClick={onViewGallery}
            className="p-2 bg-white rounded-full shadow text-green-600 hover:bg-green-50 transition"
          >
            <Trophy size={24} />
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-2xl mx-auto w-full space-y-8">
        {/* Input Section */}
        <div className="bg-green-50 p-6 rounded-3xl border-2 border-green-200 shadow-sm">
          <label className="block text-green-800 font-bold mb-2 text-lg">你需要做什么？</label>
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="例如：数学练习册第5页"
            className="w-full p-4 rounded-xl border-2 border-green-200 focus:border-green-500 outline-none text-lg mb-4"
          />

          <label className="block text-green-800 font-bold mb-2 text-lg">需要多少分钟？</label>
          <div className="flex space-x-4 overflow-x-auto pb-2">
            {settings.taskDurationOptions.map(m => (
              <button
                key={m}
                onClick={() => setNewTaskMinutes(m.toString())}
                className={`flex-shrink-0 px-6 py-3 rounded-xl font-bold transition ${
                  newTaskMinutes === m.toString()
                    ? 'bg-green-600 text-white shadow-md transform scale-105'
                    : 'bg-white text-green-700 border border-green-200 hover:bg-green-50'
                }`}
              >
                {m} 分钟
              </button>
            ))}
          </div>

          <button
            onClick={handleAddTask}
            disabled={!newTaskTitle}
            className="w-full mt-6 bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-md"
          >
            <Plus size={24} /> 加入花园计划
          </button>
        </div>

        {/* Task List */}
        <div className="space-y-4">
          {tasks.map((task, idx) => (
            <div
              key={task.id}
              onClick={() => onSelectTask(idx)}
              className={`relative p-4 rounded-2xl border-2 transition cursor-pointer flex items-center justify-between ${
                activeTaskIndex === idx
                  ? 'border-green-500 bg-green-50 shadow-md ring-2 ring-green-200'
                  : 'border-gray-100 bg-white hover:border-green-200'
              }`}
            >
              <div className="flex-1">
                <h3 className={`font-bold text-lg ${task.isCompleted ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                  {task.title}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <Clock size={16} className="text-gray-400" />
                  <span className="text-sm text-gray-500">{task.completedChunks}/{task.totalChunks} 个专注时段</span>
                </div>
              </div>
              {task.isCompleted && <div className="text-green-500"><Check size={28} strokeWidth={3} /></div>}
              {!task.isCompleted && activeTaskIndex === idx && (
                <div className="absolute -right-2 -top-2 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full shadow">
                  下一个！
                </div>
              )}
            </div>
          ))}
        </div>
      </main>

      {/* Sticky CTA */}
      <div className="sticky bottom-0 bg-white border-t p-4 flex justify-center shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <button
          onClick={onStartFocus}
          disabled={tasks.length === 0}
          className="w-full max-w-md bg-blue-500 hover:bg-blue-600 text-white text-xl font-bold py-4 rounded-2xl shadow-xl flex items-center justify-center gap-3 transition transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Play fill="currentColor" /> 开始生长！
        </button>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSave={onUpdateSettings}
        onReset={onResetSettings}
      />
    </div>
  );
};
