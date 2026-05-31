# Kanban Board Application — Implementation Plan

Build a production-grade, visually stunning Kanban Board in React with an "Editorial Dark" aesthetic, HTML5 drag-and-drop, and full CRUD operations — organized in a clean multi-file component architecture served by Vite.

---

## Project Structure

```
Kanban board application/
├── index.html                    ← Vite entry (Google Fonts, meta tags)
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx                  ← ReactDOM.createRoot entry
│   ├── App.jsx                   ← Root component, renders KanbanBoard
│   ├── App.css                   ← Global styles, CSS variables, keyframes
│   ├── context/
│   │   └── KanbanContext.jsx     ← Context + useReducer + Provider
│   ├── data/
│   │   └── mockData.js           ← Initial mock tasks & column config
│   ├── components/
│   │   ├── KanbanBoard.jsx       ← Board layout (flex row of columns)
│   │   ├── KanbanBoard.css       ← Board-specific styles
│   │   ├── Column.jsx            ← Single column (header, task list, drop zone)
│   │   ├── Column.css            ← Column-specific styles
│   │   ├── TaskCard.jsx          ← Draggable, editable, deletable card
│   │   ├── TaskCard.css          ← Card styles (glassmorphism, animations)
│   │   ├── AddTaskForm.jsx       ← Inline add-task form
│   │   ├── AddTaskForm.css       ← Form styles
│   │   ├── PriorityBadge.jsx     ← Priority pill badge component
│   │   └── PriorityBadge.css     ← Badge color styles
```

> [!NOTE]
> Each component gets its own `.jsx` + `.css` file pair for clean separation of concerns. Shared design tokens (colors, fonts, animations) live in `App.css` as CSS custom properties.

---

## Proposed Changes

### 1. Scaffolding & Configuration

#### [NEW] package.json / vite.config.js
- Scaffold with `npx create-vite@latest ./ --template react`
- Standard Vite React config with `@vitejs/plugin-react`

#### [MODIFY] index.html
- Add Google Fonts links for **Syne** (headings) and **DM Sans** (body)
- Set page title: "Kanban Board"
- Add meta description for SEO

---

### 2. Global Styles — `App.css`

#### [NEW] src/App.css

All design tokens as CSS custom properties + global resets + keyframe animations.

| Token | CSS Variable | Value |
|-------|-------------|-------|
| Background | `--bg-primary` | `#0f1117` |
| Card BG | `--bg-card` | `#1c1f2b` |
| Card Glass | `--bg-card-glass` | `rgba(28, 31, 43, 0.7)` |
| Text Primary | `--text-primary` | `#e8eaed` |
| Text Secondary | `--text-secondary` | `#8b8fa3` |
| To Do accent | `--color-todo` | `#4f8ef7` |
| In Progress accent | `--color-inprogress` | `#f7a84f` |
| Done accent | `--color-done` | `#4fc98e` |
| Heading font | `--font-heading` | `'Syne', sans-serif` |
| Body font | `--font-body` | `'DM Sans', sans-serif` |

**CSS Keyframes defined here:**

| Animation | Trigger | Effect |
|-----------|---------|--------|
| `fadeSlideIn` | Card creation | Fade in + slide up from 20px below |
| `fadeOut` | Card deletion | Fade out + shrink + slide down |
| `glowPulse` | Column dragover | Border glow pulse with column accent color |

**Responsive breakpoint:**
- `@media (max-width: 768px)` → columns stack vertically

---

### 3. Context & State — `KanbanContext.jsx`

#### [NEW] src/context/KanbanContext.jsx

```mermaid
flowchart LR
    UI["Component"] -- "dispatch(action)" --> R["useReducer"]
    R -- "new state" --> C["KanbanContext"]
    C -- "useContext" --> UI
```

- Creates `KanbanContext` with `React.createContext()`
- `kanbanReducer` handles all state transitions
- `KanbanProvider` wraps children with context value `{ state, dispatch }`
- Exports: `KanbanProvider`, `useKanban` (custom hook)

**Reducer Actions:**

| Action Type | Payload | Description |
|------------|---------|-------------|
| `ADD_TASK` | `{ columnId, task }` | Append a new task to a column |
| `DELETE_TASK` | `{ columnId, taskId }` | Remove a task from a column |
| `EDIT_TASK` | `{ columnId, taskId, title }` | Update a task's title in-place |
| `MOVE_TASK` | `{ fromCol, toCol, taskId }` | Move task between columns (drag-and-drop) |

**State Shape:**
```js
{
  columns: {
    todo:       { id: 'todo',       title: 'To Do',       color: '#4f8ef7', tasks: [...] },
    inprogress: { id: 'inprogress', title: 'In Progress', color: '#f7a84f', tasks: [...] },
    done:       { id: 'done',       title: 'Done',        color: '#4fc98e', tasks: [...] },
  },
  columnOrder: ['todo', 'inprogress', 'done']
}
```

**Task Object:**
```js
{
  id: 'task-1',
  title: 'Design landing page',
  priority: 'High',        // 'Low' | 'Medium' | 'High'
  createdAt: '2026-05-29',
}
```

---

### 4. Mock Data — `mockData.js`

#### [NEW] src/data/mockData.js

Pre-populated sample tasks:

