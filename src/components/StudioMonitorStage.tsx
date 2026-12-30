import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { ScreeningMonitor } from "./ScreeningMonitor";
import { buildPanoramicPcTower } from "./PanoramicPcTower";
import { buildObsidianErgonomicChair } from "./ObsidianErgonomicChair";
import { buildDeskPeripherals } from "./DeskPeripherals";
import { buildWalnutAngledDesk } from "./WalnutAngledDesk";
import { buildWoodPlankFloor } from "./WoodPlankFloor";
import { assetUrl } from "../lib/assetUrl";

useGLTF.setDecoderPath(assetUrl("draco/"));

const ROOM_MODEL_PATH = assetUrl("models/room.glb");
const FURNITURE_MODEL_PATH = assetUrl("models/furniture.glb");
const PC_SETUP_MODEL_PATH = assetUrl("models/pc-setup.glb");

useGLTF.preload(ROOM_MODEL_PATH);
useGLTF.preload(FURNITURE_MODEL_PATH);
useGLTF.preload(PC_SETUP_MODEL_PATH);

// Wide 3/4 architectural perspective ~15% closer to the curved monitor & desk centerpiece
// (keeping left recessed window, back-wall arch recess, full desk, front-left chair, and PC setup cleanly framed)
const ESTABLISH_PRESET = {
  pos: [2.08, 1.5, 1.72] as const,
  target: [-0.2, 0.95, -1.6] as const,
};

const REDUCED_MOTION_PRESET = {
  pos: [1.38, 1.38, 0.8] as const,
  target: [-0.15, 0.97, -1.8] as const,
};

// Smooth over-damped glide angles across plates 01 through 04 ~15% closer to the curved monitor
// while keeping the full desk, peripherals, front chair, PC tower, and room atmosphere cleanly framed
const MONITOR_PRESETS = [
  { pos: [1.44, 1.38, 0.84] as const, target: [-0.15, 0.97, -1.8] as const },
  { pos: [1.02, 1.34, 0.62] as const, target: [-0.1, 0.99, -1.86] as const },
  { pos: [1.58, 1.42, 0.94] as const, target: [-0.17, 0.96, -1.76] as const },
  { pos: [1.22, 1.36, 0.72] as const, target: [-0.12, 0.98, -1.82] as const },
] as const;

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
  label?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn(
      `[StudioMonitorStage] ${this.props.label ?? "3D"} fallback triggered:`,
      error,
    );
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectLowEndDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const cores = navigator.hardwareConcurrency ?? 8;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 4 || mem <= 4;
}

