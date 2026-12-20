import * as THREE from "three";

const UP_AXIS = new THREE.Vector3(0, 1, 0);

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

function createWalnutWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#7E5A3B";
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 3) {
      const wave = Math.sin(y * 0.09) * 0.5 + Math.cos(y * 0.23) * 0.5;
      ctx.fillStyle =
        wave > 0.2
          ? "rgba(104, 70, 44, 0.16)"
          : wave < -0.2
            ? "rgba(146, 108, 74, 0.14)"
            : "rgba(92, 62, 38, 0.08)";
      ctx.fillRect(0, y, 512, 2);
    }

    ctx.strokeStyle = "rgba(74, 48, 28, 0.18)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 90; i += 1) {
      const yBase = (i * 5.7) % 512;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      ctx.bezierCurveTo(
        170,
        yBase + Math.sin(i) * 4,
        340,
        yBase - Math.cos(i) * 4,
        512,
        yBase,
      );
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

/**
 * Places a square-profile steel bar between two shared 3D vertex points with slight overlap
 * at the endpoints so every welded joint is solid and flush with zero gaps or spikes.
 */
function createTubeBetween(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  size: number,
  material: THREE.Material,
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const distance = dir.length();
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(size, distance + size * 0.75, size),
    material,
  );
  bar.position.addVectors(p1, p2).multiplyScalar(0.5);
  bar.quaternion.setFromUnitVectors(UP_AXIS, dir.normalize());
  return bar;
}

/**
 * Builds the architectural warm walnut tabletop (`y = 0.750` top surface) seated on a
 * welded vertex-joined dark charcoal-steel frame (`y = 0` flush on studio floor).
 */
export function buildWalnutAngledDesk(): THREE.Group {
  const desk = new THREE.Group();
  desk.name = "Walnut_Angled_Desk";

  const walnutTex = createWalnutWoodTexture();
  const walnutMat = new THREE.MeshStandardMaterial({
    map: walnutTex,
    color: "#FFFFFF",
    roughness: 0.56,
    metalness: 0.04,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: "#2B2A28",
    roughness: 0.42,
    metalness: 0.45,
  });

  // 1. Warm Walnut Tabletop (2.20 x 0.048 x 0.94, beveled edges, top flush at y = 0.750)
  const topWidth = 2.2;
  const topDepth = 0.94;
  const topGeo = new THREE.ExtrudeGeometry(
    createRoundedRect(topWidth - 0.012, topDepth - 0.012, 0.016),
    {
      depth: 0.036,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelSize: 0.006,
      bevelThickness: 0.006,
      curveSegments: 12,
    },
  );
  const uvAttr = topGeo.attributes.uv;
  const posAttr = topGeo.attributes.position;
  for (let i = 0; i < uvAttr.count; i += 1) {
    uvAttr.setXY(
      i,
      (posAttr.getX(i) + topWidth * 0.5) / topWidth,
      (posAttr.getY(i) + topDepth * 0.5) / topDepth,
    );
  }
  uvAttr.needsUpdate = true;

  topGeo.rotateX(Math.PI / 2);
  const tabletop = new THREE.Mesh(topGeo, walnutMat);
  tabletop.position.set(0, 0.744, 0); // top at 0.750, underside at 0.702
  desk.add(tabletop);

  // 2. Welded Vertex-Joined Side Frames & Cross-Rails
  const beamSize = 0.036;
  const halfBeam = beamSize * 0.5;
  const H_top = 0.702 - halfBeam; // top steel face sits flush at y = 0.702
  const yFloor = halfBeam; // bottom steel face rests flush on y = 0.000
  const xInset = 0.14;
  const xLeft = -topWidth * 0.5 + xInset;
  const xRight = topWidth * 0.5 - xInset;
  const zFront = topDepth * 0.5 - 0.06;
  const zBack = -topDepth * 0.5 + 0.06;
  const zSpan = zFront - zBack;

  const sideJoints = (x: number) => {
    const topFront = new THREE.Vector3(x, H_top, zFront);
    const topBack = new THREE.Vector3(x, H_top, zBack);
    const kneeFront = new THREE.Vector3(x, H_top * 0.54, zFront + 0.06);
    const footFront = new THREE.Vector3(x, yFloor, zFront - 0.04);
    const footBack = new THREE.Vector3(x, yFloor, zBack + 0.04);
    const kneeBack = new THREE.Vector3(x, H_top * 0.54, zBack - 0.06);

    // Every inner Y-brace endpoint lies directly on a perimeter leg/rail vector via lerpVectors
    const braceTop = new THREE.Vector3().lerpVectors(topFront, topBack, 0.36);
    const braceMid = new THREE.Vector3(x, H_top * 0.66, zFront - zSpan * 0.26);
    const braceRearTarget = new THREE.Vector3().lerpVectors(topBack, kneeBack, 0.46);

    return {
      topFront,
      topBack,
      kneeFront,
      footFront,
      footBack,
      kneeBack,
      braceTop,
      braceMid,
      braceRearTarget,
    };
  };

  const left = sideJoints(xLeft);
  const right = sideJoints(xRight);

  for (const side of [left, right]) {
    const members: Array<[THREE.Vector3, THREE.Vector3]> = [
      [side.topFront, side.topBack],
      [side.topFront, side.kneeFront],
      [side.kneeFront, side.footFront],
      [side.footFront, side.footBack],
      [side.footBack, side.kneeBack],
      [side.kneeBack, side.topBack],
      [side.braceTop, side.braceMid],
      [side.braceMid, side.kneeFront],
      [side.braceMid, side.braceRearTarget],
    ];
    for (const [p1, p2] of members) {
      desk.add(createTubeBetween(p1, p2, beamSize, steelMat));
    }
  }

  // Front & rear under-top apron rails + lower horizontal cross-stretcher welded to both side frames
  desk.add(createTubeBetween(left.topFront, right.topFront, beamSize * 0.85, steelMat));
  desk.add(createTubeBetween(left.topBack, right.topBack, beamSize * 0.85, steelMat));
  desk.add(createTubeBetween(left.kneeBack, right.kneeBack, beamSize * 0.88, steelMat));

  return desk;
}
