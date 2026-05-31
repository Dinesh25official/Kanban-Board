import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useKanban } from '../context/KanbanContext';
import './AddTaskForm.css';

/**
 * AddTaskForm — Inline form to create a new task inside a column.
 * @param {{ columnId: string, onClose: () => void }} props
 */
export default function AddTaskForm({ columnId, onClose }) {
  const { addTask } = useKanban();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');
  const inputRef = useRef(null);

  // Auto-focus the title input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleSubmit = useCallback(() => {
    const trimmed = title.trim();
    if (!trimmed) return;

    const newTask = {
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmed,
      priority,
      createdAt: new Date().toISOString().split('T')[0],
    };

    addTask(columnId, newTask);
    setTitle('');
    setPriority('Medium');
    onClose();
  }, [title, priority, columnId, addTask, onClose]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      } else if (e.key === 'Escape') {
        onClose();
      }
    },
    [handleSubmit, onClose]
  );

  return (
    <div className="add-task-form" role="form" aria-label="Add new task">
      <input
        ref={inputRef}
        type="text"
        className="add-task-form__input"
        placeholder="Task title..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        aria-label="Task title"
      />
      <select
        className="add-task-form__select"
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
        aria-label="Task priority"
      >
        <option value="Low">Low Priority</option>
        <option value="Medium">Medium Priority</option>
        <option value="High">High Priority</option>
      </select>
      <div className="add-task-form__actions">
        <button
          className="add-task-form__btn add-task-form__btn--add"
          onClick={handleSubmit}
          aria-label="Add task"
        >
          Add Task
        </button>
        <button
          className="add-task-form__btn add-task-form__btn--cancel"
          onClick={onClose}
          aria-label="Cancel adding task"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
