// ===== FreeList 原有类型 =====
export interface Task {
  id: string
  title: string
  description?: string
  listId: string
  priority: 1 | 2 | 3 | 4  // P1 = highest
  dueDate?: string          // ISO date string
  completed: boolean
  createdAt: string
  completedAt?: string
}

export interface List {
  id: string
  name: string
  color: string
  icon: string
}

export type ViewFilter = 'all' | 'today' | 'upcoming' | 'completed'

// ===== ticktick-lite 类型（从 ticktick-lite/src/shared/types/ 合并） =====
// ===== Music =====
export interface NeteaseSong {
  id: number;
  name: string;
  artists: { id: number; name: string }[];
  album: { id: number; name: string; picUrl: string };
  duration: number;
}

export interface PlayerState {
  currentSong: NeteaseSong | null;
  isPlaying: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  playlist: NeteaseSong[];
  searchResults: NeteaseSong[];
}

// ===== Pomodoro Types =====
export interface PomodoroSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  soundEnabled: boolean;
}

export interface SessionRecord {
  date: string;
  type: 'focus' | 'shortBreak' | 'longBreak';
  durationMinutes: number;
  completedAt: string;
}

// ===== Matrix Types =====
export type QuadrantType = 'urgent-important' | 'not-urgent-important' | 'urgent-not-important' | 'not-urgent-not-important';

export interface MatrixTask {
  id: string;
  text: string;
  quadrant: QuadrantType;
  completed: boolean;
  createdAt: string;
  order: number;
}

// ===== App 导航 =====
export type AppView = 'tasks' | 'pomodoro' | 'matrix' | 'music';
