import { useState } from 'react';
import { Task } from '../types';
import { suggestBreakdown } from '../services/geminiService';

interface UseTasksOptions {
  focusChunkMinutes: number;
}

export const useTasks = ({ focusChunkMinutes }: UseTasksOptions) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTaskIndex, setActiveTaskIndex] = useState<number>(0);

  const addTask = async (title: string, minutes: number): Promise<void> => {
    if (!title.trim()) return;

    const chunks = Math.ceil(minutes / focusChunkMinutes);

    const now = new Date().toISOString();

    // AI Check for breakdown if task seems long (> 40 mins)
    if (minutes > 40) {
      const subtasks = await suggestBreakdown(title);
      if (subtasks.length > 0) {
        const newTasks = subtasks.map((st, idx) => ({
          id: Date.now().toString() + idx,
          title: st,
          durationMinutes: Math.floor(minutes / subtasks.length),
          totalChunks: Math.ceil((minutes / subtasks.length) / focusChunkMinutes),
          completedChunks: 0,
          isCompleted: false,
          createdAt: now
        }));
        setTasks(prev => [...prev, ...newTasks]);
        return;
      }
    }

    const newTask: Task = {
      id: Date.now().toString(),
      title,
      durationMinutes: minutes,
      completedChunks: 0,
      totalChunks: chunks,
      isCompleted: false,
      createdAt: now
    };

    setTasks(prev => [...prev, newTask]);
  };

  const completeChunk = (taskIndex: number) => {
    console.log('=== completeChunk called ===', { taskIndex });
    setTasks(prev => {
      // 使用 map 创建新对象，避免 React Strict Mode 下重复修改
      return prev.map((task, idx) => {
        if (idx !== taskIndex) return task;
        console.log('completeChunk: before update', task.completedChunks);
        const newCompletedChunks = task.completedChunks + 1;
        console.log('completeChunk: after update', newCompletedChunks);
        return {
          ...task,
          completedChunks: newCompletedChunks,
          isCompleted: newCompletedChunks >= task.totalChunks
        };
      });
    });
  };

  const completeTaskEarly = (taskIndex: number, actualCompletedChunks: number) => {
    console.log('=== completeTaskEarly called ===', { taskIndex, actualCompletedChunks });
    setTasks(prev => {
      return prev.map((task, idx) => {
        if (idx !== taskIndex) return task;
        return {
          ...task,
          completedChunks: actualCompletedChunks,
          isCompleted: true
        };
      });
    });
  };

  const setTaskStartedAt = (taskIndex: number) => {
    setTasks(prev => {
      return prev.map((task, idx) => {
        if (idx !== taskIndex) return task;
        // 只有首次开始时才记录，后续继续不覆盖
        if (task.startedAt) return task;
        return {
          ...task,
          startedAt: new Date().toISOString()
        };
      });
    });
  };

  const getActiveTask = (): Task | undefined => {
    return tasks[activeTaskIndex];
  };

  const findNextIncompleteTask = (): number => {
    return tasks.findIndex(t => !t.isCompleted);
  };

  return {
    tasks,
    activeTaskIndex,
    setActiveTaskIndex,
    addTask,
    completeChunk,
    completeTaskEarly,
    setTaskStartedAt,
    getActiveTask,
    findNextIncompleteTask
  };
};
