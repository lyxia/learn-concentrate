export enum AppStage {
  ONBOARDING = 'ONBOARDING',
  PLANNING = 'PLANNING',
  FOCUSING = 'FOCUSING',
  RESTING = 'RESTING',
  COMPLETED = 'COMPLETED',
  GALLERY = 'GALLERY'
}

export enum PlantStage {
  SEED = 'SEED',
  SPROUT = 'SPROUT',
  BUD = 'BUD',
  FLOWER = 'FLOWER',
  WILTED = 'WILTED'
}

export enum TaskDifficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

export interface Task {
  id: string;
  title: string;
  durationMinutes: number; // Total duration predicted
  completedChunks: number; // How many 10-min chunks finished
  totalChunks: number; // How many 10-min chunks needed
  isCompleted: boolean;
  createdAt: string;  // 任务创建时间 (ISO)
  startedAt?: string; // 任务开始时间（首次专注时记录）
}

export interface Plant {
  id: string;
  type: 'sunflower' | 'rose' | 'cactus' | 'tulip' | 'money-tree';
  taskName: string;
  createdAt: string;      // 任务创建时间 (ISO)
  startedAt: string;      // 任务开始时间 (ISO)
  completedAt: string;    // 任务完成时间 (ISO)
  durationMinutes: number; // 持续时长（分钟）
  earnedCoins: number;    // 获得的金币数
}

export interface UserStats {
  totalFocusMinutes: number;
  plantsCollected: Plant[];
  totalCoins: number;
}

export interface AppSettings {
  focusChunkMinutes: number;    // 每个时段分钟数，默认 10
  restDurationSeconds: number;  // 休息秒数，默认 60
  taskDurationOptions: number[]; // 任务时长选项，默认 [10, 20, 30, 40]
}