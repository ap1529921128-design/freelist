import { useState, useCallback } from 'react';
import type { MatrixTask, QuadrantType } from '../../../shared/types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

export function useMatrix(initialTasks: MatrixTask[], onSave: (tasks: MatrixTask[]) => void) {
  const [tasks, setTasks] = useState<MatrixTask[]>(initialTasks);
  const [dragOverQuadrant, setDragOverQuadrant] = useState<QuadrantType | null>(null);

  const addTask = useCallback((text: string, quadrant: QuadrantType) => {
    const newTask: MatrixTask = {
      id: generateId(),
      text,
      quadrant,
      completed: false,
      createdAt: new Date().toISOString(),
      order: tasks.length,
    };
    const updated = [...tasks, newTask];
    setTasks(updated);
    onSave(updated);
  }, [tasks, onSave]);

  const toggleComplete = useCallback((id: string) => {
    const updated = tasks.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    setTasks(updated);
    onSave(updated);
  }, [tasks, onSave]);

  const deleteTask = useCallback((id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    onSave(updated);
  }, [tasks, onSave]);

  const moveTask = useCallback((id: string, toQuadrant: QuadrantType) => {
    const updated = tasks.map(t =>
      t.id === id ? { ...t, quadrant: toQuadrant } : t
    );
    setTasks(updated);
    onSave(updated);
  }, [tasks, onSave]);

  const getTasksByQuadrant = useCallback((quadrant: QuadrantType): MatrixTask[] => {
    return tasks
      .filter(t => t.quadrant === quadrant)
      .sort((a, b) => a.order - b.order);
  }, [tasks]);

  return {
    tasks,
    addTask,
    toggleComplete,
    deleteTask,
    moveTask,
    getTasksByQuadrant,
    dragOverQuadrant,
    setDragOverQuadrant,
  };
}
