import { useState, useCallback, useRef } from 'react';
import { Plus } from 'lucide-react';
import { useMatrix } from '../hooks/useMatrix';
import type { MatrixTask, QuadrantType } from '../../../shared/types';

interface MatrixPanelProps {
  initialTasks: MatrixTask[];
  onSave: (tasks: MatrixTask[]) => void;
}

const QUADRANT_LABELS: Record<QuadrantType, { title: string; subtitle: string }> = {
  'urgent-important': { title: '紧急·重要', subtitle: '立即去做' },
  'not-urgent-important': { title: '不紧急·重要', subtitle: '计划去做' },
  'urgent-not-important': { title: '紧急·不重要', subtitle: '委托去做' },
  'not-urgent-not-important': { title: '不紧急·不重要', subtitle: '尽量不做' },
};

const QUADRANT_ORDER: QuadrantType[] = [
  'urgent-important',
  'not-urgent-important',
  'urgent-not-important',
  'not-urgent-not-important',
];

function TaskCard({
  task,
  onToggle,
  onDelete,
  onDragStart,
  onDragEnd,
}: {
  task: MatrixTask;
  onToggle: () => void;
  onDelete: () => void;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: (e: React.DragEvent) => void;
}) {
  return (
    <div
      className={`task-card ${task.completed ? 'completed' : ''}`}
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <button
        className={`task-checkbox ${task.completed ? 'checked' : ''}`}
        onClick={onToggle}
      />
      <span className="task-text">{task.text}</span>
      <button className="task-delete" onClick={onDelete} title="删除">
        ×
      </button>
    </div>
  );
}

function Quadrant({
  type,
  tasks,
  onToggle,
  onDelete,
  onDrop,
  dragOver,
  onDragOver,
  onDragLeave,
  onDragStart,
  onDragEnd,
  onAddTask,
}: {
  type: QuadrantType;
  tasks: MatrixTask[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onDrop: (e: React.DragEvent) => void;
  dragOver: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onAddTask: (text: string) => void;
}) {
  const [newText, setNewText] = useState('');
  const labels = QUADRANT_LABELS[type];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newText.trim();
    if (text) {
      onAddTask(text);
      setNewText('');
    }
  };

  return (
    <div
      className={`quadrant quadrant-${type} ${tasks.length === 0 ? 'empty' : ''} ${dragOver ? 'drag-over' : ''}`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <div className="quadrant-header">
        <span className="quadrant-label">{labels.title}</span>
        <span className="quadrant-count">
          {tasks.filter(t => !t.completed).length}
          {tasks.some(t => t.completed) && ` /${tasks.length}`}
        </span>
      </div>

      {/* Add task form */}
      <form className="add-task-form" onSubmit={handleSubmit}>
        <input
          className="input"
          placeholder={`添加任务…`}
          value={newText}
          onChange={e => setNewText(e.target.value)}
          style={{ fontSize: '0.78rem', padding: '6px 10px' }}
        />
        <button type="submit" className="btn btn-sm btn-ghost" disabled={!newText.trim()}>
          <Plus size={14} />
        </button>
      </form>

      <div className="quadrant-body">
        {tasks.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            onToggle={() => onToggle(task.id)}
            onDelete={() => onDelete(task.id)}
            onDragStart={(e) => onDragStart(e, task.id)}
            onDragEnd={onDragEnd}
          />
        ))}
      </div>
    </div>
  );
}

export function MatrixPanel({ initialTasks, onSave }: MatrixPanelProps) {
  const {
    addTask, toggleComplete, deleteTask, moveTask, getTasksByQuadrant,
    dragOverQuadrant, setDragOverQuadrant,
  } = useMatrix(initialTasks, onSave);

  const dragItemId = useRef<string | null>(null);

  const handleDragStart = useCallback((e: React.DragEvent, id: string) => {
    dragItemId.current = id;
    e.dataTransfer.effectAllowed = 'move';
    (e.target as HTMLElement).style.opacity = '0.5';
  }, []);

  const handleDragEnd = useCallback((e: React.DragEvent) => {
    dragItemId.current = null;
    setDragOverQuadrant(null);
    (e.target as HTMLElement).style.opacity = '1';
  }, [setDragOverQuadrant]);

  const handleDragOver = useCallback((e: React.DragEvent, quadrant: QuadrantType) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverQuadrant(quadrant);
  }, [setDragOverQuadrant]);

  const handleDragLeave = useCallback(() => {
    setDragOverQuadrant(null);
  }, [setDragOverQuadrant]);

  const handleDrop = useCallback((e: React.DragEvent, quadrant: QuadrantType) => {
    e.preventDefault();
    const id = dragItemId.current;
    if (id) {
      moveTask(id, quadrant);
    }
    setDragOverQuadrant(null);
    dragItemId.current = null;
  }, [moveTask, setDragOverQuadrant]);

  return (
    <div className="panel">
      <div className="matrix-board">
        {QUADRANT_ORDER.map(qType => (
          <Quadrant
            key={qType}
            type={qType}
            tasks={getTasksByQuadrant(qType)}
            onToggle={toggleComplete}
            onDelete={deleteTask}
            onDrop={(e) => handleDrop(e, qType)}
            dragOver={dragOverQuadrant === qType}
            onDragOver={(e) => handleDragOver(e, qType)}
            onDragLeave={handleDragLeave}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onAddTask={(text) => addTask(text, qType)}
          />
        ))}
      </div>
    </div>
  );
}
