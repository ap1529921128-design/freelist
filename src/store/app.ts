import { create } from 'zustand'
import type { Task, List } from '../types'

const LISTS_KEY = 'freelist-lists'
const TASKS_KEY = 'freelist-tasks'

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}

const defaultLists: List[] = [
  { id: 'inbox', name: '收集箱', color: '#737373', icon: 'inbox' },
  { id: 'today', name: '今天', color: '#002FA7', icon: 'calendar' },
  { id: 'week', name: '本周', color: '#2e6b4f', icon: 'list' },
]

export interface AppState {
  lists: List[]
  tasks: Task[]
  activeListId: string | null
  viewFilter: 'all' | 'today' | 'upcoming' | 'completed'
  searchQuery: string
  editingTaskId: string | null

  // Actions
  addList: (name: string, color?: string) => void
  removeList: (id: string) => void
  setActiveList: (id: string | null) => void
  setViewFilter: (f: AppState['viewFilter']) => void
  setSearchQuery: (q: string) => void

  addTask: (title: string, listId?: string, priority?: Task['priority']) => void
  toggleTask: (id: string) => void
  removeTask: (id: string) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  setEditingTask: (id: string | null) => void

  // Computed
  filteredTasks: () => Task[]
}

function saveLists(lists: List[]) {
  localStorage.setItem(LISTS_KEY, JSON.stringify(lists))
}

function saveTasks(tasks: Task[]) {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
}

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export const useStore = create<AppState>((set, get) => ({
  lists: loadJSON(LISTS_KEY, defaultLists),
  tasks: loadJSON(TASKS_KEY, []),
  activeListId: null,
  viewFilter: 'all',
  searchQuery: '',
  editingTaskId: null,

  addList: (name, color = '#002FA7') => {
    const list: List = { id: genId(), name, color, icon: 'list' }
    const lists = [...get().lists, list]
    set({ lists })
    saveLists(lists)
  },

  removeList: (id) => {
    const lists = get().lists.filter(l => l.id !== id)
    set({ lists, activeListId: get().activeListId === id ? null : get().activeListId })
    saveLists(lists)
  },

  setActiveList: (id) => set({ activeListId: id, viewFilter: id ? 'all' : get().viewFilter }),
  setViewFilter: (f) => set({ viewFilter: f, activeListId: get().activeListId }),
  setSearchQuery: (q) => set({ searchQuery: q }),

  addTask: (title, listId, priority = 3) => {
    const task: Task = {
      id: genId(),
      title,
      listId: listId || get().activeListId || 'inbox',
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
    }
    const tasks = [task, ...get().tasks]
    set({ tasks })
    saveTasks(tasks)
  },

  toggleTask: (id) => {
    const tasks = get().tasks.map(t =>
      t.id === id
        ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : undefined }
        : t
    )
    set({ tasks })
    saveTasks(tasks)
  },

  removeTask: (id) => {
    const tasks = get().tasks.filter(t => t.id !== id)
    set({ tasks })
    saveTasks(tasks)
  },

  updateTask: (id, updates) => {
    const tasks = get().tasks.map(t => t.id === id ? { ...t, ...updates } : t)
    set({ tasks })
    saveTasks(tasks)
  },

  setEditingTask: (id) => set({ editingTaskId: id }),

  filteredTasks: () => {
    const { tasks, activeListId, viewFilter, searchQuery } = get()
    let filtered = tasks

    // List filter
    if (activeListId) {
      filtered = filtered.filter(t => t.listId === activeListId)
    }

    // View filter
    const now = new Date()
    const todayStr = now.toISOString().slice(0, 10)
    switch (viewFilter) {
      case 'today':
        filtered = filtered.filter(t => !t.completed && t.dueDate === todayStr)
        break
      case 'upcoming':
        filtered = filtered.filter(t => !t.completed && t.dueDate && t.dueDate > todayStr)
        break
      case 'completed':
        filtered = filtered.filter(t => t.completed)
        break
      default:
        filtered = filtered.filter(t => !t.completed)
    }

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(t => t.title.toLowerCase().includes(q))
    }

    // Sort: uncompleted first, then by priority, then by createdAt
    return filtered.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1
      if (a.priority !== b.priority) return a.priority - b.priority
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  },
}))