interface StudioSceneProps {
  activeIndex: number;
  videoSrc: string;
  title: string;
  plate: string;
  prefersReducedMotion: boolean;
  isVisible: boolean;
  isLowEnd: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

interface WorkstationState {
  intakeRotors: THREE.Object3D[];
  exhaustRotors: THREE.Object3D[];
  driveLedMaterial: THREE.MeshBasicMaterial | null;
  updateTelemetry: ((tempC: number, loadPct: number) => void) | null;
  screenBounceLight: THREE.PointLight | null;
}

interface GltfStudioModelProps {
  screenMaterial: THREE.MeshBasicMaterial;
  glassMaterial: THREE.MeshPhysicalMaterial;
  workstationRef: React.MutableRefObject<WorkstationState>;
}

function isWallSurfaceNode(name: string): boolean {
  return (
    name === "Room_RightWall" ||
    name === "Room_FrontWall" ||
    name === "Room_Ceiling" ||
    name === "BackWall_Backing" ||
    name.startsWith("LeftWall_")
  );
}

function isArchRecessNode(name: string): boolean {
  return name === "BackWall_ArchAlcove";
}

function isTrimNode(name: string): boolean {
  return (
    name === "WindowSill" ||
    name.startsWith("WindowFrame_") ||
    name.startsWith("WindowMullion_") ||
    name.startsWith("Baseboard_")
  );
}

function configureBakedMaterial(mesh: THREE.Mesh) {
  const mat = mesh.material;
  if (!(mat instanceof THREE.MeshStandardMaterial)) return;

  if (isWallSurfaceNode(mesh.name)) {
    mesh.material = new THREE.MeshStandardMaterial({
      color: "#AAA8A2",
      roughness: 0.78,
      metalness: 0.03,
    });
    return;
  }

  if (isArchRecessNode(mesh.name)) {
    mesh.material = new THREE.MeshStandardMaterial({
      color: "#96948F",
      roughness: 0.8,
      metalness: 0.03,
    });
    return;
  }

  if (isTrimNode(mesh.name)) {
    mesh.material = new THREE.MeshStandardMaterial({
      color: "#8E8C87",
      roughness: 0.74,
      metalness: 0.04,
    });
    return;
  }

  const clonedMat = mat.clone();

  if (clonedMat.map) {
    clonedMat.map.colorSpace = THREE.SRGBColorSpace;
    clonedMat.map.needsUpdate = true;

    if (!clonedMat.emissiveMap) {
      clonedMat.emissive = new THREE.Color("#ffffff");
      clonedMat.emissiveMap = clonedMat.map;
      clonedMat.emissiveIntensity = 0.32;
    }
  }

  if (clonedMat.emissiveMap) {
    clonedMat.emissiveMap.colorSpace = THREE.SRGBColorSpace;
    clonedMat.emissiveMap.needsUpdate = true;
  }

  clonedMat.needsUpdate = true;
  mesh.material = clonedMat;
}

const MONITOR_NODE_NAMES = new Set([
  "Monitor_StandBase",
  "Monitor_StandNeck",
  "Monitor_VesaMount",
  "Monitor_BezelHousing",
  "Monitor_RearSpine",
  "Monitor_Screen",
]);
const MONITOR_PIVOT = new THREE.Vector3(-0.02, 0.75, -2.11);
const MONITOR_OFFSET_X = -0.15;
const MONITOR_SCALE = 1.4;
const MONITOR_CURVE_RADIUS = 1.45;

const PC_PIVOT = new THREE.Vector3(0.8, 0.75, -1.92);
const PC_OFFSET_X = 0.08;
const PC_OFFSET_Z = 0;
const PC_ROTATION_Y = 0;
const PC_SCALE = new THREE.Vector3(1.3, 1.38, 1.38);

const CHAIR_POS = new THREE.Vector3(-0.36, 0, -0.88);
const CHAIR_ROTATION_Y = -Math.PI / 9;

function isPcTowerNode(name: string): boolean {
  return name.startsWith("PC_");
}

function isChairNode(name: string): boolean {
  return name.startsWith("Chair_");
}

function isDeskNode(name: string): boolean {
  return name.startsWith("Desk_");
}

function isFloorNode(name: string): boolean {
  return name === "Floor_GroutBed" || name.startsWith("FloorTile_");
}

function isPeripheralNode(name: string): boolean {
  return (
    name === "DeskMat_Felt" ||
    name === "Keyboard_Frame" ||
    name.startsWith("Keycap_") ||
    name.startsWith("WirelessMouse_")
  );
}

/**
 * Bends subdivided monitor geometry along a gentle horizontal cylinder facing +Z,
 * optionally flipping V UVs to match `flipY = false` video textures.
 */
function curveGeometryHorizontally(
  geometry: THREE.BufferGeometry,
  radius: number,
  flipV = false,
): THREE.BufferGeometry {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const theta = x / radius;
    pos.setX(i, radius * Math.sin(theta));
    pos.setZ(i, z + radius * (1 - Math.cos(theta)));
  }
  pos.needsUpdate = true;

  if (flipV && geometry.attributes.uv) {
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i += 1) {
      const u = uv.getX(i);
      const v = 1 - uv.getY(i);
      uv.setXY(i, 0.004 + u * 0.992, 0.004 + v * 0.992);
    }
    uv.needsUpdate = true;
  }

  geometry.computeVertexNormals();
  return geometry;
}

