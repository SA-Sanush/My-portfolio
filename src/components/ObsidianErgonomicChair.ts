import * as THREE from "three";

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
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

function createSeatProfileShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.2, -0.032);
  s.lineTo(0.18, -0.032);
  s.quadraticCurveTo(0.225, -0.032, 0.23, 0.002);
  s.quadraticCurveTo(0.225, 0.038, 0.175, 0.04);
  s.lineTo(-0.185, 0.038);
  s.quadraticCurveTo(-0.22, 0.034, -0.22, 0.0);
  s.quadraticCurveTo(-0.22, -0.032, -0.2, -0.032);
  return s;
}

function createStarSpokeShape(length: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.022, 0);
  s.lineTo(0.022, 0);
  s.lineTo(0.013, length);
  s.quadraticCurveTo(0, length + 0.01, -0.013, length);
  s.closePath();
  return s;
}

function createBreathableMeshTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx && bCtx) {
    cCtx.clearRect(0, 0, size, size);
    cCtx.fillStyle = "rgba(47, 46, 43, 0.16)";
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "rgb(70, 70, 70)";
    bCtx.fillRect(0, 0, size, size);

    cCtx.strokeStyle = "rgba(47, 46, 43, 0.96)";
    cCtx.lineWidth = 5;
    bCtx.strokeStyle = "rgb(230, 230, 230)";
    bCtx.lineWidth = 5;

    const step = 16;
    for (let i = 0; i <= size; i += step) {
      cCtx.beginPath();
      cCtx.moveTo(i, 0);
      cCtx.lineTo(i, size);
      cCtx.stroke();

      cCtx.beginPath();
      cCtx.moveTo(0, i);
      cCtx.lineTo(size, i);
      cCtx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(i, 0);
      bCtx.lineTo(i, size);
      bCtx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(0, i);
      bCtx.lineTo(size, i);
      bCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(14, 16);
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(14, 16);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

/**
 * Builds an ergonomic mesh office task chair (`y = 0` at bottom of casters) using smooth
 * beveled extrusions, curved spine geometry, and tubular supports (zero BoxGeometry blocks).
 */
export function buildObsidianErgonomicChair(): THREE.Group {
  const chair = new THREE.Group();
  chair.name = "Ergonomic_Mesh_Task_Chair";

  const frameMat = new THREE.MeshStandardMaterial({
    color: "#232220",
    roughness: 0.52,
    metalness: 0.14,
  });
  const headrestMat = new THREE.MeshStandardMaterial({
    color: "#2A2927",
    roughness: 0.68,
    metalness: 0.04,
  });
  const seatFabricMat = new THREE.MeshStandardMaterial({
    color: "#262523",
    roughness: 0.7,
    metalness: 0.04,
  });
  const armPadMat = new THREE.MeshStandardMaterial({
    color: "#353330",
    roughness: 0.58,
    metalness: 0.08,
  });
  const starBaseMat = new THREE.MeshStandardMaterial({
    color: "#6E6C66",
    roughness: 0.28,
    metalness: 0.78,
  });
  const cylinderMat = new THREE.MeshStandardMaterial({
    color: "#2C2B29",
    roughness: 0.36,
    metalness: 0.55,
  });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: "#242321",
    roughness: 0.56,
    metalness: 0.14,
  });

  const { map: meshMap, bumpMap: meshBump } = createBreathableMeshTextures();
  const backrestMeshMat = new THREE.MeshStandardMaterial({
    map: meshMap,
    bumpMap: meshBump,
    bumpScale: 0.0025,
    color: "#FFFFFF",
    transparent: true,
    opacity: 0.58,
    roughness: 0.72,
    metalness: 0.06,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // 1. Tapered 5-Star Base & Rounded Dual-Wheel Casters (y = 0 flush on floor)
  const centerHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.046, 0.044, 24),
    cylinderMat,
  );
  centerHub.position.set(0, 0.095, 0);
  chair.add(centerHub);

  const starRadius = 0.31;
  const spokeGeo = new THREE.ExtrudeGeometry(createStarSpokeShape(starRadius), {
    depth: 0.016,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.004,
    bevelThickness: 0.004,
  });
  spokeGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 5; i += 1) {
    const angle = (i / 5) * Math.PI * 2 + 0.18;
    const dx = Math.sin(angle);
    const dz = Math.cos(angle);

    const spokeGroup = new THREE.Group();
    spokeGroup.rotation.y = angle;
    const spoke = new THREE.Mesh(spokeGeo, starBaseMat);
    spoke.position.set(0, 0.098, 0);
    spoke.rotation.x = 0.12;
    spokeGroup.add(spoke);
    chair.add(spokeGroup);

    const cx = dx * starRadius;
    const cz = dz * starRadius;

    const socket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.013, 0.022, 16),
      starBaseMat,
    );
    socket.position.set(cx, 0.052, cz);
    chair.add(socket);

    const casterGroup = new THREE.Group();
    casterGroup.position.set(cx, 0.025, cz);
    casterGroup.rotation.y = angle + 0.3;

    const wheelGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.011, 24);
    for (const wx of [-0.011, 0.011]) {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0, 0);
      casterGroup.add(wheel);
    }

    const hood = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.024, 0.032, 16, 1, false, 0, Math.PI),
      frameMat,
    );
    hood.rotation.z = Math.PI / 2;
    hood.position.set(0, 0.008, 0);
    casterGroup.add(hood);

    chair.add(casterGroup);
  }

  // Pneumatic gas-lift cylinder
  const gasCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.023, 0.026, 0.31, 20),
    cylinderMat,
  );
  gasCylinder.position.set(0, 0.255, 0);
  chair.add(gasCylinder);

  const gasCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.031, 0.036, 0.12, 20),
    frameMat,
  );
  gasCollar.position.set(0, 0.165, 0);
  chair.add(gasCollar);

  // 2. Under-seat tilt hub & beveled adjustment paddle
  const mechHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.118, 0.034, 20),
    cylinderMat,
  );
  mechHub.position.set(0, 0.422, 0.01);
  chair.add(mechHub);

  const leverRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0045, 0.0045, 0.15, 10),
    cylinderMat,
  );
  leverRod.rotation.z = Math.PI / 2;
  leverRod.position.set(0.155, 0.415, 0.02);
  chair.add(leverRod);

  const paddleGeo = new THREE.ExtrudeGeometry(
    createRoundedRectShape(0.048, 0.022, 0.008),
    { depth: 0.006, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.002, bevelThickness: 0.002 },
  );
  paddleGeo.rotateX(Math.PI / 2);
  const leverPaddle = new THREE.Mesh(paddleGeo, frameMat);
  leverPaddle.position.set(0.225, 0.418, 0.02);
  chair.add(leverPaddle);

  // 3. Waterfall Seat Cushion (ExtrudeGeometry, bevelSegments: 8)
  const seatGeo = new THREE.ExtrudeGeometry(createSeatProfileShape(), {
    depth: 0.44,
    bevelEnabled: true,
    bevelSegments: 8,
    bevelSize: 0.022,
    bevelThickness: 0.024,
    curveSegments: 24,
  });
  seatGeo.translate(0, 0, -0.22);
  seatGeo.rotateY(-Math.PI / 2);
  const seatMesh = new THREE.Mesh(seatGeo, seatFabricMat);
  seatMesh.position.set(0, 0.468, -0.01);
  chair.add(seatMesh);

  // 4. Sculpted T-Armrests (TubeGeometry brackets + CylinderGeometry columns + beveled pads)
  const armPadGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.072, 0.23, 0.024), {
    depth: 0.014,
    bevelEnabled: true,
    bevelSegments: 6,
    bevelSize: 0.008,
    bevelThickness: 0.008,
  });
  armPadGeo.center();
  armPadGeo.rotateX(Math.PI / 2);

  for (const sx of [-1, 1]) {
    const bracketCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.18, 0.436, 0.01),
      new THREE.Vector3(sx * 0.255, 0.438, 0.01),
      new THREE.Vector3(sx * 0.275, 0.475, 0.01),
    ]);
    const bracket = new THREE.Mesh(
      new THREE.TubeGeometry(bracketCurve, 12, 0.014, 12, false),
      frameMat,
    );
    chair.add(bracket);

    const armPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.018, 0.175, 16),
      frameMat,
    );
    armPost.position.set(sx * 0.278, 0.558, 0.01);
    armPost.rotation.z = sx * -0.05;
    chair.add(armPost);

    const armCap = new THREE.Mesh(armPadGeo, armPadMat);
    armCap.position.set(sx * 0.282, 0.65, -0.005);
    chair.add(armCap);
  }

  // 5. Tapered Ergonomic Shield Backrest Frame, Woven Mesh, Neck Bracket & Wide Contoured Headrest
  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.425, 0.05),
    new THREE.Vector3(0, 0.445, 0.16),
    new THREE.Vector3(0, 0.515, 0.208),
  ]);
  const spineSupport = new THREE.Mesh(
    new THREE.TubeGeometry(spineCurve, 18, 0.02, 14, false),
    frameMat,
  );
  chair.add(spineSupport);

  const backrestGroup = new THREE.Group();
  backrestGroup.position.set(0, 0.505, 0.205);
  backrestGroup.rotation.x = 0.14;

  // Wider tapered ergonomic shield/trapezoid frame (~0.52 upper shoulders -> ~0.42 waist)
  const frameLoopCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0.018, 0.006),
      new THREE.Vector3(0.165, 0.026, 0.008),
      new THREE.Vector3(0.194, 0.085, 0.012),
      new THREE.Vector3(0.212, 0.26, 0.018),
      new THREE.Vector3(0.242, 0.445, 0.014),
      new THREE.Vector3(0.222, 0.525, 0.004),
      new THREE.Vector3(0.125, 0.548, -0.004),
      new THREE.Vector3(0, 0.554, -0.006),
      new THREE.Vector3(-0.125, 0.548, -0.004),
      new THREE.Vector3(-0.222, 0.525, 0.004),
      new THREE.Vector3(-0.242, 0.445, 0.014),
      new THREE.Vector3(-0.212, 0.26, 0.018),
      new THREE.Vector3(-0.194, 0.085, 0.012),
      new THREE.Vector3(-0.165, 0.026, 0.008),
    ],
    true,
  );
  const backFrame = new THREE.Mesh(
    new THREE.TubeGeometry(frameLoopCurve, 80, 0.019, 18, true),
    frameMat,
  );
  backrestGroup.add(backFrame);

  // Clean curved woven mesh sheet fitted strictly inside the tapered tube perimeter
  const meshGeo = new THREE.PlaneGeometry(1, 1, 32, 28);
  const meshPos = meshGeo.attributes.position;
  for (let i = 0; i < meshPos.count; i += 1) {
    // u in [-0.5, +0.5], v in [0, 1]
    const u = meshPos.getX(i);
    const v = meshPos.getY(i) + 0.5;
    const y = 0.034 + v * 0.506;
    // Tapered inner half-width strictly inside the 0.019 tube loop
    let halfW: number;
    if (v < 0.14) {
      halfW = 0.155 + 0.028 * (v / 0.14);
    } else if (v < 0.82) {
      halfW = 0.183 + 0.048 * ((v - 0.14) / 0.68);
    } else {
      halfW = 0.231 - 0.042 * ((v - 0.82) / 0.18);
    }
    const x = u * 2 * halfW;
    const nx = u * 2;
    // Subtle ergonomic S-curve + side wrap matching frameLoopCurve Z
    const sCurveZ = 0.012 * Math.sin(v * Math.PI) - 0.006 * v;
    const z = 0.005 + sCurveZ + 0.010 * (nx * nx);
    meshPos.setXYZ(i, x, y, z);
  }
  meshPos.needsUpdate = true;
  meshGeo.computeVertexNormals();

  const meshPanel = new THREE.Mesh(meshGeo, backrestMeshMat);
  backrestGroup.add(meshPanel);

  // Short, sturdy chamfered rectangular neck support bracket seated flush into crown & headrest
  const neckBracketGeo = new THREE.ExtrudeGeometry(
    createRoundedRectShape(0.056, 0.024, 0.006),
    {
      depth: 0.105,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.003,
      bevelThickness: 0.003,
    },
  );
  neckBracketGeo.center();
  neckBracketGeo.rotateX(Math.PI / 2);
  const neckPost = new THREE.Mesh(neckBracketGeo, frameMat);
  neckPost.position.set(0, 0.598, -0.008);
  neckPost.rotation.x = -0.08;
  backrestGroup.add(neckPost);

  // Wide, gently curved rectangular-oval ergonomic headrest pad (~0.30w x 0.15h x 0.065d)
  const headrestGeo = new THREE.ExtrudeGeometry(
    createRoundedRectShape(0.27, 0.12, 0.045),
    {
      depth: 0.021,
      bevelEnabled: true,
      bevelSegments: 6,
      bevelSize: 0.015,
      bevelThickness: 0.022,
      curveSegments: 24,
    },
  );
  headrestGeo.center();
  const hPos = headrestGeo.attributes.position;
  for (let i = 0; i < hPos.count; i += 1) {
    const hx = hPos.getX(i);
    const hz = hPos.getZ(i);
    // Gentle forward bow at the sides to cradle the head ergonomically
    const normX = hx / 0.15;
    hPos.setZ(i, hz - 0.016 * (normX * normX));
  }
  hPos.needsUpdate = true;
  headrestGeo.computeVertexNormals();

  const headrestMesh = new THREE.Mesh(headrestGeo, headrestMat);
  headrestMesh.position.set(0, 0.695, -0.018);
  headrestMesh.rotation.x = -0.14;
  backrestGroup.add(headrestMesh);

  chair.add(backrestGroup);

  return chair;
}
