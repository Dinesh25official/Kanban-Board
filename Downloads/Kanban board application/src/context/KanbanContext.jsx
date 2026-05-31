import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { initialState } from '../data/mockData';

/**
 * Kanban Context — provides state & dispatch to all child components.
 */
const KanbanContext = createContext(null);

// ---------- Reducer ----------

function kanbanReducer(state, action) {
  switch (action.type) {
    case 'ADD_TASK': {
      const { columnId, task } = action.payload;
      return {
        ...state,
        columns: {
          ...state.columns,
          [columnId]: {
            ...state.columns[columnId],
            tasks: [...state.columns[columnId].tasks, task],
          },
        },
      };
    }

    case 'DELETE_TASK': {
      const { columnId, taskId } = action.payload;
      return {
        ...state,
        columns: {
          ...state.columns,
          [columnId]: {
            ...state.columns[columnId],
            tasks: state.columns[columnId].tasks.filter((t) => t.id !== taskId),
          },
        },
      };
    }

    case 'EDIT_TASK': {
      const { columnId, taskId, title } = action.payload;
      return {
        ...state,
        columns: {
          ...state.columns,
          [columnId]: {
            ...state.columns[columnId],
            tasks: state.columns[columnId].tasks.map((t) =>
              t.id === taskId ? { ...t, title } : t
            ),
          },
        },
      };
    }

    case 'MOVE_TASK': {
      const { fromCol, toCol, taskId } = action.payload;
      if (fromCol === toCol) return state;

      const sourceTasks = [...state.columns[fromCol].tasks];
      const taskIndex = sourceTasks.findIndex((t) => t.id === taskId);
      if (taskIndex === -1) return state;

      const [movedTask] = sourceTasks.splice(taskIndex, 1);
      const destTasks = [...state.columns[toCol].tasks, movedTask];

      return {
        ...state,
        columns: {
          ...state.columns,
          [fromCol]: {
            ...state.columns[fromCol],
            tasks: sourceTasks,
          },
          [toCol]: {
            ...state.columns[toCol],
            tasks: destTasks,
          },
        },
      };
    }

    default:
      return state;
  }
}

// ---------- Provider ----------

export function KanbanProvider({ children }) {
  const [state, dispatch] = useReducer(kanbanReducer, initialState);

  const addTask = useCallback(
    (columnId, task) => {
      dispatch({ type: 'ADD_TASK', payload: { columnId, task } });
    },
    [dispatch]
  );

  const deleteTask = useCallback(
    (columnId, taskId) => {
      dispatch({ type: 'DELETE_TASK', payload: { columnId, taskId } });
    },
    [dispatch]
  );

  const editTask = useCallback(
    (columnId, taskId, title) => {
      dispatch({ type: 'EDIT_TASK', payload: { columnId, taskId, title } });
    },
    [dispatch]
  );

  const moveTask = useCallback(
    (fromCol, toCol, taskId) => {
      dispatch({ type: 'MOVE_TASK', payload: { fromCol, toCol, taskId } });
    },
    [dispatch]
  );

  const value = {
    state,
    dispatch,
    addTask,
    deleteTask,
    editTask,
    moveTask,
  };

  return (
    <KanbanContext.Provider value={value}>{children}</KanbanContext.Provider>
  );
}

// ---------- Custom Hook ----------

export function useKanban() {
  const context = useContext(KanbanContext);
  if (!context) {
    throw new Error('useKanban must be used within a KanbanProvider');
  }
  return context;
}

export default KanbanContext;
