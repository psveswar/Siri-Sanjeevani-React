import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  RotateCw,
  Pause,
  Play,
  RefreshCw,
  Scan,
  Sun,
  Compass,
  Move3d,
} from 'lucide-react';

const REGION_META = {
  cervical: {
    id: 'cervical',
    catId: 'neck',
    range: 'C1 – C7',
    en: 'Cervical (Neck)',
    te: 'మెడ వెన్ను (C1–C7)',
    color: '#0284c7',
    xrayColor: '#38bdf8',
    descEn: 'Supports head & neck nerves. Common: Cervical spondylosis & disc nerve pain.',
    descTe: 'మెడ మరియు తల నరాలకు ఆధారం. సమస్యలు: స్పాండిలోసిస్ & డిస్క్ నొప్పి.',
    targetY: 2.85,
  },
  thoracic: {
    id: 'thoracic',
    catId: 'shoulder',
    range: 'T1 – T12',
    en: 'Thoracic (Upper Back)',
    te: 'పై వీపు & భుజం (T1–T12)',
    color: '#2563eb',
    xrayColor: '#60a5fa',
    descEn: 'Anchors ribcage & upper back. Common: Scapular pain & posture strain.',
    descTe: 'పక్కటెముకలు మరియు పై వీపుకు ఆధారం. భుజం & కండరాల నొప్పి.',
    targetY: 0.7,
  },
  lumbar: {
    id: 'lumbar',
    catId: 'back',
    range: 'L1 – L5',
    en: 'Lumbar (Lower Back)',
    te: 'నడుము & సయాటికా (L1–L5)',
    color: '#0f766e',
    xrayColor: '#2dd4bf',
    descEn: 'Primary load-bearing spine. Common: Sciatica, disc bulge & facet joint pain.',
    descTe: 'ప్రధాన బరువు మోసే భాగం. సయాటికా, డిస్క్ & ఫెసెట్ నొప్పి.',
    targetY: -1.75,
  },
  sacral: {
    id: 'sacral',
    catId: 'back',
    range: 'S1 – Coccyx',
    en: 'Sacrum & Tailbone',
    te: 'సాక్రం & మూలభాగం',
    color: '#d97706',
    xrayColor: '#fbbf24',
    descEn: 'Connects spine to pelvis. Common: SI joint & coccyx/tailbone pain.',
    descTe: 'వెన్నెముకను తుంటి ఎముకతో కలుపుతుంది. SI జాయింట్ & కాకిక్స్ నొప్పి.',
    targetY: -3.25,
  },
};

const CAT_TO_REGION = {
  neck: 'cervical',
  headache: 'cervical',
  shoulder: 'thoracic',
  back: 'lumbar',
};

// Natural human sagittal S-curve (lateral Z offset based on Y height)
function spineCurveZ(y) {
  // Top y ~ +3.65 (C1), Bottom y ~ -3.55 (Coccyx)
  const t = (3.65 - y) / 7.2; // 0 at top -> 1 at bottom
  // Cervical lordosis (+Z forward), Thoracic kyphosis (-Z back), Lumbar lordosis (+Z forward), Sacral kyphosis (-Z back)
  return (
    Math.sin(t * Math.PI * 2.15 + 0.1) * 0.34 -
    Math.pow(Math.max(0, t - 0.72), 1.6) * 2.1 +
    0.08
  );
}

// Create rounded kidney-shaped vertebral body geometry
function createVertebraBodyGeometry(width, depth, height, bevel = 0.045) {
  const shape = new THREE.Shape();
  const hw = width * 0.5;
  const hd = depth * 0.5;
  // Kidney shape: gently convex front, slightly indented posterior border
  shape.moveTo(-hw * 0.58, hd * 0.85);
  shape.bezierCurveTo(-hw * 1.15, hd * 0.45, -hw * 1.12, -hd * 0.58, -hw * 0.42, -hd * 0.82);
  shape.bezierCurveTo(-hw * 0.14, -hd * 0.62, hw * 0.14, -hd * 0.62, hw * 0.42, -hd * 0.82);
  shape.bezierCurveTo(hw * 1.12, -hd * 0.58, hw * 1.15, hd * 0.45, hw * 0.58, hd * 0.85);
  shape.bezierCurveTo(hw * 0.2, hd * 1.05, -hw * 0.2, hd * 1.05, -hw * 0.58, hd * 0.85);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.9,
    bevelSegments: 3,
    curveSegments: 20,
  });
  geo.rotateX(Math.PI / 2);
  geo.translate(0, height * 0.5, 0);
  return geo;
}

