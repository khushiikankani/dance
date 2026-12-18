import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { applyMannequinPose } from './mannequin/applyMannequinPose';
import { createMannequinRig } from './mannequin/createMannequinRig';
import './MannequinPreview.css';

function getAngleLabel(angle) {
  const norm = ((angle % 360) + 360) % 360;
  if (norm >= 315 || norm < 45) return `Front · ${norm}°`;
  if (norm >= 45 && norm < 135) return `Side · ${norm}°`;
  if (norm >= 135 && norm < 225) return `Back · ${norm}°`;
  return `Side · ${norm}°`;
}

function normalizeDeg(rad) {
  const deg = Math.round(((rad * 180) / Math.PI) % 360);
  return ((deg % 360) + 360) % 360;
}

export default function MannequinPreview({
  posePreset = 'opening',
  motionKeyframes = null,
  stepProgress = 0.5,
  angle = 0,
  onAngleChange,
  isMirrored = false,
  isPlaying = false,
  playbackSpeed = 1,
  highlightJoint = null,
  caption = 'Drag or swipe to rotate 360°',
}) {
  const mountRef = useRef(null);
  const rigRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const isSyncingFromControlsRef = useRef(false);
  const onAngleChangeRef = useRef(onAngleChange);

  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    onAngleChangeRef.current = onAngleChange;
  }, [onAngleChange]);

  const normAngle = ((angle % 360) + 360) % 360;

  // Initialize Three.js WebGL scene, lighting, studio floor, 3D mannequin & OrbitControls
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    let animationFrameId = 0;
    let resizeObserver;

    try {
      const width = container.clientWidth || 420;
      const height = container.clientHeight || 380;

      const scene = new THREE.Scene();
      sceneRef.current = scene;

      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
      camera.position.set(0, 1.32, 3.35);
      cameraRef.current = camera;

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      rendererRef.current = renderer;

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Studio Lighting (Warm key + cool-sage rim + soft hemisphere fill)
      const hemiLight = new THREE.HemisphereLight('#F8F2E8', '#24211F', 1.15);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight('#FFF3E6', 1.85);
      keyLight.position.set(2.4, 3.8, 3.2);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 12;
      keyLight.shadow.camera.left = -1.6;
      keyLight.shadow.camera.right = 1.6;
      keyLight.shadow.camera.top = 2.2;
      keyLight.shadow.camera.bottom = -1.6;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#E5A6B5', 0.85);
      rimLight.position.set(-2.5, 2.2, -2.6);
      scene.add(rimLight);

      // Studio floor disc + subtle orbital guide ring
      const floorGeo = new THREE.CircleGeometry(1.15, 48);
      const floorMat = new THREE.MeshStandardMaterial({
        color: '#201D1B',
        roughness: 0.92,
        metalness: 0.05,
      });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.receiveShadow = true;
      scene.add(floorMesh);

      const ringGeo = new THREE.RingGeometry(0.84, 0.865, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: '#E5A6B5',
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = 0.002;
      scene.add(ringMesh);

      // Neutral 3D Dance Mannequin
      const rig = createMannequinRig();
      rigRef.current = rig;
      scene.add(rig.root);

      // Apply initial pose immediately
      applyMannequinPose(rig, {
        posePreset,
        motionKeyframes,
        stepProgress,
        isMirrored,
        highlightJoint,
      });

      // 360° OrbitControls (desktop mouse + mobile touch)
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 0.92, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = false;
      controls.minDistance = 2.3;
      controls.maxDistance = 4.9;
      controls.minPolarAngle = 0.45;
      controls.maxPolarAngle = Math.PI * 0.52;
      controls.update();
      controlsRef.current = controls;

      const handleControlsChange = () => {
        if (!onAngleChangeRef.current) return;
        const currentDeg = normalizeDeg(controls.getAzimuthalAngle());
        isSyncingFromControlsRef.current = true;
        onAngleChangeRef.current(currentDeg);
        requestAnimationFrame(() => {
          isSyncingFromControlsRef.current = false;
        });
      };

      controls.addEventListener('change', handleControlsChange);

      const handleResize = () => {
        if (!container || !rendererRef.current || !cameraRef.current) return;
        const nextW = container.clientWidth || 420;
        const nextH = container.clientHeight || 380;
        cameraRef.current.aspect = nextW / nextH;
        cameraRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(nextW, nextH);
      };

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(container);
      } else {
        window.addEventListener('resize', handleResize);
      }

      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(animationFrameId);
        controls.removeEventListener('change', handleControlsChange);
        controls.dispose();
        if (resizeObserver) {
          resizeObserver.disconnect();
        } else {
          window.removeEventListener('resize', handleResize);
        }
        floorGeo.dispose();
        floorMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        rig.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      setWebglError(true);
      return undefined;
    }
  }, []);

  // Update mannequin pose immediately whenever choreography props change
  useEffect(() => {
    if (!rigRef.current) return;
    applyMannequinPose(rigRef.current, {
      posePreset,
      motionKeyframes,
      stepProgress,
      isMirrored,
      highlightJoint,
    });
  }, [posePreset, motionKeyframes, stepProgress, isMirrored, highlightJoint]);

  // Sync camera azimuth when user clicks Front / Side L / Back / Side R presets
  useEffect(() => {
    if (isSyncingFromControlsRef.current) return;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    const currentDeg = normalizeDeg(controls.getAzimuthalAngle());
    const diff = Math.abs(((normAngle - currentDeg + 540) % 360) - 180);
    if (diff < 2) return;

    const offset = camera.position.clone().sub(controls.target);
    const radius = offset.length() || 3.35;
    const polar = Math.acos(Math.max(-1, Math.min(1, offset.y / radius)));
    const azimuth = (normAngle * Math.PI) / 180;

    camera.position.set(
      controls.target.x + radius * Math.sin(polar) * Math.sin(azimuth),
      controls.target.y + radius * Math.cos(polar),
      controls.target.z + radius * Math.sin(polar) * Math.cos(azimuth)
    );
    controls.update();
  }, [normAngle]);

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
          {isPlaying && (
            <span className="mannequin-stage__speed-pill">{playbackSpeed}x</span>
          )}
        </div>

        <div className="direction-indicator direction-indicator--right">
          <span className="direction-indicator__label">RIGHT</span>
          <span className="direction-indicator__sub">Your right</span>
        </div>
      </div>

      {/* 3D WebGL Canvas Stage */}
      <div
        className="mannequin-stage__canvas"
        role="img"
        aria-label={`Interactive 3D neutral dance mannequin in ${posePreset} pose at ${normAngle} degrees${
          isMirrored ? ', mirrored' : ''
        }`}
      >
        {webglError ? (
          <div className="mannequin-webgl-fallback">
            <p className="mannequin-webgl-fallback__title">3D Preview Unavailable</p>
            <p className="mannequin-webgl-fallback__desc">
              WebGL hardware rendering could not initialize in this browser context. Please enable
              WebGL or try a modern browser to view the 3D mannequin.
            </p>
          </div>
        ) : (
          <div ref={mountRef} className="mannequin-webgl-mount" />
        )}

        <div className="mannequin-stage__hint">
          <span>{caption}</span>
          <span className="mannequin-stage__placeholder-tag">
            Three.js 3D Mannequin · Placeholder choreography
          </span>
        </div>
      </div>

      {/* Quick Viewing Angle Presets */}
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
                Math.abs(((normAngle - preset.deg + 540) % 360) - 180) < 20 ? 'is-active' : ''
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
