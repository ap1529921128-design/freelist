import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useStore } from '../store/app'
import type { Task } from '../types'

interface Props {
  task?: Task
  onDone?: () => void
}

export function TaskInput({ task, onDone }: Props) {
  const { addTask, updateTask } = useStore()
  const [title, setTitle] = useState(task?.title || '')
  const [priority, setPriority] = useState<Task['priority']>(task?.priority || 3)
  const [dueDate, setDueDate] = useState(task?.dueDate || '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return

    if (task) {
      updateTask(task.id, { title: trimmed, priority, dueDate: dueDate || undefined })
      onDone?.()
    } else {
      addTask(trimmed, undefined, priority)
    }
    setTitle('')
    setPriority(3)
    setDueDate('')
  }

  return (
    <form onSubmit={handleSubmit} className="animate-fade-in">
      <div className="flex items-center gap-2">
        <input
          autoFocus
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Add a new task…"
          className="flex-1 px-3 py-2.5 t-body outline-none"
          style={{ background: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--grey-2)', borderRadius: 'var(--radius-sm)' }}
        />
        <select
          value={priority}
          onChange={e => setPriority(Number(e.target.value) as Task['priority'])}
          className="px-2 py-2.5 t-mono outline-none cursor-pointer"
          style={{ background: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--grey-2)', borderRadius: 'var(--radius-sm)' }}
        >
          <option value={1}>P1</option>
          <option value={2}>P2</option>
          <option value={3}>P3</option>
          <option value={4}>P4</option>
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
          className="px-2 py-2.5 t-mono outline-none"
          style={{ background: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--grey-2)', borderRadius: 'var(--radius-sm)', maxWidth: 140 }}
        />
        <button
          type="submit"
          className="px-3 py-2.5 flex items-center gap-1.5 t-mono cursor-pointer"
          style={{ background: 'var(--accent)', color: 'var(--accent-on)', borderRadius: 'var(--radius-sm)', border: 'none' }}
        >
          <Plus size={16} />
          {task ? 'Save' : 'Add'}
        </button>
      </div>
    </form>
  )
}
