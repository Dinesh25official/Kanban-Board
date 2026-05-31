import React from 'react';
import './PriorityBadge.css';

/**
 * PriorityBadge — Displays a color-coded pill badge for task priority.
 * @param {{ priority: 'Low' | 'Medium' | 'High' }} props
 */
export default function PriorityBadge({ priority }) {
  const classMap = {
    Low: 'priority-badge--low',
    Medium: 'priority-badge--medium',
    High: 'priority-badge--high',
  };

  return (
    <span
      className={`priority-badge ${classMap[priority] || ''}`}
      aria-label={`Priority: ${priority}`}
    >
      {priority}
    </span>
  );
}
