import React, { useState, useCallback } from 'react';
import { useKanban } from '../context/KanbanContext';
import Column from './Column';
import './KanbanBoard.css';

/**
 * KanbanBoard — Root layout component.
 * Renders the board header and a horizontal row of columns.
 * Manages shared drag-and-drop state.
 */
export default function KanbanBoard() {
  const { state, moveTask } = useKanban();
  const [dragInfo, setDragInfo] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // ---------- Drag Handlers (shared across columns) ----------

  const handleDragStart = useCallback((e, taskId, fromColumnId) => {
    // Store drag data in dataTransfer for native HTML5 DnD
    e.dataTransfer.setData('text/plain', JSON.stringify({ taskId, fromColumnId }));
    e.dataTransfer.effectAllowed = 'move';
    setDragInfo({ taskId, fromColumnId });
  }, []);

  const handleDragEnd = useCallback(() => {
    setDragInfo(null);
  }, []);

  const handleDrop = useCallback(
    (e, toColumnId) => {
      e.preventDefault();
      try {
        const data = JSON.parse(e.dataTransfer.getData('text/plain'));
        const { taskId, fromColumnId } = data;
        if (fromColumnId !== toColumnId) {
          moveTask(fromColumnId, toColumnId, taskId);
        }
      } catch {
        // Ignore invalid drop data
      }
      setDragInfo(null);
    },
    [moveTask]
  );

  // ---------- Filter Helper ----------
  const getFilteredTasks = useCallback((tasks) => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    });
  }, [searchQuery, priorityFilter]);

  // ---------- Compute total and filtered tasks ----------
  const totalTasks = state.columnOrder.reduce(
    (sum, colId) => sum + state.columns[colId].tasks.length,
    0
  );

  const filteredTasksCount = state.columnOrder.reduce(
    (sum, colId) => sum + getFilteredTasks(state.columns[colId].tasks).length,
    0
  );

  const isFiltering = searchQuery !== '' || priorityFilter !== 'All';

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setPriorityFilter('All');
  }, []);

  return (
    <div className="kanban-board">
      {/* Board Header */}
      <header className="kanban-board__header">
        <div className="kanban-board__title-group">
          <h1 className="kanban-board__title">Kanban Board</h1>
          <p className="kanban-board__subtitle">
            Organize, prioritize, and track your work
          </p>
        </div>

        {/* Search & Filters */}
        <div className="kanban-board__filters">
          <div className="kanban-board__search-wrapper">
            <svg
              className="kanban-board__search-icon"
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              className="kanban-board__search-input"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search tasks"
            />
          </div>

          <div className="kanban-board__select-wrapper">
            <select
              className="kanban-board__filter-select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
            >
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {isFiltering && (
            <button
              className="kanban-board__reset-btn"
              onClick={resetFilters}
              aria-label="Clear all filters"
            >
              Clear
            </button>
          )}
        </div>

        <div className="kanban-board__meta">
          <div className="kanban-board__total-badge">
            {isFiltering ? (
              <>
                Showing <span className="kanban-board__total-count">{filteredTasksCount}</span> of {totalTasks}
              </>
            ) : (
              <>
                Total Tasks <span className="kanban-board__total-count">{totalTasks}</span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Columns */}
      <div className="kanban-board__columns">
        {state.columnOrder.map((colId) => {
          const column = state.columns[colId];
          const filteredColumn = {
            ...column,
            tasks: getFilteredTasks(column.tasks)
          };
          return (
            <Column
              key={colId}
              column={filteredColumn}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDrop={handleDrop}
            />
          );
        })}
      </div>
    </div>
  );
}
