import React, { useState, useCallback } from 'react';
import TaskCard from './TaskCard';
import AddTaskForm from './AddTaskForm';
import './Column.css';

/**
 * Converts a hex color to "R, G, B" format for use in rgba().
 */
function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}

/**
 * Column — A single Kanban column with header, task list, drop zone, and add form.
 * @param {{
 *   column: { id: string, title: string, color: string, tasks: Array },
 *   onDragStart: (e: DragEvent, taskId: string, columnId: string) => void,
 *   onDragEnd: (e: DragEvent) => void,
 *   onDrop: (e: DragEvent, columnId: string) => void,
 * }} props
 */
export default function Column({ column, onDragStart, onDragEnd, onDrop }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  // ---------- Drop Zone Handlers ----------
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    // Only trigger if leaving the column element itself
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragOver(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragOver(false);
      onDrop(e, column.id);
    },
    [column.id, onDrop]
  );

  // ---------- Build className ----------
  let columnClass = 'column';
  if (isDragOver) columnClass += ' column--dragover';

  const rgbColor = hexToRgb(column.color);

  return (
    <div
      className={columnClass}
      style={{ '--column-color-rgb': rgbColor }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      role="list"
      aria-label={`${column.title} column`}
    >
      {/* Header */}
      <div className="column__header">
        <div className="column__header-left">
          <span
            className="column__dot"
            style={{ backgroundColor: column.color }}
          />
          <h2 className="column__title">{column.title}</h2>
          <span className="column__count">{column.tasks.length}</span>
        </div>
        <button
          className="column__add-btn"
          onClick={() => setShowAddForm((prev) => !prev)}
          aria-label={`Add task to ${column.title}`}
          title={`Add task to ${column.title}`}
        >
          +
        </button>
      </div>

      {/* Add Task Form */}
      {showAddForm && (
        <div className="column__form-area">
          <AddTaskForm
            columnId={column.id}
            onClose={() => setShowAddForm(false)}
          />
        </div>
      )}

      {/* Task List */}
      <div className="column__task-list">
        {column.tasks.length === 0 ? (
          <div className="column__empty">
            No tasks yet — drop one here or click +
          </div>
        ) : (
          column.tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              columnId={column.id}
              accentColor={column.color}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            />
          ))
        )}
      </div>
    </div>
  );
}
