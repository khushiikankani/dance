import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { EXPERIENCE_LEVELS, PLACEHOLDER_STEPS } from '../data/placeholderDance';

const DanceSessionContext = createContext(null);

export const ROUTES = {
  HOME: '/',
  EXPERIENCE: '/experience',
  LEARN: '/learn',
  PRACTICE: '/practice',
  ROUTINE: '/routine',
};

function parseRouteFromHash() {
  const raw = window.location.hash.replace(/^#/, '');
  const valid = Object.values(ROUTES);
  return valid.includes(raw) ? raw : ROUTES.HOME;
}

export function DanceSessionProvider({ children }) {
  const [route, setRoute] = useState(() => parseRouteFromHash());

  // Video source chosen on Page 1
  const [videoSource, setVideoSource] = useState(null);
  // shape: { type: 'url' | 'file', url?: string, platform?: string, fileName?: string, fileSize?: number, objectUrl?: string }

  // Experience level chosen on Page 2
  const [experienceLevel, setExperienceLevel] = useState('beginner');

  // Learning state on Page 3
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedStepIds, setCompletedStepIds] = useState([]);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isMirrored, setIsMirrored] = useState(false);
  const [figureAngle, setFigureAngle] = useState(0); // 0 - 359 degrees placeholder orbit

  // Practice state on Page 4
  const [practiceCompleted, setPracticeCompleted] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseRouteFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Revoke object URL when replaced or unmounted
  useEffect(() => {
    return () => {
      if (videoSource?.objectUrl) {
        URL.revokeObjectURL(videoSource.objectUrl);
      }
    };
  }, [videoSource]);

  const navigate = (nextRoute) => {
    if (window.location.hash !== `#${nextRoute}`) {
      window.location.hash = nextRoute;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectVideoSource = (nextSource) => {
    setVideoSource((prev) => {
      if (prev?.objectUrl && prev.objectUrl !== nextSource?.objectUrl) {
        URL.revokeObjectURL(prev.objectUrl);
      }
      return nextSource;
    });
    // Reset step progress when a new dance source is chosen
    setCompletedStepIds([]);
    setCurrentStepIndex(0);
    setPracticeCompleted(false);
  };

  const markStepCompleted = (stepId) => {
    setCompletedStepIds((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
  };

  const markAllStepsCompleted = () => {
    setCompletedStepIds(PLACEHOLDER_STEPS.map((s) => s.id));
  };

  const allStepsCompleted = completedStepIds.length >= PLACEHOLDER_STEPS.length;

  const selectedLevelMeta = useMemo(
    () => EXPERIENCE_LEVELS.find((lvl) => lvl.id === experienceLevel) || EXPERIENCE_LEVELS[0],
    [experienceLevel]
  );

  const value = {
    route,
    navigate,
    videoSource,
    selectVideoSource,
    experienceLevel,
    setExperienceLevel,
    selectedLevelMeta,
    steps: PLACEHOLDER_STEPS,
    currentStepIndex,
    setCurrentStepIndex,
    completedStepIds,
    markStepCompleted,
    markAllStepsCompleted,
    allStepsCompleted,
    playbackSpeed,
    setPlaybackSpeed,
    isMirrored,
    setIsMirrored,
    figureAngle,
    setFigureAngle,
    practiceCompleted,
    setPracticeCompleted,
  };

  return <DanceSessionContext.Provider value={value}>{children}</DanceSessionContext.Provider>;
}

export function useDanceSession() {
  const ctx = useContext(DanceSessionContext);
  if (!ctx) {
    throw new Error('useDanceSession must be used inside DanceSessionProvider');
  }
  return ctx;
}