function buildVertebraMesh(spec, boneMat, regionKey, label) {
  const group = new THREE.Group();
  const { w, d, h, spinousLen, spinousTilt, transSpan, hasRibStubs } = spec;

  // Vertebral body
  const bodyGeo = createVertebraBodyGeometry(w, d, h, Math.min(0.045, h * 0.2));
  const body = new THREE.Mesh(bodyGeo, boneMat);
  body.castShadow = true;
  body.receiveShadow = true;
  body.userData = { regionKey, label };
  group.add(body);

  // Subtle top & bottom endplate rim rings for anatomical realism
  const rimGeo = new THREE.TorusGeometry(w * 0.42, h * 0.08, 8, 24);
  rimGeo.rotateX(Math.PI / 2);
  const topRim = new THREE.Mesh(rimGeo, boneMat);
  topRim.scale.set(1.08, 1, d / w);
  topRim.position.set(0, h * 0.5, 0);
  topRim.userData = { regionKey, label };
  group.add(topRim);

  // Left & right pedicles connecting body to posterior arch
  const pedGeo = new THREE.CylinderGeometry(h * 0.24, h * 0.24, d * 0.52, 10);
  pedGeo.rotateX(Math.PI / 2);
  [-1, 1].forEach((side) => {
    const ped = new THREE.Mesh(pedGeo, boneMat);
    ped.position.set(side * w * 0.28, h * 0.14, -d * 0.44);
    ped.rotation.y = side * 0.22;
    ped.userData = { regionKey, label };
    group.add(ped);
  });

  // Posterior vertebral arch (lamina collar)
  const archGeo = new THREE.TorusGeometry(w * 0.27, h * 0.2, 10, 18, Math.PI * 1.15);
  archGeo.rotateX(Math.PI / 2);
  archGeo.rotateZ(-Math.PI * 0.075);
  const arch = new THREE.Mesh(archGeo, boneMat);
  arch.position.set(0, h * 0.1, -d * 0.55);
  arch.rotation.y = Math.PI;
  arch.userData = { regionKey, label };
  group.add(arch);

  // Spinous process (angled backward fin)
  const spGeo = new THREE.BoxGeometry(Math.max(0.08, w * 0.15), h * 0.46, spinousLen);
  const spinous = new THREE.Mesh(spGeo, boneMat);
  spinous.position.set(
    0,
    -Math.sin(spinousTilt) * spinousLen * 0.42,
    -d * 0.72 - Math.cos(spinousTilt) * spinousLen * 0.45
  );
  spinous.rotation.x = spinousTilt;
  spinous.castShadow = true;
  spinous.userData = { regionKey, label };
  group.add(spinous);

  // Rounded tip of spinous process
  const tipGeo = new THREE.SphereGeometry(Math.max(0.055, h * 0.26), 10, 10);
  const tip = new THREE.Mesh(tipGeo, boneMat);
  tip.scale.set(0.95, 1.1, 0.85);
  tip.position.set(
    0,
    -Math.sin(spinousTilt) * spinousLen * 0.85,
    -d * 0.72 - Math.cos(spinousTilt) * spinousLen * 0.9
  );
  tip.userData = { regionKey, label };
  group.add(tip);

  // Left & Right Transverse processes
  const trGeo = new THREE.CylinderGeometry(h * 0.16, h * 0.22, transSpan, 10);
  trGeo.rotateZ(Math.PI / 2);
  [-1, 1].forEach((side) => {
    const tr = new THREE.Mesh(trGeo, boneMat);
    tr.position.set(side * (w * 0.34 + transSpan * 0.38), h * 0.14, -d * 0.5);
    tr.rotation.y = side * -0.32;
    tr.rotation.z = side * (regionKey === 'thoracic' ? 0.15 : 0.04);
    tr.userData = { regionKey, label };
    group.add(tr);

    // Small rounded tip on transverse process
    const trTip = new THREE.Mesh(new THREE.SphereGeometry(h * 0.18, 8, 8), boneMat);
    trTip.position.set(
      side * (w * 0.34 + transSpan * 0.8),
      h * 0.14 + (regionKey === 'thoracic' ? 0.04 : 0),
      -d * 0.62
    );
    trTip.userData = { regionKey, label };
    group.add(trTip);
  });

  // Superior & Inferior articular facet bumps
  const facetGeo = new THREE.SphereGeometry(h * 0.19, 8, 8);
  [-1, 1].forEach((side) => {
    const sup = new THREE.Mesh(facetGeo, boneMat);
    sup.scale.set(0.85, 1.35, 0.8);
    sup.position.set(side * w * 0.3, h * 0.42, -d * 0.56);
    sup.userData = { regionKey, label };
    group.add(sup);
  });

  // Delicate thoracic rib stubs for instant visual torso recognition
  if (hasRibStubs) {
    const ribArcLen = spec.ribArc || 0.72;
    [-1, 1].forEach((side) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * w * 0.46, 0, -d * 0.44),
        new THREE.Vector3(side * (w * 0.68 + ribArcLen * 0.48), -0.06, -d * 0.56),
        new THREE.Vector3(side * (w * 0.72 + ribArcLen * 0.72), -0.18, 0.02),
        new THREE.Vector3(side * (w * 0.54 + ribArcLen * 0.58), -0.26, 0.42),
      ]);
      const ribGeo = new THREE.TubeGeometry(curve, 14, 0.036, 7, false);
      const rib = new THREE.Mesh(ribGeo, boneMat);
      rib.userData = { regionKey, label, isRib: true };
      group.add(rib);
    });
  }

  return group;
}