function GltfStudioModel({
  screenMaterial,
  glassMaterial,
  workstationRef,
}: GltfStudioModelProps) {
  const roomGltf = useGLTF(ROOM_MODEL_PATH);
  const furnitureGltf = useGLTF(FURNITURE_MODEL_PATH);
  const pcSetupGltf = useGLTF(PC_SETUP_MODEL_PATH);

  const assembledGroup = useMemo(() => {
    const root = new THREE.Group();
    const roomScene = roomGltf.scene.clone(true);
    const furnitureScene = furnitureGltf.scene.clone(true);
    const pcSetupScene = pcSetupGltf.scene.clone(true);

    let screenTarget: THREE.Mesh | null = null;
    const monitorParts: THREE.Mesh[] = [];
    const pcParts: THREE.Mesh[] = [];
    const chairParts: THREE.Mesh[] = [];
    const deskParts: THREE.Mesh[] = [];
    const floorParts: THREE.Mesh[] = [];
    const peripheralParts: THREE.Mesh[] = [];

    for (const scenePart of [roomScene, furnitureScene, pcSetupScene]) {
      scenePart.position.set(0, 0, 0);
      scenePart.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          if (child.name === "Monitor_Screen" || child.name.toLowerCase().includes("monitor_screen")) {
            child.geometry = curveGeometryHorizontally(
              new THREE.PlaneGeometry(1.032, 0.5805, 64, 1),
              MONITOR_CURVE_RADIUS,
              true,
            );
            child.material = screenMaterial;
            child.castShadow = false;
            child.receiveShadow = false;
            screenTarget = child;
          } else if (isPcTowerNode(child.name)) {
            child.visible = false;
            pcParts.push(child);
          } else if (isChairNode(child.name)) {
            child.visible = false;
            chairParts.push(child);
          } else if (isDeskNode(child.name)) {
            child.visible = false;
            deskParts.push(child);
          } else if (isFloorNode(child.name)) {
            child.visible = false;
            floorParts.push(child);
          } else if (isPeripheralNode(child.name)) {
            child.visible = false;
            peripheralParts.push(child);
          } else {
            if (child.name === "Monitor_BezelHousing") {
              child.geometry = curveGeometryHorizontally(
                new THREE.BoxGeometry(1.062, 0.607, 0.024, 64, 1, 1),
                MONITOR_CURVE_RADIUS,
              );
            } else if (child.name === "Monitor_RearSpine") {
              child.geometry = curveGeometryHorizontally(
                new THREE.BoxGeometry(0.7488, 0.4095, 0.012, 48, 1, 1),
                MONITOR_CURVE_RADIUS,
              );
            }
            if (MONITOR_NODE_NAMES.has(child.name)) {
              child.material = new THREE.MeshStandardMaterial({
                color: "#1D1C1B",
                roughness: 0.45,
                metalness: 0.25,
              });
            } else {
              configureBakedMaterial(child);
            }
            child.castShadow = false;
            child.receiveShadow = false;
          }

          if (MONITOR_NODE_NAMES.has(child.name)) {
            monitorParts.push(child);
          }
        }
      });
      root.add(scenePart);
    }

    if (monitorParts.length > 0) {
      const monitorGroup = new THREE.Group();
      monitorGroup.position.set(
        MONITOR_PIVOT.x + MONITOR_OFFSET_X,
        MONITOR_PIVOT.y,
        MONITOR_PIVOT.z,
      );
      monitorGroup.scale.setScalar(MONITOR_SCALE);
      for (const part of monitorParts) {
        part.removeFromParent();
        part.position.sub(MONITOR_PIVOT);
        monitorGroup.add(part);
      }
      root.add(monitorGroup);
    }

    for (const part of pcParts) {
      part.removeFromParent();
    }
    for (const part of chairParts) {
      part.removeFromParent();
    }
    for (const part of deskParts) {
      part.removeFromParent();
    }
    for (const part of floorParts) {
      part.removeFromParent();
    }
    for (const part of peripheralParts) {
      part.removeFromParent();
    }

    root.add(buildWoodPlankFloor());

    const walnutDesk = buildWalnutAngledDesk();
    walnutDesk.position.set(0, 0, -1.9);
    root.add(walnutDesk);

    const deskPeripherals = buildDeskPeripherals();
    deskPeripherals.position.set(
      MONITOR_PIVOT.x + MONITOR_OFFSET_X,
      0.75,
      -1.71,
    );
    root.add(deskPeripherals);

    const obsidianChair = buildObsidianErgonomicChair();
    obsidianChair.position.copy(CHAIR_POS);
    obsidianChair.rotation.y = CHAIR_ROTATION_Y;
    root.add(obsidianChair);

    const {
      tower: pcGroup,
      intakeRotors,
      exhaustRotors,
      driveLedMaterial,
      updateTelemetry,
    } = buildPanoramicPcTower();
    pcGroup.position.set(
      PC_PIVOT.x + PC_OFFSET_X,
      PC_PIVOT.y,
      PC_PIVOT.z + PC_OFFSET_Z,
    );
    pcGroup.rotation.y = PC_ROTATION_Y;
    pcGroup.scale.copy(PC_SCALE);
    root.add(pcGroup);

    // Soft screen-to-desk light bounce illuminating desk mat, keyboard, and mouse
    const screenBounceLight = new THREE.PointLight("#E8DFCF", 0.45, 2.2, 1.6);
    screenBounceLight.position.set(-0.17, 1.22, -1.78);
    root.add(screenBounceLight);

    // Soft warm-limestone studio fill/rim light so chair and PC contours read cleanly
    const studioRimLight = new THREE.PointLight("#F3F1EC", 0.68, 4.5, 1.4);
    studioRimLight.position.set(-0.9, 1.45, -0.35);
    root.add(studioRimLight);

    // Soft upper back-wall gallery light pools for smooth architectural tonal falloff
    for (const gx of [-0.95, 0.95]) {
      const galleryWash = new THREE.PointLight("#F3F1EC", 0.52, 3.2, 1.6);
      galleryWash.position.set(gx, 2.72, -2.55);
      root.add(galleryWash);
    }

    workstationRef.current = {
      intakeRotors,
      exhaustRotors,
      driveLedMaterial,
      updateTelemetry,
      screenBounceLight,
    };

    if (screenTarget) {
      const target = screenTarget as THREE.Mesh;
      const glassPlane = new THREE.Mesh(
        curveGeometryHorizontally(
          new THREE.PlaneGeometry(1.032, 0.5805, 64, 1),
          MONITOR_CURVE_RADIUS,
        ),
        glassMaterial,
      );
      glassPlane.position.set(0, 0, 0.002);
      glassPlane.castShadow = false;
      glassPlane.receiveShadow = false;
      target.add(glassPlane);
    }

    return root;
  }, [
    roomGltf.scene,
    furnitureGltf.scene,
    pcSetupGltf.scene,
    screenMaterial,
    glassMaterial,
  ]);

  return <primitive object={assembledGroup} />;
}