| Column | Tasks |
|--------|-------|
| **To Do** | "Design landing page" (High), "Write API docs" (Medium), "Set up CI/CD pipeline" (Low) |
| **In Progress** | "Build authentication flow" (High), "Implement search feature" (Medium) |
| **Done** | "Project kickoff meeting" (Low), "Database schema design" (Medium) |

---

### 5. Components

#### [NEW] src/components/KanbanBoard.jsx + KanbanBoard.css

- Root layout component
- Consumes `useKanban()` context
- Renders a horizontal flex row of `<Column>` components
- Manages shared drag state via `useState` (which task is being dragged)
- Passes drag handlers down to columns

---

#### [NEW] src/components/Column.jsx + Column.css

- Receives: column data (id, title, color, tasks), drag handlers
- **Header**: Column title (Syne font) + task count badge + "+" add button
- **Drop zone**: `onDragOver` / `onDragLeave` / `onDrop` with glowing border effect
- **Task list**: Scrollable area rendering `<TaskCard>` components
- **Add form**: Toggles `<AddTaskForm>` visibility
- `aria-label` on interactive elements

---

#### [NEW] src/components/TaskCard.jsx + TaskCard.css

- **Draggable**: `draggable="true"`, `onDragStart` sets drag data
- **Visual**: Left border accent stripe, glassmorphism background
- **Edit**: Double-click → inline input replaces title → Enter saves, Escape cancels
- **Delete**: Hover reveals "×" button → fade-out animation → then dispatch `DELETE_TASK`
- **Drag visual**: Semi-transparent + slight CSS rotation while dragging
- **Hover**: Card lifts with enhanced box-shadow
- **Content**: Title, `<PriorityBadge>`, formatted creation date
- Uses `useRef`, `useState`, `useCallback`

---

#### [NEW] src/components/AddTaskForm.jsx + AddTaskForm.css

- Inline form that appears inside a column when "+" is clicked
- **Inputs**: Title text input + priority `<select>` dropdown (Low/Medium/High)
- **Submit**: Enter key or "Add" button → dispatches `ADD_TASK`
- **Cancel**: Escape key or "Cancel" button → hides form
- Auto-focuses title input on mount via `useRef`
- Styled to match card aesthetic

---

#### [NEW] src/components/PriorityBadge.jsx + PriorityBadge.css

- Small pill-shaped badge, uppercase text
- Color coding:
  - **Low** → `#6b7280` (muted gray)
  - **Medium** → `#f7a84f` (amber)
  - **High** → `#ef4444` (red/coral)

---

### 6. Entry Files

#### [NEW] src/main.jsx
```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './App.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

#### [NEW] src/App.jsx
```jsx
import { KanbanProvider } from './context/KanbanContext'
import KanbanBoard from './components/KanbanBoard'

export default function App() {
  return (
    <KanbanProvider>
      <KanbanBoard />
    </KanbanProvider>
  )
}
```

---

## Component Hierarchy

```mermaid
graph TD
    A["App"] --> P["KanbanProvider (Context)"]
    P --> B["KanbanBoard"]
    B --> C1["Column — To Do"]
    B --> C2["Column — In Progress"]
    B --> C3["Column — Done"]
    C1 --> D1["TaskCard × 3"]
    C1 --> E1["AddTaskForm"]
    C2 --> D2["TaskCard × 2"]
    C2 --> E2["AddTaskForm"]
    C3 --> D3["TaskCard × 2"]
    C3 --> E3["AddTaskForm"]
    D1 --> F["PriorityBadge"]
    D2 --> F
    D3 --> F
```

---

## File Creation Order

The files have dependencies, so we'll create them in this order:

| Step | File(s) | Reason |
|------|---------|--------|
| 1 | Scaffold Vite project | Creates `package.json`, `vite.config.js`, `index.html` |
| 2 | `src/App.css` | Design tokens needed by all components |
| 3 | `src/data/mockData.js` | Data needed by context |
| 4 | `src/context/KanbanContext.jsx` | Context needed by all components |
| 5 | `src/components/PriorityBadge.jsx + .css` | Leaf component, no deps |
| 6 | `src/components/AddTaskForm.jsx + .css` | Depends on context only |
| 7 | `src/components/TaskCard.jsx + .css` | Depends on PriorityBadge + context |
| 8 | `src/components/Column.jsx + .css` | Depends on TaskCard + AddTaskForm |
| 9 | `src/components/KanbanBoard.jsx + .css` | Depends on Column + context |
| 10 | `src/App.jsx`, `src/main.jsx` | Wire everything together |
| 11 | Modify `index.html` | Add fonts + meta tags |
| 12 | Run & verify | `npm run dev` + browser testing |

---

## Verification Plan

### Automated
- `npm run dev` — verify clean compile with no console errors
- `npm run build` — verify production build succeeds

### Browser Testing
1. **Visual**: Dark theme, Syne/DM Sans fonts, glassmorphism cards, accent stripes
2. **Add Task**: Click "+" → fill form → Enter/button → card appears with `fadeSlideIn`
3. **Edit Task**: Double-click card → edit title → Enter to save, Escape to cancel
4. **Delete Task**: Hover card → "×" appears → click → fade-out animation → card removed
5. **Drag & Drop**: Drag card between columns → column glows → card moves
6. **Responsive**: Resize to < 768px → columns stack vertically
7. **Keyboard**: Tab nav, aria-labels on buttons, Escape/Enter in forms

---

## Open Questions

> [!IMPORTANT]
> **None** — all requirements are well-specified. Ready to build upon your approval.
