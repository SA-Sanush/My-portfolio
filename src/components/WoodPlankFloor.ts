import * as THREE from "three";

const PLANK_TONES = [
  "#9C724A",
  "#8F6640",
  "#A67B52",
  "#825B37",
] as const;

/**
 * Generates a tileable 2048x2048 architectural hardwood floor (`~8:1` narrow running-bond planks)
 * with fine longitudinal grain, cathedral rings, micro-pores, and calibrated roughness/bump maps.
 */
export function buildWoodPlankFloor(): THREE.Mesh {
  const size = 2048;
  const rows = 16; // 128px tall planks x 1024px wide -> 8:1 architectural plank ratio
  const plankH = size / rows;
  const plankW = size / 2;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx && rCtx && bCtx) {
    cCtx.fillStyle = "#8F6640";
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "rgb(138, 138, 138)"; // ~0.54 roughness
    rCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "rgb(140, 140, 140)";
    bCtx.fillRect(0, 0, size, size);

    const rowOffsets = [
      0, 0.37, 0.73, 0.18, 0.56, 0.89, 0.29, 0.64,
      0.11, 0.48, 0.82, 0.24, 0.61, 0.93, 0.33, 0.69,
    ];

    for (let r = 0; r < rows; r += 1) {
      const y0 = r * plankH;
      const offsetPx = Math.floor(rowOffsets[r % rowOffsets.length] * size);

      for (let p = -1; p < 3; p += 1) {
        const x0 = p * plankW + offsetPx;
        const toneIdx = (r * 5 + p * 3 + 16) % PLANK_TONES.length;
        const baseColor = PLANK_TONES[toneIdx];

        // Calibrated per-plank roughness in 0.42..0.60 (rgb 107..153)
        const baseRough = 112 + ((r * 13 + p * 19 + 32) % 36);

        cCtx.save();
        cCtx.beginPath();
        cCtx.rect(x0, y0, plankW, plankH);
        cCtx.clip();
        cCtx.fillStyle = baseColor;
        cCtx.fillRect(x0, y0, plankW, plankH);

        rCtx.save();
        rCtx.beginPath();
        rCtx.rect(x0, y0, plankW, plankH);
        rCtx.clip();
        rCtx.fillStyle = `rgb(${baseRough}, ${baseRough}, ${baseRough})`;
        rCtx.fillRect(x0, y0, plankW, plankH);

        bCtx.save();
        bCtx.beginPath();
        bCtx.rect(x0, y0, plankW, plankH);
        bCtx.clip();
        bCtx.fillStyle = "rgb(144, 144, 144)";
        bCtx.fillRect(x0, y0, plankW, plankH);

        // High-frequency longitudinal wood grain fibers
        for (let f = 0; f < 64; f += 1) {
          const fy = y0 + (f / 64) * plankH;
          const isDark = f % 3 === 0;
          cCtx.strokeStyle = isDark
            ? "rgba(86, 52, 26, 0.12)"
            : "rgba(196, 154, 108, 0.08)";
          cCtx.lineWidth = 1;
          cCtx.beginPath();
          cCtx.moveTo(x0, fy);
          cCtx.bezierCurveTo(
            x0 + plankW * 0.33,
            fy + Math.sin(f * 0.7 + r) * 3.5,
            x0 + plankW * 0.67,
            fy - Math.cos(f * 0.7 + p) * 3.5,
            x0 + plankW,
            fy,
          );
          cCtx.stroke();

          const rShade = isDark ? baseRough + 18 : baseRough - 10;
          rCtx.strokeStyle = `rgb(${rShade}, ${rShade}, ${rShade})`;
          rCtx.lineWidth = 1;
          rCtx.beginPath();
          rCtx.moveTo(x0, fy);
          rCtx.lineTo(x0 + plankW, fy);
          rCtx.stroke();

          bCtx.strokeStyle = isDark ? "rgb(122, 122, 122)" : "rgb(154, 154, 154)";
          bCtx.lineWidth = 1;
          bCtx.beginPath();
          bCtx.moveTo(x0, fy);
          bCtx.lineTo(x0 + plankW, fy);
          bCtx.stroke();
        }

        // Subtle cathedral growth rings
        const ringX = x0 + plankW * (0.3 + ((r + p + 4) % 3) * 0.2);
        const ringY = y0 + plankH * 0.5;
        for (let ring = 1; ring <= 5; ring += 1) {
          cCtx.strokeStyle = "rgba(92, 58, 30, 0.11)";
          cCtx.lineWidth = 1.2;
          cCtx.beginPath();
          cCtx.ellipse(ringX, ringY, ring * 44, ring * 7.5, 0.015, 0, Math.PI * 2);
          cCtx.stroke();
        }

        // Delicate wood pores along plank length
        cCtx.fillStyle = "rgba(68, 40, 20, 0.18)";
        bCtx.fillStyle = "rgb(106, 106, 106)";
        for (let pore = 0; pore < 28; pore += 1) {
          const px = x0 + ((pore * 137 + r * 73) % (plankW - 24)) + 8;
          const py = y0 + ((pore * 53 + p * 31) % (plankH - 12)) + 6;
          cCtx.fillRect(px, py, 14, 1);
          bCtx.fillRect(px, py, 14, 1);
        }

        // Subtle vertical end-joint bevel seam
        cCtx.fillStyle = "rgba(66, 42, 22, 0.48)";
        cCtx.fillRect(x0, y0, 2, plankH);
        rCtx.fillStyle = "rgb(192, 192, 192)";
        rCtx.fillRect(x0, y0, 3, plankH);
        bCtx.fillStyle = "rgb(64, 64, 64)";
        bCtx.fillRect(x0, y0, 3, plankH);

        bCtx.restore();
        rCtx.restore();
        cCtx.restore();
      }

      // Fine horizontal plank bevel seam
      cCtx.fillStyle = "rgba(66, 42, 22, 0.48)";
      cCtx.fillRect(0, y0, size, 2);
      cCtx.fillStyle = "rgba(210, 174, 130, 0.12)";
      cCtx.fillRect(0, y0 + 2, size, 1);

      rCtx.fillStyle = "rgb(196, 196, 196)";
      rCtx.fillRect(0, y0, size, 3);
      bCtx.fillStyle = "rgb(60, 60, 60)";
      bCtx.fillRect(0, y0, size, 3);
    }
  }

  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.repeat.set(4, 4);
  colorTex.anisotropy = 8;

  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.repeat.set(4, 4);
  roughTex.anisotropy = 8;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(4, 4);
  bumpTex.anisotropy = 8;

  const floorMat = new THREE.MeshStandardMaterial({
    map: colorTex,
    roughnessMap: roughTex,
    bumpMap: bumpTex,
    bumpScale: 0.008,
    roughness: 1.0,
    metalness: 0.04,
  });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 6.8), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -0.15);
  floor.receiveShadow = false;
  return floor;
}
