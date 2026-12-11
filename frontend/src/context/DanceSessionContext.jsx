import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { EXPERIENCE_LEVELS, PLACEHOLDER_STEPS } from '../data/placeholderDance';

const DanceSessionContext = createContext(null);
const SESSION_STORAGE_KEY = 'unrehearsed_session_v1';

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

function readStoredSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function DanceSessionProvider({ children }) {
  const stored = useMemo(() => readStoredSession(), []);
  const [route, setRoute] = useState(() => parseRouteFromHash());

  // Video source chosen on Page 1 (blob URLs stay in-memory only)
  const [videoSource, setVideoSource] = useState(() =>
    stored.videoSource && stored.videoSource.type !== 'file' ? stored.videoSource : null
  );

  // Experience level chosen on Page 2
  const [experienceLevel, setExperienceLevel] = useState(
    () => stored.experienceLevel || 'beginner'
  );

  // Learning state on Page 3
  const [currentStepIndex, setCurrentStepIndex] = useState(
    () => (typeof stored.currentStepIndex === 'number' ? stored.currentStepIndex : 0)
  );
  const [completedStepIds, setCompletedStepIds] = useState(
    () => (Array.isArray(stored.completedStepIds) ? stored.completedStepIds : [])
  );
  const [playbackSpeed, setPlaybackSpeed] = useState(
    () => (typeof stored.playbackSpeed === 'number' ? stored.playbackSpeed : 1)
  );
  const [isMirrored, setIsMirrored] = useState(() => Boolean(stored.isMirrored));
  const [figureAngle, setFigureAngle] = useState(
    () => (typeof stored.figureAngle === 'number' ? stored.figureAngle : 0)
  );

  // Practice state on Page 4
  const [practiceCompleted, setPracticeCompleted] = useState(() =>
    Boolean(stored.practiceCompleted)
  );

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseRouteFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Persist non-binary session state in sessionStorage
  useEffect(() => {
    try {
      const serializableVideo =
        videoSource && videoSource.type !== 'file' ? videoSource : null;
      window.sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({
          videoSource: serializableVideo,
          experienceLevel,
          currentStepIndex,
          completedStepIds,
          playbackSpeed,
          isMirrored,
          figureAngle,
          practiceCompleted,
        })
      );
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [
    videoSource,
    experienceLevel,
    currentStepIndex,
    completedStepIds,
    playbackSpeed,
    isMirrored,
    figureAngle,
    practiceCompleted,
  ]);

  // Revoke object URL when replaced or unmounted
  useEffect(() => {
    return () => {
      if (videoSource?.objectUrl) {
        URL.revokeObjectURL(videoSource.objectUrl);
      }
    };
  }, [videoSource]);

  const navigate = useCallback((nextRoute) => {
    if (window.location.hash !== `#${nextRoute}`) {
      window.location.hash = nextRoute;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectVideoSource = useCallback((nextSource) => {
    setVideoSource((prev) => {
      if (prev?.objectUrl && prev.objectUrl !== nextSource?.objectUrl) {
        URL.revokeObjectURL(prev.objectUrl);
      }
      return nextSource;
    });
    setCompletedStepIds([]);
    setCurrentStepIndex(0);
    setPracticeCompleted(false);
  }, []);

  const updateVideoMetadata = useCallback((metadata) => {
    setVideoSource((prev) => (prev ? { ...prev, ...metadata } : prev));
  }, []);

  const markStepCompleted = useCallback((stepId) => {
    setCompletedStepIds((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
  }, []);

  const markAllStepsCompleted = useCallback(() => {
    setCompletedStepIds(PLACEHOLDER_STEPS.map((s) => s.id));
  }, []);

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
    updateVideoMetadata,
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
