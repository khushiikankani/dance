import { useEffect, useRef, useState } from 'react';
import MannequinPreview from '../components/MannequinPreview';
import PlaceholderNotice from '../components/PlaceholderNotice';
import { ROUTES, useDanceSession } from '../context/DanceSessionContext';
import { PLACEHOLDER_FEEDBACK_SCENARIOS } from '../data/placeholderDance';
import './PracticePage.css';

export default function PracticePage() {
  const {
    steps,
    setCurrentStepIndex,
    isMirrored,
    figureAngle,
    setFigureAngle,
    allStepsCompleted,
    setPracticeCompleted,
    navigate,
  } = useDanceSession();

  const liveVideoRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  const [cameraState, setCameraState] = useState('idle'); // idle | requesting | ready | denied
  const [cameraError, setCameraError] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState('');
  const [hasSampleTake, setHasSampleTake] = useState(false);

  const [submittedFeedback, setSubmittedFeedback] = useState(null);
  const [scenarioIndex, setScenarioIndex] = useState(0);

  // Stop active camera stream on unmount
  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
      }
    };
  }, [recordedUrl]);

  const handleEnableCamera = async () => {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState('denied');
      setCameraError('Camera access is not available in this browser environment.');
      return;
    }

    setCameraState('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      mediaStreamRef.current = stream;
      setCameraState('ready');
      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = stream;
      }
    } catch {
      setCameraState('denied');
      setCameraError(
        'Camera permission was declined or no camera was detected. You can enable camera access in browser settings or preview the Phase 1 practice flow below.'
      );
    }
  };

  useEffect(() => {
    if (cameraState === 'ready' && liveVideoRef.current && mediaStreamRef.current) {
      liveVideoRef.current.srcObject = mediaStreamRef.current;
    }
  }, [cameraState]);

  const handleStartRecording = () => {
    if (!mediaStreamRef.current || typeof MediaRecorder === 'undefined') return;
    setRecordedUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    setHasSampleTake(false);
    setSubmittedFeedback(null);
    recordedChunksRef.current = [];

    const recorder = new MediaRecorder(mediaStreamRef.current);
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        recordedChunksRef.current.push(e.data);
      }
    };
    recorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setRecordedUrl(url);
      setIsRecording(false);
    };

    mediaRecorderRef.current = recorder;
    recorder.start();
    setIsRecording(true);
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleSimulateSampleTake = () => {
    setRecordedUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });
    setHasSampleTake(true);
    setSubmittedFeedback(null);
  };

  const handleSubmitForAnalysis = () => {
    const scenario = PLACEHOLDER_FEEDBACK_SCENARIOS[scenarioIndex];
    setSubmittedFeedback(scenario);
    setPracticeCompleted(true);
  };

  const handleSelectScenario = (idx) => {
    setScenarioIndex(idx);
    if (submittedFeedback) {
      setSubmittedFeedback(PLACEHOLDER_FEEDBACK_SCENARIOS[idx]);
    }
  };

  const handleReviewStep = (stepNumber) => {
    const idx = Math.max(0, Math.min(steps.length - 1, stepNumber - 1));
    setCurrentStepIndex(idx);
    navigate(ROUTES.LEARN);
  };

  const activeReferenceStep = submittedFeedback
    ? steps[Math.max(0, submittedFeedback.stepNumber - 1)] || steps[0]
    : steps[0];

  const canSubmit = Boolean(recordedUrl || hasSampleTake);

  return (
    <section className="practice-page" aria-labelledby="practice-heading">
      <div className="studio-topbar">
        <button
          type="button"
          className="btn btn-studio-secondary btn-sm"
          onClick={() => navigate(ROUTES.LEARN)}
        >
          Back to step learning
        </button>

        {allStepsCompleted && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate(ROUTES.ROUTINE)}
          >
            Watch complete routine
          </button>
        )}
      </div>

      <div className="practice-header">
        <h1 id="practice-heading" className="practice-title">
          Practice &amp; Recording Mode
        </h1>
        <p className="practice-subtitle">
          Record your run-through to compare posture, timing, and limb placement against the
          reference figure.
        </p>
      </div>

      <div className="practice-grid">
        {/* Camera / Recording Pane */}
        <div className="studio-panel">
          <div className="practice-pane-header">
            <span className="step-header__count">Your Camera</span>
            {isRecording && <span className="recording-badge">Recording</span>}
          </div>

          <div className="camera-frame">
            {recordedUrl ? (
              <video
                src={recordedUrl}
                controls
                playsInline
                className="camera-frame__video"
              />
            ) : cameraState === 'ready' ? (
              <video
                ref={liveVideoRef}
                autoPlay
                muted
                playsInline
                className="camera-frame__video camera-frame__video--mirror"
              />
            ) : hasSampleTake ? (
              <div className="camera-placeholder-state">
                <p className="camera-placeholder-state__title">Sample Practice Take Ready</p>
                <p className="camera-placeholder-state__desc">
                  Using a Phase 1 sample recording placeholder so you can inspect the submission
                  and feedback interface without a webcam.
                </p>
              </div>
            ) : (
              <div className="camera-placeholder-state">
                <p className="camera-placeholder-state__title">Camera Preview Off</p>
                <p className="camera-placeholder-state__desc">
                  Allow camera access to preview yourself and record your routine. Recordings stay
                  in your session unless submitted for comparison.
                </p>
                {cameraError && (
                  <p className="camera-error" role="alert">
                    {cameraError}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="camera-controls">
            {cameraState !== 'ready' && (
              <button
                type="button"
                className="btn btn-studio-sage"
                onClick={handleEnableCamera}
                disabled={cameraState === 'requesting'}
              >
                {cameraState === 'requesting' ? 'Requesting camera...' : 'Enable camera'}
              </button>
            )}

            {cameraState === 'ready' && !isRecording && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleStartRecording}
              >
                {recordedUrl ? 'Record again' : 'Start recording'}
              </button>
            )}

            {isRecording && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleStopRecording}
              >
                Stop recording
              </button>
            )}

            {!recordedUrl && !isRecording && (
              <button
                type="button"
                className="btn btn-studio-secondary"
                onClick={handleSimulateSampleTake}
              >
                Use sample take (Phase 1 preview)
              </button>
            )}

            <button
              type="button"
              className="btn btn-primary"
              disabled={!canSubmit || isRecording}
              onClick={handleSubmitForAnalysis}
            >
              Submit for analysis
            </button>
          </div>
        </div>

        {/* Reference Figure + Visual Feedback Pane */}
        <div className="practice-reference-col">
          <MannequinPreview
            posePreset={activeReferenceStep.posePreset}
            motionKeyframes={activeReferenceStep.motionKeyframes}
            stepProgress={0.85}
            angle={figureAngle}
            onAngleChange={setFigureAngle}
            isMirrored={isMirrored}
            highlightJoint={submittedFeedback?.highlightJoint || null}
            caption={
              submittedFeedback?.highlightJoint
                ? `Highlighting ${submittedFeedback.highlightJoint.replace('-', ' ')} for Step ${
                    submittedFeedback.stepNumber
                  }`
                : 'Reference posture view · Drag to rotate 360°'
            }
          />

          {submittedFeedback ? (
            <div className="feedback-card" aria-live="polite">
              <div className="feedback-card__header">
                <span className="step-header__count">Sample Practice Feedback (Phase 1)</span>
                <div className="scenario-tabs" role="group" aria-label="Sample feedback examples">
                  {PLACEHOLDER_FEEDBACK_SCENARIOS.map((sc, idx) => (
                    <button
                      key={sc.id}
                      type="button"
                      className={`scenario-tab ${scenarioIndex === idx ? 'is-active' : ''}`}
                      onClick={() => handleSelectScenario(idx)}
                    >
                      Example {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <p className="feedback-card__summary">{submittedFeedback.summary}</p>

              <ul className="feedback-list">
                {submittedFeedback.details.map((item) => (
                  <li key={item.label} className="feedback-list__item">
                    <strong>{item.label}:</strong> {item.note}
                  </li>
                ))}
              </ul>

              <div className="feedback-card__actions">
                <button
                  type="button"
                  className="btn btn-studio-secondary btn-sm"
                  onClick={() => handleReviewStep(submittedFeedback.stepNumber)}
                >
                  Revise Step {submittedFeedback.stepNumber}
                </button>
              </div>
            </div>
          ) : (
            <div className="feedback-card feedback-card--idle">
              <p className="feedback-card__idle-text">
                Once you record or select a sample take and click{' '}
                <strong>Submit for analysis</strong>, movement feedback and joint highlights will
                appear here.
              </p>
              <PlaceholderNotice
                tone="studio"
                label="Phase 1 UI"
                detail="Camera recording works in-browser; real pose comparison & scoring are added in Phase 5."
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
