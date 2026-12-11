import { useCallback, useEffect, useState } from 'react';
import MannequinPreview from '../components/MannequinPreview';
import PlaceholderNotice from '../components/PlaceholderNotice';
import { ROUTES, useDanceSession } from '../context/DanceSessionContext';
import { SPEED_OPTIONS } from '../data/placeholderDance';
import './RoutinePage.css';

function formatSeconds(sec) {
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export default function RoutinePage() {
  const {
    steps,
    allStepsCompleted,
    completedStepIds,
    setCurrentStepIndex,
    playbackSpeed,
    setPlaybackSpeed,
    isMirrored,
    setIsMirrored,
    figureAngle,
    setFigureAngle,
    navigate,
  } = useDanceSession();

  const totalDuration = steps[steps.length - 1]?.endSec || 20;
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const tickMs = 50;
    const interval = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + (tickMs / 1000) * playbackSpeed;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return totalDuration;
        }
        return next;
      });
    }, tickMs);
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, totalDuration]);

  const handleTogglePlay = useCallback(() => {
    if (elapsed >= totalDuration) {
      setElapsed(0);
    }
    setIsPlaying((prev) => !prev);
  }, [elapsed, totalDuration]);

  const handleRestart = useCallback(() => {
    setElapsed(0);
    setIsPlaying(true);
  }, []);

  useEffect(() => {
    if (!allStepsCompleted) return undefined;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key.toLowerCase() === 'r') {
        handleRestart();
      } else if (e.key.toLowerCase() === 'm') {
        setIsMirrored((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [allStepsCompleted, handleRestart, handleTogglePlay, setIsMirrored]);

  if (!allStepsCompleted) {
    return (
      <section className="routine-locked" aria-labelledby="routine-locked-heading">
        <div className="routine-locked__card">
          <p className="step-header__count">Complete Dance Routine</p>
          <h1 id="routine-locked-heading" className="routine-locked__title">
            Finish learning the individual steps first
          </h1>
          <p className="routine-locked__desc">
            You have reviewed {completedStepIds.length} of {steps.length} steps. Complete the
            remaining steps in the learning studio to unlock continuous full-routine playback.
          </p>
          <div className="routine-locked__actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(ROUTES.LEARN)}
            >
              Return to step-by-step learning
            </button>
          </div>
        </div>
      </section>
    );
  }

  const activeStep =
    steps.find((s) => elapsed >= s.startSec && elapsed < s.endSec) || steps[steps.length - 1];
  const stepLocalProgress = Math.max(
    0,
    Math.min(1, (elapsed - activeStep.startSec) / activeStep.durationSec)
  );
  const progressPercent = Math.min(100, Math.round((elapsed / totalDuration) * 100));

  const handleReviseStep = (idx) => {
    setIsPlaying(false);
    setCurrentStepIndex(idx);
    navigate(ROUTES.LEARN);
  };

  return (
    <section className="routine-page" aria-labelledby="routine-heading">
      <div className="studio-topbar">
        <button
          type="button"
          className="btn btn-studio-secondary btn-sm"
          onClick={() => navigate(ROUTES.LEARN)}
        >
          Back to individual steps
        </button>

        <button
          type="button"
          className="btn btn-studio-sage btn-sm"
          onClick={() => navigate(ROUTES.PRACTICE)}
        >
          Practice with camera
        </button>
      </div>

      <div className="routine-layout">
        <div className="routine-stage-col">
          <MannequinPreview
            posePreset={activeStep.posePreset}
            motionKeyframes={activeStep.motionKeyframes}
            stepProgress={stepLocalProgress}
            angle={figureAngle}
            onAngleChange={setFigureAngle}
            isMirrored={isMirrored}
            isPlaying={isPlaying}
            playbackSpeed={playbackSpeed}
            caption="Continuous full-routine playback · Drag to rotate 360°"
          />
        </div>

        <div className="routine-controls-col">
          <div className="studio-panel">
            <div className="step-header">
              <span className="step-header__count">Complete Routine</span>
              <span className="step-header__time">
                {formatSeconds(elapsed)} / {formatSeconds(totalDuration)}
              </span>
            </div>

            <h1 id="routine-heading" className="step-title">
              Full 5-Step Choreography
            </h1>

            <p className="routine-now-playing">
              Now demonstrating: <strong>Step {activeStep.number}</strong> — {activeStep.title}
            </p>

            {/* Scrubbable continuous timeline segmented across steps */}
            <div className="timeline-block">
              <div className="timeline-scrubber-wrap">
                <div className="timeline-track" aria-hidden="true">
                  <div
                    className="timeline-track__fill"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={totalDuration}
                  step={0.05}
                  value={elapsed}
                  aria-label="Scrub through full routine"
                  className="timeline-scrubber"
                  onChange={(e) => {
                    setIsPlaying(false);
                    setElapsed(Number(e.target.value));
                  }}
                />
              </div>

              <div className="routine-segments">
                {steps.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`routine-segment ${activeStep.id === s.id ? 'is-active' : ''}`}
                    onClick={() => setElapsed(s.startSec)}
                  >
                    {s.number}
                  </button>
                ))}
              </div>
            </div>

            <div className="player-controls">
              <button
                type="button"
                className="btn btn-primary player-controls__play"
                onClick={handleTogglePlay}
              >
                {isPlaying ? 'Pause routine' : 'Play complete routine'}
              </button>
              <button
                type="button"
                className="btn btn-studio-secondary btn-sm"
                onClick={handleRestart}
              >
                Restart
              </button>
            </div>

            <div className="player-modifiers">
              <div className="modifier-group">
                <span className="modifier-group__label">Playback speed</span>
                <div className="speed-pills" role="group" aria-label="Routine playback speed">
                  {SPEED_OPTIONS.map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      className={`speed-pill ${playbackSpeed === spd ? 'is-active' : ''}`}
                      onClick={() => setPlaybackSpeed(spd)}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="modifier-group">
                <span className="modifier-group__label">Practice orientation</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isMirrored}
                  className={`mirror-toggle ${isMirrored ? 'is-on' : ''}`}
                  onClick={() => setIsMirrored((prev) => !prev)}
                >
                  <span className="mirror-toggle__dot" aria-hidden="true" />
                  <span>Mirror: {isMirrored ? 'On' : 'Off'}</span>
                </button>
              </div>
            </div>

            <div className="revise-strip">
              <span className="modifier-group__label">Need to revise a single step?</span>
              <div className="step-pills">
                {steps.map((step, idx) => (
                  <button
                    key={step.id}
                    type="button"
                    className="step-pill"
                    onClick={() => handleReviseStep(idx)}
                  >
                    Revise Step {step.number}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <PlaceholderNotice
            tone="studio"
            label="Phase 2 UI"
            detail="Continuous timeline scrubbing and interpolated figure transitions are active; 3D skeletal retargeting connects in Phases 3–4."
          />
        </div>
      </div>
    </section>
  );
}
