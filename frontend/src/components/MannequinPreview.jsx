import { useRef, useState } from 'react';
import './MannequinPreview.css';

const POSE_TRANSFORMS = {
  opening: {
    torsoRotate: -4,
    leftArmRotate: 14,
    rightArmRotate: -16,
    leftLegRotate: 4,
    rightLegRotate: -10,
  },
  'cross-sweep': {
    torsoRotate: 6,
    leftArmRotate: 22,
    rightArmRotate: -74,
    leftLegRotate: -6,
    rightLegRotate: 18,
  },
  'pivot-reach': {
    torsoRotate: -8,
    leftArmRotate: -136,
    rightArmRotate: 24,
    leftLegRotate: 10,
    rightLegRotate: -14,
  },
  'low-extension': {
    torsoRotate: 5,
    leftArmRotate: 42,
    rightArmRotate: -46,
    leftLegRotate: 16,
    rightLegRotate: -36,
  },
  'finish-hold': {
    torsoRotate: 0,
    leftArmRotate: 10,
    rightArmRotate: -10,
    leftLegRotate: 2,
    rightLegRotate: -2,
  },
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function interpolatePose(motionKeyframes, progress, fallbackPreset) {
  if (!motionKeyframes || typeof progress !== 'number') {
    return POSE_TRANSFORMS[fallbackPreset] || POSE_TRANSFORMS.opening;
  }

  const clamped = Math.max(0, Math.min(1, progress));
  const { start, mid, end } = motionKeyframes;

  const from = clamped <= 0.5 ? start : mid;
  const to = clamped <= 0.5 ? mid : end;
  const localT = clamped <= 0.5 ? clamped * 2 : (clamped - 0.5) * 2;

  return {
    torsoRotate: lerp(from.torsoRotate, to.torsoRotate, localT),
    leftArmRotate: lerp(from.leftArmRotate, to.leftArmRotate, localT),
    rightArmRotate: lerp(from.rightArmRotate, to.rightArmRotate, localT),
    leftLegRotate: lerp(from.leftLegRotate, to.leftLegRotate, localT),
    rightLegRotate: lerp(from.rightLegRotate, to.rightLegRotate, localT),
  };
}

function getAngleLabel(angle) {
  const norm = ((angle % 360) + 360) % 360;
  if (norm >= 315 || norm < 45) return `Front · ${norm}°`;
  if (norm >= 45 && norm < 135) return `Side · ${norm}°`;
  if (norm >= 135 && norm < 225) return `Back · ${norm}°`;
  return `Side · ${norm}°`;
}

export default function MannequinPreview({
  posePreset = 'opening',
  motionKeyframes = null,
  stepProgress = null,
  angle = 0,
  onAngleChange,
  isMirrored = false,
  isPlaying = false,
  playbackSpeed = 1,
  highlightJoint = null,
  caption = 'Drag to rotate figure 360°',
}) {
  const dragStartRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const pose = interpolatePose(motionKeyframes, stepProgress, posePreset);
  const normAngle = ((angle % 360) + 360) % 360;
  const radians = (normAngle * Math.PI) / 180;
  const cosine = Math.cos(radians);
  const depthScaleX = Math.max(0.42, Math.abs(cosine));
  const isBackView = normAngle > 90 && normAngle < 270;

  const handlePointerDown = (e) => {
    if (!onAngleChange) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, initialAngle: angle };
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!dragStartRef.current || !onAngleChange) return;
    const deltaX = e.clientX - dragStartRef.current.x;
    const nextAngle = (((dragStartRef.current.initialAngle + deltaX * 0.8) % 360) + 360) % 360;
    onAngleChange(Math.round(nextAngle));
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
    setIsDragging(false);
  };

  const mirrorScale = isMirrored ? -1 : 1;
  const pulseDuration = `${Math.max(0.6, 1.8 / playbackSpeed)}s`;

  return (
    <div className="mannequin-stage">
      {/* Perspective-consistent Learner LEFT / RIGHT indicators */}
      <div className="mannequin-stage__top-bar" aria-label="Learner perspective direction indicators">
        <div className="direction-indicator direction-indicator--left">
          <span className="direction-indicator__label">LEFT</span>
          <span className="direction-indicator__sub">Your left</span>
        </div>

        <div className="mannequin-stage__meta">
          <span className="mannequin-stage__angle-pill">{getAngleLabel(normAngle)}</span>
          {isMirrored && <span className="mannequin-stage__mirror-pill">Mirrored</span>}
        </div>

        <div className="direction-indicator direction-indicator--right">
          <span className="direction-indicator__label">RIGHT</span>
          <span className="direction-indicator__sub">Your right</span>
        </div>
      </div>

      {/* Interactive 360° Drag Surface */}
      <div
        className={`mannequin-stage__canvas ${isDragging ? 'is-dragging' : ''} ${
          isPlaying ? 'is-playing' : ''
        }`}
        style={{ '--pulse-duration': pulseDuration }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="img"
        aria-label={`Neutral dance figure preview in ${posePreset} pose at ${normAngle} degrees${
          isMirrored ? ', mirrored' : ''
        }`}
      >
        <div className="mannequin-stage__floor-ring" aria-hidden="true">
          <span
            className="mannequin-stage__orbit-marker"
            style={{
              transform: `rotate(${normAngle}deg) translateY(-28px)`,
            }}
          />
        </div>

        <div
          className="mannequin-figure-wrap"
          style={{
            transform: `scaleX(${mirrorScale * depthScaleX})`,
          }}
        >
          <svg
            viewBox="0 0 220 320"
            className={`mannequin-svg ${isBackView ? 'is-back-view' : ''}`}
            aria-hidden="true"
          >
            <g
              className="mannequin-limb"
              style={{
                transform: `rotate(${pose.torsoRotate}deg)`,
                transformOrigin: '110px 175px',
              }}
            >
              <ellipse cx="110" cy="48" rx="18" ry="22" className="mannequin-fill" />
              <rect x="103" y="67" width="14" height="14" rx="6" className="mannequin-fill" />

              <path
                d="M78 86 C78 79, 142 79, 142 86 L133 166 C132 175, 88 175, 87 166 Z"
                className={`mannequin-fill ${
                  highlightJoint === 'shoulders' || highlightJoint === 'hips' ? 'is-highlighted' : ''
                }`}
              />
              <path d="M110 86 L110 164" className="mannequin-seam" />

              {/* Left Arm */}
              <g
                className="mannequin-limb"
                style={{
                  transform: `rotate(${pose.leftArmRotate}deg)`,
                  transformOrigin: '78px 90px',
                }}
              >
                <path
                  d="M78 86 C68 88, 61 124, 59 156 C58 164, 68 166, 72 157 L83 98 Z"
                  className={`mannequin-fill ${
                    highlightJoint === 'left-arm' ? 'is-highlighted' : ''
                  }`}
                />
                <circle
                  cx="65"
                  cy="158"
                  r="7"
                  className={`mannequin-joint ${
                    highlightJoint === 'left-arm' ? 'is-highlighted-ring' : ''
                  }`}
                />
              </g>

              {/* Right Arm */}
              <g
                className="mannequin-limb"
                style={{
                  transform: `rotate(${pose.rightArmRotate}deg)`,
                  transformOrigin: '142px 90px',
                }}
              >
                <path
                  d="M142 86 C152 88, 159 124, 161 156 C162 164, 152 166, 148 157 L137 98 Z"
                  className={`mannequin-fill ${
                    highlightJoint === 'right-arm' ? 'is-highlighted' : ''
                  }`}
                />
                <circle
                  cx="155"
                  cy="158"
                  r="7"
                  className={`mannequin-joint ${
                    highlightJoint === 'right-arm' ? 'is-highlighted-ring' : ''
                  }`}
                />
              </g>
            </g>

            {/* Left Leg */}
            <g
              className="mannequin-limb"
              style={{
                transform: `rotate(${pose.leftLegRotate}deg)`,
                transformOrigin: '95px 170px',
              }}
            >
              <path
                d="M87 168 L107 168 L102 282 C101 290, 88 290, 87 282 Z"
                className={`mannequin-fill ${highlightJoint === 'knees' ? 'is-highlighted' : ''}`}
              />
              <ellipse cx="93" cy="288" rx="11" ry="6" className="mannequin-fill" />
            </g>

            {/* Right Leg */}
            <g
              className="mannequin-limb"
              style={{
                transform: `rotate(${pose.rightLegRotate}deg)`,
                transformOrigin: '125px 170px',
              }}
            >
              <path
                d="M113 168 L133 168 L133 282 C133 290, 119 290, 118 282 Z"
                className={`mannequin-fill ${
                  highlightJoint === 'knees' || highlightJoint === 'right-foot'
                    ? 'is-highlighted'
                    : ''
                }`}
              />
              <ellipse
                cx="127"
                cy="288"
                rx="11"
                ry="6"
                className={`mannequin-fill ${
                  highlightJoint === 'right-foot' ? 'is-highlighted' : ''
                }`}
              />
            </g>
          </svg>
        </div>

        <div className="mannequin-stage__hint">
          <span>{caption}</span>
          <span className="mannequin-stage__placeholder-tag">
            Phase 2 figure preview · 3D Three.js model in Phase 3
          </span>
        </div>
      </div>

      {onAngleChange && (
        <div className="mannequin-stage__angles" role="group" aria-label="Quick viewing angles">
          {[
            { label: 'Front', deg: 0 },
            { label: 'Side L', deg: 90 },
            { label: 'Back', deg: 180 },
            { label: 'Side R', deg: 270 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={`mannequin-angle-btn ${
                Math.abs(normAngle - preset.deg) < 20 ? 'is-active' : ''
              }`}
              onClick={() => onAngleChange(preset.deg)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
