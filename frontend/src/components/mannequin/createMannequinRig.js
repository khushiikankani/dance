import * as THREE from 'three';

/**
 * Creates a neutral, faceless, anatomically clear 3D dance mannequin rig.
 * Coordinate convention (neutral pose):
 * - Figure stands on y = 0 and faces +Z.
 * - Figure's anatomical LEFT is +X; anatomical RIGHT is -X.
 */
export function createMannequinRig() {
  const root = new THREE.Group();
  root.name = 'mannequinRoot';

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C83E35'),
    roughness: 0.56,
    metalness: 0.05,
  });

  const jointMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E6D5C3'),
    roughness: 0.45,
    metalness: 0.08,
  });

  const seamMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#9E2D26'),
    roughness: 0.68,
    metalness: 0.04,
  });

  // Track mesh groups per body region for Phase 4/5 visual highlighting
  const highlightTargets = {
    hips: [],
    shoulders: [],
    'left-arm': [],
    'right-arm': [],
    knees: [],
    'right-foot': [],
  };

  const makeBodyMesh = (geometry, region = null, mat = bodyMaterial) => {
    const meshMat = mat.clone();
    const mesh = new THREE.Mesh(geometry, meshMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (region && highlightTargets[region]) {
      highlightTargets[region].push(mesh);
    }
    return mesh;
  };

  // Pelvis root (y = 0.89 places feet cleanly on floor y = 0)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.89, 0);
  root.add(pelvis);

  const pelvisMesh = makeBodyMesh(
    new THREE.CylinderGeometry(0.112, 0.102, 0.15, 22),
    'hips'
  );
  pelvisMesh.scale.set(1.12, 1, 0.76);
  pelvis.add(pelvisMesh);

  // Spine & Upper Torso
  const spine = new THREE.Group();
  spine.position.set(0, 0.075, 0);
  pelvis.add(spine);

  const torsoMesh = makeBodyMesh(
    new THREE.CylinderGeometry(0.142, 0.102, 0.36, 22),
    'shoulders'
  );
  torsoMesh.position.set(0, 0.19, 0);
  torsoMesh.scale.set(1.06, 1, 0.72);
  spine.add(torsoMesh);

  // Subtle dorsal seam on back (-Z) so front vs. back orientation is unmistakable
  const dorsalSeam = makeBodyMesh(
    new THREE.CapsuleGeometry(0.012, 0.28, 6, 10),
    null,
    seamMaterial
  );
  dorsalSeam.position.set(0, 0.2, -0.095);
  spine.add(dorsalSeam);

  // Chest / Shoulder Bridge
  const chest = new THREE.Group();
  chest.position.set(0, 0.38, 0);
  spine.add(chest);

  const shoulderBridge = makeBodyMesh(
    new THREE.CapsuleGeometry(0.052, 0.25, 8, 16),
    'shoulders'
  );
  shoulderBridge.rotation.z = Math.PI / 2;
  chest.add(shoulderBridge);

  // Neck & Smooth Faceless Head
  const neck = new THREE.Group();
  neck.position.set(0, 0.05, 0);
  chest.add(neck);

  const neckMesh = makeBodyMesh(new THREE.CylinderGeometry(0.042, 0.048, 0.09, 16));
  neckMesh.position.set(0, 0.04, 0);
  neck.add(neckMesh);

  const headMesh = makeBodyMesh(new THREE.SphereGeometry(0.105, 24, 20));
  headMesh.scale.set(0.88, 1.12, 0.94);
  headMesh.position.set(0, 0.175, 0.01);
  neck.add(headMesh);

  // Arm builder (+1 = anatomical Left/+X, -1 = anatomical Right/-X)
  const buildArm = (sideSign, regionKey) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.19, 0.0, 0);
    chest.add(shoulder);

    const shoulderJoint = makeBodyMesh(
      new THREE.SphereGeometry(0.046, 16, 14),
      regionKey,
      jointMaterial
    );
    shoulder.add(shoulderJoint);

    const upperArm = makeBodyMesh(
      new THREE.CapsuleGeometry(0.04, 0.2, 8, 14),
      regionKey
    );
    upperArm.position.set(0, -0.135, 0);
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.275, 0);
    shoulder.add(elbow);

    const elbowJoint = makeBodyMesh(
      new THREE.SphereGeometry(0.038, 16, 14),
      regionKey,
      jointMaterial
    );
    elbow.add(elbowJoint);

    const forearm = makeBodyMesh(
      new THREE.CapsuleGeometry(0.033, 0.19, 8, 14),
      regionKey
    );
    forearm.position.set(0, -0.13, 0);
    elbow.add(forearm);

    const hand = makeBodyMesh(
      new THREE.SphereGeometry(0.036, 14, 12),
      regionKey
    );
    hand.scale.set(0.72, 1.25, 0.58);
    hand.position.set(0, -0.265, 0.008);
    elbow.add(hand);

    return { shoulder, elbow };
  };

  const leftArm = buildArm(1, 'left-arm');
  const rightArm = buildArm(-1, 'right-arm');

  // Leg builder (+1 = anatomical Left/+X, -1 = anatomical Right/-X)
  const buildLeg = (sideSign, footRegionKey) => {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.095, -0.04, 0);
    pelvis.add(hip);

    const hipJoint = makeBodyMesh(
      new THREE.SphereGeometry(0.048, 16, 14),
      'hips',
      jointMaterial
    );
    hip.add(hipJoint);

    const thigh = makeBodyMesh(new THREE.CapsuleGeometry(0.056, 0.29, 8, 16));
    thigh.position.set(0, -0.19, 0);
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.39, 0);
    hip.add(knee);

    const kneeJoint = makeBodyMesh(
      new THREE.SphereGeometry(0.044, 16, 14),
      'knees',
      jointMaterial
    );
    knee.add(kneeJoint);

    const shin = makeBodyMesh(
      new THREE.CapsuleGeometry(0.042, 0.29, 8, 16),
      'knees'
    );
    shin.position.set(0, -0.19, 0);
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.39, 0);
    knee.add(ankle);

    const ankleJoint = makeBodyMesh(
      new THREE.SphereGeometry(0.035, 14, 12),
      footRegionKey,
      jointMaterial
    );
    ankle.add(ankleJoint);

    // Forward-pointing foot (+Z) so facing direction is always clear
    const foot = makeBodyMesh(
      new THREE.CapsuleGeometry(0.033, 0.11, 8, 14),
      footRegionKey
    );
    foot.rotation.x = Math.PI / 2;
    foot.scale.set(1.05, 1, 0.72);
    foot.position.set(0, -0.028, 0.052);
    ankle.add(foot);

    return { hip, knee, ankle };
  };

  const leftLeg = buildLeg(1, null);
  const rightLeg = buildLeg(-1, 'right-foot');

  // Collect all disposable geometries/materials
  const dispose = () => {
    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      }
    });
    bodyMaterial.dispose();
    jointMaterial.dispose();
    seamMaterial.dispose();
  };

  return {
    root,
    pelvis,
    spine,
    chest,
    neck,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    leftAnkle: leftLeg.ankle,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    rightAnkle: rightLeg.ankle,
    highlightTargets,
    dispose,
  };
}
