import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSave: (settings: Partial<AppSettings>) => void;
  onReset: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
  onReset
}) => {
  const [focusChunkMinutes, setFocusChunkMinutes] = useState(settings.focusChunkMinutes.toString());
  const [restDurationSeconds, setRestDurationSeconds] = useState(settings.restDurationSeconds.toString());
  const [taskDurationOptions, setTaskDurationOptions] = useState(settings.taskDurationOptions.join(', '));

  // Sync with props when modal opens
  useEffect(() => {
    if (isOpen) {
      setFocusChunkMinutes(settings.focusChunkMinutes.toString());
      setRestDurationSeconds(settings.restDurationSeconds.toString());
      setTaskDurationOptions(settings.taskDurationOptions.join(', '));
    }
  }, [isOpen, settings]);

  const handleSave = () => {
    const parsed = {
      focusChunkMinutes: parseFloat(focusChunkMinutes) || 10,
      restDurationSeconds: parseInt(restDurationSeconds) || 60,
      taskDurationOptions: taskDurationOptions
        .split(',')
        .map(s => parseInt(s.trim()))
        .filter(n => !isNaN(n) && n > 0)
    };

    if (parsed.taskDurationOptions.length === 0) {
      parsed.taskDurationOptions = [10, 20, 30, 40];
    }

    onSave(parsed);
    onClose();
  };

  const handleReset = () => {
    onReset();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">设置</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6">
          {/* Focus Chunk Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              每个时段时长
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={focusChunkMinutes}
                onChange={(e) => setFocusChunkMinutes(e.target.value)}
                step="0.1"
                min="0.1"
                className="flex-1 p-3 border border-gray-300 rounded-xl focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
              />
              <span className="text-gray-600 font-medium">分钟</span>
            </div>
            <p className="mt-1 text-xs text-gray-500">测试时可设为 0.1（6秒）</p>
          </div>

          {/* Rest Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              休息时长
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={restDurationSeconds}
                onChange={(e) => setRestDurationSeconds(e.target.value)}
                min="1"
                className="flex-1 p-3 border border-gray-300 rounded-xl focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
              />
              <span className="text-gray-600 font-medium">秒</span>
            </div>
            <p className="mt-1 text-xs text-gray-500">测试时可设为 5 秒</p>
          </div>

          {/* Task Duration Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              任务时长选项（逗号分隔）
            </label>
            <input
              type="text"
              value={taskDurationOptions}
              onChange={(e) => setTaskDurationOptions(e.target.value)}
              placeholder="10, 20, 30, 40"
              className="w-full p-3 border border-gray-300 rounded-xl focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none"
            />
            <p className="mt-1 text-xs text-gray-500">测试时可设为 1, 2, 3 分钟</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-8">
          <button
            onClick={handleReset}
            className="flex-1 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition"
          >
            恢复默认
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 bg-green-500 text-white font-medium rounded-xl hover:bg-green-600 transition"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
};
