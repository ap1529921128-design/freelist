import { useStore } from '../store/app'
import { ListPlus, Trash2 } from 'lucide-react'
import { useState } from 'react'

const icons: Record<string, string> = {
  inbox: '📥', calendar: '📅', list: '📋',
  work: '💼', personal: '🏠', idea: '💡',
  project: '🎯', study: '📚', health: '🏃',
}

export function Sidebar() {
  const { lists, activeListId, setActiveList, addList, removeList, viewFilter, setViewFilter, searchQuery, setSearchQuery, tasks } = useStore()
  const [newListName, setNewListName] = useState('')
  const [showNew, setShowNew] = useState(false)

  const counts = (listId: string) => tasks.filter(t => t.listId === listId && !t.completed).length

  return (
    <aside className="flex flex-col h-full" style={{ background: 'var(--grey-1)' }}>
      {/* Brand */}
      <div className="px-5 pt-6 pb-4 hairline-b">
        <h1 className="t-h1" style={{ color: 'var(--ink)' }}>FreeList</h1>
        <p className="t-meta mt-1">Free your tasks</p>
      </div>

      {/* Search */}
      <div className="px-4 py-3">
        <input
          type="text"
          placeholder="Search…"
          value={searchQuery}
          onChange={e => {
            setSearchQuery(e.target.value)
            if (e.target.value) {
              setViewFilter('all')
              setActiveList(null)
            }
          }}
          className="w-full px-3 py-2 t-body outline-none"
          style={{
            background: 'var(--paper)',
            color: 'var(--ink)',
            border: '1px solid var(--grey-2)',
            borderRadius: 'var(--radius-sm)',
          }}
        />
      </div>

      {/* View filters */}
      <div className="px-4 py-2">
        <p className="t-label mb-2" style={{ color: 'var(--grey-3)' }}>视图</p>
        {(['all', 'today', 'upcoming', 'completed'] as const).map(f => (
          <button
            key={f}
            onClick={() => { setViewFilter(f); setActiveList(null) }}
            className="w-full text-left px-3 py-1.5 t-body animate-fade-in"
            style={{
              background: viewFilter === f ? 'var(--accent)' : 'transparent',
              color: viewFilter === f ? 'var(--accent-on)' : 'var(--ink)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            {f === 'all' ? '📋 所有' : f === 'today' ? '📅 今天' : f === 'upcoming' ? '🗓 即将' : '✅ 已完成'}
          </button>
        ))}
      </div>

      {/* Lists */}
      <div className="flex-1 px-4 py-2 overflow-y-auto">
        <div className="flex items-center justify-between mb-2">
          <p className="t-label" style={{ color: 'var(--grey-3)' }}>清单</p>
          <button onClick={() => setShowNew(!showNew)} className="p-1" style={{ color: 'var(--grey-3)' }}>
            <ListPlus size={16} />
          </button>
        </div>

        {showNew && (
          <form onSubmit={e => {
            e.preventDefault()
            if (newListName.trim()) {
              addList(newListName.trim())
              setNewListName('')
              setShowNew(false)
            }
          }} className="mb-2 flex gap-1">
            <input
              autoFocus
              value={newListName}
              onChange={e => setNewListName(e.target.value)}
              placeholder="New list name…"
              className="flex-1 px-2 py-1 t-body outline-none"
              style={{ background: 'var(--paper)', color: 'var(--ink)', border: '1px solid var(--grey-2)', borderRadius: 'var(--radius-sm)' }}
            />
          </form>
        )}

        {lists.map(list => (
          <div key={list.id} className="flex items-center gap-1 group mb-0.5">
            <button
              onClick={() => { setActiveList(list.id); setViewFilter('all') }}
              className="flex-1 text-left px-3 py-1.5 t-body flex items-center gap-2"
              style={{
                background: activeListId === list.id ? 'var(--accent)' : 'transparent',
                color: activeListId === list.id ? 'var(--accent-on)' : 'var(--ink)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <span>{icons[list.icon] || '📋'}</span>
              <span className="flex-1 truncate">{list.name}</span>
              <span className="t-mono text-xs" style={{ opacity: 0.5 }}>{counts(list.id)}</span>
            </button>
            {list.id !== 'inbox' && list.id !== 'today' && list.id !== 'week' && (
              <button
                onClick={() => removeList(list.id)}
                className="p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: 'var(--danger)' }}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="px-5 py-3 hairline-t">
        <p className="t-mono" style={{ color: 'var(--grey-3)', fontSize: 10 }}>
          {tasks.filter(t => !t.completed).length} 项待办 · {tasks.filter(t => t.completed).length} 项完成
        </p>
      </div>
    </aside>
  )
}