export default function Spine3DViewer({
  activeCat = 'back',
  onSelectCategory,
  lang = 'en',
  heightClass = 'h-[430px] sm:h-[490px]',
  showRegionCard = true,
  compact = false,
}) {
  const containerRef = useRef(null);
  const [selectedRegion, setSelectedRegion] = useState(CAT_TO_REGION[activeCat] || 'lumbar');
  const [xrayMode, setXrayMode] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [hoveredInfo, setHoveredInfo] = useState(null);
  const [webglError, setWebglError] = useState(false);

  const selectedRegionRef = useRef(selectedRegion);
  const xrayModeRef = useRef(xrayMode);
  const autoRotateRef = useRef(autoRotate);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const cameraAnimRef = useRef(null);
  const materialsRef = useRef({
    bones: {},
    discs: {},
    nerves: {},
    ribMat: null,
    pelvisMat: null,
    cordMat: null,
  });

  useEffect(() => {
    const mapped = CAT_TO_REGION[activeCat];
    if (mapped) setSelectedRegion(mapped);
  }, [activeCat]);

  useEffect(() => {
    selectedRegionRef.current = selectedRegion;
  }, [selectedRegion]);

  useEffect(() => {
    xrayModeRef.current = xrayMode;
  }, [xrayMode]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Helper to smoothly animate camera to preset angle around the spine
  const animateCameraTo = useCallback((azimuthDeg, polarDeg = 83, radius = 11.4, targetY = -0.1) => {
    if (!cameraRef.current || !controlsRef.current) return;
    const az = THREE.MathUtils.degToRad(azimuthDeg);
    const pol = THREE.MathUtils.degToRad(polarDeg);
    const endPos = new THREE.Vector3(
      radius * Math.sin(pol) * Math.sin(az),
      targetY + radius * Math.cos(pol),
      radius * Math.sin(pol) * Math.cos(az)
    );
    cameraAnimRef.current = {
      startPos: cameraRef.current.position.clone(),
      endPos,
      startTarget: controlsRef.current.target.clone(),
      endTarget: new THREE.Vector3(0, targetY, 0),
      startTime: performance.now(),
      duration: 620,
    };
  }, []);

  const handlePresetView = (preset) => {
    setAutoRotate(false);
    if (preset === 'front') animateCameraTo(0, 84, 11.4, -0.1);
    if (preset === 'side') animateCameraTo(90, 84, 11.2, -0.1);
    if (preset === 'back') animateCameraTo(180, 84, 11.4, -0.1);
    if (preset === 'reset') {
      animateCameraTo(28, 82, 11.6, -0.1);
      setAutoRotate(true);
    }
  };

  const handleRegionClick = (regionKey) => {
    setSelectedRegion(regionKey);
    const meta = REGION_META[regionKey];
    if (onSelectCategory && meta?.catId) {
      onSelectCategory(meta.catId);
    }
    setAutoRotate(false);
    animateCameraTo(regionKey === 'sacral' ? 160 : 42, 82, compact ? 9.6 : 8.6, meta.targetY * 0.48);
  };

  // Update materials whenever selected region or X-Ray mode toggles
  useEffect(() => {
    const mats = materialsRef.current;
    const isXray = xrayMode;
    Object.keys(REGION_META).forEach((key) => {
      const isActive = selectedRegion === key;
      const boneMat = mats.bones[key];
      const discMat = mats.discs[key];
      const nerveMat = mats.nerves[key];
      const activeHex = isXray ? REGION_META[key].xrayColor : REGION_META[key].color;

      if (boneMat) {
        if (isXray) {
          boneMat.color.set(isActive ? activeHex : '#bae6fd');
          boneMat.emissive.set(isActive ? activeHex : '#0c4a6e');
          boneMat.emissiveIntensity = isActive ? 0.55 : 0.25;
          boneMat.roughness = 0.28;
          boneMat.metalness = 0.1;
          boneMat.transparent = true;
          boneMat.opacity = isActive ? 0.92 : 0.58;
        } else {
          boneMat.color.set(isActive ? '#f7f2e7' : '#e6dfd0');
          boneMat.emissive.set(isActive ? activeHex : '#000000');
          boneMat.emissiveIntensity = isActive ? 0.16 : 0;
          boneMat.roughness = 0.52;
          boneMat.metalness = 0.04;
          boneMat.transparent = false;
          boneMat.opacity = 1;
        }
        boneMat.needsUpdate = true;
      }
      if (discMat) {
        discMat.color.set(isActive ? activeHex : isXray ? '#0ea5e9' : '#6495c4');
        discMat.emissive.set(isActive ? activeHex : '#0c4a6e');
        discMat.emissiveIntensity = isActive ? (isXray ? 0.9 : 0.42) : isXray ? 0.2 : 0.06;
        discMat.opacity = isActive ? 0.95 : isXray ? 0.65 : 0.78;
        discMat.needsUpdate = true;
      }
      if (nerveMat) {
        nerveMat.color.set(isActive ? (isXray ? '#fef08a' : '#f59e0b') : isXray ? '#38bdf8' : '#0f766e');
        nerveMat.emissive.set(isActive ? '#f59e0b' : isXray ? '#0284c7' : '#0f766e');
        nerveMat.emissiveIntensity = isActive ? 0.85 : isXray ? 0.35 : 0.12;
        nerveMat.needsUpdate = true;
      }
    });

    if (mats.ribMat) {
      mats.ribMat.color.set(isXray ? '#7dd3fc' : '#dfd7c7');
      mats.ribMat.emissive.set(isXray ? '#0369a1' : '#000000');
      mats.ribMat.emissiveIntensity = isXray ? 0.2 : 0;
      mats.ribMat.opacity = isXray ? 0.26 : 0.32;
      mats.ribMat.needsUpdate = true;
    }

    if (mats.pelvisMat) {
      mats.pelvisMat.color.set(isXray ? '#7dd3fc' : '#e2dacb');
      mats.pelvisMat.emissive.set(isXray ? '#075985' : '#000000');
      mats.pelvisMat.emissiveIntensity = isXray ? 0.22 : 0;
      mats.pelvisMat.opacity = isXray ? 0.28 : 0.28;
      mats.pelvisMat.needsUpdate = true;
    }

    if (mats.cordMat) {
      mats.cordMat.color.set(isXray ? '#67e8f9' : '#0ea5e9');
      mats.cordMat.emissive.set(isXray ? '#06b6d4' : '#0369a1');
      mats.cordMat.emissiveIntensity = isXray ? 0.6 : 0.18;
      mats.cordMat.needsUpdate = true;
    }
  }, [selectedRegion, xrayMode]);

  // Main Three.js scene initialization
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setAutoRotate(false);
      autoRotateRef.current = false;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(5.2, 1.35, 10.3);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 4.6;
    controls.maxDistance = 17.5;
    controls.autoRotate = !prefersReduced && autoRotateRef.current;
    controls.autoRotateSpeed = 1.65;
    controls.target.set(0, -0.1, 0);
    controls.update();
    controlsRef.current = controls;

    // Stop auto-rotate smoothly when the user grabs the spine
    const handleControlStart = () => {
      cameraAnimRef.current = null;
    };
    controls.addEventListener('start', handleControlStart);

    // Studio Medical Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xf8fbff, 0x94a3b8, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(6, 9, 8);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.72);
    fillLight.position.set(-7, 3, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 0.65);
    rimLight.position.set(-2, 5, -9);
    scene.add(rimLight);

    // Soft circular floor pedestal ring for 3D grounding
    const ringGeo = new THREE.RingGeometry(1.45, 1.52, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x1d4ed8,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const baseRing = new THREE.Mesh(ringGeo, ringMat);
    baseRing.position.y = -3.95;
    scene.add(baseRing);

    const innerRingGeo = new THREE.RingGeometry(0.95, 0.99, 64);
    innerRingGeo.rotateX(-Math.PI / 2);
    const innerRing = new THREE.Mesh(
      innerRingGeo,
      new THREE.MeshBasicMaterial({
        color: 0x0f766e,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
      })
    );
    innerRing.position.y = -3.95;
    scene.add(innerRing);

    // Spine Master Group
    const spineGroup = new THREE.Group();
    scene.add(spineGroup);

    // Shared region materials
    const bones = {};
    const discs = {};
    const nerves = {};
    Object.keys(REGION_META).forEach((key) => {
      bones[key] = new THREE.MeshStandardMaterial({
        color: '#e6dfd0',
        roughness: 0.52,
        metalness: 0.04,
      });
      discs[key] = new THREE.MeshPhysicalMaterial({
        color: '#6495c4',
        roughness: 0.25,
        metalness: 0.05,
        transparent: true,
        opacity: 0.78,
        clearcoat: 0.6,
      });
      nerves[key] = new THREE.MeshStandardMaterial({
        color: '#0f766e',
        roughness: 0.35,
        metalness: 0.1,
      });
    });

    const ribMat = new THREE.MeshStandardMaterial({
      color: '#dfd7c7',
      roughness: 0.5,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });

    const pelvisMat = new THREE.MeshStandardMaterial({
      color: '#e2dacb',
      roughness: 0.5,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });

    const cordMat = new THREE.MeshStandardMaterial({
      color: '#0ea5e9',
      emissive: '#0369a1',
      emissiveIntensity: 0.18,
      roughness: 0.3,
    });

    materialsRef.current = { bones, discs, nerves, ribMat, pelvisMat, cordMat };

    const raycastTargets = [];
    const cordPoints = [];

    // Build 24 Articulated Vertebrae (C1-C7, T1-T12, L1-L5)
    let cursorY = 3.55;
    const vertebraeData = [];

    // Cervical C1-C7
    for (let i = 1; i <= 7; i++) {
      const t = (i - 1) / 6;
      vertebraeData.push({
        label: `C${i}`,
        regionKey: 'cervical',
        w: 0.5 + t * 0.14,
        d: 0.36 + t * 0.08,
        h: 0.15 + t * 0.03,
        discH: 0.068,
        gap: 0.055,
        spinousLen: 0.2 + t * 0.12,
        spinousTilt: 0.28 + t * 0.1,
        transSpan: 0.18 + t * 0.06,
        hasRibStubs: false,
      });
    }

    // Thoracic T1-T12
    for (let i = 1; i <= 12; i++) {
      const t = (i - 1) / 11;
      const arc = Math.sin(t * Math.PI) * 0.55 + 0.55;
      vertebraeData.push({
        label: `T${i}`,
        regionKey: 'thoracic',
        w: 0.66 + t * 0.24,
        d: 0.46 + t * 0.18,
        h: 0.185 + t * 0.075,
        discH: 0.075 + t * 0.015,
        gap: 0.055,
        spinousLen: 0.32 + Math.sin(t * Math.PI) * 0.14,
        spinousTilt: 0.72 - Math.abs(t - 0.45) * 0.35,
        transSpan: 0.26 + Math.sin(t * Math.PI) * 0.06,
        hasRibStubs: i <= 10,
        ribArc: arc,
      });
    }

    // Lumbar L1-L5
    for (let i = 1; i <= 5; i++) {
      const t = (i - 1) / 4;
      vertebraeData.push({
        label: `L${i}`,
        regionKey: 'lumbar',
        w: 0.94 + t * 0.14,
        d: 0.66 + t * 0.08,
        h: 0.27 + t * 0.02,
        discH: 0.105 + t * 0.015,
        gap: 0.065,
        spinousLen: 0.34,
        spinousTilt: 0.08 + t * 0.06,
        transSpan: 0.32 + (i === 3 ? 0.08 : 0),
        hasRibStubs: false,
      });
    }

    vertebraeData.forEach((v, idx) => {
      const y = cursorY;
      const z = spineCurveZ(y);
      const nextY = y - (v.h + v.discH + v.gap);
      const nextZ = spineCurveZ(nextY);
      const slopeAngle = Math.atan2(nextZ - z, Math.abs(nextY - y));

      const vert = buildVertebraMesh(v, bones[v.regionKey], v.regionKey, `${v.label} • ${REGION_META[v.regionKey].en}`);
      vert.position.set(0, y, z);
      vert.rotation.x = -slopeAngle * 0.52;
      spineGroup.add(vert);

      // Register bone parts for raycasting & swap ribs to softer translucent material
      vert.traverse((child) => {
        if (child.isMesh) {
          if (child.userData.isRib) {
            child.material = ribMat;
            child.castShadow = false;
          } else {
            raycastTargets.push(child);
          }
        }
      });

      // Spinal cord anchor inside posterior canal
      cordPoints.push(new THREE.Vector3(0, y, z - v.d * 0.52));

      // Intervertebral disc + paired radiating nerve roots
      if (idx < vertebraeData.length - 1) {
        const discY = y - v.h * 0.5 - v.discH * 0.5 - v.gap * 0.5;
        const discZ = spineCurveZ(discY);
        const discGeo = createVertebraBodyGeometry(v.w * 0.96, v.d * 0.95, v.discH, 0.025);
        const disc = new THREE.Mesh(discGeo, discs[v.regionKey]);
        disc.position.set(0, discY, discZ);
        disc.rotation.x = -slopeAngle * 0.52;
        disc.userData = {
          regionKey: v.regionKey,
          label: `${v.label} Disc • ${REGION_META[v.regionKey].en}`,
        };
        spineGroup.add(disc);
        raycastTargets.push(disc);

        // Paired exiting nerve root fibers
        const nLen = v.regionKey === 'lumbar' ? 0.62 : v.regionKey === 'cervical' ? 0.36 : 0.44;
        const nDrop = v.regionKey === 'lumbar' ? 0.36 : 0.14;
        [-1, 1].forEach((side) => {
          const nCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.06, discY + 0.02, discZ - v.d * 0.48),
            new THREE.Vector3(side * (v.w * 0.42), discY - nDrop * 0.35, discZ - v.d * 0.34),
            new THREE.Vector3(side * (v.w * 0.42 + nLen * 0.55), discY - nDrop, discZ - v.d * 0.12),
          ]);
          const nGeo = new THREE.TubeGeometry(nCurve, 10, 0.017, 6, false);
          const nMesh = new THREE.Mesh(nGeo, nerves[v.regionKey]);
          spineGroup.add(nMesh);
        });
      }

      cursorY = nextY;
    });

    // Sacrum (triangular fused curved shield S1–S5)
    const sacrumY = cursorY - 0.18;
    const sacrumZ = spineCurveZ(sacrumY);
    const sacrumShape = new THREE.Shape();
    sacrumShape.moveTo(-0.56, 0.42);
    sacrumShape.quadraticCurveTo(0, 0.56, 0.56, 0.42);
    sacrumShape.quadraticCurveTo(0.46, -0.1, 0.22, -0.45);
    sacrumShape.quadraticCurveTo(0, -0.62, -0.22, -0.45);
    sacrumShape.quadraticCurveTo(-0.46, -0.1, -0.56, 0.42);
    const sacrumGeo = new THREE.ExtrudeGeometry(sacrumShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    sacrumGeo.translate(0, 0, -0.14);
    const sacrum = new THREE.Mesh(sacrumGeo, bones.sacral);
    sacrum.position.set(0, sacrumY, sacrumZ - 0.16);
    sacrum.rotation.x = 0.28;
    sacrum.userData = { regionKey: 'sacral', label: 'Sacrum (S1–S5) • SI Joint Region' };
    spineGroup.add(sacrum);
    raycastTargets.push(sacrum);

    // Subtle sacral foramina dots
    const holeMat = new THREE.MeshBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.35 });
    [-0.19, 0.19].forEach((hx) => {
      [0.14, -0.06, -0.25].forEach((hy) => {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), holeMat);
        dot.position.set(hx, hy, 0.16);
        sacrum.add(dot);
      });
    });

    // Coccyx (Tailbone)
    const coccyxGeo = new THREE.ConeGeometry(0.14, 0.34, 10);
    coccyxGeo.rotateX(Math.PI);
    const coccyx = new THREE.Mesh(coccyxGeo, bones.sacral);
    coccyx.position.set(0, sacrumY - 0.62, sacrumZ - 0.28);
    coccyx.rotation.x = -0.35;
    coccyx.userData = { regionKey: 'sacral', label: 'Coccyx • Tailbone' };
    spineGroup.add(coccyx);
    raycastTargets.push(coccyx);

    // Translucent pelvic iliac wing hints for SI joint context
    [-1, 1].forEach((side) => {
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 0.22);
      wingShape.bezierCurveTo(side * 0.55, 0.62, side * 1.15, 0.48, side * 1.25, -0.02);
      wingShape.bezierCurveTo(side * 1.18, -0.5, side * 0.72, -0.78, side * 0.28, -0.72);
      wingShape.quadraticCurveTo(side * 0.05, -0.35, 0, 0.22);
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      });
      const wing = new THREE.Mesh(wingGeo, pelvisMat);
      wing.position.set(side * 0.46, sacrumY + 0.08, sacrumZ - 0.16);
      wing.rotation.y = side * -0.45;
      spineGroup.add(wing);
    });

    // Central Spinal Cord tube
    const cordCurve = new THREE.CatmullRomCurve3(cordPoints);
    const cordGeo = new THREE.TubeGeometry(cordCurve, 64, 0.06, 10, false);
    const cordMesh = new THREE.Mesh(cordGeo, cordMat);
    spineGroup.add(cordMesh);

    // Center the entire spine vertically around Y = 0
    const bbox = new THREE.Box3().setFromObject(spineGroup);
    const center = new THREE.Vector3();
    bbox.getCenter(center);
    spineGroup.position.y -= center.y;

    // Trigger initial material styling for selectedRegion & xrayMode
    const applyInitialStyles = () => {
      const isXray = xrayModeRef.current;
      Object.keys(REGION_META).forEach((key) => {
        const isActive = selectedRegionRef.current === key;
        const activeHex = isXray ? REGION_META[key].xrayColor : REGION_META[key].color;
        bones[key].emissive.set(isActive ? activeHex : '#000000');
        bones[key].emissiveIntensity = isActive ? 0.16 : 0;
        bones[key].color.set(isActive ? '#f7f2e7' : '#e6dfd0');
        discs[key].color.set(isActive ? activeHex : '#6495c4');
        discs[key].emissive.set(isActive ? activeHex : '#0c4a6e');
        discs[key].emissiveIntensity = isActive ? 0.42 : 0.06;
        nerves[key].color.set(isActive ? '#f59e0b' : '#0f766e');
        nerves[key].emissive.set(isActive ? '#f59e0b' : '#0f766e');
        nerves[key].emissiveIntensity = isActive ? 0.85 : 0.12;
      });
    };
    applyInitialStyles();

    // Pointer hover / click raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getIntersections = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObjects(raycastTargets, false);
    };

    const handlePointerMove = (e) => {
      const hits = getIntersections(e);
      if (hits.length > 0 && hits[0].object.userData?.regionKey) {
        renderer.domElement.style.cursor = 'pointer';
        const rect = container.getBoundingClientRect();
        setHoveredInfo({
          label: hits[0].object.userData.label,
          regionKey: hits[0].object.userData.regionKey,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredInfo(null);
      }
    };

    const handlePointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // Ignore drags
      const hits = getIntersections(e);
      if (hits.length > 0 && hits[0].object.userData?.regionKey) {
        const rk = hits[0].object.userData.regionKey;
        setSelectedRegion(rk);
        if (onSelectCategory && REGION_META[rk]?.catId) {
          onSelectCategory(REGION_META[rk].catId);
        }
      }
    };

    const handlePointerLeave = () => {
      setHoveredInfo(null);
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.style.cursor = 'grab';

    // Responsive ResizeObserver
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(100, entry.contentRect.width);
        const h = Math.max(200, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    // Animation loop
    let rafId;
    let lastDegUpdate = 0;
    const animate = (now) => {
      rafId = requestAnimationFrame(animate);

      // Smooth camera transition if preset button pressed
      const anim = cameraAnimRef.current;
      if (anim) {
        const t = Math.min(1, (now - anim.startTime) / anim.duration);
        const eased = 1 - Math.pow(1 - t, 3);
        camera.position.lerpVectors(anim.startPos, anim.endPos, eased);
        controls.target.lerpVectors(anim.startTarget, anim.endTarget, eased);
        if (t >= 1) cameraAnimRef.current = null;
      }

      controls.update();

      // Update degree readout every ~80ms to avoid React churn
      if (now - lastDegUpdate > 80) {
        const raw = THREE.MathUtils.radToDeg(controls.getAzimuthalAngle());
        const normalized = ((Math.round(raw) % 360) + 360) % 360;
        setRotationDeg(normalized);
        lastDegUpdate = now;
      }

      // Gentle breathing pulse on active region nerve roots
      const activeKey = selectedRegionRef.current;
      if (nerves[activeKey] && !prefersReduced) {
        const pulse = 0.6 + Math.sin(now * 0.0042) * 0.35;
        nerves[activeKey].emissiveIntensity = pulse;
      }

      // Adjust pedestal ring color for X-Ray mode
      ringMat.color.set(xrayModeRef.current ? 0x38bdf8 : 0x1d4ed8);
      ringMat.opacity = xrayModeRef.current ? 0.34 : 0.2;

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
      renderer.dispose();
    };
  }, [compact]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeMeta = REGION_META[selectedRegion] || REGION_META.lumbar;

  if (webglError) {
    return (
      <div className="rounded-2xl border border-clinical-200 bg-clinical-50 p-6 text-center">
        <img
          src="/images/anatomy-back.jpg"
          alt="Human spine anatomical view"
          className="mx-auto max-h-[380px] object-contain rounded-xl"
        />
        <p className="mt-3 text-xs text-clinical-600">
          3D WebGL view is unavailable on this device. Showing anatomical spine reference.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl border overflow-hidden transition-colors duration-500 shadow-lg ${
        xrayMode
          ? 'bg-[#071426] border-sky-500/30 text-white'
          : 'bg-gradient-to-b from-[#f5f8fd] via-[#eaf0f8] to-[#f4f7fc] border-clinical-200 text-clinical-900'
      }`}
    >
      {/* Top Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b transition-colors duration-300 ${
          xrayMode ? 'border-white/10 bg-[#0b1f38]/80' : 'border-clinical-200/80 bg-white/85'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              xrayMode ? 'bg-sky-500/20 text-sky-300' : 'bg-med-900 text-white'
            }`}
          >
            <Move3d className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold tracking-tight truncate">
              {lang === 'en' ? '3D Interactive Spine (360°)' : '3D వెన్నెముక మోడల్ (360°)'}
            </div>
            <div className={`text-[10.5px] truncate ${xrayMode ? 'text-sky-200/75' : 'text-clinical-600'}`}>
              {lang === 'en' ? 'Drag to rotate 360° • Scroll to zoom • Click vertebrae' : '360° తిప్పడానికి డ్రాగ్ చేయండి • ఎముకలపై క్లిక్ చేయండి'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setXrayMode((x) => !x)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${
              xrayMode
                ? 'bg-sky-500/20 border-sky-400/50 text-sky-200 hover:bg-sky-500/30'
                : 'bg-white border-clinical-200 text-clinical-800 hover:border-med-600 hover:text-med-700'
            }`}
            title="Toggle X-Ray C-Arm View"
          >
            {xrayMode ? <Sun className="w-3.5 h-3.5" /> : <Scan className="w-3.5 h-3.5" />}
            <span>{xrayMode ? 'Studio' : 'X-Ray'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((r) => !r)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition ${
              xrayMode
                ? 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                : 'bg-white border-clinical-200 text-clinical-800 hover:border-med-600'
            }`}
            aria-label={autoRotate ? 'Pause 360 rotation' : 'Play 360 rotation'}
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{autoRotate ? 'Pause' : 'Rotate'}</span>
          </button>
        </div>
      </div>

      {/* 3D WebGL Canvas Stage */}
      <div className={`relative w-full ${heightClass} select-none`}>
        <div ref={containerRef} className="w-full h-full touch-none" />

        {/* Subtle radial spotlight behind spine */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 -z-0 ${
            xrayMode
              ? 'bg-[radial-gradient(circle_at_50%_46%,rgba(56,189,248,0.14),transparent_62%)]'
              : 'bg-[radial-gradient(circle_at_50%_46%,rgba(255,255,255,0.6),transparent_64%)]'
          }`}
        />

        {/* Live 360° Angle Compass Badge */}
        <div
          className={`pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold tabular-nums backdrop-blur-md border ${
            xrayMode
              ? 'bg-[#081a30]/80 border-sky-400/30 text-sky-200'
              : 'bg-white/90 border-clinical-200 text-clinical-800 shadow-xs'
          }`}
        >
          <Compass className="w-3.5 h-3.5 text-med-600" />
          <span>{rotationDeg}°</span>
          <span className="opacity-60">/ 360°</span>
        </div>

        {/* Camera Angle Preset Buttons */}
        <div className="absolute bottom-3 inset-x-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div
            className={`pointer-events-auto inline-flex items-center gap-1 p-1 rounded-xl backdrop-blur-md border shadow-sm ${
              xrayMode
                ? 'bg-[#081a30]/85 border-white/15'
                : 'bg-white/92 border-clinical-200'
            }`}
          >
            {[
              { id: 'front', label: lang === 'en' ? 'Front' : 'ముందు' },
              { id: 'side', label: lang === 'en' ? 'Side' : 'పక్క' },
              { id: 'back', label: lang === 'en' ? 'Back' : 'వెన్ను' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePresetView(p.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                  xrayMode
                    ? 'text-sky-100 hover:bg-sky-500/25'
                    : 'text-clinical-700 hover:bg-med-50 hover:text-med-700'
                }`}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handlePresetView('reset')}
              className={`p-1.5 rounded-lg transition ${
                xrayMode
                  ? 'text-sky-200 hover:bg-sky-500/25'
                  : 'text-clinical-600 hover:bg-clinical-100'
              }`}
              title="Reset 3D View"
              aria-label="Reset 3D view"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10.5px] font-semibold backdrop-blur-md border ${
              xrayMode
                ? 'bg-[#081a30]/80 border-white/15 text-sky-200'
                : 'bg-white/88 border-clinical-200 text-clinical-600'
            }`}
          >
            <RotateCw className="w-3 h-3 animate-spin" style={{ animationDuration: '8s', animationPlayState: autoRotate ? 'running' : 'paused' }} />
            <span>{lang === 'en' ? 'Full 360° Orbit' : 'పూర్తి 360° రొటేషన్'}</span>
          </div>
        </div>

        {/* Live 3D Hover Tooltip */}
        {hoveredInfo && (
          <div
            className="pointer-events-none absolute z-30 px-2.5 py-1.5 rounded-lg bg-med-950/95 text-white text-[11px] font-bold shadow-lg border border-white/15 whitespace-nowrap"
            style={{
              left: Math.min(hoveredInfo.x + 14, (containerRef.current?.clientWidth || 320) - 180),
              top: Math.max(10, hoveredInfo.y - 34),
            }}
          >
            {hoveredInfo.label}
          </div>
        )}
      </div>

      {/* Spine Region Selector Chips */}
      <div
        className={`px-3.5 py-3 border-t ${
          xrayMode ? 'border-white/10 bg-[#0b1f38]/70' : 'border-clinical-200/80 bg-white/90'
        }`}
      >
        <div className="grid grid-cols-2 gap-1.5">
          {Object.values(REGION_META).map((reg) => {
            const isSelected = selectedRegion === reg.id;
            return (
              <button
                key={reg.id}
                type="button"
                onClick={() => handleRegionClick(reg.id)}
                className={`text-left px-2.5 py-2 rounded-xl border text-[11px] transition flex items-center gap-2 ${
                  isSelected
                    ? xrayMode
                      ? 'bg-sky-500/20 border-sky-400/60 text-white shadow-xs'
                      : 'bg-med-900 border-med-900 text-white shadow-sm'
                    : xrayMode
                    ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    : 'bg-clinical-50 border-clinical-200 text-clinical-800 hover:border-med-500'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: xrayMode ? reg.xrayColor : reg.color }}
                />
                <span className="min-w-0 truncate">
                  <strong className="block leading-tight truncate">{reg.range}</strong>
                  <span className={`block text-[10px] truncate ${isSelected ? 'text-white/80' : xrayMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {lang === 'en' ? reg.en.split(' ')[0] : reg.te.split(' ')[0]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {showRegionCard && (
          <div
            className={`mt-2.5 rounded-xl px-3.5 py-2.5 border text-xs ${
              xrayMode
                ? 'bg-white/5 border-white/10 text-slate-200'
                : 'bg-clinical-50 border-clinical-200/80 text-clinical-700'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span className={`font-extrabold ${xrayMode ? 'text-sky-300' : 'text-med-900'}`}>
                {lang === 'en' ? activeMeta.en : activeMeta.te}
              </span>
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                style={{ backgroundColor: activeMeta.color }}
              >
                {activeMeta.range}
              </span>
            </div>
            <p className={`text-[11px] leading-relaxed ${xrayMode ? 'text-slate-300' : 'text-clinical-600'}`}>
              {lang === 'en' ? activeMeta.descEn : activeMeta.descTe}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
