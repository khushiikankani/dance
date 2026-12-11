/**
 * Phase 1 Placeholder Dance Data
 *
 * IMPORTANT: No AI video processing or pose extraction happens in Phase 1.
 * These steps, difficulty notes, and practice feedback examples are structured
 * placeholders demonstrating how the 5-page Unrehearsed workflow behaves until
 * MediaPipe pose extraction & motion retargeting are integrated in Phases 3-4.
 */

export const SPEED_OPTIONS = [0.25, 0.5, 1, 2];

export const EXPERIENCE_LEVELS = [
  {
    id: 'beginner',
    label: 'Beginner',
    summary: 'Smaller, clearly separated actions with basic posture guidance.',
    detail:
      'Breaks transitions into slower, approachable counts with clear hand, foot, and torso positioning cues.',
    defaultSpeed: 0.5,
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    summary: 'Moderate detail grouping connected phrases and rhythm transitions.',
    detail:
      'Balances limb alignment cues with flow between steps so you can focus on coordination and timing.',
    defaultSpeed: 1,
  },
  {
    id: 'advanced',
    label: 'Advanced',
    summary: 'Preserves full choreography phrasing, speed, and nuanced accents.',
    detail:
      'Keeps complex transitions intact without oversimplification, highlighting subtle weight shifts and angles.',
    defaultSpeed: 1,
  },
];

export const PLACEHOLDER_STEPS = [
  {
    id: 'step-1',
    number: 1,
    title: 'Grounded Opening & Weight Shift',
    startSec: 0,
    endSec: 4,
    durationSec: 4,
    posePreset: 'opening',
    focusJoint: 'hips',
    guidance: {
      beginner:
        'Stand with feet hip-width apart, knees soft. Shift your weight gently onto your left foot while keeping your chest lifted and shoulders relaxed.',
      intermediate:
        'Settle into your left hip on count 1 while extending the right toe lightly to the side for balance.',
      advanced:
        'Sharp weight transfer into the left hip with an immediate counter-rib isolation and clean toe-tap release.',
    },
  },
  {
    id: 'step-2',
    number: 2,
    title: 'Cross-Step & Arm Sweep',
    startSec: 4,
    endSec: 8,
    durationSec: 4,
    posePreset: 'cross-sweep',
    focusJoint: 'right-arm',
    guidance: {
      beginner:
        'Step your right foot across in front of your left. At the same time, raise your right arm in a smooth arc to shoulder height.',
      intermediate:
        'Cross right over left on the downbeat and sweep the right arm across your midline, keeping the elbow soft.',
      advanced:
        'Syncopated cross-step with a fluid shoulder-led sweep; keep the pelvis level through the directional change.',
    },
  },
  {
    id: 'step-3',
    number: 3,
    title: 'Quarter Pivot & Raised Reach',
    startSec: 8,
    endSec: 12,
    durationSec: 4,
    posePreset: 'pivot-reach',
    focusJoint: 'left-arm',
    guidance: {
      beginner:
        'Pivot slowly a quarter-turn toward the right on the balls of your feet. Lift your left arm upward while keeping your right hand near your waist.',
      intermediate:
        'Execute a clean quarter pivot off the front ball of the foot, lengthening the left arm on count 3.',
      advanced:
        'Snappy quarter-turn whip initiated from the core with high diagonal arm extension and controlled deceleration.',
    },
  },
  {
    id: 'step-4',
    number: 4,
    title: 'Low Drop & Side Extension',
    startSec: 12,
    endSec: 16,
    durationSec: 4,
    posePreset: 'low-extension',
    focusJoint: 'knees',
    guidance: {
      beginner:
        'Bend both knees slightly into a comfortable stance and extend your right leg out to the side, tapping the floor lightly.',
      intermediate:
        'Drop smoothly into the supporting knee as the right leg extends laterally; keep your torso upright.',
      advanced:
        'Deep plié control on the supporting leg paired with an accented lateral reach and quick recoil.',
    },
  },
  {
    id: 'step-5',
    number: 5,
    title: 'Gather Turn & Clean Finish',
    startSec: 16,
    endSec: 20,
    durationSec: 4,
    posePreset: 'finish-hold',
    focusJoint: 'shoulders',
    guidance: {
      beginner:
        'Bring your feet back together calmly, turn forward to face the center, and lower both arms cleanly to your sides.',
      intermediate:
        'Draw the extended foot into center to close the phrase, squaring shoulders forward for a clean finish hold.',
      advanced:
        'Snap the closing foot in on the final beat, locking shoulders and chin cleanly into the ending silhouette.',
    },
  },
];

export const PLACEHOLDER_FEEDBACK_SCENARIOS = [
  {
    id: 'slight-arm-adjustment',
    stepNumber: 3,
    highlightJoint: 'left-arm',
    summary: 'You did so well! Your arm positioning in Step 3 could be improved slightly.',
    details: [
      { label: 'Timing & Rhythm', note: 'Consistent pacing across all five steps.' },
      { label: 'Leg & Footwork', note: 'Balanced weight shifts and clean pivots.' },
      {
        label: 'Adjustment Cue',
        note: 'Raise your left elbow slightly higher during the Step 3 reach to match the reference line.',
      },
    ],
  },
  {
    id: 'foot-placement',
    stepNumber: 2,
    highlightJoint: 'right-foot',
    summary: 'Good effort! Try adjusting your foot placement in Step 2.',
    details: [
      { label: 'Upper Body Posture', note: 'Shoulders remained relaxed and aligned.' },
      { label: 'Coordination', note: 'Arm sweep followed the step cleanly.' },
      {
        label: 'Adjustment Cue',
        note: 'Place your right foot slightly further across on Step 2 so your pivot has room to turn.',
      },
    ],
  },
  {
    id: 'accurate',
    stepNumber: 1,
    highlightJoint: null,
    summary: "You did so well! We're proud of you.",
    details: [
      { label: 'Alignment', note: 'Arm lines, posture, and leg placement matched the routine.' },
      { label: 'Timing', note: 'Transitions stayed synchronized with the phrase.' },
    ],
  },
];
