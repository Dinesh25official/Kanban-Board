import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useKanban } from '../context/KanbanContext';
import PriorityBadge from './PriorityBadge';
import './TaskCard.css';

/**
 * TaskCard — A draggable, editable, deletable task card.
 * @param {{
 *   task: { id: string, title: string, priority: string, createdAt: string },
 *   columnId: string,
 *   accentColor: string,
 *   onDragStart: (e: DragEvent, taskId: string, columnId: string) => void,
 *   onDragEnd: (e: DragEvent) => void,
 * }} props
 */
export default function TaskCard({ task, columnId, accentColor, onDragStart, onDragEnd }) {
  const { editTask, deleteTask, moveTask } = useKanban();
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(task.title);
  const [isDragging, setIsDragging] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const editInputRef = useRef(null);

  // Focus the edit input when entering edit mode
  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);

  // ---------- Edit Handlers ----------
  const handleDoubleClick = useCallback(() => {
    setEditValue(task.title);
    setIsEditing(true);
  }, [task.title]);

  const handleEditSave = useCallback(() => {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== task.title) {
      editTask(columnId, task.id, trimmed);
    }
    setIsEditing(false);
  }, [editValue, task.title, task.id, columnId, editTask]);

  const handleEditKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleEditSave();
      } else if (e.key === 'Escape') {
        setEditValue(task.title);
        setIsEditing(false);
      }
    },
    [handleEditSave, task.title]
  );

  // ---------- Delete Handler ----------
  const handleDelete = useCallback(
    (e) => {
      e.stopPropagation();
      setIsDeleting(true);
      // Wait for fade-out animation to complete before removing
      setTimeout(() => {
        deleteTask(columnId, task.id);
      }, 300);
    },
    [columnId, task.id, deleteTask]
  );

  // ---------- Move to Done Handler ----------
  const handleMoveToDone = useCallback(
    (e) => {
      e.stopPropagation();
      moveTask(columnId, 'done', task.id);
    },
    [columnId, task.id, moveTask]
  );

  // ---------- Drag Handlers ----------
  const handleDragStart = useCallback(
    (e) => {
      setIsDragging(true);
      onDragStart(e, task.id, columnId);
    },
    [task.id, columnId, onDragStart]
  );

  const handleDragEnd = useCallback(
    (e) => {
      setIsDragging(false);
      onDragEnd(e);
    },
    [onDragEnd]
  );

  // ---------- Format Date ----------
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  // ---------- Build className ----------
  let cardClass = 'task-card';
  if (isDragging) cardClass += ' task-card--dragging';
  if (isDeleting) cardClass += ' task-card--deleting';

  return (
    <div
      className={cardClass}
      style={{ '--card-accent-color': accentColor }}
      draggable={!isEditing}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDoubleClick={handleDoubleClick}
      role="listitem"
      aria-label={`Task: ${task.title}`}
    >
      {/* Action buttons */}
      {!isEditing && (
        <div className="task-card__actions">
          {columnId !== 'done' && (
            <button
              className="task-card__action-btn task-card__action-btn--done"
              onClick={handleMoveToDone}
              aria-label={`Mark task as done: ${task.title}`}
              title="Mark as done"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </button>
          )}
          <button
            className="task-card__action-btn task-card__action-btn--edit"
            onClick={(e) => {
              e.stopPropagation();
              setEditValue(task.title);
              setIsEditing(true);
            }}
            aria-label={`Edit task: ${task.title}`}
            title="Edit task"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>
          <button
            className="task-card__action-btn task-card__action-btn--delete"
            onClick={handleDelete}
            aria-label={`Delete task: ${task.title}`}
            title="Delete task"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </svg>
          </button>
        </div>
      )}

      {/* Header / Title */}
      <div className={`task-card__header ${columnId !== 'done' ? 'task-card__header--has-done' : ''}`}>
        {isEditing ? (
          <input
            ref={editInputRef}
            type="text"
            className="task-card__edit-input"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleEditKeyDown}
            onBlur={handleEditSave}
            aria-label="Edit task title"
          />
        ) : (
          <span className="task-card__title">{task.title}</span>
        )}
      </div>

      {/* Footer */}
      <div className="task-card__footer">
        <PriorityBadge priority={task.priority} />
        <span className="task-card__date">
          <span style={{ marginRight: '4px' }}>📅</span>
          {formatDate(task.createdAt)}
        </span>
      </div>
    </div>
  );
}
