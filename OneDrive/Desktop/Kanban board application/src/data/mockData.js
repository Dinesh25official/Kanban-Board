/**
 * Mock data for the Kanban Board.
 * Pre-populates each column with 2–3 sample tasks.
 */

export const initialState = {
  columns: {
    todo: {
      id: 'todo',
      title: 'To Do',
      color: '#4f8ef7',
      tasks: [
        {
          id: 'task-1',
          title: 'Design landing page',
          priority: 'High',
          createdAt: '2026-05-25',
        },
        {
          id: 'task-2',
          title: 'Write API documentation',
          priority: 'Medium',
          createdAt: '2026-05-26',
        },
        {
          id: 'task-3',
          title: 'Set up CI/CD pipeline',
          priority: 'Low',
          createdAt: '2026-05-27',
        },
      ],
    },
    inprogress: {
      id: 'inprogress',
      title: 'In Progress',
      color: '#f7a84f',
      tasks: [
        {
          id: 'task-4',
          title: 'Build authentication flow',
          priority: 'High',
          createdAt: '2026-05-24',
        },
        {
          id: 'task-5',
          title: 'Implement search feature',
          priority: 'Medium',
          createdAt: '2026-05-25',
        },
      ],
    },
    done: {
      id: 'done',
      title: 'Done',
      color: '#4fc98e',
      tasks: [
        {
          id: 'task-6',
          title: 'Project kickoff meeting',
          priority: 'Low',
          createdAt: '2026-05-20',
        },
        {
          id: 'task-7',
          title: 'Database schema design',
          priority: 'Medium',
          createdAt: '2026-05-22',
        },
      ],
    },
  },
  columnOrder: ['todo', 'inprogress', 'done'],
};
