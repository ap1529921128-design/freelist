import { useStore } from '../store/app'
import { TaskInput } from './TaskInput'
import { CheckCircle2, Circle, Trash2, Calendar, Pencil } from 'lucide-react'
import { useState } from 'react'
import type { Task } from '../types'

const priorityColors: Record<number, string> = {
  1: '#c43a31',
  2: '#d4a04a',
  3: 'transparent',
  4: 'transparent',
}

const priorityLabels: Record<number, string> = {
  1: 'P1', 2: 'P2', 3: 'P3', 4: 'P4',
}

function TaskRow({ task }: { task: Task }) {
  const { toggleTask, removeTask, updateTask, lists } = useStore()
  const [editing, setEditing] = useState(false)
  const list = lists.find(l => l.id === task.listId)

  const dueStr = task.dueDate
    ? new Date(task.dueDate + 'T00:00:00').toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
    : null

  const isOverdue = task.dueDate && new Date(task.dueDate + 'T00:00:00') < new Date(new Date().toDateString()) && !task.completed

  if (editing) {
    return (
      <div className="px-4 py-3 hairline-b animate-fade-in">
        <TaskInput task={task} onDone={() => setEditing(false)} />
      </div>
    )
  }

  return (
    <div
      className="group flex items-center gap-3 px-4 py-3 hairline-b animate-fade-in hover"
      style={{ transition: 'background .15s' }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--grey-1)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
    >
      {/* Checkbox */}
      <button onClick={() => toggleTask(task.id)} className="flex-shrink-0 cursor-pointer" style={{ color: task.completed ? 'var(--positive)' : 'var(--grey-2)', background: 'none', border: 'none', padding: 4 }}>
        {task.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
      </button>

      {/* Priority mark */}
      <div className="w-1 h-8 flex-shrink-0 rounded-sm" style={{ background: priorityColors[task.priority] || 'transparent' }} />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="t-body" style={{
          color: task.completed ? 'var(--grey-3)' : 'var(--ink)',
          textDecoration: task.completed ? 'line-through' : 'none',
        }}>
          {task.title}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {list && (
            <span className="t-mono text-[10px]" style={{ color: list.color }}>{list.name}</span>
          )}
          {task.priority <= 2 && (
            <span className="t-mono text-[10px]" style={{ color: 'var(--grey-3)' }}>
              {priorityLabels[task.priority]}
            </span>
          )}
          {dueStr && (
            <span className="t-mono text-[10px] flex items-center gap-1" style={{ color: isOverdue ? 'var(--danger)' : 'var(--grey-3)' }}>
              <Calendar size={10} />
              {dueStr}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => setEditing(true)}
          className="p-1.5 cursor-pointer"
          style={{ color: 'var(--grey-3)', background: 'none', border: 'none' }}
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={() => removeTask(task.id)}
          className="p-1.5 cursor-pointer"
          style={{ color: 'var(--danger)', background: 'none', border: 'none' }}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}

export function TaskList() {
  const { filteredTasks, viewFilter } = useStore()
  const tasks = filteredTasks()

  const emptyMessages: Record<string, string> = {
    all: '任务会出现在这里',
    today: '今天没有安排～',
    upcoming: '没有即将到来的任务',
    completed: '还没有完成的任务',
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-center px-8">
          <div className="text-4xl mb-4">✨</div>
          <p className="t-body" style={{ color: 'var(--grey-3)' }}>{emptyMessages[viewFilter] || '一切都很安静'}</p>
          <p className="t-meta mt-2">用上面的输入框添加第一个任务吧</p>
        </div>
      ) : (
        tasks.map((task, i) => (
          <div key={task.id} style={{ animationDelay: `${i * 30}ms` }}>
            <TaskRow task={task} />
          </div>
        ))
      )}
    </div>
  )
}
