import * as THREE from 'three';

const DEG = Math.PI / 180;

// Rich 3D choreography poses anchored to each step preset & interpolated with motionKeyframes
const STEP_POSES_3D = {
  opening: {
    start: {
      rootYaw: 0,
      pelvisX: 0,
      pelvisY: 0.89,
      spineZ: 0,
      spineX: 0.03,
      lShoulderX: 0.08,
      lShoulderZ: 0.14,
      lElbowX: -0.22,
      rShoulderX: 0.08,
      rShoulderZ: -0.14,
      rElbowX: -0.22,
      lHipX: -0.06,
      lHipZ: 0.04,
      lKneeX: 0.12,
      rHipX: -0.06,
      rHipZ: -0.04,
      rKneeX: 0.12,
    },
    mid: {
      rootYaw: 0.06,
      pelvisX: 0.07,
      pelvisY: 0.87,
      spineZ: -0.06,
      spineX: 0.04,
      lShoulderX: 0.12,
      lShoulderZ: 0.24,
      lElbowX: -0.32,
      rShoulderX: 0.1,
      rShoulderZ: -0.28,
      rElbowX: -0.28,
      lHipX: -0.1,
      lHipZ: -0.03,
      lKneeX: 0.22,
      rHipX: -0.04,
      rHipZ: -0.24,
      rKneeX: 0.08,
    },
    end: {
      rootYaw: 0.04,
      pelvisX: 0.05,
      pelvisY: 0.88,
      spineZ: -0.04,
      spineX: 0.03,
      lShoulderX: 0.1,
      lShoulderZ: 0.2,
      lElbowX: -0.28,
      rShoulderX: 0.08,
      rShoulderZ: -0.22,
      rElbowX: -0.24,
      lHipX: -0.08,
      lHipZ: -0.02,
      lKneeX: 0.16,
      rHipX: -0.04,
      rHipZ: -0.18,
      rKneeX: 0.06,
    },
  },
  'cross-sweep': {
    start: {
      rootYaw: 0.04,
      pelvisX: 0.05,
      pelvisY: 0.88,
      spineZ: -0.04,
      spineX: 0.03,
      lShoulderX: 0.1,
      lShoulderZ: 0.2,
      lElbowX: -0.28,
      rShoulderX: 0.08,
      rShoulderZ: -0.22,
      rElbowX: -0.24,
      lHipX: -0.08,
      lHipZ: -0.02,
      lKneeX: 0.16,
      rHipX: -0.04,
      rHipZ: -0.18,
      rKneeX: 0.06,
    },
    mid: {
      rootYaw: 0.18,
      pelvisX: 0.01,
      pelvisY: 0.86,
      spineZ: 0.06,
      spineX: 0.06,
      lShoulderX: 0.18,
      lShoulderZ: 0.34,
      lElbowX: -0.45,
      rShoulderX: -0.78,
      rShoulderZ: -0.68,
      rElbowX: -0.35,
      lHipX: -0.08,
      lHipZ: 0.04,
      lKneeX: 0.2,
      rHipX: -0.44,
      rHipZ: 0.26,
      rKneeX: 0.38,
    },
    end: {
      rootYaw: 0.24,
      pelvisX: -0.02,
      pelvisY: 0.86,
      spineZ: 0.08,
      spineX: 0.05,
      lShoulderX: 0.2,
      lShoulderZ: 0.38,
      lElbowX: -0.48,
      rShoulderX: -0.62,
      rShoulderZ: -1.18,
      rElbowX: -0.28,
      lHipX: -0.06,
      lHipZ: 0.04,
      lKneeX: 0.18,
      rHipX: -0.36,
      rHipZ: 0.32,
      rKneeX: 0.3,
    },
  },
  'pivot-reach': {
    start: {
      rootYaw: 0.24,
      pelvisX: -0.02,
      pelvisY: 0.86,
      spineZ: 0.08,
      spineX: 0.05,
      lShoulderX: 0.2,
      lShoulderZ: 0.38,
      lElbowX: -0.48,
      rShoulderX: -0.62,
      rShoulderZ: -1.18,
      rElbowX: -0.28,
      lHipX: -0.06,
      lHipZ: 0.04,
      lKneeX: 0.18,
      rHipX: -0.36,
      rHipZ: 0.32,
      rKneeX: 0.3,
    },
    mid: {
      rootYaw: -0.62,
      pelvisX: 0,
      pelvisY: 0.89,
      spineZ: -0.07,
      spineX: -0.02,
      lShoulderX: -0.45,
      lShoulderZ: 1.85,
      lElbowX: -0.24,
      rShoulderX: 0.15,
      rShoulderZ: -0.32,
      rElbowX: -1.15,
      lHipX: -0.1,
      lHipZ: 0.06,
      lKneeX: 0.18,
      rHipX: 0.08,
      rHipZ: -0.08,
      rKneeX: 0.14,
    },
    end: {
      rootYaw: -1.18,
      pelvisX: 0,
      pelvisY: 0.9,
      spineZ: -0.1,
      spineX: -0.04,
      lShoulderX: -0.34,
      lShoulderZ: 2.38,
      lElbowX: -0.16,
      rShoulderX: 0.18,
      rShoulderZ: -0.36,
      rElbowX: -1.28,
      lHipX: -0.06,
      lHipZ: 0.05,
      lKneeX: 0.12,
      rHipX: 0.06,
      rHipZ: -0.06,
      rKneeX: 0.1,
    },
  },
  'low-extension': {
    start: {
      rootYaw: -1.18,
      pelvisX: 0,
      pelvisY: 0.9,
      spineZ: -0.1,
      spineX: -0.04,
      lShoulderX: -0.34,
      lShoulderZ: 2.38,
      lElbowX: -0.16,
      rShoulderX: 0.18,
      rShoulderZ: -0.36,
      rElbowX: -1.28,
      lHipX: -0.06,
      lHipZ: 0.05,
      lKneeX: 0.12,
      rHipX: 0.06,
      rHipZ: -0.06,
      rKneeX: 0.1,
    },
    mid: {
      rootYaw: -0.36,
      pelvisX: 0.06,
      pelvisY: 0.77,
      spineZ: 0.06,
      spineX: 0.14,
      lShoulderX: 0.1,
      lShoulderZ: 0.56,
      lElbowX: -0.42,
      rShoulderX: 0.1,
      rShoulderZ: -0.62,
      rElbowX: -0.42,
      lHipX: -0.48,
      lHipZ: 0.08,
      lKneeX: 0.86,
      rHipX: -0.2,
      rHipZ: -0.42,
      rKneeX: 0.22,
    },
    end: {
      rootYaw: -0.16,
      pelvisX: 0.09,
      pelvisY: 0.75,
      spineZ: 0.08,
      spineX: 0.12,
      lShoulderX: 0.12,
      lShoulderZ: 0.74,
      lElbowX: -0.36,
      rShoulderX: 0.12,
      rShoulderZ: -0.84,
      rElbowX: -0.36,
      lHipX: -0.52,
      lHipZ: 0.08,
      lKneeX: 0.94,
      rHipX: -0.14,
      rHipZ: -0.58,
      rKneeX: 0.12,
    },
  },
  'finish-hold': {
    start: {
      rootYaw: -0.16,
      pelvisX: 0.09,
      pelvisY: 0.75,
      spineZ: 0.08,
      spineX: 0.12,
      lShoulderX: 0.12,
      lShoulderZ: 0.74,
      lElbowX: -0.36,
      rShoulderX: 0.12,
      rShoulderZ: -0.84,
      rElbowX: -0.36,
      lHipX: -0.52,
      lHipZ: 0.08,
      lKneeX: 0.94,
      rHipX: -0.14,
      rHipZ: -0.58,
      rKneeX: 0.12,
    },
    mid: {
      rootYaw: -0.05,
      pelvisX: 0.03,
      pelvisY: 0.84,
      spineZ: 0.03,
      spineX: 0.05,
      lShoulderX: 0.1,
      lShoulderZ: 0.36,
      lElbowX: -0.28,
      rShoulderX: 0.1,
      rShoulderZ: -0.36,
      rElbowX: -0.28,
      lHipX: -0.2,
      lHipZ: 0.04,
      lKneeX: 0.36,
      rHipX: -0.12,
      rHipZ: -0.18,
      rKneeX: 0.18,
    },
    end: {
      rootYaw: 0,
      pelvisX: 0,
      pelvisY: 0.89,
      spineZ: 0,
      spineX: 0.02,
      lShoulderX: 0.06,
      lShoulderZ: 0.16,
      lElbowX: -0.2,
      rShoulderX: 0.06,
      rShoulderZ: -0.16,
      rElbowX: -0.2,
      lHipX: -0.04,
      lHipZ: 0.02,
      lKneeX: 0.08,
      rHipX: -0.04,
      rHipZ: -0.02,
      rKneeX: 0.08,
    },
  },
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothStep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/**
 * Computes interpolated 3D pose and applies subtle motionKeyframes influence + mirroring.
 */
export function applyMannequinPose(rig, {
  posePreset = 'opening',
  motionKeyframes = null,
  stepProgress = 0.5,
  isMirrored = false,
  highlightJoint = null,
}) {
  if (!rig) return;

  const track = STEP_POSES_3D[posePreset] || STEP_POSES_3D.opening;
  const progress = typeof stepProgress === 'number' ? Math.max(0, Math.min(1, stepProgress)) : 0.5;

  const from = progress <= 0.5 ? track.start : track.mid;
  const to = progress <= 0.5 ? track.mid : track.end;
  const localT = smoothStep(progress <= 0.5 ? progress * 2 : (progress - 0.5) * 2);

  const pose = {};
  for (const key of Object.keys(from)) {
    pose[key] = lerp(from[key], to[key], localT);
  }

  // Blend slight keyframe accent if motionKeyframes was customized
  if (motionKeyframes) {
    const kfFrom = progress <= 0.5 ? motionKeyframes.start : motionKeyframes.mid;
    const kfTo = progress <= 0.5 ? motionKeyframes.mid : motionKeyframes.end;
    if (kfFrom && kfTo) {
      const torsoAccent = lerp(kfFrom.torsoRotate || 0, kfTo.torsoRotate || 0, localT) * DEG * 0.25;
      pose.spineZ += torsoAccent * 0.15;
    }
  }

  // Apply bilateral X-plane reflection cleanly when Mirror is enabled
  // (swaps left/right limb targets and negates yaw/roll/X-translation)
  const sign = isMirrored ? -1 : 1;
  const lShoulderX = isMirrored ? pose.rShoulderX : pose.lShoulderX;
  const rShoulderX = isMirrored ? pose.lShoulderX : pose.rShoulderX;
  const lShoulderZ = isMirrored ? -pose.rShoulderZ : pose.lShoulderZ;
  const rShoulderZ = isMirrored ? -pose.lShoulderZ : pose.rShoulderZ;
  const lElbowX = isMirrored ? pose.rElbowX : pose.lElbowX;
  const rElbowX = isMirrored ? pose.lElbowX : pose.rElbowX;

  const lHipX = isMirrored ? pose.rHipX : pose.lHipX;
  const rHipX = isMirrored ? pose.lHipX : pose.rHipX;
  const lHipZ = isMirrored ? -pose.rHipZ : pose.lHipZ;
  const rHipZ = isMirrored ? -pose.lHipZ : pose.rHipZ;
  const lKneeX = isMirrored ? pose.rKneeX : pose.lKneeX;
  const rKneeX = isMirrored ? pose.lKneeX : pose.rKneeX;

  rig.root.rotation.y = pose.rootYaw * sign;
  rig.pelvis.position.set(pose.pelvisX * sign, pose.pelvisY, 0);
  rig.spine.rotation.set(pose.spineX, 0, pose.spineZ * sign);

  rig.leftShoulder.rotation.set(lShoulderX, 0, lShoulderZ);
  rig.leftElbow.rotation.set(lElbowX, 0, 0);

  rig.rightShoulder.rotation.set(rShoulderX, 0, rShoulderZ);
  rig.rightElbow.rotation.set(rElbowX, 0, 0);

  rig.leftHip.rotation.set(lHipX, 0, lHipZ);
  rig.leftKnee.rotation.set(lKneeX, 0, 0);

  rig.rightHip.rotation.set(rHipX, 0, rHipZ);
  rig.rightKnee.rotation.set(rKneeX, 0, 0);

  // Update visual joint highlights (for Page 4 feedback)
  const effectiveHighlight =
    isMirrored && highlightJoint === 'left-arm'
      ? 'right-arm'
      : isMirrored && highlightJoint === 'right-arm'
      ? 'left-arm'
      : highlightJoint;

  const baseColor = new THREE.Color('#C83E35');
  const jointColor = new THREE.Color('#E6D5C3');
  const highlightColor = new THREE.Color('#F29CB0');
  const highlightEmissive = new THREE.Color('#A94F70');
  const zeroEmissive = new THREE.Color('#000000');

  for (const [region, meshes] of Object.entries(rig.highlightTargets)) {
    const isActive = effectiveHighlight === region;
    for (const mesh of meshes) {
      const mat = mesh.material;
      if (!mat) continue;
      const isJoint = mesh.geometry?.type === 'SphereGeometry' && mesh.geometry.parameters?.radius < 0.06;
      if (isActive) {
        mat.color.copy(highlightColor);
        mat.emissive.copy(highlightEmissive);
        mat.emissiveIntensity = 0.45;
      } else {
        mat.color.copy(isJoint ? jointColor : baseColor);
        mat.emissive.copy(zeroEmissive);
        mat.emissiveIntensity = 0;
      }
    }
  }
}
