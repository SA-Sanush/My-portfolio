import * as THREE from "three";

function createRoundedRect(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width * 0.5;
  const hh = height * 0.5;
  const r = Math.min(radius, hw, hh);
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createMouseSideProfile(): THREE.Shape {
  // Side-view silhouette in XY (front clicks at -X, palm hump toward +X)
  const s = new THREE.Shape();
  s.moveTo(-0.052, 0);
  s.lineTo(0.052, 0);
  s.quadraticCurveTo(0.056, 0.014, 0.044, 0.026);
  s.bezierCurveTo(0.024, 0.038, -0.006, 0.038, -0.028, 0.025);
  s.quadraticCurveTo(-0.048, 0.015, -0.054, 0.005);
  s.closePath();
  return s;
}

function createCharcoalFeltMatTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const width = 512;
  const height = 256;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx && bCtx) {
    cCtx.fillStyle = "#363533";
    cCtx.fillRect(0, 0, width, height);

    bCtx.fillStyle = "rgb(128, 128, 128)";
    bCtx.fillRect(0, 0, width, height);

    // Deterministic subtle woven felt / micro-weave tonal variation
    let seed = 4219;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    // Fine horizontal micro-weave bands
    for (let y = 0; y < height; y += 2) {
      const tone = rand();
      cCtx.fillStyle =
        tone < 0.45
          ? "rgba(46, 45, 43, 0.24)"
          : tone > 0.75
            ? "rgba(62, 61, 58, 0.22)"
            : "rgba(54, 53, 51, 0.14)";
      cCtx.fillRect(0, y, width, 1 + Math.floor(rand() * 2));
    }

    // Fine tactile felt fibers
    for (let i = 0; i < 4200; i += 1) {
      const x = rand() * width;
      const y = rand() * height;
      const w = 1 + rand() * 3.0;
      const h = 1 + rand() * 1.5;
      const isDark = rand() < 0.52;

      cCtx.fillStyle = isDark
        ? "rgba(46, 45, 43, 0.45)"
        : "rgba(62, 61, 58, 0.4)";
      cCtx.fillRect(x, y, w, h);

      const bumpVal = isDark ? 96 : 162;
      bCtx.fillStyle = `rgb(${bumpVal}, ${bumpVal}, ${bumpVal})`;
      bCtx.fillRect(x, y, w, h);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.5, 2.5);
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.5, 2.5);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

/**
 * Builds the charcoal-grey woven felt desk mat, CNC-anodized 75% mechanical keyboard
 * (with champagne-bronze rotary knob and terracotta Esc/Enter accents), and sculpted
 * ergonomic wireless mouse. Bottom of mat sits at `y = 0` (tabletop surface).
 */
