import { useEffect, useState } from 'react';
import MannequinPreview from '../components/MannequinPreview';
import PlaceholderNotice from '../components/PlaceholderNotice';
import { ROUTES, useDanceSession } from '../context/DanceSessionContext';
import { SPEED_OPTIONS } from '../data/placeholderDance';
import './LearnPage.css';

function formatSeconds(sec) {
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export default function LearnPage() {
  const {
    steps,
    currentStepIndex,
    setCurrentStepIndex,
    completedStepIds,
    markStepCompleted,
    markAllStepsCompleted,
    allStepsCompleted,
    experienceLevel,
    selectedLevelMeta,
    playbackSpeed,
    setPlaybackSpeed,
    isMirrored,
    setIsMirrored,
    figureAngle,
    setFigureAngle,
    navigate,
  } = useDanceSession();

  const currentStep = steps[currentStepIndex] || steps[0];
  const [isPlaying, setIsPlaying] = useState(false);
  const [stepElapsed, setStepElapsed] = useState(0);

  // Reset elapsed time when switching steps
  useEffect(() => {
    setStepElapsed(0);
  }, [currentStepIndex]);

  // Step playback timer scaled by selected speed (0.25x, 0.5x, 1x, 2x)
  useEffect(() => {
    if (!isPlaying) return undefined;
    const tickMs = 100;
    const interval = setInterval(() => {
      setStepElapsed((prev) => {
        const next = prev + (tickMs / 1000) * playbackSpeed;
        if (next >= currentStep.durationSec) {
          markStepCompleted(currentStep.id);
          setIsPlaying(false);
          return currentStep.durationSec;
        }
        return next;
      });
    }, tickMs);
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, currentStep, markStepCompleted]);

  const progressPercent = Math.min(
    100,
    Math.round((stepElapsed / currentStep.durationSec) * 100)
  );
  const isCurrentDone = completedStepIds.includes(currentStep.id);

  const handleSelectStep = (idx) => {
    setIsPlaying(false);
    setCurrentStepIndex(idx);
  };

  const handlePrevious = () => {
    if (currentStepIndex > 0) {
      handleSelectStep(currentStepIndex - 1);
    }
  };

  const handleNext = () => {
    markStepCompleted(currentStep.id);
    if (currentStepIndex < steps.length - 1) {
      handleSelectStep(currentStepIndex + 1);
    } else {
      setIsPlaying(false);
    }
  };

  const handleReplay = () => {
    setStepElapsed(0);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (stepElapsed >= currentStep.durationSec) {
      setStepElapsed(0);
    }
    setIsPlaying((prev) => !prev);
  };

  return (
    <section className="learn-page" aria-labelledby="learn-heading">
      <div className="studio-topbar">
        <button
          type="button"
          className="btn btn-studio-secondary btn-sm"
          onClick={() => navigate(ROUTES.EXPERIENCE)}
        >
          Back to experience
        </button>

        <div className="studio-topbar__badges">
          <span className="studio-pill">Level: {selectedLevelMeta.label}</span>
          <span className="studio-pill studio-pill--sage">
            {completedStepIds.length} / {steps.length} steps learned
          </span>
        </div>
      </div>

      <div className="learn-layout">
        {/* Central / Left: 360° AI Figure Stage */}
        <div className="learn-stage-col">
          <MannequinPreview
            posePreset={currentStep.posePreset}
            angle={figureAngle}
            onAngleChange={setFigureAngle}
            isMirrored={isMirrored}
            isPlaying={isPlaying}
            playbackSpeed={playbackSpeed}
            caption="Drag or swipe to rotate 360°"
          />
        </div>

        {/* Right: Music-player Step Navigation, Speed, Mirror & Guidance */}
        <div className="learn-controls-col">
          <div className="studio-panel">
            <div className="step-header">
              <span className="step-header__count">
                Step {currentStep.number} of {steps.length}
              </span>
              <span className="step-header__time">
                {formatSeconds(currentStep.startSec)} – {formatSeconds(currentStep.endSec)}
              </span>
            </div>

            <h1 id="learn-heading" className="step-title">
              {currentStep.title}
            </h1>

            <p className="step-guidance">{currentStep.guidance[experienceLevel]}</p>

            {/* Step Progress Timeline */}
            <div className="timeline-block">
              <div className="timeline-block__labels">
                <span>{formatSeconds(stepElapsed)}</span>
                <span>{formatSeconds(currentStep.durationSec)}</span>
              </div>
              <div
                className="timeline-track"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
                aria-label="Current step playback progress"
              >
                <div
                  className="timeline-track__fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Player Controls */}
            <div className="player-controls">
              <button
                type="button"
                className="btn btn-studio-secondary btn-sm"
                onClick={handlePrevious}
                disabled={currentStepIndex === 0}
              >
                Previous
              </button>

              <button
                type="button"
                className="btn btn-primary player-controls__play"
                onClick={handleTogglePlay}
              >
                {isPlaying ? 'Pause' : 'Play step'}
              </button>

              <button
                type="button"
                className="btn btn-studio-secondary btn-sm"
                onClick={handleReplay}
              >
                Replay
              </button>

              <button
                type="button"
                className="btn btn-studio-secondary btn-sm"
                onClick={handleNext}
              >
                {currentStepIndex < steps.length - 1 ? 'Next' : 'Finish step'}
              </button>
            </div>

            {/* Speed (strictly 0.25x, 0.5x, 1x, 2x) + Mirror Toggle */}
            <div className="player-modifiers">
              <div className="modifier-group">
                <span className="modifier-group__label">Playback speed</span>
                <div className="speed-pills" role="group" aria-label="Playback speed">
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

            {/* Jump freely to any step */}
            <div className="step-selector">
              <div className="step-selector__header">
                <span className="modifier-group__label">All steps</span>
                <button
                  type="button"
                  className="mark-done-btn"
                  onClick={() => markStepCompleted(currentStep.id)}
                  disabled={isCurrentDone}
                >
                  {isCurrentDone ? 'Step learned' : 'Mark step learned'}
                </button>
              </div>

              <div className="step-pills" role="list">
                {steps.map((step, idx) => {
                  const isActive = idx === currentStepIndex;
                  const isDone = completedStepIds.includes(step.id);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      className={`step-pill ${isActive ? 'is-active' : ''} ${
                        isDone ? 'is-done' : ''
                      }`}
                      onClick={() => handleSelectStep(idx)}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      Step {step.number}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Next Destinations: Practice & Complete Routine */}
          <div className="studio-actions-card">
            <div className="studio-actions-card__buttons">
              <button
                type="button"
                className="btn btn-studio-sage"
                onClick={() => navigate(ROUTES.PRACTICE)}
              >
                Practice with camera
              </button>

              <button
                type="button"
                className="btn btn-primary"
                disabled={!allStepsCompleted}
                onClick={() => navigate(ROUTES.ROUTINE)}
              >
                Watch complete routine
              </button>
            </div>

            {!allStepsCompleted ? (
              <div className="routine-lock-row">
                <p className="routine-lock-note">
                  Complete or review all {steps.length} steps to unlock the full continuous routine.
                </p>
                <button
                  type="button"
                  className="unlock-preview-link"
                  onClick={markAllStepsCompleted}
                >
                  Mark all steps learned
                </button>
              </div>
            ) : (
              <p className="routine-unlocked-note">
                All steps completed. The continuous routine is ready whenever you are.
              </p>
            )}

            <PlaceholderNotice
              tone="studio"
              label="Phase 1 UI"
              detail="Step controls, speed, mirror, and rotation work live using placeholder choreography."
            />
          </div>
        </div>
      </div>
    </section>
  );
}
