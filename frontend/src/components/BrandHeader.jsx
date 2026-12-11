import { ROUTES, useDanceSession } from '../context/DanceSessionContext';
import './BrandHeader.css';

const NAV_ITEMS = [
  { route: ROUTES.HOME, label: 'Upload' },
  { route: ROUTES.EXPERIENCE, label: 'Level' },
  { route: ROUTES.LEARN, label: 'Learn' },
  { route: ROUTES.PRACTICE, label: 'Practice' },
  { route: ROUTES.ROUTINE, label: 'Routine' },
];

export default function BrandHeader({ variant = 'editorial' }) {
  const { route, navigate, allStepsCompleted } = useDanceSession();

  return (
    <header className={`brand-header brand-header--${variant}`}>
      <div className="brand-header__inner">
        <button
          type="button"
          className="brand-header__logo"
          onClick={() => navigate(ROUTES.HOME)}
          aria-label="Unrehearsed home"
        >
          <span className="brand-header__wordmark">Unrehearsed</span>
        </button>

        <nav className="brand-header__nav" aria-label="Dance learning steps">
          {NAV_ITEMS.map((item) => {
            const isCurrent = route === item.route;
            const isLocked = item.route === ROUTES.ROUTINE && !allStepsCompleted;
            return (
              <button
                key={item.route}
                type="button"
                className={`brand-header__link ${isCurrent ? 'is-active' : ''} ${
                  isLocked ? 'is-locked' : ''
                }`}
                onClick={() => navigate(item.route)}
                aria-current={isCurrent ? 'page' : undefined}
                title={
                  isLocked
                    ? 'Complete all individual steps in Learn to unlock the full routine'
                    : item.label
                }
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