export function buildDeskPeripherals(): THREE.Group {
  const group = new THREE.Group();
  group.name = "Desk_Peripherals";

  const { map: matMap, bumpMap: matBump } = createCharcoalFeltMatTextures();
  const feltMat = new THREE.MeshStandardMaterial({
    map: matMap,
    bumpMap: matBump,
    bumpScale: 0.0018,
    color: "#FFFFFF",
    roughness: 0.8,
    metalness: 0.04,
  });
  const kbChassisMat = new THREE.MeshStandardMaterial({
    color: "#42403B",
    roughness: 0.36,
    metalness: 0.55,
  });
  const kbPlateMat = new THREE.MeshStandardMaterial({
    color: "#282725",
    roughness: 0.54,
    metalness: 0.28,
  });
  const bronzeKnobMat = new THREE.MeshStandardMaterial({
    color: "#B89660",
    roughness: 0.25,
    metalness: 0.85,
  });
  const alphaKeyMat = new THREE.MeshStandardMaterial({
    color: "#2E2D2A",
    roughness: 0.52,
    metalness: 0.08,
  });
  const modKeyMat = new THREE.MeshStandardMaterial({
    color: "#4D4B45",
    roughness: 0.5,
    metalness: 0.1,
  });
  const accentKeyMat = new THREE.MeshStandardMaterial({
    color: "#C85A32",
    roughness: 0.46,
    metalness: 0.08,
  });
  const ivoryLedMat = new THREE.MeshBasicMaterial({
    color: "#F3F1EC",
  });
  const mouseShellMat = new THREE.MeshStandardMaterial({
    color: "#4A4843",
    roughness: 0.52,
    metalness: 0.14,
  });
  const mousePaddleMat = new THREE.MeshStandardMaterial({
    color: "#54514B",
    roughness: 0.5,
    metalness: 0.14,
  });
  const mouseThumbMat = new THREE.MeshStandardMaterial({
    color: "#3E3C37",
    roughness: 0.54,
    metalness: 0.12,
  });
  const mouseThumbBtnMat = new THREE.MeshStandardMaterial({
    color: "#625F57",
    roughness: 0.44,
    metalness: 0.2,
  });
  const mouseWheelMat = new THREE.MeshStandardMaterial({
    color: "#C8C4BA",
    roughness: 0.28,
    metalness: 0.75,
  });
  const mousePlinthMat = new THREE.MeshStandardMaterial({
    color: "#2C2B28",
    roughness: 0.58,
    metalness: 0.2,
  });

  // 1. Architectural Felt / Suede Desk Mat (0.96 x 0.36 x 0.006, soft beveled edge)
  const matThickness = 0.006;
  const matGeo = new THREE.ExtrudeGeometry(createRoundedRect(0.952, 0.352, 0.012), {
    depth: 0.002,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.004,
    bevelThickness: 0.002,
    curveSegments: 16,
  });
  matGeo.rotateX(Math.PI / 2);
  // Extrude spans y = [-0.004, +0.002]; lift by +0.0042 so bottom rests cleanly above tabletop
  const deskMat = new THREE.Mesh(matGeo, feltMat);
  deskMat.position.set(0, 0.0042, 0);
  group.add(deskMat);

  // 2. Custom CNC-Anodized 75% Mechanical Keyboard (1.32x W/D, 1.12x H, ~5 deg typing slope, flush on mat)
  const kbGroup = new THREE.Group();
  kbGroup.position.set(-0.125, matThickness + 0.0115, 0.01);
  kbGroup.rotation.x = 0.087; // ~5 deg ergonomic typing angle
  kbGroup.scale.set(1.32, 1.12, 1.32);

  const kbWidth = 0.332;
  const kbDepth = 0.142;
  const kbChassisGeo = new THREE.ExtrudeGeometry(
    createRoundedRect(kbWidth, kbDepth, 0.008),
    {
      depth: 0.012,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.003,
      bevelThickness: 0.003,
      curveSegments: 12,
    },
  );
  kbChassisGeo.center();
  kbChassisGeo.rotateX(Math.PI / 2);
  const kbChassis = new THREE.Mesh(kbChassisGeo, kbChassisMat);
  kbGroup.add(kbChassis);

  // Recessed dark switch plate
  const switchPlate = new THREE.Mesh(
    new THREE.BoxGeometry(kbWidth - 0.018, 0.003, kbDepth - 0.018),
    kbPlateMat,
  );
  switchPlate.position.set(0, 0.0075, 0);
  kbGroup.add(switchPlate);

  // Thin warm-ivory (#F3F1EC) status indicator slit near top-right bezel
  const statusSlit = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.0015, 0.002),
    ivoryLedMat,
  );
  statusSlit.position.set(kbWidth * 0.5 - 0.036, 0.0092, -kbDepth * 0.5 + 0.006);
  kbGroup.add(statusSlit);

  // Brushed champagne-bronze rotary volume knob (#B89660) at top-right corner
  const knob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.0095, 0.01, 24),
    bronzeKnobMat,
  );
  knob.position.set(kbWidth * 0.5 - 0.02, 0.013, -kbDepth * 0.5 + 0.02);
  kbGroup.add(knob);

  // 6 sculpted 75% keycap rows (alphas #2E2D2A, modifiers #4D4B45, Esc & Enter #C85A32)
  const keyHeight = 0.0065;
  const keyGap = 0.0024;
  const unit = 0.019;
  const startX = -kbWidth * 0.5 + 0.016;
  const startZ = -kbDepth * 0.5 + 0.018;

  type KeySpec = { u: number; kind: "alpha" | "mod" | "accent" };
  const rows: KeySpec[][] = [
    // Row 0: Esc + F1..F12 + Del (leaving top-right slot for rotary knob)
    [
      { u: 1, kind: "accent" },
      ...Array.from({ length: 12 }, (_, idx) => ({
        u: 1,
        kind: (idx >= 4 && idx <= 7 ? "mod" : "alpha") as "mod" | "alpha",
      })),
      { u: 1, kind: "mod" },
    ],
    // Row 1: Number row + Backspace
    [
      ...Array.from({ length: 13 }, () => ({ u: 1, kind: "alpha" as const })),
      { u: 2, kind: "mod" },
      { u: 1, kind: "mod" },
    ],
    // Row 2: Tab + QWERTY + PgUp
    [
      { u: 1.5, kind: "mod" },
      ...Array.from({ length: 13 }, () => ({ u: 1, kind: "alpha" as const })),
      { u: 1.5, kind: "mod" },
    ],
    // Row 3: Caps + Home row + Enter (accent) + PgDn
    [
      { u: 1.75, kind: "mod" },
      ...Array.from({ length: 11 }, () => ({ u: 1, kind: "alpha" as const })),
      { u: 2.25, kind: "accent" },
      { u: 1, kind: "mod" },
    ],
    // Row 4: Shift + Z row + Shift + Up + End
    [
      { u: 2.25, kind: "mod" },
      ...Array.from({ length: 10 }, () => ({ u: 1, kind: "alpha" as const })),
      { u: 1.75, kind: "mod" },
      { u: 1, kind: "mod" },
      { u: 1, kind: "mod" },
    ],
    // Row 5: Bottom mods + 6.25u Spacebar + Arrows
    [
      { u: 1.25, kind: "mod" },
      { u: 1.25, kind: "mod" },
      { u: 1.25, kind: "mod" },
      { u: 6.25, kind: "alpha" },
      { u: 1, kind: "mod" },
      { u: 1, kind: "mod" },
      { u: 1, kind: "mod" },
      { u: 1, kind: "mod" },
      { u: 1, kind: "mod" },
      { u: 1, kind: "mod" },
    ],
  ];

  rows.forEach((row, rIdx) => {
    let cursorX = startX;
    const z = startZ + rIdx * (unit + keyGap * 0.4);
    for (const key of row) {
      const w = key.u * unit - keyGap;
      const d = unit - keyGap;
      const mat =
        key.kind === "accent"
          ? accentKeyMat
          : key.kind === "mod"
            ? modKeyMat
            : alphaKeyMat;
      const keycap = new THREE.Mesh(
        new THREE.BoxGeometry(w, keyHeight, d),
        mat,
      );
      keycap.position.set(cursorX + w * 0.5, 0.011, z);
      kbGroup.add(keycap);
      cursorX += key.u * unit;
    }
  });

  group.add(kbGroup);

  // 3. Defined Ergonomic Sculpted Wireless Mouse (~1.16x scale, flush on desk mat)
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(0.245, matThickness + 0.0002, 0.015);
  mouseGroup.rotation.y = -0.06;
  mouseGroup.scale.setScalar(1.16);

  // Thin dark base plinth grounded flush at y = 0 on the desk mat
  const basePlinthGeo = new THREE.ExtrudeGeometry(
    createRoundedRect(0.064, 0.114, 0.026),
    {
      depth: 0.004,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.0015,
      bevelThickness: 0.001,
    },
  );
  basePlinthGeo.rotateX(Math.PI / 2);
  const basePlinth = new THREE.Mesh(basePlinthGeo, mousePlinthMat);
  basePlinth.position.set(0, 0.004, 0);
  mouseGroup.add(basePlinth);

  // Smooth arched ergonomic palm shell (#4A4843, bevelSegments: 8)
  const mouseBodyGeo = new THREE.ExtrudeGeometry(createMouseSideProfile(), {
    depth: 0.044,
    bevelEnabled: true,
    bevelSegments: 8,
    bevelSize: 0.012,
    bevelThickness: 0.014,
    curveSegments: 24,
  });
  // Profile X (-front..+back) -> Z (-front..+back), extrusion depth -> X
  mouseBodyGeo.translate(0, 0, -0.022);
  mouseBodyGeo.rotateY(-Math.PI / 2);
  const mouseBody = new THREE.Mesh(mouseBodyGeo, mouseShellMat);
  mouseBody.position.set(0, 0.013, 0);
  mouseGroup.add(mouseBody);

  // Split left and right click paddles (#54514B) separated by recessed center seam
  const paddleGeo = new THREE.ExtrudeGeometry(
    createRoundedRect(0.022, 0.042, 0.008),
    {
      depth: 0.005,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.002,
      bevelThickness: 0.002,
    },
  );
  paddleGeo.center();
  paddleGeo.rotateX(Math.PI / 2);
  for (const sx of [-0.014, 0.014]) {
    const paddle = new THREE.Mesh(paddleGeo, mousePaddleMat);
    paddle.position.set(sx, 0.036, -0.029);
    paddle.rotation.x = 0.34;
    mouseGroup.add(paddle);
  }

  // Contoured left/inner-flank thumb-rest ledge (#3E3C37) + two side thumb buttons (#625F57)
  const thumbRestGeo = new THREE.ExtrudeGeometry(
    createRoundedRect(0.064, 0.012, 0.005),
    {
      depth: 0.014,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.004,
      bevelThickness: 0.004,
    },
  );
  thumbRestGeo.center();
  thumbRestGeo.rotateY(Math.PI / 2);
  const thumbRest = new THREE.Mesh(thumbRestGeo, mouseThumbMat);
  thumbRest.position.set(-0.034, 0.011, 0.005);
  mouseGroup.add(thumbRest);

  for (const bz of [-0.012, 0.008]) {
    const sideBtn = new THREE.Mesh(
      new THREE.BoxGeometry(0.004, 0.006, 0.015),
      mouseThumbBtnMat,
    );
    sideBtn.position.set(-0.035, 0.024, bz);
    mouseGroup.add(sideBtn);
  }

  // Raised machined ribbed scroll wheel (#C8C4BA) protruding between the click paddles
  const scrollWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0085, 0.0085, 0.006, 20),
    mouseWheelMat,
  );
  scrollWheel.rotation.z = Math.PI / 2;
  scrollWheel.position.set(0, 0.038, -0.031);
  mouseGroup.add(scrollWheel);

  // Tiny warm-ivory (#F3F1EC) battery/active dot
  const mouseLed = new THREE.Mesh(
    new THREE.CircleGeometry(0.0018, 12),
    ivoryLedMat,
  );
  mouseLed.rotation.x = -Math.PI / 2;
  mouseLed.position.set(0, 0.051, -0.002);
  mouseGroup.add(mouseLed);

  group.add(mouseGroup);

  return group;
}
