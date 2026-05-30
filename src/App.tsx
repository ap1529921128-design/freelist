import { Sidebar } from './components/Sidebar'
import { TaskInput } from './components/TaskInput'
import { TaskList } from './components/TaskList'
import { PomodoroPanel } from './features/pomodoro/components/PomodoroPanel'
import { MatrixPanel } from './features/matrix/components/MatrixPanel'
import { MusicPanel } from './features/music/components/MusicPanel'
import { useStore } from './store/app'
import { useLocalStorage } from './shared/hooks/useLocalStorage'
import { Moon, Sun, ListTodo, Timer, Grid3X3, Music } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import type { AppView, SessionRecord, MatrixTask } from './types'

import './styles/ticktick-base.css'
import './styles/ticktick-layout.css'
import './styles/ticktick-pomodoro.css'
import './styles/ticktick-matrix.css'
import './styles/ticktick-music.css'

const NAV_ITEMS: { id: AppView; label: string; icon: React.ReactNode }[] = [
  { id: 'tasks', label: '任务', icon: <ListTodo size={20} /> },
  { id: 'pomodoro', label: '番茄钟', icon: <Timer size={20} /> },
  { id: 'matrix', label: '四象限', icon: <Grid3X3 size={20} /> },
  { id: 'music', label: '音乐', icon: <Music size={20} /> },
]

function App() {
  const { activeListId, lists, viewFilter } = useStore()
  const [dark, setDark] = useState(false)
  const [activeView, setActiveView] = useState<AppView>('tasks')

  // ticktick-lite 的状态
  const [pomodoroHistory, setPomodoroHistory] = useLocalStorage<SessionRecord[]>('freelist-pomodoro-history', [])
  const [matrixTasks, setMatrixTasks] = useLocalStorage<MatrixTask[]>('freelist-matrix-tasks', [])

  const handleSaveSession = useCallback((record: SessionRecord) => {
    setPomodoroHistory(prev => [...prev, record])
  }, [setPomodoroHistory])

  const handleSaveTasks = useCallback((tasks: MatrixTask[]) => {
    setMatrixTasks(tasks)
  }, [setMatrixTasks])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  const pageTitle = activeView === 'tasks'
    ? (activeListId
        ? lists.find(l => l.id === activeListId)?.name || 'Tasks'
        : viewFilter === 'all' ? '所有任务'
        : viewFilter === 'today' ? '今天'
        : viewFilter === 'upcoming' ? '即将到来'
        : '已完成')
    : ''

  const viewIcon = activeView !== 'tasks'
    ? ''
    : viewFilter === 'today' ? '📅' : viewFilter === 'upcoming' ? '🗓' : viewFilter === 'completed' ? '✅' : '📋'

  return (
    <div className="app-container" style={{ background: 'var(--paper)' }}>
      {/* ====== 任务视图：FreeList 侧边栏 + 内容 ====== */}
      {activeView === 'tasks' ? (
        <>
          <div className="w-64 flex-shrink-0 hairline-r">
            <Sidebar />
          </div>
          <main className="flex-1 flex flex-col overflow-hidden">
            <header className="flex items-center justify-between px-6 py-4 hairline-b">
              <div className="flex items-center gap-3">
                <span className="text-xl">{viewIcon}</span>
                <h2 className="t-h2" style={{ color: 'var(--ink)' }}>{pageTitle}</h2>
                <span className="t-mono text-xs px-2 py-0.5" style={{
                  background: 'var(--grey-1)',
                  color: 'var(--grey-3)',
                  borderRadius: 'var(--radius-sm)'
                }}>
                  {useStore.getState().filteredTasks().length}
                </span>
              </div>
              <button
                onClick={() => setDark(!dark)}
                className="p-2 cursor-pointer"
                style={{ color: 'var(--grey-3)', background: 'none', border: 'none', borderRadius: 'var(--radius-sm)' }}
                title={dark ? 'Switch to light' : 'Switch to dark'}
              >
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </header>
            <div className="px-6 py-3 hairline-b" style={{ background: 'var(--grey-1)' }}>
              <TaskInput />
            </div>
            <TaskList />
          </main>
        </>
      ) : (
        /* ====== ticktick 视图：番茄钟/四象限/音乐 ====== */
        <>
          <header className="app-header freelist-topbar">
            <div className="flex items-center gap-3" style={{ paddingLeft: 20 }}>
              <span className="text-xl">{activeView === 'pomodoro' ? '🍅' : activeView === 'matrix' ? '📊' : '🎵'}</span>
              <h1 style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '1.1rem',
                fontWeight: 500,
                color: 'var(--ink)',
                margin: 0,
              }}>
                {activeView === 'pomodoro' ? '番茄钟' : activeView === 'matrix' ? '四象限' : '音乐'}
              </h1>
            </div>
            <button
              onClick={() => setDark(!dark)}
              className="p-2 cursor-pointer"
              style={{ color: 'var(--grey-3)', background: 'none', border: 'none', borderRadius: 'var(--radius-sm)', marginRight: 16 }}
              title={dark ? 'Switch to light' : 'Switch to dark'}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </header>
          <main className="flex-1 overflow-y-auto" style={{ background: 'var(--bg-body, #f5f0e8)' }}>
            {activeView === 'pomodoro' && (
              <PomodoroPanel
                history={pomodoroHistory}
                onSaveSession={handleSaveSession}
              />
            )}
            {activeView === 'matrix' && (
              <MatrixPanel
                initialTasks={matrixTasks}
                onSave={handleSaveTasks}
              />
            )}
            {activeView === 'music' && (
              <MusicPanel />
            )}
          </main>
        </>
      )}

      {/* ====== 底部导航 ====== */}
      <nav className="freelist-bottom-nav">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            className={`freelist-nav-btn ${activeView === item.id ? 'active' : ''}`}
            onClick={() => setActiveView(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* ====== ticktick 导航（在非任务视图时显示） ====== */}
      {activeView !== 'tasks' && (
        <nav className="app-nav" style={{ display: 'none' }} />
      )}
    </div>
  )
}

export default App
