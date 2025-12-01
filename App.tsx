import React, { useState, useCallback } from 'react';
import { AppStage, Plant } from './types';

// Hooks
import { useUserStats } from './hooks/useUserStats';
import { useTasks } from './hooks/useTasks';
import { useFocusTimer } from './hooks/useFocusTimer';
import { useSettings } from './hooks/useSettings';

// Components
import { OnboardingView } from './components/OnboardingView';
import { PlanningView } from './components/PlanningView';
import { FocusingView } from './components/FocusingView';
import { RestingView } from './components/RestingView';
import { CompletedView } from './components/CompletedView';
import { GalleryView } from './components/GalleryView';

// Services
import { getTaskEncouragement, getCompletionRewardMessage } from './services/geminiService';

export default function App() {
  // Stage
  const [stage, setStage] = useState<AppStage>(AppStage.ONBOARDING);

  // Custom Hooks
  const { userStats, updateCoins, addPlant, addFocusMinutes } = useUserStats();
  const { settings, updateSettings, resetSettings } = useSettings();
  const {
    tasks,
    activeTaskIndex,
    setActiveTaskIndex,
    addTask,
    completeChunk,
    completeTaskEarly,
    setTaskStartedAt,
    getActiveTask,
    findNextIncompleteTask
  } = useTasks({ focusChunkMinutes: settings.focusChunkMinutes });

  // AI & Interaction State
  const [aiMessage, setAiMessage] = useState<string>('');

  // Reward State
  const [sessionCoins, setSessionCoins] = useState<number | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [previousCoins, setPreviousCoins] = useState<number>(0);

  // Pending Plant Info (用于在收集金币时创建完整的 Plant)
  const [pendingPlantInfo, setPendingPlantInfo] = useState<{
    taskName: string;
    createdAt: string;
    startedAt: string;
    completedAt: string;
    durationMinutes: number;
  } | null>(null);

  // Handle chunk complete
  const handleChunkComplete = useCallback(async () => {
    console.log('=== handleChunkComplete called ===');
    console.log('current stage:', stage);

    // 防止重复调用：只有在 FOCUSING 状态时才执行
    if (stage !== AppStage.FOCUSING) {
      console.log('SKIPPED: not in FOCUSING state');
      return;
    }

    const currentTask = getActiveTask();
    if (!currentTask) return;

    console.log('before completeChunk:', {
      completedChunks: currentTask.completedChunks,
      totalChunks: currentTask.totalChunks
    });

    // Update focus minutes
    addFocusMinutes(settings.focusChunkMinutes);

    // 先计算新的 completedChunks（在 completeChunk 之前）
    const newCompletedChunks = currentTask.completedChunks + 1;
    const hasMoreChunks = newCompletedChunks < currentTask.totalChunks;

    console.log('newCompletedChunks:', newCompletedChunks, 'hasMoreChunks:', hasMoreChunks);

    // 再执行 completeChunk
    completeChunk(activeTaskIndex);
    console.log('completeChunk executed');

    if (hasMoreChunks) {
      // Still have more chunks - go to resting phase
      setStage(AppStage.RESTING);
    } else {
      // All chunks completed - save plant info for later (when coins are collected)
      const completedAt = new Date().toISOString();
      setPendingPlantInfo({
        taskName: currentTask.title,
        createdAt: currentTask.createdAt,
        startedAt: currentTask.startedAt!,
        completedAt,
        durationMinutes: Math.round(
          (new Date(completedAt).getTime() - new Date(currentTask.startedAt!).getTime()) / 60000
        )
      });

      // Get AI Reward Message
      const msg = await getCompletionRewardMessage(settings.focusChunkMinutes, currentTask.title);
      setAiMessage(msg);

      // Record current coins for animation
      setPreviousCoins(userStats.totalCoins || 0);
      setSessionCoins(null);
      setStage(AppStage.COMPLETED);
    }
  }, [stage, getActiveTask, addFocusMinutes, completeChunk, activeTaskIndex, userStats.totalCoins, settings.focusChunkMinutes]);

  // Focus Timer Hook
  const focusTimer = useFocusTimer({
    onComplete: handleChunkComplete,
    focusChunkMinutes: settings.focusChunkMinutes
  });

  // Handle rest complete - start next chunk
  const handleRestComplete = useCallback(async () => {
    const currentTask = getActiveTask();
    if (!currentTask) return;

    // 检查任务是否已完成
    if (currentTask.isCompleted || currentTask.completedChunks >= currentTask.totalChunks) {
      setStage(AppStage.PLANNING);
      return;
    }

    // Get AI Encouragement for next chunk
    setAiMessage("继续加油...");
    const msg = await getTaskEncouragement(currentTask.title);
    setAiMessage(msg);

    setStage(AppStage.FOCUSING);
    focusTimer.start();
  }, [getActiveTask, focusTimer]);

  // Start focus session
  const startFocusSession = async () => {
    if (tasks.length === 0) return;

    let taskIndex = activeTaskIndex;
    const taskToStart = tasks[taskIndex];
    if (taskToStart.isCompleted) {
      const nextIdx = findNextIncompleteTask();
      if (nextIdx !== -1) {
        setActiveTaskIndex(nextIdx);
        taskIndex = nextIdx;
      } else {
        alert("所有任务已完成！要添加更多吗？");
        return;
      }
    }

    // 记录任务开始时间（首次开始时）
    setTaskStartedAt(taskIndex);

    // Get AI Encouragement
    setAiMessage("正在积蓄能量...");
    const msg = await getTaskEncouragement(tasks[taskIndex].title);
    setAiMessage(msg);

    setStage(AppStage.FOCUSING);
    focusTimer.start();
  };

  // Handle shake tree
  const handleShakeTree = () => {
    if (sessionCoins !== null || isShaking) return;

    setIsShaking(true);

    setTimeout(() => {
      setIsShaking(false);

      // Probability Logic
      const rand = Math.random() * 100;
      let amount = 0;

      if (rand < 50) {
        amount = Math.floor(Math.random() * 20) + 1;
      } else if (rand < 80) {
        amount = Math.floor(Math.random() * 30) + 21;
      } else if (rand < 95) {
        amount = Math.floor(Math.random() * 30) + 51;
      } else {
        amount = Math.floor(Math.random() * 20) + 81;
      }

      setSessionCoins(amount);
    }, 800);
  };

  // Handle collect coins
  const handleCollectCoins = () => {
    if (sessionCoins === null || !pendingPlantInfo) return;

    // 创建完整的 Plant（包含金币信息）
    const newPlant: Plant = {
      id: Date.now().toString(),
      type: 'money-tree',
      ...pendingPlantInfo,
      earnedCoins: sessionCoins
    };

    addPlant(newPlant);
    updateCoins(sessionCoins);
    setPendingPlantInfo(null);
    setStage(AppStage.PLANNING);
  };

  // Handle early complete - 提前完成任务
  const handleEarlyComplete = useCallback(async () => {
    console.log('=== handleEarlyComplete called ===');

    // 防止重复调用：只有在 FOCUSING 状态时才执行
    if (stage !== AppStage.FOCUSING) {
      console.log('SKIPPED: not in FOCUSING state');
      return;
    }

    const currentTask = getActiveTask();
    if (!currentTask) return;

    // 1. 计算实际专注时间（秒 → 分钟，向上取整）
    const elapsedSeconds = focusTimer.getElapsedSeconds();
    const elapsedMinutes = Math.max(1, Math.ceil(elapsedSeconds / 60)); // 至少 1 分钟

    // 2. 计算当前会话总专注时间（已完成时段 + 当前时段的实际时间）
    const previousMinutes = currentTask.completedChunks * settings.focusChunkMinutes;
    const totalActualMinutes = previousMinutes + elapsedMinutes;

    console.log('Early complete stats:', {
      elapsedSeconds,
      elapsedMinutes,
      previousMinutes,
      totalActualMinutes
    });

    // 3. 停止计时器
    focusTimer.stop();

    // 4. 添加实际专注时间到统计
    addFocusMinutes(elapsedMinutes);

    // 5. 将任务标记为提前完成（实际完成的时段数 = 已完成时段 + 当前时段）
    const actualCompletedChunks = currentTask.completedChunks + 1;
    completeTaskEarly(activeTaskIndex, actualCompletedChunks);

    // 6. 保存 Plant 信息（在收集金币时创建完整的 Plant）
    const completedAt = new Date().toISOString();
    setPendingPlantInfo({
      taskName: currentTask.title,
      createdAt: currentTask.createdAt,
      startedAt: currentTask.startedAt!,
      completedAt,
      durationMinutes: Math.round(
        (new Date(completedAt).getTime() - new Date(currentTask.startedAt!).getTime()) / 60000
      )
    });

    // 7. 获取 AI 完成消息并进入完成页面
    const msg = await getCompletionRewardMessage(totalActualMinutes, currentTask.title);
    setAiMessage(msg);

    // 8. Record current coins for animation
    setPreviousCoins(userStats.totalCoins || 0);
    setSessionCoins(null);
    setStage(AppStage.COMPLETED);
  }, [stage, getActiveTask, focusTimer, settings.focusChunkMinutes, addFocusMinutes, completeTaskEarly, activeTaskIndex, userStats.totalCoins]);

  // Handle quit focus
  const handleQuitFocus = () => {
    focusTimer.stop();
    setStage(AppStage.PLANNING);
  };

  // Render based on stage
  switch (stage) {
    case AppStage.ONBOARDING:
      return (
        <OnboardingView
          userStats={userStats}
          onStart={() => setStage(AppStage.PLANNING)}
          onViewGallery={() => setStage(AppStage.GALLERY)}
        />
      );

    case AppStage.PLANNING:
      return (
        <PlanningView
          tasks={tasks}
          activeTaskIndex={activeTaskIndex}
          userStats={userStats}
          settings={settings}
          onAddTask={addTask}
          onSelectTask={setActiveTaskIndex}
          onStartFocus={startFocusSession}
          onViewGallery={() => setStage(AppStage.GALLERY)}
          onUpdateSettings={updateSettings}
          onResetSettings={resetSettings}
        />
      );

    case AppStage.FOCUSING:
      return (
        <FocusingView
          task={getActiveTask()}
          aiMessage={aiMessage}
          formattedTime={focusTimer.formattedTime}
          progress={focusTimer.progress}
          showDistractionWarning={focusTimer.showDistractionWarning}
          onResume={focusTimer.resumeFromDistraction}
          onQuit={handleQuitFocus}
          onEarlyComplete={handleEarlyComplete}
        />
      );

    case AppStage.RESTING:
      const restingTask = getActiveTask();
      return restingTask ? (
        <RestingView
          task={restingTask}
          restDurationSeconds={settings.restDurationSeconds}
          onRestComplete={handleRestComplete}
        />
      ) : null;

    case AppStage.COMPLETED:
      return (
        <CompletedView
          aiMessage={aiMessage}
          previousCoins={previousCoins}
          earnedCoins={sessionCoins}
          onShakeTree={handleShakeTree}
          onCollectCoins={handleCollectCoins}
          isShaking={isShaking}
        />
      );

    case AppStage.GALLERY:
      return (
        <GalleryView
          userStats={userStats}
          onBack={() => setStage(AppStage.PLANNING)}
        />
      );

    default:
      return (
        <OnboardingView
          userStats={userStats}
          onStart={() => setStage(AppStage.PLANNING)}
          onViewGallery={() => setStage(AppStage.GALLERY)}
        />
      );
  }
}
