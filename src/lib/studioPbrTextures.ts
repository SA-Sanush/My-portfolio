import * as THREE from "three";

export interface StudioPbrSet {
  wallMap: THREE.CanvasTexture;
  archMap: THREE.CanvasTexture;
  floorMap: THREE.CanvasTexture;
  deskMap: THREE.CanvasTexture;
  feltMap: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  deskBump: THREE.CanvasTexture;
  dispose: () => void;
}

function seededNoise(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createGrainColorTexture(
  baseHex: string,
  variance: number,
  repeatX: number,
  repeatY: number,
  seed: number,
  directional = false,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const color = new THREE.Color(baseHex);
    const baseR = Math.round(color.r * 255);
    const baseG = Math.round(color.g * 255);
    const baseB = Math.round(color.b * 255);

    const img = ctx.createImageData(size, size);
    const rand = seededNoise(seed);

    for (let y = 0; y < size; y++) {
      const rowBias = directional ? (rand() - 0.5) * variance * 0.7 : 0;
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const n = (rand() - 0.5) * variance + rowBias;
        img.data[idx] = Math.max(0, Math.min(255, baseR + n));
        img.data[idx + 1] = Math.max(0, Math.min(255, baseG + n));
        img.data[idx + 2] = Math.max(0, Math.min(255, baseB + n * 0.92));
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

function createBumpTexture(
  repeatX: number,
  repeatY: number,
  seed: number,
  directional = false,
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const img = ctx.createImageData(size, size);
    const rand = seededNoise(seed);

    for (let y = 0; y < size; y++) {
      const rowBias = directional ? (rand() - 0.5) * 18 : 0;
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const val = Math.max(0, Math.min(255, 128 + (rand() - 0.5) * 34 + rowBias));
        img.data[idx] = val;
        img.data[idx + 1] = val;
        img.data[idx + 2] = val;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates procedural PBR CanvasTextures in the warm limestone (#F3F1EC / #E7E3DA) palette
 * for studio walls, arch recess, mineral floor, honed desk surface, and wool/felt desk mat.
 */
export function createStudioPbrSet(): StudioPbrSet {
  const wallMap = createGrainColorTexture("#F3F1EC", 7, 3, 2, 101);
  const archMap = createGrainColorTexture("#E7E3DA", 8, 2, 2, 202);
  const floorMap = createGrainColorTexture("#EAE6DD", 10, 4, 4, 303);
  const deskMap = createGrainColorTexture("#E5E0D5", 8, 2, 1, 404, true);
  const feltMap = createGrainColorTexture("#DAD4C8", 14, 3, 2, 505);
  const plasterBump = createBumpTexture(3, 2, 606);
  const deskBump = createBumpTexture(2, 1, 707, true);

  const all = [
    wallMap,
    archMap,
    floorMap,
    deskMap,
    feltMap,
    plasterBump,
    deskBump,
  ];

  return {
    wallMap,
    archMap,
    floorMap,
    deskMap,
    feltMap,
    plasterBump,
    deskBump,
    dispose: () => {
      for (const tex of all) {
        tex.dispose();
      }
    },
  };
}