function StudioScene({
  activeIndex,
  videoSrc,
  title,
  plate,
  prefersReducedMotion,
  isVisible,
  isLowEnd,
  pointerRef,
}: StudioSceneProps) {
  const { camera, size } = useThree();
  const lookAtVec = useRef(new THREE.Vector3(...ESTABLISH_PRESET.target));

  // Preserve desktop horizontal framing on narrow mobile/portrait viewports
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const aspect = size.width / Math.max(size.height, 1);
    const baseFov = 42;
    const targetAspect = 1.45;
    const nextFov =
      aspect < targetAspect
        ? THREE.MathUtils.clamp(
            THREE.MathUtils.radToDeg(
              2 *
                Math.atan(
                  Math.tan(THREE.MathUtils.degToRad(baseFov / 2)) *
                    (targetAspect / Math.max(aspect, 0.45)),
                ),
            ),
            baseFov,
            78,
          )
        : baseFov;
    if (Math.abs(camera.fov - nextFov) > 0.1) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);
  const smoothPointerRef = useRef({ x: 0, y: 0 });
  const transitionElapsedRef = useRef(0);
  const switchBoostRef = useRef(0);
  const lastVideoTimeRef = useRef(-1);
  const lastTelemetryTimeRef = useRef(-1);
  const workstationRef = useRef<WorkstationState>({
    intakeRotors: [],
    exhaustRotors: [],
    driveLedMaterial: null,
    updateTelemetry: null,
    screenBounceLight: null,
  });
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    transitionElapsedRef.current = 0;
    switchBoostRef.current = 1.4;
  }, [activeIndex]);

  // Warm limestone CanvasTexture placeholder until video first frame decodes
  const placeholderTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#E7E3DA";
      ctx.fillRect(0, 0, 1280, 720);

      ctx.fillStyle = "#6F6C64";
      ctx.font = "500 26px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(plate.toUpperCase(), 640, 315);

      ctx.fillStyle = "#111110";
      ctx.font = "600 68px Inter, system-ui, sans-serif";
      ctx.fillText(title.toUpperCase(), 640, 395);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.flipY = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    return tex;
  }, [plate, title]);

  useEffect(() => {
    return () => {
      placeholderTexture.dispose();
    };
  }, [placeholderTexture]);

  // Create managed HTMLVideoElement + SRGB VideoTexture mapped onto MonitorScreen
  const { videoEl, videoTexture } = useMemo(() => {
    const el = document.createElement("video");
    el.crossOrigin = "anonymous";
    el.loop = true;
    el.muted = true;
    el.playsInline = true;
    el.preload = "auto";

    const tex = new THREE.VideoTexture(el);
    tex.flipY = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;

    return { videoEl: el, videoTexture: tex };
  }, []);

  useEffect(() => {
    setVideoReady(false);
    const markReady = () => {
      if (videoEl.readyState >= 2) {
        setVideoReady(true);
      }
    };
    videoEl.addEventListener("loadeddata", markReady);
    videoEl.addEventListener("canplay", markReady);

    videoEl.src = videoSrc;
    videoEl.load();
    lastVideoTimeRef.current = -1;
    if (prefersReducedMotion || !isVisible) {
      videoEl.pause();
    } else {
      const p = videoEl.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {});
      }
    }
    markReady();

    return () => {
      videoEl.removeEventListener("loadeddata", markReady);
      videoEl.removeEventListener("canplay", markReady);
    };
  }, [videoEl, videoSrc, prefersReducedMotion, isVisible]);

  // Pause/resume HTMLVideoElement decoding automatically when stage scrolls offscreen
  useEffect(() => {
    if (prefersReducedMotion || !isVisible) {
      videoEl.pause();
      return;
    }
    const p = videoEl.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {});
    }
  }, [videoEl, isVisible, prefersReducedMotion]);

  useEffect(() => {
    return () => {
      videoEl.pause();
      videoEl.removeAttribute("src");
      videoEl.load();
      videoTexture.dispose();
    };
  }, [videoEl, videoTexture]);

  const glassMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        transparent: true,
        opacity: 0.03,
        roughness: 0.16,
        metalness: 0.0,
        clearcoat: 0.35,
        clearcoatRoughness: 0.24,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      glassMaterial.dispose();
    };
  }, [glassMaterial]);

  const screenMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: placeholderTexture,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      screenMaterial.dispose();
    };
  }, [screenMaterial]);

  useEffect(() => {
    screenMaterial.map = videoReady ? videoTexture : placeholderTexture;
    screenMaterial.needsUpdate = true;
  }, [screenMaterial, videoReady, videoTexture, placeholderTexture]);

  useFrame(({ clock }, delta) => {
    // Only upload video texture to GPU when video decoder actually advances a frame
    if (videoReady && videoEl.readyState >= 2) {
      const currentVideoTime = videoEl.currentTime;
      if (currentVideoTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = currentVideoTime;
        videoTexture.needsUpdate = true;
      }
    }

    if (prefersReducedMotion) {
      workstationRef.current.updateTelemetry?.(42, 18);
      if (workstationRef.current.driveLedMaterial) {
        workstationRef.current.driveLedMaterial.opacity = 0.25;
      }
      camera.position.set(
        REDUCED_MOTION_PRESET.pos[0],
        REDUCED_MOTION_PRESET.pos[1],
        REDUCED_MOTION_PRESET.pos[2],
      );
      lookAtVec.current.set(
        REDUCED_MOTION_PRESET.target[0],
        REDUCED_MOTION_PRESET.target[1],
        REDUCED_MOTION_PRESET.target[2],
      );
      camera.lookAt(lookAtVec.current);
      return;
    }

    const clampedDelta = Math.min(delta, 0.05);
    switchBoostRef.current = Math.max(0, switchBoostRef.current - clampedDelta);
    const boostRatio = switchBoostRef.current / 1.4;

    const intakeSpeed = 12.8 + 6.4 * boostRatio;
    const intakeStep = clampedDelta * intakeSpeed;
    for (const rotor of workstationRef.current.intakeRotors) {
      rotor.rotation.z -= intakeStep;
    }

    const exhaustSpeed = 11.6 + 6.2 * boostRatio;
    const exhaustStep = clampedDelta * exhaustSpeed;
    for (const rotor of workstationRef.current.exhaustRotors) {
      rotor.rotation.z -= exhaustStep;
    }

    const elapsedSec = clock.elapsedTime;
    // Throttle procedural telemetry canvas updates to ~4Hz instead of 60Hz
    if (elapsedSec - lastTelemetryTimeRef.current >= 0.25) {
      lastTelemetryTimeRef.current = elapsedSec;
      const tempWave = Math.sin(elapsedSec * 0.9) * 1.4;
      const loadWave = Math.sin(elapsedSec * 1.7) * 4;
      const liveTemp = 42 + tempWave + boostRatio * 12;
      const liveLoad = 18 + loadWave + boostRatio * 58;
      workstationRef.current.updateTelemetry?.(liveTemp, liveLoad);
    }

    if (workstationRef.current.driveLedMaterial) {
      const flicker =
        boostRatio > 0.05
          ? 0.45 + 0.55 * Math.abs(Math.sin(elapsedSec * 24))
          : 0.22 + 0.28 * Math.max(0, Math.sin(elapsedSec * 6.0));
      workstationRef.current.driveLedMaterial.opacity = flicker;
    }

    if (workstationRef.current.screenBounceLight) {
      workstationRef.current.screenBounceLight.intensity = videoReady
        ? 0.52 + 0.1 * Math.sin(elapsedSec * 2.2)
        : 0.28;
    }

    transitionElapsedRef.current += Math.min(delta, 0.1);
    const isPullBackPhase = transitionElapsedRef.current < 0.72;
    const preset = isPullBackPhase
      ? ESTABLISH_PRESET
      : MONITOR_PRESETS[activeIndex % MONITOR_PRESETS.length];

    smoothPointerRef.current.x = THREE.MathUtils.damp(
      smoothPointerRef.current.x,
      pointerRef.current.x,
      3.0,
      delta,
    );
    smoothPointerRef.current.y = THREE.MathUtils.damp(
      smoothPointerRef.current.y,
      pointerRef.current.y,
      3.0,
      delta,
    );

    const px = smoothPointerRef.current.x * 0.055;
    const py = smoothPointerRef.current.y * 0.03;

    const targetPosX = preset.pos[0] + px;
    const targetPosY = preset.pos[1] + py;
    const targetPosZ = preset.pos[2];

    const smooth = isPullBackPhase ? 2.2 : 1.4;
    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      targetPosX,
      smooth,
      delta,
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      targetPosY,
      smooth,
      delta,
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      targetPosZ,
      smooth,
      delta,
    );

    lookAtVec.current.x = THREE.MathUtils.damp(
      lookAtVec.current.x,
      preset.target[0],
      smooth,
      delta,
    );
    lookAtVec.current.y = THREE.MathUtils.damp(
      lookAtVec.current.y,
      preset.target[1],
      smooth,
      delta,
    );
    lookAtVec.current.z = THREE.MathUtils.damp(
      lookAtVec.current.z,
      preset.target[2],
      smooth,
      delta,
    );

    camera.lookAt(lookAtVec.current);
  });

  return (
    <Suspense fallback={null}>
      <Environment frames={1} resolution={isLowEnd ? 128 : 256}>
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#F3F1EC"
          position={[-2.5, 2.4, 2.2]}
          scale={[4, 3, 1]}
          target={[0, 0.8, -1.6]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#DCD6C8"
          position={[2.8, 1.8, 1.8]}
          scale={[3.5, 2.5, 1]}
          target={[0, 0.8, -1.6]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#F3F1EC"
          position={[0, 3.6, -1.5]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[5, 4, 1]}
        />
      </Environment>
      <GltfStudioModel
        screenMaterial={screenMaterial}
        glassMaterial={glassMaterial}
        workstationRef={workstationRef}
      />
    </Suspense>
  );
}

interface StudioMonitorStageProps {
  activeIndex: number;
  videoSrc: string;
  posterSrc?: string;
  title: string;
  plate: string;
  prefersReducedMotion: boolean;
  onInspect: (triggerEl: HTMLButtonElement) => void;
  fullViewport?: boolean;
}

export function StudioMonitorStage({
  activeIndex,
  videoSrc,
  posterSrc,
  title,
  plate,
  prefersReducedMotion,
  onInspect,
  fullViewport = false,
}: StudioMonitorStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [webglReady, setWebglReady] = useState(true);
  const [inView, setInView] = useState(true);
  const isLowEnd = useMemo(() => detectLowEndDevice(), []);

  // Pause WebGL render loop & video decoding when the 3D studio is scrolled well offscreen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "200px 0px", threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fallbackStage = (
    <ScreeningMonitor
      videoSrc={videoSrc}
      posterSrc={posterSrc}
      title={title}
      plate={plate}
      prefersReducedMotion={prefersReducedMotion}
      inspectTestId="studio-monitor-fallback-trigger"
      onInspect={onInspect}
    />
  );

  return (
    <div
      ref={containerRef}
      data-testid="studio-monitor-stage"
      data-active-plate={activeIndex + 1}
      onPointerMove={(e) => {
        if (prefersReducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      }}
      onPointerLeave={() => {
        pointerRef.current.x = 0;
        pointerRef.current.y = 0;
      }}
      className={`relative w-full overflow-hidden bg-[#F3F1EC] ${
        fullViewport ? "h-full" : "aspect-video"
      }`}
    >
      {webglReady ? (
        <CanvasErrorBoundary fallback={fallbackStage}>
          <Canvas
            frameloop={inView ? "always" : "never"}
            dpr={isLowEnd ? 1 : [1, 1.25]}
            camera={{
              fov: 42,
              near: 0.1,
              far: 30,
              position: [
                ESTABLISH_PRESET.pos[0],
                ESTABLISH_PRESET.pos[1],
                ESTABLISH_PRESET.pos[2],
              ],
            }}
            gl={{
              antialias: !isLowEnd,
              powerPreference: "default",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 0.88,
            }}
            onCreated={({ gl }) => {
              if (!gl.getContext()) {
                setWebglReady(false);
                return;
              }
              gl.domElement.addEventListener(
                "webglcontextlost",
                (event) => {
                  event.preventDefault();
                  setWebglReady(false);
                },
                { once: true },
              );
            }}
            className="block h-full w-full"
          >
            <color attach="background" args={["#F3F1EC"]} />
            <fog attach="fog" args={["#F3F1EC", 7.5, 14]} />

            <ambientLight intensity={0.2} color="#FAF8F3" />
            <hemisphereLight args={["#FFFDF8", "#D8D0C2", 0.44]} />
            <directionalLight
              position={[-3.2, 2.8, 1.8]}
              intensity={0.42}
              color="#FFF9EE"
            />
            <directionalLight
              position={[2.5, 3.2, 3.2]}
              intensity={0.2}
              color="#EFECE4"
            />

            <StudioScene
              activeIndex={activeIndex}
              videoSrc={videoSrc}
              title={title}
              plate={plate}
              prefersReducedMotion={prefersReducedMotion}
              isVisible={inView}
              isLowEnd={isLowEnd}
              pointerRef={pointerRef}
            />
          </Canvas>
        </CanvasErrorBoundary>
      ) : (
        fallbackStage
      )}
    </div>
  );
}
