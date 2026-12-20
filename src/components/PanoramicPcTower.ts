import * as THREE from 'three';

export interface PanoramicPcResult {
  tower: THREE.Group;
  intakeRotors: THREE.Object3D[];
  exhaustRotors: THREE.Object3D[];
  driveLedMaterial: THREE.MeshBasicMaterial;
  updateTelemetry: (tempC: number, loadPct: number) => void;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  return shape;
}

/**
 * Builds a solid, ribbed matte-black architectural workstation tower
 * seated flush on y = 0 with zero RGB lighting and zero third-party logos.
 */
export function buildPanoramicPcTower(): PanoramicPcResult {
  const tower = new THREE.Group();
  tower.name = 'WorkstationTower';

  // Dimensions (before parent PC_SCALE)
  const W = 0.21;
  const H = 0.41;
  const D = 0.43;

  // Core materials: matte charcoal-black polymer/metal
  const chassisMat = new THREE.MeshStandardMaterial({
    color: '#222120',
    roughness: 0.58,
    metalness: 0.18,
  });

  const bezelMat = new THREE.MeshStandardMaterial({
    color: '#201F1E',
    roughness: 0.54,
    metalness: 0.18,
  });

  const finMat = new THREE.MeshStandardMaterial({
    color: '#252422',
    roughness: 0.52,
    metalness: 0.20,
  });

  const recessMat = new THREE.MeshStandardMaterial({
    color: '#111110',
    roughness: 0.84,
    metalness: 0.08,
  });

  const portMetalMat = new THREE.MeshStandardMaterial({
    color: '#3A3835',
    roughness: 0.42,
    metalness: 0.55,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: '#B8502A',
    roughness: 0.48,
    metalness: 0.12,
  });

  const driveLedMaterial = new THREE.MeshBasicMaterial({
    color: '#9E9689',
  });

  // 1. Main beveled chassis body (flush at y = 0)
  const bevel = 0.007;
  const bodyShape = createRoundedRectShape(W - bevel * 2, H - bevel * 2, 0.010);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: D - bevel * 2,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  // Center Z around 0 and place bottom exactly at y = 0
  bodyGeo.translate(0, H / 2, -(D - bevel * 2) / 2);

  const chassisMesh = new THREE.Mesh(bodyGeo, chassisMat);
  chassisMesh.castShadow = true;
  chassisMesh.receiveShadow = true;
  tower.add(chassisMesh);

  // Subtle side panel architectural seam on +X side
  const sideSeamGeo = new THREE.BoxGeometry(0.0015, H - 0.026, D - 0.044);
  const sideSeamMesh = new THREE.Mesh(sideSeamGeo, recessMat);
  sideSeamMesh.position.set(W / 2 - 0.0004, H / 2, -0.006);
  tower.add(sideSeamMesh);

  // 2. Front fascia (+Z face)
  const frontZ = D / 2;

  // Outer subtle front bezel frame lip
  const frontPlateShape = createRoundedRectShape(W - 0.016, H - 0.018, 0.007);
  const frontPlateGeo = new THREE.ExtrudeGeometry(frontPlateShape, {
    depth: 0.004,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.0015,
    bevelThickness: 0.0015,
  });
  const frontPlate = new THREE.Mesh(frontPlateGeo, bezelMat);
  frontPlate.position.set(0, H / 2, frontZ - 0.003);
  frontPlate.castShadow = true;
  frontPlate.receiveShadow = true;
  tower.add(frontPlate);

  // Recessed intake cavity on the left/main front section
  const grilleMinX = -0.091;
  const grilleMaxX = 0.032;
  const grilleW = grilleMaxX - grilleMinX;
  const grilleCenterX = (grilleMinX + grilleMaxX) / 2;
  const grilleH = H - 0.034;
  const grilleCenterY = H / 2;

  const intakeBackdropGeo = new THREE.BoxGeometry(grilleW, grilleH, 0.004);
  const intakeBackdrop = new THREE.Mesh(intakeBackdropGeo, recessMat);
  intakeBackdrop.position.set(grilleCenterX, grilleCenterY, frontZ + 0.0005);
  intakeBackdrop.receiveShadow = true;
  tower.add(intakeBackdrop);

  // Vertical cooling fins/ribs across the left/main intake section
  const finCount = 14;
  const finWidth = 0.0036;
  const finDepth = 0.0085;
  const finGeo = new THREE.BoxGeometry(finWidth, grilleH, finDepth);
  const firstFinX = grilleMinX + 0.004;
  const lastFinX = grilleMaxX - 0.004;
  const finStep = (lastFinX - firstFinX) / (finCount - 1);

  for (let i = 0; i < finCount; i++) {
    const fin = new THREE.Mesh(finGeo, finMat);
    fin.position.set(firstFinX + i * finStep, grilleCenterY, frontZ + 0.0038);
    fin.castShadow = true;
    fin.receiveShadow = true;
    tower.add(fin);
  }

  // Tiny muted terracotta accent bar on upper-left ribbed area (no brand logos)
  const accentGeo = new THREE.BoxGeometry(0.0046, 0.020, 0.004);
  const accentBar = new THREE.Mesh(accentGeo, accentMat);
  accentBar.position.set(firstFinX + finStep * 1.0, H * 0.77, frontZ + 0.0068);
  accentBar.castShadow = true;
  tower.add(accentBar);

  // Tiny subtle pinhole below the terracotta accent
  const tinyDotGeo = new THREE.CylinderGeometry(0.0012, 0.0012, 0.002, 12);
  tinyDotGeo.rotateX(Math.PI / 2);
  const tinyDot = new THREE.Mesh(tinyDotGeo, portMetalMat);
  tinyDot.position.set(firstFinX + finStep * 1.0, H * 0.73, frontZ + 0.0075);
  tower.add(tinyDot);

  // 3. Smooth vertical front-right I/O bezel strip (+X side of +Z face)
  const ioCenterX = 0.064;
  const ioStripGeo = new THREE.BoxGeometry(0.056, grilleH, 0.006);
  const ioStrip = new THREE.Mesh(ioStripGeo, bezelMat);
  ioStrip.position.set(ioCenterX, grilleCenterY, frontZ + 0.003);
  ioStrip.castShadow = true;
  ioStrip.receiveShadow = true;
  tower.add(ioStrip);

  const ioFaceZ = frontZ + 0.0062;

  // Recessed circular power button near the top
  const powerRingGeo = new THREE.CylinderGeometry(0.0092, 0.0092, 0.002, 24);
  powerRingGeo.rotateX(Math.PI / 2);
  const powerRing = new THREE.Mesh(powerRingGeo, recessMat);
  powerRing.position.set(ioCenterX - 0.003, H * 0.875, ioFaceZ - 0.0002);
  tower.add(powerRing);

  const powerCapGeo = new THREE.CylinderGeometry(0.0072, 0.0072, 0.0022, 24);
  powerCapGeo.rotateX(Math.PI / 2);
  const powerCap = new THREE.Mesh(powerCapGeo, finMat);
  powerCap.position.set(ioCenterX - 0.003, H * 0.875, ioFaceZ + 0.0002);
  tower.add(powerCap);

  const powerPinGeo = new THREE.CylinderGeometry(0.0013, 0.0013, 0.001, 12);
  powerPinGeo.rotateX(Math.PI / 2);
  const powerPin = new THREE.Mesh(powerPinGeo, driveLedMaterial);
  powerPin.position.set(ioCenterX - 0.003, H * 0.875, ioFaceZ + 0.0011);
  tower.add(powerPin);

  // Subtle status pinhole LED below power button (driven by driveLedMaterial)
  const statusLedGeo = new THREE.CylinderGeometry(0.0012, 0.0012, 0.0012, 12);
  statusLedGeo.rotateX(Math.PI / 2);
  const statusLed = new THREE.Mesh(statusLedGeo, driveLedMaterial);
  statusLed.position.set(ioCenterX - 0.003, H * 0.822, ioFaceZ + 0.0004);
  tower.add(statusLed);

  // Vertical card-reader / expansion slot
  const cardSlotGeo = new THREE.BoxGeometry(0.0026, 0.032, 0.002);
  const cardSlot = new THREE.Mesh(cardSlotGeo, recessMat);
  cardSlot.position.set(ioCenterX - 0.011, H * 0.725, ioFaceZ);
  tower.add(cardSlot);

  // 3.5mm audio jack
  const audioRingGeo = new THREE.CylinderGeometry(0.0032, 0.0032, 0.0015, 16);
  audioRingGeo.rotateX(Math.PI / 2);
  const audioRing = new THREE.Mesh(audioRingGeo, portMetalMat);
  audioRing.position.set(ioCenterX + 0.002, H * 0.708, ioFaceZ);
  tower.add(audioRing);

  const audioHoleGeo = new THREE.CylinderGeometry(0.0018, 0.0018, 0.002, 14);
  audioHoleGeo.rotateX(Math.PI / 2);
  const audioHole = new THREE.Mesh(audioHoleGeo, recessMat);
  audioHole.position.set(ioCenterX + 0.002, H * 0.708, ioFaceZ + 0.0003);
  tower.add(audioHole);

  // USB-C port cutout
  const usbCFrameGeo = new THREE.BoxGeometry(0.0034, 0.0095, 0.002);
  const usbCFrame = new THREE.Mesh(usbCFrameGeo, recessMat);
  usbCFrame.position.set(ioCenterX + 0.002, H * 0.648, ioFaceZ);
  tower.add(usbCFrame);

  const usbCTongueGeo = new THREE.BoxGeometry(0.0012, 0.0062, 0.0012);
  const usbCTongue = new THREE.Mesh(usbCTongueGeo, portMetalMat);
  usbCTongue.position.set(ioCenterX + 0.002, H * 0.648, ioFaceZ + 0.0006);
  tower.add(usbCTongue);

  // Stacked 2x2 USB-A port cutouts
  const usbACols = [ioCenterX - 0.009, ioCenterX + 0.004];
  const usbARows = [H * 0.578, H * 0.532];
  const usbAFrameGeo = new THREE.BoxGeometry(0.0052, 0.0125, 0.002);
  const usbATongueGeo = new THREE.BoxGeometry(0.0018, 0.0095, 0.0012);

  for (const ux of usbACols) {
    for (const uy of usbARows) {
      const frame = new THREE.Mesh(usbAFrameGeo, recessMat);
      frame.position.set(ux, uy, ioFaceZ);
      tower.add(frame);

      const tongue = new THREE.Mesh(usbATongueGeo, portMetalMat);
      tongue.position.set(ux - 0.001, uy, ioFaceZ + 0.0006);
      tower.add(tongue);
    }
  }

  return {
    tower,
    intakeRotors: [],
    exhaustRotors: [],
    driveLedMaterial,
    updateTelemetry: () => {},
  };
}
