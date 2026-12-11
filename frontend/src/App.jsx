import BrandHeader from './components/BrandHeader';
import { DanceSessionProvider, ROUTES, useDanceSession } from './context/DanceSessionContext';
import ExperiencePage from './pages/ExperiencePage';
import HomePage from './pages/HomePage';
import LearnPage from './pages/LearnPage';
import PracticePage from './pages/PracticePage';
import RoutinePage from './pages/RoutinePage';

function AppShell() {
  const { route } = useDanceSession();

  const isStudioPage =
    route === ROUTES.LEARN || route === ROUTES.PRACTICE || route === ROUTES.ROUTINE;
  const variant = isStudioPage ? 'studio' : 'editorial';

  const renderPage = () => {
    switch (route) {
      case ROUTES.EXPERIENCE:
        return <ExperiencePage />;
      case ROUTES.LEARN:
        return <LearnPage />;
      case ROUTES.PRACTICE:
        return <PracticePage />;
      case ROUTES.ROUTINE:
        return <RoutinePage />;
      case ROUTES.HOME:
      default:
        return <HomePage />;
    }
  };

  return (
    <div className={`app-shell app-shell--${variant}`}>
      <BrandHeader variant={variant} />
      <main className="main-container">{renderPage()}</main>
    </div>
  );
}

export default function App() {
  return (
    <DanceSessionProvider>
      <AppShell />
    </DanceSessionProvider>
  );
}
