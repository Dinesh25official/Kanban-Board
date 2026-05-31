import { KanbanProvider } from './context/KanbanContext';
import KanbanBoard from './components/KanbanBoard';

export default function App() {
  return (
    <KanbanProvider>
      <KanbanBoard />
    </KanbanProvider>
  );
}
