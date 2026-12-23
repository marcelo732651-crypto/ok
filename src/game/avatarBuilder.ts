import * as THREE from 'three';
import { CATALOG_BY_ID } from '../shared/catalog';
import type { AvatarAppearance } from '../shared/types';

export interface AvatarRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  spine: THREE.Group;
  chest: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  nameAnchor: THREE.Object3D;
  leftWing?: THREE.Group;
  rightWing?: THREE.Group;
  haloGroup?: THREE.Group;
  dispose: () => void;
}

// ---------- PROCEDURAL TEXTURES ----------

function createSkinTattooTexture(
  skinHex: string,
  tattooStyle: string,
  isArm: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 512, 512);

  // Soft anatomical shading gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, 'rgba(30,10,5,0.12)');
  grad.addColorStop(0.28, 'rgba(255,236,220,0.08)');
  grad.addColorStop(0.5, 'rgba(255,244,234,0.05)');
  grad.addColorStop(0.75, 'rgba(255,236,220,0.08)');
  grad.addColorStop(1, 'rgba(30,10,5,0.14)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle organic skin pores
  ctx.fillStyle = 'rgba(60,25,15,0.024)';
  for (let i = 0; i < 650; i++) {
    const x = (i * 97 + (i % 7) * 13) % 512;
    const y = (i * 193 + (i % 5) * 19) % 512;
    ctx.fillRect(x, y, 2, 2);
  }

  if (tattooStyle && tattooStyle !== 'none') {
    ctx.save();
    if (tattooStyle === 'tribal_sleeve') {
      ctx.strokeStyle = 'rgba(14,15,20,0.88)';
      ctx.fillStyle = 'rgba(14,15,20,0.82)';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let band = 0; band < 7; band++) {
        const y = 36 + band * 68;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(0, y + 18);
        ctx.bezierCurveTo(120, y - 34, 240, y + 40, 360, y - 18);
        ctx.bezierCurveTo(430, y - 38, 480, y + 20, 512, y + 6);
        ctx.stroke();

        ctx.beginPath();
        const peak = 70 + (band % 2) * 180;
        ctx.moveTo(peak, y - 28);
        ctx.lineTo(peak + 72, y + 8);
        ctx.lineTo(peak + 18, y + 42);
        ctx.lineTo(peak + 28, y + 8);
        ctx.closePath();
        ctx.fill();
      }
    } else if (tattooStyle === 'dragon_oriental') {
      ctx.fillStyle = 'rgba(20,18,28,0.22)';
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(80 + i * 56, 440 - i * 48, 54, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(18,14,20,0.9)';
      ctx.lineWidth = 34;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(40, 470);
      ctx.bezierCurveTo(260, 400, 60, 220, 340, 175);
      ctx.bezierCurveTo(470, 155, 360, 50, 210, 75);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(166,38,54,0.85)';
      ctx.lineWidth = 10;
      for (let i = 0; i < 16; i++) {
        const cx = 65 + i * 24;
        const cy = 440 - i * 23 + Math.sin(i * 0.7) * 28;
        ctx.beginPath();
        ctx.arc(cx, cy, 13, 0.2, Math.PI * 1.4);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(229,169,60,0.95)';
      ctx.beginPath();
      ctx.arc(215, 72, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (tattooStyle === 'roses_dagger') {
      const bladeGrad = ctx.createLinearGradient(230, 40, 282, 390);
      bladeGrad.addColorStop(0, 'rgba(180,188,204,0.82)');
      bladeGrad.addColorStop(0.5, 'rgba(42,46,56,0.9)');
      bladeGrad.addColorStop(1, 'rgba(180,188,204,0.8)');
      ctx.fillStyle = bladeGrad;
      ctx.beginPath();
      ctx.moveTo(256, 36);
      ctx.lineTo(286, 330);
      ctx.lineTo(256, 465);
      ctx.lineTo(226, 330);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(16,16,20,0.92)';
      ctx.lineWidth = 6;
      ctx.stroke();
      for (const [rx, ry, rr] of [
        [170, 178, 56],
        [342, 232, 48],
        [256, 118, 38],
      ]) {
        ctx.fillStyle = 'rgba(146,24,42,0.88)';
        ctx.beginPath();
        ctx.arc(rx, ry, rr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(28,8,14,0.9)';
        ctx.lineWidth = 4;
        for (let ring = 0.85; ring > 0.2; ring -= 0.22) {
          ctx.beginPath();
          ctx.arc(rx, ry, rr * ring, ring * 3, ring * 3 + Math.PI * 1.45);
          ctx.stroke();
        }
      }
    } else if (tattooStyle === 'geometric_sleeve') {
      ctx.strokeStyle = 'rgba(14,16,22,0.88)';
      ctx.lineWidth = 4;
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 6; col++) {
          const cx = 42 + col * 92 + (row % 2) * 46;
          const cy = 36 + row * 74;
          ctx.beginPath();
          ctx.moveTo(cx, cy - 38);
          ctx.lineTo(cx + 42, cy);
          ctx.lineTo(cx, cy + 38);
          ctx.lineTo(cx - 42, cy);
          ctx.closePath();
          if ((row + col) % 3 === 0) {
            ctx.fillStyle = 'rgba(16,18,24,0.75)';
            ctx.fill();
          }
          ctx.stroke();
        }
      }
    } else if (tattooStyle === 'skull_smoke') {
      ctx.strokeStyle = 'rgba(20,20,28,0.42)';
      ctx.lineWidth = 38;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(40, 480);
      ctx.bezierCurveTo(120, 300, 400, 360, 470, 50);
      ctx.stroke();
      const sy = isArm ? 225 : 245;
      ctx.fillStyle = 'rgba(26,26,34,0.88)';
      ctx.beginPath();
      ctx.arc(256, sy, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = skinHex;
      ctx.beginPath();
      ctx.ellipse(226, sy - 4, 18, 22, -0.1, 0, Math.PI * 2);
      ctx.ellipse(286, sy - 4, 18, 22, 0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (tattooStyle === 'butterfly_fine') {
      const drawButterfly = (cx: number, cy: number, s: number) => {
        ctx.fillStyle = 'rgba(104,54,96,0.62)';
        ctx.strokeStyle = 'rgba(26,14,30,0.88)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(cx - s * 0.65, cy - s * 0.3, s * 0.65, s * 0.42, -0.45, 0, Math.PI * 2);
        ctx.ellipse(cx + s * 0.65, cy - s * 0.3, s * 0.65, s * 0.42, 0.45, 0, Math.PI * 2);
        ctx.ellipse(cx - s * 0.45, cy + s * 0.38, s * 0.44, s * 0.3, 0.35, 0, Math.PI * 2);
        ctx.ellipse(cx + s * 0.45, cy + s * 0.38, s * 0.44, s * 0.3, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      };
      drawButterfly(256, 170, 72);
      drawButterfly(145, 345, 44);
      drawButterfly(375, 365, 38);
    } else if (tattooStyle === 'wings_gold') {
      ctx.strokeStyle = 'rgba(218,165,64,0.94)';
      ctx.lineWidth = 6;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          ctx.beginPath();
          ctx.moveTo(256 + side * 24, 210 + i * 16);
          ctx.quadraticCurveTo(
            256 + side * (110 + i * 20),
            120 + i * 38,
            256 + side * (224 - i * 14),
            175 + i * 48
          );
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGarmentTexture(
  baseHex: string,
  accentHex: string,
  styleKey: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Realistic soft vertical fabric drapery shading (wraps around LatheGeometry u=0..1, front at u=0.5)
  const shade = ctx.createLinearGradient(0, 0, 512, 0);
  shade.addColorStop(0.0, 'rgba(0,0,0,0.28)');
  shade.addColorStop(0.18, 'rgba(255,255,255,0.03)');
  shade.addColorStop(0.32, 'rgba(0,0,0,0.1)');
  shade.addColorStop(0.5, 'rgba(255,255,255,0.09)');
  shade.addColorStop(0.68, 'rgba(0,0,0,0.1)');
  shade.addColorStop(0.82, 'rgba(255,255,255,0.03)');
  shade.addColorStop(1.0, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle ambient occlusion under chest & at hem
  const vShade = ctx.createLinearGradient(0, 0, 0, 512);
  vShade.addColorStop(0, 'rgba(0,0,0,0.18)');
  vShade.addColorStop(0.22, 'rgba(255,255,255,0.06)');
  vShade.addColorStop(0.75, 'rgba(0,0,0,0.05)');
  vShade.addColorStop(1, 'rgba(0,0,0,0.26)');
  ctx.fillStyle = vShade;
  ctx.fillRect(0, 0, 512, 512);

  // Fine textile weave
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let y = 0; y < 512; y += 4) {
    ctx.fillRect(0, y, 512, 1);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.04)';
  for (let x = 0; x < 512; x += 6) {
    ctx.fillRect(x, 0, 1, 512);
  }

  // Front is centered around x = 256 (after rotating lathe mesh cleanly so seam is at back!)
  const fx = 256;

  // Tailored subtle chest folds / seam highlights
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(fx - 78, 12);
  ctx.quadraticCurveTo(fx - 68, 256, fx - 72, 495);
  ctx.moveTo(fx + 78, 12);
  ctx.quadraticCurveTo(fx + 68, 256, fx + 72, 495);
  ctx.stroke();

  if (styleKey === 'tshirt_basic') {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(fx, 8, 56, 0, Math.PI);
    ctx.stroke();
  } else if (styleKey === 'tshirt_oversized') {
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 4;
    ctx.strokeRect(fx - 64, 140, 128, 118);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NOITE', fx, 210);
  } else if (styleKey === 'tank_jersey') {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let y = 0; y < 512; y += 12) {
      for (let x = 0; x < 512; x += 12) {
        ctx.fillRect(x, y, 3, 3);
      }
    }
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 140px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('23', fx, 330);
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('CLUBE VIP', fx, 165);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 466, 512, 16);
  } else if (styleKey === 'shirt_silk_open') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(fx - 11, 0, 22, 512);
    ctx.fillStyle = accentHex;
    for (let y = 175; y < 470; y += 64) {
      ctx.beginPath();
      ctx.arc(fx, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (styleKey === 'jacket_leather') {
    // Inner dark crewneck tee + realistic angled leather zipper + quilted ribs
    ctx.fillStyle = '#191a22';
    ctx.beginPath();
    ctx.moveTo(fx - 46, 0);
    ctx.lineTo(fx + 46, 0);
    ctx.lineTo(fx + 14, 512);
    ctx.lineTo(fx - 14, 512);
    ctx.closePath();
    ctx.fill();
    // Metallic zipper
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(fx - 44, 24);
    ctx.lineTo(fx - 10, 495);
    ctx.stroke();
    // Zipper teeth
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(fx - 44, 24);
    ctx.lineTo(fx - 10, 495);
    ctx.stroke();
    ctx.setLineDash([]);
    // Shoulder quilting highlights
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(fx - 118, 90 + i * 24);
      ctx.lineTo(fx - 64, 112 + i * 24);
      ctx.moveTo(fx + 118, 90 + i * 24);
      ctx.lineTo(fx + 64, 112 + i * 24);
      ctx.stroke();
    }
  } else if (styleKey === 'jacket_bomber') {
    // Ribbed collar & hem band + center zip + varsity patch
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 456, 512, 34);
    ctx.fillRect(fx - 4, 0, 8, 512);
    ctx.fillStyle = '#12131a';
    for (let x = 0; x < 512; x += 14) {
      ctx.fillRect(x, 456, 4, 34);
    }
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(fx - 46, 175, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CN', fx - 46, 182);
  } else if (styleKey === 'hoodie_street') {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.roundRect(fx - 76, 300, 152, 112, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NOITE', fx, 195);
    ctx.fillRect(fx - 40, 208, 80, 3);
  } else if (styleKey === 'jacket_denim') {
    // Authentic denim wash + twin gold stitching + chest flap pockets
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(fx - 95, 50, 72, 160);
    ctx.fillRect(fx + 23, 50, 72, 160);
    ctx.strokeStyle = '#d4a353';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(fx - 54, 0);
    ctx.lineTo(fx - 54, 512);
    ctx.moveTo(fx + 54, 0);
    ctx.lineTo(fx + 54, 512);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#d4a353';
    ctx.lineWidth = 3;
    ctx.strokeRect(fx - 84, 155, 48, 56);
    ctx.strokeRect(fx + 36, 155, 48, 56);
    ctx.fillStyle = '#e5bd6a';
    for (let y = 78; y < 480; y += 76) {
      ctx.beginPath();
      ctx.arc(fx, y, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (styleKey === 'blazer_velvet') {
    // Crisp tailored inner dress shirt V + painted satin shawl lapels (clean, zero boxy float!) + buttons + pocket square
    ctx.fillStyle = '#eceae4';
    ctx.beginPath();
    ctx.moveTo(fx - 44, 0);
    ctx.lineTo(fx + 44, 0);
    ctx.lineTo(fx, 290);
    ctx.closePath();
    ctx.fill();
    // Subtle tie / open collar shadow
    ctx.fillStyle = '#181920';
    ctx.beginPath();
    ctx.moveTo(fx - 12, 0);
    ctx.lineTo(fx + 12, 0);
    ctx.lineTo(fx + 16, 225);
    ctx.lineTo(fx, 278);
    ctx.lineTo(fx - 16, 225);
    ctx.closePath();
    ctx.fill();
    // Smooth dark silk lapels hugging the jacket edge
    ctx.fillStyle = '#111015';
    ctx.beginPath();
    ctx.moveTo(fx - 72, 0);
    ctx.lineTo(fx - 44, 0);
    ctx.lineTo(fx - 2, 295);
    ctx.lineTo(fx - 52, 210);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx + 72, 0);
    ctx.lineTo(fx + 44, 0);
    ctx.lineTo(fx + 2, 295);
    ctx.lineTo(fx + 52, 210);
    ctx.closePath();
    ctx.fill();
    // Satin lapel edge highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx - 44, 0);
    ctx.lineTo(fx - 2, 295);
    ctx.moveTo(fx + 44, 0);
    ctx.lineTo(fx + 2, 295);
    ctx.stroke();
    // Tailored blazer center button & lower seam
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fx, 295);
    ctx.lineTo(fx, 512);
    ctx.stroke();
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(fx, 338, 8, 0, Math.PI * 2);
    ctx.arc(fx, 404, 8, 0, Math.PI * 2);
    ctx.fill();
    // Pocket square & welt pocket
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(fx + 46, 175, 42, 6);
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.moveTo(fx + 50, 175);
    ctx.lineTo(fx + 62, 152);
    ctx.lineTo(fx + 74, 175);
    ctx.closePath();
    ctx.fill();
  } else if (styleKey === 'tank_ribbed') {
    for (let x = 0; x < 512; x += 14) {
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(x, 0, 5, 512);
    }
  } else if (styleKey === 'tank_cropped') {
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 466, 512, 20);
  } else if (styleKey === 'tank_silk') {
    ctx.fillStyle = 'rgba(255,248,220,0.18)';
    ctx.beginPath();
    ctx.moveTo(fx - 120, 0);
    ctx.lineTo(fx - 50, 0);
    ctx.lineTo(fx + 25, 512);
    ctx.lineTo(fx - 75, 512);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPantsTexture(baseHex: string, styleKey: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const shade = ctx.createLinearGradient(0, 0, 256, 0);
  shade.addColorStop(0, 'rgba(0,0,0,0.26)');
  shade.addColorStop(0.35, 'rgba(255,255,255,0.06)');
  shade.addColorStop(0.65, 'rgba(255,255,255,0.04)');
  shade.addColorStop(1, 'rgba(0,0,0,0.26)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 256, 256);

  if (styleKey === 'pants_straight' || styleKey === 'shorts') {
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1.5;
    for (let i = -256; i < 512; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(92, 24, 52, 195);
  } else if (styleKey === 'pants_cargo') {
    ctx.strokeStyle = 'rgba(0,0,0,0.32)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 95, 68, 82);
    ctx.strokeRect(170, 95, 68, 82);
  } else if (styleKey === 'pants_leather') {
    const sheen = ctx.createLinearGradient(0, 0, 256, 0);
    sheen.addColorStop(0, 'rgba(0,0,0,0.2)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0.16)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.24)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 256, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Crisp front-facing eye disc texture (sclera + limbal ring + detailed iris + pupil + dual catchlights)
function createCrispEyeTexture(irisHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Soft realistic sclera
  const sclera = ctx.createRadialGradient(128, 128, 52, 128, 128, 128);
  sclera.addColorStop(0, '#fcfaf7');
  sclera.addColorStop(0.75, '#efe8e2');
  sclera.addColorStop(1, '#c9b4ab');
  ctx.fillStyle = sclera;
  ctx.fillRect(0, 0, 256, 256);

  // Outer limbal ring
  ctx.fillStyle = '#0e0c12';
  ctx.beginPath();
  ctx.arc(128, 128, 84, 0, Math.PI * 2);
  ctx.fill();

  // Rich layered iris gradient
  const iris = ctx.createRadialGradient(128, 128, 18, 128, 128, 78);
  iris.addColorStop(0, '#0a0808');
  iris.addColorStop(0.32, irisHex);
  iris.addColorStop(0.78, irisHex);
  iris.addColorStop(1, '#120f15');
  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.arc(128, 128, 76, 0, Math.PI * 2);
  ctx.fill();

  // Radial iris fibers
  ctx.save();
  ctx.translate(128, 128);
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.28)';
    ctx.lineWidth = i % 4 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
    ctx.lineTo(Math.cos(a) * (66 + (i % 3) * 4), Math.sin(a) * (66 + (i % 3) * 4));
    ctx.stroke();
  }
  ctx.restore();

  // Warm inner halo
  const halo = ctx.createRadialGradient(128, 128, 22, 128, 128, 44);
  halo.addColorStop(0, 'rgba(255,215,150,0.34)');
  halo.addColorStop(1, 'rgba(255,215,150,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(128, 128, 44, 0, Math.PI * 2);
  ctx.fill();

  // Deep glossy pupil
  ctx.fillStyle = '#050507';
  ctx.beginPath();
  ctx.arc(128, 128, 30, 0, Math.PI * 2);
  ctx.fill();

  // Soft upper eyelid shadow
  const lidShade = ctx.createLinearGradient(0, 0, 0, 92);
  lidShade.addColorStop(0, 'rgba(20,10,12,0.45)');
  lidShade.addColorStop(1, 'rgba(20,10,12,0)');
  ctx.fillStyle = lidShade;
  ctx.fillRect(0, 0, 256, 92);

  // Bright natural specular catchlights
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.beginPath();
  ctx.arc(100, 94, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.beginPath();
  ctx.arc(154, 152, 7, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Smooth vertex-sculpted organic human head (one continuous mesh — zero jaw/cranium seam!)
function createSculptedHeadGeometry(faceShape: string): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.12, 32, 26);
  const pos = geo.attributes.position;

  const jawPinch =
    faceShape === 'coracao' || faceShape === 'fino'
      ? 0.66
      : faceShape === 'marcado'
        ? 0.88
        : faceShape === 'redondo'
          ? 0.86
          : 0.76;
  const cheekWidth =
    faceShape === 'redondo' ? 1.07 : faceShape === 'fino' || faceShape === 'alongado' ? 0.94 : 1.0;
  const lengthY = faceShape === 'alongado' ? 1.18 : faceShape === 'redondo' ? 1.04 : 1.12;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const ny = y / 0.12; // -1 (chin) .. +1 (crown)

    // Smooth vertical lengthening
    y *= lengthY;

    // Upper cranium slightly rounder at back, softer forehead
    if (ny > 0.15) {
      x *= 0.99 * cheekWidth;
      if (z < 0) z *= 1.06;
    }

    // Cheekbone fullness right below eyes
    if (ny > -0.25 && ny < 0.25) {
      const cheek = Math.cos(((ny - 0.02) / 0.28) * Math.PI * 0.5);
      x *= 1 + Math.max(0, cheek) * 0.06 * cheekWidth;
      if (z > 0) z *= 1 + Math.max(0, cheek) * 0.03;
    }

    // Smooth tapered jawline & chin (lower hemisphere)
    if (ny < 0) {
      const t = Math.min(1, -ny); // 0 at equator -> 1 at chin
      const factor = 1 - t * (1 - jawPinch);
      x *= factor;
      // Gently bring chin forward & slightly longer
      if (z > 0) {
        z *= 1 - t * 0.16;
        z += t * (1 - t) * 0.026;
      } else {
        z *= 1 - t * 0.34;
      }
      // Subtle sculpted chin point
      if (t > 0.72) {
        y -= (t - 0.72) * 0.028;
      }
    }

    // Very subtle nose bridge hollow & brow smoothing
    if (z > 0.075 && ny > 0.0 && ny < 0.24) {
      const eyeSocket = Math.exp(-Math.pow((Math.abs(x) - 0.042) / 0.024, 2));
      z -= eyeSocket * Math.sin(((ny - 0.0) / 0.24) * Math.PI) * 0.008;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// Smooth tapered LatheGeometry with front-facing UV seam at the BACK (-Z)
function createOrientedLathe(
  points: [number, number][],
  segments = 28
): THREE.BufferGeometry {
  const vecs = points.map(([r, y]) => new THREE.Vector2(Math.max(0.001, r), y));
  const geo = new THREE.LatheGeometry(vecs, segments);
  // Rotate so UV u=0.5 faces +Z (front of avatar!) and UV seam sits behind at -Z
  geo.rotateY(Math.PI);
  geo.computeVertexNormals();
  return geo;
}

// Sculpted smooth rounded sneaker/boot side-profile geometry
function createSculptedShoeGeometry(styleKey: string): {
  upper: THREE.BufferGeometry;
  sole: THREE.BufferGeometry;
} {
  const isPlatform = styleKey === 'platform';
  const isHigh = styleKey === 'hightop' || styleKey === 'boot' || styleKey === 'chelsea';
  const isOver = styleKey === 'overknee';
  const soleH = isPlatform ? 0.056 : 0.03;

  // Side profile in (z=x_shape, y=y_shape) extruded along X width then rotated to face +Z
  const soleShape = new THREE.Shape();
  soleShape.moveTo(-0.078, -soleH);
  soleShape.quadraticCurveTo(0.02, -soleH - 0.004, 0.125, -soleH + 0.006);
  soleShape.quadraticCurveTo(0.148, -soleH * 0.4, 0.132, 0.004);
  soleShape.lineTo(-0.078, 0.004);
  soleShape.quadraticCurveTo(-0.095, -soleH * 0.5, -0.078, -soleH);

  const sole = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.088,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3,
  });
  sole.translate(0, 0, -0.044);
  sole.rotateY(-Math.PI / 2);

  const upperH = isOver ? 0.25 : isHigh ? 0.135 : 0.068;
  const upperShape = new THREE.Shape();
  upperShape.moveTo(-0.074, 0.0);
  upperShape.lineTo(0.122, 0.0);
  upperShape.quadraticCurveTo(0.134, 0.036, 0.082, 0.054);
  upperShape.quadraticCurveTo(0.032, 0.068, 0.014, upperH);
  upperShape.lineTo(-0.068, upperH);
  upperShape.quadraticCurveTo(-0.082, upperH * 0.4, -0.074, 0.0);

  const upper = new THREE.ExtrudeGeometry(upperShape, {
    depth: 0.076,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.009,
    bevelSegments: 4,
  });
  upper.translate(0, 0, -0.038);
  upper.rotateY(-Math.PI / 2);

  return { upper, sole };
}

export function buildAvatar(
  appearance: AvatarAppearance,
  opts?: { isVip?: boolean; isAdmin?: boolean }
): AvatarRig {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  const root = new THREE.Group();
  const isF = appearance.gender === 'F';
  const topItem = CATALOG_BY_ID[appearance.topId];
  const tattooItem = CATALOG_BY_ID[appearance.tattooId];
  const hairItem = CATALOG_BY_ID[appearance.hairId];
  const bottomItem = CATALOG_BY_ID[appearance.bottomId];
  const shoeItem = CATALOG_BY_ID[appearance.shoeId];

  const topStyle = topItem?.styleKey || 'tshirt_basic';
  const isTank = topItem?.category === 'regata';
  const isCropped = topStyle === 'tank_cropped';
  const isShortSleeve =
    topStyle === 'tshirt_basic' ||
    topStyle === 'tshirt_oversized' ||
    topStyle === 'shirt_silk_open';
  const isHoodie = topStyle === 'hoodie_street';
  const isJacket =
    topStyle === 'jacket_leather' ||
    topStyle === 'jacket_bomber' ||
    topStyle === 'jacket_denim' ||
    topStyle === 'blazer_velvet';
  const isShorts = bottomItem?.styleKey === 'shorts';
  const tattooStyle = tattooItem?.styleKey || 'none';

  const armSkinTex = track(createSkinTattooTexture(appearance.skinColor, tattooStyle, true));
  const torsoSkinTex = track(createSkinTattooTexture(appearance.skinColor, tattooStyle, false));
  const garmentTex = track(
    createGarmentTexture(
      appearance.topColor || topItem?.swatch || '#1e1f29',
      topItem?.accentSwatch || '#e5a93c',
      topStyle
    )
  );
  const pantsTex = track(
    createPantsTexture(
      appearance.bottomColor || bottomItem?.swatch || '#181a21',
      bottomItem?.styleKey || 'pants_slim'
    )
  );
  const eyeTex = track(createCrispEyeTexture(appearance.eyeColor));

  const skinMat = track(
    new THREE.MeshPhysicalMaterial({
      color: appearance.skinColor,
      roughness: 0.56,
      metalness: 0.01,
      sheen: 0.22,
      sheenColor: new THREE.Color('#ffd9c4'),
      sheenRoughness: 0.72,
    })
  );
  const armSkinMat = track(
    new THREE.MeshPhysicalMaterial({
      map: armSkinTex,
      roughness: 0.54,
      metalness: 0.01,
      sheen: 0.18,
      sheenColor: new THREE.Color('#ffd9c4'),
    })
  );
  const chestSkinMat = track(
    new THREE.MeshPhysicalMaterial({
      map: torsoSkinTex,
      roughness: 0.56,
      metalness: 0.01,
      sheen: 0.18,
      sheenColor: new THREE.Color('#ffd9c4'),
    })
  );
  const hairMat = track(
    new THREE.MeshPhysicalMaterial({
      color: appearance.hairColor,
      roughness: 0.42,
      metalness: 0.06,
      sheen: 0.35,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color('#77706a'),
    })
  );
  const topMat = track(
    new THREE.MeshPhysicalMaterial({
      map: garmentTex,
      roughness:
        topStyle === 'jacket_leather'
          ? 0.28
          : topStyle === 'tank_silk' || topStyle === 'shirt_silk_open'
            ? 0.26
            : topStyle === 'blazer_velvet'
              ? 0.72
              : 0.74,
      metalness:
        topStyle === 'tank_silk'
          ? 0.22
          : topStyle === 'jacket_leather'
            ? 0.12
            : 0.02,
      sheen: topStyle === 'blazer_velvet' || isHoodie ? 0.58 : 0.2,
      sheenRoughness: 0.55,
      clearcoat: topStyle === 'jacket_leather' ? 0.38 : 0,
    })
  );
  const bottomMat = track(
    new THREE.MeshStandardMaterial({
      map: pantsTex,
      roughness: bottomItem?.styleKey === 'pants_leather' ? 0.26 : 0.8,
      metalness: bottomItem?.styleKey === 'pants_leather' ? 0.16 : 0.02,
    })
  );
  const shoeMat = track(
    new THREE.MeshStandardMaterial({
      color: appearance.shoeColor || shoeItem?.swatch || '#e8e7e2',
      roughness: shoeItem?.styleKey === 'boot' ? 0.28 : 0.44,
      metalness: 0.06,
    })
  );
  const soleMat = track(
    new THREE.MeshStandardMaterial({
      color: shoeItem?.accentSwatch || '#d8d5ce',
      roughness: 0.56,
      metalness: shoeItem?.accentSwatch ? 0.32 : 0.04,
    })
  );
  const lipMat = track(
    new THREE.MeshPhysicalMaterial({
      color: appearance.lipColor,
      roughness: appearance.mouthStyle === 'batom' ? 0.2 : 0.48,
      metalness: 0.02,
      clearcoat: appearance.mouthStyle === 'batom' ? 0.65 : 0.12,
    })
  );
  const eyeDiscMat = track(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.05,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
    })
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: '#e5a93c',
      roughness: 0.22,
      metalness: 0.9,
    })
  );
  const diamondMat = track(
    new THREE.MeshStandardMaterial({
      color: '#eef6ff',
      roughness: 0.04,
      metalness: 0.45,
      emissive: '#bcd7ff',
      emissiveIntensity: 0.45,
    })
  );
  const darkTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#14151c',
      roughness: 0.42,
      metalness: 0.2,
    })
  );

  // Soft floor contact shadow
  const shadowDisc = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.36, 28)),
    track(
      new THREE.MeshBasicMaterial({
        color: '#000000',
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
      })
    )
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.015;
  root.add(shadowDisc);

  if (opts?.isAdmin || opts?.isVip) {
    const ring = new THREE.Mesh(
      track(new THREE.RingGeometry(0.4, 0.44, 36)),
      track(
        new THREE.MeshBasicMaterial({
          color: opts?.isAdmin ? '#f0b84c' : '#c6933c',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: opts?.isAdmin ? 0.85 : 0.56,
        })
      )
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    root.add(ring);
  }

  // ===== PELVIS (sculpted hips/waist) =====
  const pelvis = new THREE.Group();
  pelvis.position.y = 0.91;
  root.add(pelvis);

  const hipWidth = isF ? 0.168 : 0.15;
  const shoulderWidth = isF ? 0.184 : isJacket ? 0.228 : 0.214;

  const pelvisGeo = track(
    createOrientedLathe(
      isF
        ? [
            [0.01, -0.095],
            [0.145, -0.08],
            [0.168, -0.02],
            [0.162, 0.045],
            [0.142, 0.09],
            [0.01, 0.095],
          ]
        : [
            [0.01, -0.095],
            [0.136, -0.075],
            [0.15, -0.01],
            [0.149, 0.055],
            [0.144, 0.09],
            [0.01, 0.095],
          ],
      28
    )
  );
  const pelvisMesh = new THREE.Mesh(pelvisGeo, bottomMat);
  pelvisMesh.scale.set(1.06, 1, 0.76);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  if (!isCropped) {
    const belt = new THREE.Mesh(
      track(new THREE.TorusGeometry(isF ? 0.145 : 0.146, 0.015, 8, 28)),
      darkTrimMat
    );
    belt.position.y = 0.068;
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1.07, 0.78, 1);
    pelvis.add(belt);
    const buckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.048, 0.032, 0.016)), goldMat);
    buckle.position.set(0, 0.068, 0.118);
    pelvis.add(buckle);
  }

  // ===== SPINE (sculpted lower torso / waist) =====
  const spine = new THREE.Group();
  spine.position.y = 0.08;
  pelvis.add(spine);

  const waistGeo = track(
    createOrientedLathe(
      isF
        ? [
            [0.142, -0.01],
            [0.128, 0.07],
            [0.122, 0.135],
            [0.134, 0.19],
          ]
        : topStyle === 'tshirt_oversized'
          ? [
              [0.155, -0.01],
              [0.158, 0.08],
              [0.16, 0.14],
              [0.164, 0.195],
            ]
          : [
              [0.144, -0.01],
              [0.138, 0.075],
              [0.142, 0.14],
              [0.154, 0.195],
            ],
      28
    )
  );
  const waistMesh = new THREE.Mesh(waistGeo, isCropped ? chestSkinMat : topMat);
  waistMesh.scale.set(1.06, 1, 0.74);
  waistMesh.castShadow = true;
  spine.add(waistMesh);

  // ===== CHEST (anatomically sculpted LatheGeometry torso with sloped shoulders!) =====
  const chest = new THREE.Group();
  chest.position.y = 0.18;
  spine.add(chest);

  const chestGeo = track(
    createOrientedLathe(
      isF
        ? [
            [0.132, -0.015],
            [0.154, 0.09],
            [0.164, 0.165],
            [0.172, 0.245],
            [0.146, 0.295],
            [0.088, 0.322],
            [0.058, 0.33],
          ]
        : isJacket
          ? [
              [0.152, -0.015],
              [0.174, 0.08],
              [0.192, 0.18],
              [0.214, 0.258],
              [0.186, 0.304],
              [0.106, 0.328],
              [0.068, 0.335],
            ]
          : [
              [0.15, -0.015],
              [0.166, 0.085],
              [0.182, 0.18],
              [0.198, 0.255],
              [0.172, 0.302],
              [0.098, 0.326],
              [0.066, 0.332],
            ],
      30
    )
  );
  const chestMesh = new THREE.Mesh(chestGeo, topMat);
  chestMesh.scale.set(1.07, 1, 0.72);
  chestMesh.castShadow = true;
  chest.add(chestMesh);

  // Exposed upper chest skin V-neck / tank neckline
  if (isTank || topStyle === 'shirt_silk_open') {
    const chestPatch = new THREE.Mesh(
      track(new THREE.SphereGeometry(isF ? 0.105 : 0.118, 18, 14, 0, Math.PI, 0, Math.PI * 0.5)),
      chestSkinMat
    );
    chestPatch.position.set(0, 0.24, 0.052);
    chestPatch.scale.set(1.0, 1.05, 0.72);
    chest.add(chestPatch);
  }

  // Smooth sculpted collar (hugs neckline closely — NO floating boxy lapels!)
  if (topStyle === 'jacket_leather' || topStyle === 'blazer_velvet' || topStyle === 'jacket_denim') {
    const collarMat = topStyle === 'blazer_velvet' ? darkTrimMat : topMat;
    const collarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.072, 0.285, 0.082),
      new THREE.Vector3(-0.082, 0.322, 0.005),
      new THREE.Vector3(0, 0.332, -0.076),
      new THREE.Vector3(0.082, 0.322, 0.005),
      new THREE.Vector3(0.072, 0.285, 0.082),
    ]);
    const collarTube = new THREE.Mesh(
      track(new THREE.TubeGeometry(collarCurve, 22, 0.017, 10, false)),
      collarMat
    );
    chest.add(collarTube);
  }

  if (isHoodie) {
    const hoodCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.085, 0.295, 0.06),
      new THREE.Vector3(-0.105, 0.332, -0.03),
      new THREE.Vector3(0, 0.352, -0.115),
      new THREE.Vector3(0.105, 0.332, -0.03),
      new THREE.Vector3(0.085, 0.295, 0.06),
    ]);
    const hoodTube = new THREE.Mesh(
      track(new THREE.TubeGeometry(hoodCurve, 24, 0.042, 12, false)),
      topMat
    );
    chest.add(hoodTube);
    for (const side of [-1, 1]) {
      const cord = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.0048, 0.11, 4, 8)),
        soleMat
      );
      cord.position.set(side * 0.038, 0.228, 0.132);
      chest.add(cord);
    }
  }

  if (topStyle === 'jacket_bomber') {
    const collarRib = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.082, 0.015, 8, 22)),
      goldMat
    );
    collarRib.position.set(0, 0.322, 0);
    collarRib.rotation.x = Math.PI / 2;
    chest.add(collarRib);
  }

  if (topItem?.tier === 'vip') {
    const chain = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.084, 0.0065, 8, 24, Math.PI * 1.15)),
      goldMat
    );
    chain.position.set(0, 0.292, 0.036);
    chain.rotation.x = Math.PI / 2 + 0.55;
    chain.rotation.z = -Math.PI * 0.075;
    chest.add(chain);
  }

  // ===== NECK (natural flared trapezius -> neck) =====
  const neck = new THREE.Group();
  neck.position.y = 0.312;
  chest.add(neck);
  const neckGeo = track(
    createOrientedLathe(
      [
        [isF ? 0.076 : 0.084, -0.025],
        [isF ? 0.056 : 0.064, 0.028],
        [isF ? 0.052 : 0.06, 0.085],
        [isF ? 0.056 : 0.062, 0.125],
      ],
      22
    )
  );
  const neckMesh = new THREE.Mesh(
    neckGeo,
    tattooStyle === 'skull_smoke' || tattooStyle === 'wings_gold' ? chestSkinMat : skinMat
  );
  neckMesh.scale.set(1, 1, 0.92);
  neckMesh.castShadow = true;
  neck.add(neckMesh);

  // ===== HEAD (single smooth vertex-sculpted organic mesh!) =====
  const head = new THREE.Group();
  head.position.y = 0.118;
  neck.add(head);

  const fs =
    appearance.faceShape === 'alongado'
      ? [0.95, 1.0, 0.98]
      : appearance.faceShape === 'redondo'
        ? [1.03, 1.0, 1.02]
        : [1.0, 1.0, 1.0];

  const headGeo = track(createSculptedHeadGeometry(appearance.faceShape));
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.position.y = 0.112;
  headMesh.castShadow = true;
  head.add(headMesh);

  // Soft cheek blush
  const blushMat = track(
    new THREE.MeshBasicMaterial({
      color: isF ? '#d67878' : '#b87664',
      transparent: true,
      opacity: isF ? 0.2 : 0.08,
      depthWrite: false,
    })
  );
  for (const side of [-1, 1]) {
    const blush = new THREE.Mesh(track(new THREE.CircleGeometry(0.024, 14)), blushMat);
    blush.position.set(side * 0.056 * fs[0], 0.088, 0.104 * fs[2]);
    blush.rotation.y = side * 0.45;
    head.add(blush);
  }

  // Ears + Jewelry
  const earScaleY =
    appearance.earStyle === 'pequena'
      ? 0.8
      : appearance.earStyle === 'alongada'
        ? 1.22
        : 1.0;
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(track(new THREE.SphereGeometry(0.023, 12, 10)), skinMat);
    ear.position.set(side * 0.115 * fs[0], 0.106, -0.008);
    ear.scale.set(0.45, 1.22 * earScaleY, 0.72);
    head.add(ear);
    if (appearance.earStyle === 'argola_ouro') {
      const hoop = new THREE.Mesh(track(new THREE.TorusGeometry(0.015, 0.0028, 8, 16)), goldMat);
      hoop.position.set(side * 0.118 * fs[0], 0.072, 0.0);
      hoop.rotation.y = Math.PI / 2;
      head.add(hoop);
    } else if (appearance.earStyle === 'diamante') {
      const stud = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.0085, 0)), diamondMat);
      stud.position.set(side * 0.12 * fs[0], 0.086, 0.004);
      head.add(stud);
    } else if (appearance.earStyle === 'piercing') {
      const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.0075, 0.002, 6, 12)), goldMat);
      ring.position.set(side * 0.123 * fs[0], 0.116, 0.003);
      head.add(ring);
    }
  }

  // ===== EYES (crisp front-facing glossy iris discs + sculpted eyelids & lashes) =====
  const eyeScaleMap: Record<string, [number, number]> = {
    natural: [1.0, 0.86],
    amendoado: [1.14, 0.74],
    grande: [1.18, 1.04],
    felino: [1.16, 0.7],
    caido: [1.04, 0.82],
    serio: [1.05, 0.64],
  };
  const [ew, eh] = eyeScaleMap[appearance.eyeShape] || eyeScaleMap.natural;
  const eyeTilt =
    appearance.eyeShape === 'felino' ? 0.14 : appearance.eyeShape === 'caido' ? -0.12 : 0;
  const lashMat = track(new THREE.MeshBasicMaterial({ color: '#141114' }));

  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.042 * fs[0], 0.118, 0.106 * fs[2]);
    eyeGroup.rotation.y = side * 0.24;
    eyeGroup.rotation.z = side * eyeTilt;
    head.add(eyeGroup);

    // Subtle dark recessed socket liner behind eye
    const eyeDisc = new THREE.Mesh(
      track(new THREE.CircleGeometry(0.0175, 22)),
      eyeDiscMat
    );
    eyeDisc.scale.set(ew * 1.15, eh * 0.92, 1);
    eyeDisc.position.z = 0.006;
    eyeGroup.add(eyeDisc);

    // Glossy subtle cornea dome highlight
    const upperLid = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.0185 * ew, 0.0032, 6, 16, Math.PI)),
      skinMat
    );
    upperLid.position.set(0, 0.005 * eh, 0.006);
    upperLid.scale.set(1.06, 0.7 * eh, 1);
    eyeGroup.add(upperLid);

    const lash = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.0182 * ew, 0.0026, 6, 16, Math.PI)),
      lashMat
    );
    lash.position.set(0, 0.004 * eh, 0.0085);
    lash.scale.set(1.12, 0.72 * eh, 1);
    eyeGroup.add(lash);

    const lowerLine = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.0165 * ew, 0.0012, 4, 12, Math.PI)),
      lashMat
    );
    lowerLine.position.set(0, -0.004 * eh, 0.0065);
    lowerLine.rotation.x = Math.PI;
    lowerLine.scale.set(0.95, 0.45 * eh, 1);
    eyeGroup.add(lowerLine);

    // Smooth curved eyebrows (TubeGeometry — zero blocky rectangular bars!)
    const browR =
      appearance.browStyle === 'grossa' ? 0.0052 : appearance.browStyle === 'fina' ? 0.0024 : 0.0036;
    const archH =
      appearance.browStyle === 'arqueada' ? 0.011 : appearance.browStyle === 'reta' ? 0.001 : 0.005;
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, -0.002, 0),
      new THREE.Vector3(0, archH, 0.004),
      new THREE.Vector3(0.02, -0.003, -0.003),
    ]);
    const brow = new THREE.Mesh(
      track(new THREE.TubeGeometry(browCurve, 12, browR, 6, false)),
      hairMat
    );
    brow.position.set(side * 0.043 * fs[0], 0.148, 0.111 * fs[2]);
    brow.rotation.y = side * 0.24;
    if (side < 0) brow.scale.x = -1;
    head.add(brow);
  }

  // ===== NOSE (smooth sculpted bridge + tip + nostrils) =====
  const noseParams: Record<string, { w: number; h: number; d: number }> = {
    reto: { w: 0.016, h: 0.038, d: 0.02 },
    fino: { w: 0.012, h: 0.04, d: 0.022 },
    largo: { w: 0.021, h: 0.036, d: 0.018 },
    arrebitado: { w: 0.014, h: 0.034, d: 0.022 },
    aquilino: { w: 0.015, h: 0.042, d: 0.024 },
    pequeno: { w: 0.013, h: 0.028, d: 0.016 },
  };
  const np = noseParams[appearance.noseShape] || noseParams.reto;
  const noseBridge = new THREE.Mesh(
    track(new THREE.CapsuleGeometry(np.w * 0.45, np.h * 0.6, 6, 10)),
    skinMat
  );
  noseBridge.position.set(0, 0.098, 0.116 * fs[2]);
  noseBridge.rotation.x = 0.26;
  head.add(noseBridge);
  const noseTip = new THREE.Mesh(track(new THREE.SphereGeometry(np.w * 0.68, 12, 10)), skinMat);
  noseTip.position.set(0, 0.08, 0.125 * fs[2]);
  noseTip.scale.set(1.12, 0.82, 0.9);
  head.add(noseTip);
  const nostrilMat = track(
    new THREE.MeshBasicMaterial({ color: '#3b2019', transparent: true, opacity: 0.36 })
  );
  for (const side of [-1, 1]) {
    const nostril = new THREE.Mesh(track(new THREE.SphereGeometry(0.0038, 6, 6)), nostrilMat);
    nostril.position.set(side * np.w * 0.45, 0.075, 0.122 * fs[2]);
    head.add(nostril);
  }

  // ===== LIPS (smooth upper cupid's bow + fuller lower lip) =====
  const mouthW =
    appearance.mouthStyle === 'cheio' ? 0.028 : appearance.mouthStyle === 'fino' ? 0.022 : 0.025;
  const mouthH =
    appearance.mouthStyle === 'cheio' || appearance.mouthStyle === 'batom'
      ? 0.011
      : appearance.mouthStyle === 'fino'
        ? 0.0055
        : 0.008;
  const upperLip = new THREE.Mesh(
    track(new THREE.TorusGeometry(mouthW * 0.65, mouthH * 0.42, 8, 18, Math.PI)),
    lipMat
  );
  upperLip.position.set(0, 0.052, 0.108 * fs[2]);
  upperLip.scale.set(1.0, appearance.mouthStyle === 'serio' ? 0.28 : 0.48, 0.78);
  head.add(upperLip);

  const lowerLip = new THREE.Mesh(
    track(new THREE.TorusGeometry(mouthW * 0.68, mouthH * 0.56, 8, 18, Math.PI)),
    lipMat
  );
  lowerLip.position.set(0, appearance.mouthStyle === 'sorrindo' ? 0.054 : 0.048, 0.108 * fs[2]);
  lowerLip.rotation.x = Math.PI;
  lowerLip.scale.set(
    appearance.mouthStyle === 'sorrindo' ? 1.16 : 1.0,
    appearance.mouthStyle === 'serio' ? 0.28 : appearance.mouthStyle === 'sorrindo' ? 0.88 : 0.62,
    0.85
  );
  head.add(lowerLip);

  // ===== BEARD =====
  if (appearance.beardStyle && appearance.beardStyle !== 'nenhuma') {
    const beardMat = track(
      new THREE.MeshStandardMaterial({
        color: appearance.hairColor,
        roughness: 0.88,
        transparent: appearance.beardStyle === 'sombra',
        opacity: appearance.beardStyle === 'sombra' ? 0.36 : 1,
      })
    );
    if (
      appearance.beardStyle === 'bigode' ||
      appearance.beardStyle === 'cavanhaque' ||
      appearance.beardStyle === 'cheia'
    ) {
      const stacheCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.028, -0.004, -0.008),
        new THREE.Vector3(0, 0.003, 0.004),
        new THREE.Vector3(0.028, -0.004, -0.008),
      ]);
      const stache = new THREE.Mesh(
        track(new THREE.TubeGeometry(stacheCurve, 12, 0.0055, 6, false)),
        beardMat
      );
      stache.position.set(0, 0.064, 0.11 * fs[2]);
      head.add(stache);
    }
    if (appearance.beardStyle === 'cavanhaque') {
      const goatee = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.032, 12, 10)),
        beardMat
      );
      goatee.position.set(0, 0.022, 0.088 * fs[2]);
      goatee.scale.set(0.95, 0.8, 0.55);
      head.add(goatee);
    } else if (appearance.beardStyle === 'cheia' || appearance.beardStyle === 'sombra') {
      const fullBeard = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.095, 18, 12, 0, Math.PI * 2, Math.PI * 0.54, Math.PI * 0.44)),
        beardMat
      );
      fullBeard.position.set(0, 0.072, 0.018);
      fullBeard.scale.set(fs[0] * 1.0, 0.82, fs[2] * 0.96);
      head.add(fullBeard);
    }
  }

  // ===== SCULPTED LAYERED HAIRSTYLES (HIGH HAIRLINE — ZERO CLIPPING OVER EYES!) =====
  const hairStyle = hairItem?.styleKey || 'fade';

  // Base hair cap tilted BACKWARD so the forehead, eyebrows & eyes are 100% open & clean!
  const scalp = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.125, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.5)),
    hairMat
  );
  scalp.position.set(0, 0.124, -0.014);
  scalp.rotation.x = -0.46; // tilts hairline cleanly back onto upper forehead!
  scalp.scale.set(fs[0] * 1.02, 1.12, fs[2] * 1.05);
  scalp.castShadow = true;
  head.add(scalp);

  // Smooth back-of-head volume cap so hair wraps cleanly from behind
  const backCap = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.118, 22, 16)),
    hairMat
  );
  backCap.position.set(0, 0.112, -0.036);
  backCap.scale.set(fs[0] * 0.98, 1.0, 0.84);
  head.add(backCap);

  // Soft side temple hair curves (clean framing without ever touching eyes)
  for (const side of [-1, 1]) {
    const templeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.088, 0.195, 0.038),
      new THREE.Vector3(side * 0.112, 0.148, 0.012),
      new THREE.Vector3(side * 0.11, 0.112, -0.014),
    ]);
    const temple = new THREE.Mesh(
      track(new THREE.TubeGeometry(templeCurve, 10, 0.022, 8, false)),
      hairMat
    );
    head.add(temple);
  }

  if (hairStyle === 'fade' || hairStyle === 'pompadour') {
    const topVol = new THREE.Mesh(
      track(new THREE.SphereGeometry(hairStyle === 'pompadour' ? 0.094 : 0.078, 20, 14)),
      hairMat
    );
    topVol.position.set(0, hairStyle === 'pompadour' ? 0.244 : 0.23, 0.016);
    topVol.scale.set(1.06, 0.56, 1.32);
    topVol.rotation.x = hairStyle === 'pompadour' ? -0.28 : -0.08;
    topVol.castShadow = true;
    head.add(topVol);
  } else if (hairStyle === 'afro') {
    const puff = new THREE.Mesh(track(new THREE.SphereGeometry(0.172, 22, 18)), hairMat);
    puff.position.set(0, 0.19, -0.032);
    puff.castShadow = true;
    head.add(puff);
  } else if (hairStyle === 'bun' || hairStyle === 'ponytail') {
    const tie = new THREE.Mesh(track(new THREE.TorusGeometry(0.034, 0.008, 8, 16)), goldMat);
    tie.position.set(0, hairStyle === 'bun' ? 0.254 : 0.206, hairStyle === 'bun' ? -0.088 : -0.125);
    head.add(tie);
    if (hairStyle === 'bun') {
      const bun = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 18, 14)), hairMat);
      bun.position.set(0, 0.282, -0.096);
      bun.castShadow = true;
      head.add(bun);
    } else {
      const tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.202, -0.128),
        new THREE.Vector3(0, 0.12, -0.18),
        new THREE.Vector3(0, -0.06, -0.165),
      ]);
      const tail = new THREE.Mesh(
        track(new THREE.TubeGeometry(tailCurve, 14, 0.044, 10, false)),
        hairMat
      );
      tail.castShadow = true;
      head.add(tail);
    }
  } else if (hairStyle === 'bob') {
    for (const side of [-1, 1]) {
      const lockCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.092, 0.18, -0.006),
        new THREE.Vector3(side * 0.126, 0.095, -0.014),
        new THREE.Vector3(side * 0.108, 0.01, -0.002),
      ]);
      const lock = new THREE.Mesh(
        track(new THREE.TubeGeometry(lockCurve, 12, 0.032, 10, false)),
        hairMat
      );
      head.add(lock);
    }
    const backBob = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.132, 20, 16)),
      hairMat
    );
    backBob.position.set(0, 0.078, -0.056);
    backBob.scale.set(1.04, 0.96, 0.72);
    head.add(backBob);
  } else if (hairStyle === 'long_straight' || hairStyle === 'wavy_long' || hairStyle === 'hime_cut') {
    // Smooth flowing rounded back curtain + framing shoulder locks (NO flat boxes!)
    const backCurtain = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.118, 0.28, 10, 18)),
      hairMat
    );
    backCurtain.position.set(0, -0.045, -0.088);
    backCurtain.scale.set(1.08, 1, 0.56);
    backCurtain.castShadow = true;
    head.add(backCurtain);

    for (const side of [-1, 1]) {
      const waveOffset = hairStyle === 'wavy_long' ? side * 0.02 : 0;
      const strandCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.094, 0.185, 0.0),
        new THREE.Vector3(side * 0.132, 0.075, -0.008),
        new THREE.Vector3(side * 0.132 + waveOffset, -0.05, 0.015),
        new THREE.Vector3(side * 0.125, -0.175, 0.02),
      ]);
      const strand = new THREE.Mesh(
        track(new THREE.TubeGeometry(strandCurve, 16, 0.032, 10, false)),
        hairMat
      );
      head.add(strand);
    }

    if (hairStyle === 'hime_cut') {
      // Soft high rounded bangs positioned ABOVE the eyebrows (y = 0.188!)
      const bangsCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.078, 0.188, 0.088),
        new THREE.Vector3(0, 0.194, 0.106),
        new THREE.Vector3(0.078, 0.188, 0.088),
      ]);
      const bangs = new THREE.Mesh(
        track(new THREE.TubeGeometry(bangsCurve, 14, 0.02, 8, false)),
        hairMat
      );
      head.add(bangs);
    }
  } else if (hairStyle === 'dreads' || hairStyle === 'braids' || hairStyle === 'locs_long') {
    const count = hairStyle === 'braids' ? 12 : hairStyle === 'locs_long' ? 14 : 10;
    for (let i = 0; i < count; i++) {
      const frac = i / (count - 1);
      const angle = frac * Math.PI * 1.15 - Math.PI * 0.075 + Math.PI;
      const dx = Math.cos(angle) * 0.118;
      const dz = Math.sin(angle) * 0.1 - 0.034;
      const locLen = hairStyle === 'locs_long' ? 0.44 : hairStyle === 'braids' ? 0.38 : 0.28;
      const loc = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.015, locLen, 4, 8)),
        hairMat
      );
      loc.position.set(dx, hairStyle === 'locs_long' ? -0.05 : -0.015, dz);
      loc.rotation.z = dx * 0.45;
      head.add(loc);
      if (i % 3 === 0) {
        const bead = new THREE.Mesh(track(new THREE.TorusGeometry(0.016, 0.004, 6, 10)), goldMat);
        bead.position.set(dx * 1.04, -0.04, dz);
        bead.rotation.x = Math.PI / 2;
        head.add(bead);
      }
    }
  } else if (hairStyle === 'space_buns') {
    for (const side of [-1, 1]) {
      const bun = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 16, 14)), hairMat);
      bun.position.set(side * 0.114, 0.256, -0.034);
      bun.castShadow = true;
      head.add(bun);
      const tie = new THREE.Mesh(track(new THREE.TorusGeometry(0.032, 0.006, 6, 12)), goldMat);
      tie.position.set(side * 0.106, 0.222, -0.03);
      tie.rotation.x = Math.PI / 2;
      head.add(tie);
    }
  } else if (hairStyle === 'mohawk') {
    for (let i = 0; i < 6; i++) {
      const spike = new THREE.Mesh(track(new THREE.ConeGeometry(0.032, 0.11, 10)), hairMat);
      spike.position.set(0, 0.245 - i * 0.014, 0.042 - i * 0.036);
      spike.rotation.x = 0.2 - i * 0.18;
      head.add(spike);
    }
  } else if (hairStyle === 'curly_short') {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const puff = new THREE.Mesh(track(new THREE.SphereGeometry(0.04, 10, 10)), hairMat);
      puff.position.set(Math.cos(a) * 0.086, 0.215 + (i % 3) * 0.016, Math.sin(a) * 0.072 - 0.02);
      head.add(puff);
    }
  } else if (hairStyle === 'wolf_cut' || hairStyle === 'mullet') {
    const backFlow = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(0.112, 0.16, 8, 14)),
      hairMat
    );
    backFlow.position.set(0, 0.025, -0.084);
    backFlow.scale.set(1.06, 1, 0.62);
    head.add(backFlow);
    // Swept high wispy fringe above forehead
    const sweep = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.075, 0.194, 0.076),
      new THREE.Vector3(0.01, 0.212, 0.092),
      new THREE.Vector3(0.082, 0.19, 0.072),
    ]);
    const fringe = new THREE.Mesh(
      track(new THREE.TubeGeometry(sweep, 14, 0.022, 8, false)),
      hairMat
    );
    head.add(fringe);
  } else if (hairStyle === 'low_bun') {
    const bun = new THREE.Mesh(track(new THREE.SphereGeometry(0.062, 16, 12)), hairMat);
    bun.position.set(0, 0.065, -0.145);
    head.add(bun);
  } else if (hairStyle === 'side_part') {
    const wave = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 18, 12)), hairMat);
    wave.position.set(0.032, 0.23, 0.018);
    wave.scale.set(1.16, 0.46, 1.2);
    wave.rotation.z = -0.18;
    head.add(wave);
  }

  // ===== 3D HATS / BONÉS / CHAPÉUS =====
  const hatItem = appearance.hatId ? CATALOG_BY_ID[appearance.hatId] : undefined;
  const hatStyle = hatItem?.styleKey || 'none';
  if (hatStyle !== 'none') {
    const hatColor = hatItem?.swatch || '#17181f';
    const hatAccent = hatItem?.accentSwatch || '#e5a93c';
    const hatMat = track(
      new THREE.MeshStandardMaterial({
        color: hatColor,
        roughness: hatStyle === 'beret' ? 0.85 : hatItem?.tier === 'vip' ? 0.28 : 0.62,
        metalness: hatItem?.tier === 'vip' && hatStyle === 'cap_flat' ? 0.65 : 0.06,
      })
    );
    const hatAccMat = track(
      new THREE.MeshStandardMaterial({
        color: hatAccent,
        roughness: 0.28,
        metalness: 0.55,
        emissive: hatStyle === 'visor' || hatAccent === '#22d3ee' ? hatAccent : '#000000',
        emissiveIntensity: hatStyle === 'visor' ? 0.6 : 0,
      })
    );
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.172, -0.006);
    head.add(hatGroup);

    if (hatStyle === 'cap_flat' || hatStyle === 'cap_curved' || hatStyle === 'cap_back') {
      const crown = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.132, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52)),
        hatMat
      );
      crown.scale.set(fs[0] * 1.03, 0.92, fs[2] * 1.06);
      hatGroup.add(crown);
      const brim = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.095, 0.105, 0.012, 22)),
        hatMat
      );
      const back = hatStyle === 'cap_back' ? -1 : 1;
      brim.scale.set(1.0, 1, 0.78);
      brim.position.set(0, 0.008, back * 0.128);
      if (hatStyle === 'cap_curved') brim.rotation.x = back * 0.09;
      hatGroup.add(brim);
      const badge = new THREE.Mesh(track(new THREE.BoxGeometry(0.042, 0.026, 0.01)), hatAccMat);
      badge.position.set(0, 0.06, back * 0.126 * fs[2]);
      hatGroup.add(badge);
      const btn = new THREE.Mesh(track(new THREE.SphereGeometry(0.011, 8, 8)), hatAccMat);
      btn.position.set(0, 0.122, 0);
      hatGroup.add(btn);
    } else if (hatStyle === 'bucket') {
      const top = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.118 * fs[0], 0.136 * fs[0], 0.1, 24)),
        hatMat
      );
      top.position.y = 0.052;
      hatGroup.add(top);
      hatMat.side = THREE.DoubleSide;
      const brim = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.138 * fs[0], 0.21 * fs[0], 0.04, 24, 1, true)),
        hatMat
      );
      brim.position.y = -0.004;
      hatGroup.add(brim);
      const band = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.132 * fs[0], 0.008, 6, 22)),
        hatAccMat
      );
      band.position.y = 0.015;
      band.rotation.x = Math.PI / 2;
      hatGroup.add(band);
    } else if (hatStyle === 'beanie') {
      const knit = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.134, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56)),
        hatMat
      );
      knit.scale.set(fs[0] * 1.03, 1.1, fs[2] * 1.05);
      hatGroup.add(knit);
      const cuff = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.128 * fs[0], 0.022, 10, 26)),
        hatAccMat
      );
      cuff.position.y = 0.002;
      cuff.rotation.x = Math.PI / 2;
      hatGroup.add(cuff);
    } else if (hatStyle === 'visor') {
      const strap = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.128 * fs[0], 0.016, 8, 24)),
        hatMat
      );
      strap.rotation.x = Math.PI / 2;
      hatGroup.add(strap);
      const brim = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.095, 0.105, 0.012, 20)),
        hatAccMat
      );
      brim.scale.set(1.0, 1, 0.78);
      brim.position.set(0, 0.002, 0.135);
      brim.rotation.x = 0.08;
      hatGroup.add(brim);
    } else if (hatStyle === 'beret') {
      const beret = new THREE.Mesh(track(new THREE.SphereGeometry(0.148, 22, 14)), hatMat);
      beret.scale.set(1.12, 0.36, 1.05);
      beret.position.set(0.025, 0.068, -0.01);
      beret.rotation.z = -0.22;
      hatGroup.add(beret);
      const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.008, 0.008, 0.028, 6)), hatAccMat);
      stem.position.set(0.04, 0.12, -0.01);
      hatGroup.add(stem);
    }
  }

  // ===== 3D GLASSES / ÓCULOS =====
  const glassesItem = appearance.glassesId ? CATALOG_BY_ID[appearance.glassesId] : undefined;
  const gStyle = glassesItem?.styleKey || 'none';
  if (gStyle !== 'none') {
    const frameCol = glassesItem?.swatch || '#15151a';
    const lensCol = glassesItem?.accentSwatch || '#222633';
    const isVisor = gStyle === 'visor';
    const isClear = gStyle === 'thin_clear';
    const frameMat = track(
      new THREE.MeshStandardMaterial({
        color: frameCol,
        roughness: 0.2,
        metalness: 0.85,
      })
    );
    const lensMat = track(
      new THREE.MeshPhysicalMaterial({
        color: lensCol,
        roughness: 0.05,
        metalness: isClear ? 0.05 : 0.72,
        transparent: true,
        opacity: isClear ? 0.22 : isVisor ? 0.86 : 0.78,
        emissive: isVisor || lensCol === '#22d3ee' || lensCol === '#c084fc' ? lensCol : '#000000',
        emissiveIntensity: isVisor ? 0.55 : 0,
        clearcoat: 1,
      })
    );
    const gGroup = new THREE.Group();
    gGroup.position.set(0, 0.118, 0.122 * fs[2]);
    head.add(gGroup);

    if (isVisor) {
      const shield = new THREE.Mesh(track(new THREE.BoxGeometry(0.168, 0.042, 0.016)), lensMat);
      shield.position.z = 0.01;
      gGroup.add(shield);
      const topBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.172, 0.009, 0.018)), frameMat);
      topBar.position.set(0, 0.022, 0.01);
      gGroup.add(topBar);
    } else {
      for (const side of [-1, 1]) {
        const lx = side * 0.043 * fs[0];
        if (gStyle === 'round' || gStyle === 'aviator') {
          const r = gStyle === 'aviator' ? 0.028 : 0.024;
          const ring = new THREE.Mesh(track(new THREE.TorusGeometry(r, 0.0034, 8, 22)), frameMat);
          ring.position.set(lx, gStyle === 'aviator' ? -0.004 : 0, 0.008);
          if (gStyle === 'aviator') ring.scale.set(1.08, 0.92, 1);
          gGroup.add(ring);
          const lens = new THREE.Mesh(track(new THREE.CircleGeometry(r - 0.002, 20)), lensMat);
          lens.position.set(lx, gStyle === 'aviator' ? -0.004 : 0, 0.007);
          if (gStyle === 'aviator') lens.scale.set(1.08, 0.92, 1);
          gGroup.add(lens);
        } else {
          const lw = gStyle === 'juliet' ? 0.056 : gStyle === 'cateye' ? 0.058 : 0.054;
          const lh = gStyle === 'juliet' ? 0.026 : 0.034;
          const frame = new THREE.Mesh(
            track(new THREE.BoxGeometry(lw + 0.007, lh + 0.007, 0.007)),
            frameMat
          );
          frame.position.set(lx, 0, 0.007);
          if (gStyle === 'cateye') frame.rotation.z = side * 0.14;
          gGroup.add(frame);
          const lens = new THREE.Mesh(track(new THREE.BoxGeometry(lw, lh, 0.008)), lensMat);
          lens.position.set(lx, 0, 0.009);
          if (gStyle === 'cateye') lens.rotation.z = side * 0.14;
          gGroup.add(lens);
        }
        const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.004, 0.004, 0.125)), frameMat);
        arm.position.set(side * 0.088 * fs[0], 0.005, -0.052);
        gGroup.add(arm);
      }
      const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.028, 0.004, 0.008)), frameMat);
      bridge.position.set(0, 0.008, 0.009);
      gGroup.add(bridge);
    }
  }

  // ===== 3D NECKLACES / COLARES =====
  const neckItem = appearance.necklaceId ? CATALOG_BY_ID[appearance.necklaceId] : undefined;
  const nStyle = neckItem?.styleKey || 'none';
  if (nStyle !== 'none') {
    const nColor = neckItem?.swatch || '#e5a93c';
    const nAccent = neckItem?.accentSwatch || '#ffffff';
    const nMat = track(
      new THREE.MeshStandardMaterial({
        color: nColor,
        roughness: 0.18,
        metalness: nStyle === 'choker' && nColor === '#15151a' ? 0.12 : 0.9,
        emissive: nColor === '#22d3ee' || nStyle === 'chain_iced' ? nColor : '#000000',
        emissiveIntensity: nColor === '#22d3ee' ? 0.65 : nStyle === 'chain_iced' ? 0.35 : 0,
      })
    );
    const nAccMat = track(
      new THREE.MeshStandardMaterial({
        color: nAccent,
        roughness: 0.08,
        metalness: 0.65,
        emissive: nStyle === 'pendant_gem' || nStyle === 'chain_iced' ? nAccent : '#000000',
        emissiveIntensity: nStyle === 'pendant_gem' ? 0.55 : 0.35,
      })
    );
    if (nStyle === 'choker') {
      const choker = new THREE.Mesh(track(new THREE.TorusGeometry(0.066, 0.009, 8, 24)), nMat);
      choker.position.set(0, 0.042, 0);
      choker.rotation.x = Math.PI / 2;
      neck.add(choker);
    } else if (nStyle === 'pearls') {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const bead = new THREE.Mesh(track(new THREE.SphereGeometry(0.011, 8, 8)), nMat);
        bead.position.set(
          Math.sin(a) * 0.09,
          0.012 - Math.cos(a) * 0.026,
          Math.cos(a) * 0.072 + 0.018
        );
        neck.add(bead);
      }
    } else {
      const thick = nStyle === 'chain_thick' || nStyle === 'chain_iced' ? 0.012 : 0.0065;
      const chain = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.09, thick, 8, 28, Math.PI * 1.24)),
        nMat
      );
      chain.position.set(0, 0.292, 0.036);
      chain.rotation.x = Math.PI / 2 + 0.54;
      chain.rotation.z = -Math.PI * 0.12;
      chest.add(chain);
      if (nStyle === 'pendant_cross') {
        const vBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.011, 0.058, 0.01)), nMat);
        vBar.position.set(0, 0.205, 0.128);
        chest.add(vBar);
        const hBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.038, 0.011, 0.01)), nMat);
        hBar.position.set(0, 0.22, 0.128);
        chest.add(hBar);
      } else if (nStyle === 'pendant_gem') {
        const gem = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.02, 0)), nAccMat);
        gem.position.set(0, 0.205, 0.128);
        chest.add(gem);
      } else if (nStyle === 'chain_iced') {
        const med = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.018, 0)), nAccMat);
        med.position.set(0, 0.21, 0.128);
        chest.add(med);
      }
    }
  }

  // ===== 3D CROWNS & FLOATING HALOS =====
  const accItem = CATALOG_BY_ID[appearance.accessoryId];
  const accStyle = accItem?.styleKey || 'none';
  let haloGroup: THREE.Group | undefined;

  if (accStyle.startsWith('crown_')) {
    const crownColor = accItem?.swatch || '#e5a93c';
    const gemColor = accItem?.accentSwatch || '#cf2a42';
    const crownMat = track(
      new THREE.MeshStandardMaterial({
        color: crownColor,
        roughness: accStyle === 'crown_dark' ? 0.26 : 0.16,
        metalness: 0.92,
        emissive: accStyle === 'crown_ice' || accStyle === 'crown_diamond' ? crownColor : '#000000',
        emissiveIntensity: accStyle === 'crown_ice' ? 0.45 : accStyle === 'crown_diamond' ? 0.28 : 0,
      })
    );
    const gemMat = track(
      new THREE.MeshStandardMaterial({
        color: gemColor,
        emissive: gemColor,
        emissiveIntensity: 0.72,
        roughness: 0.08,
        metalness: 0.3,
      })
    );
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 0.244, -0.006);
    head.add(crownGroup);

    const band = new THREE.Mesh(track(new THREE.TorusGeometry(0.114, 0.016, 10, 32)), crownMat);
    band.rotation.x = Math.PI / 2;
    crownGroup.add(band);

    const spikes = accStyle === 'crown_rose' ? 5 : 8;
    for (let i = 0; i < spikes; i++) {
      const a = (i / spikes) * Math.PI * 2;
      const isFront = Math.sin(a) > 0.6;
      const spH = isFront ? 0.09 : 0.064;
      const sp = new THREE.Mesh(track(new THREE.ConeGeometry(0.021, spH, 8)), crownMat);
      sp.position.set(Math.cos(a) * 0.108, spH * 0.48, Math.sin(a) * 0.108);
      crownGroup.add(sp);
      const orb = new THREE.Mesh(track(new THREE.SphereGeometry(0.01, 10, 8)), gemMat);
      orb.position.set(Math.cos(a) * 0.108, spH * 0.95, Math.sin(a) * 0.108);
      crownGroup.add(orb);
      if (i % 2 === 0) {
        const jewel = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.011, 0)), gemMat);
        jewel.position.set(Math.cos(a) * 0.128, 0.004, Math.sin(a) * 0.128);
        crownGroup.add(jewel);
      }
    }
  } else if (accStyle.startsWith('halo_')) {
    const hColor = accItem?.swatch || '#f5be4f';
    const hMat = track(new THREE.MeshBasicMaterial({ color: hColor }));
    const hGlowMat = track(
      new THREE.MeshBasicMaterial({
        color: accItem?.accentSwatch || hColor,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
      })
    );
    haloGroup = new THREE.Group();
    haloGroup.position.set(0, 0.368, -0.01);
    haloGroup.rotation.x = 0.08;
    head.add(haloGroup);
    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.145, 0.014, 12, 42)), hMat);
    ring.rotation.x = Math.PI / 2;
    haloGroup.add(ring);
    const glow = new THREE.Mesh(track(new THREE.RingGeometry(0.115, 0.185, 42)), hGlowMat);
    glow.rotation.x = -Math.PI / 2;
    haloGroup.add(glow);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const spark = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.014, 0)), hMat);
      spark.position.set(Math.cos(a) * 0.19, 0.02, Math.sin(a) * 0.19);
      haloGroup.add(spark);
    }
  }

  // ===== 3D ARTICULATED WINGS ON BACK =====
  let leftWing: THREE.Group | undefined;
  let rightWing: THREE.Group | undefined;
  if (accStyle.startsWith('wings_')) {
    const wColor = accItem?.swatch || '#f5f6fa';
    const wAccent = accItem?.accentSwatch || '#d8e0ef';
    const isFairy = accStyle === 'wings_fairy';
    const isDemon = accStyle === 'wings_demon';
    const isNeon = accStyle === 'wings_neon';
    const wingMat = track(
      new THREE.MeshStandardMaterial({
        color: wColor,
        roughness: accStyle === 'wings_angel_gold' ? 0.22 : isFairy ? 0.1 : 0.45,
        metalness: accStyle === 'wings_angel_gold' ? 0.85 : isNeon ? 0.6 : 0.08,
        emissive: isNeon ? wAccent : isFairy ? wColor : '#000000',
        emissiveIntensity: isNeon ? 0.65 : isFairy ? 0.35 : 0,
        transparent: isFairy,
        opacity: isFairy ? 0.72 : 1,
        side: THREE.DoubleSide,
      })
    );
    const edgeMat = track(
      new THREE.MeshStandardMaterial({
        color: wAccent,
        emissive: isNeon || isDemon ? wAccent : '#000000',
        emissiveIntensity: isNeon ? 0.95 : isDemon ? 0.48 : 0,
        roughness: 0.25,
        metalness: 0.4,
      })
    );
    const buildWing = (side: -1 | 1) => {
      const wg = new THREE.Group();
      wg.position.set(side * 0.08, 0.22, -0.14);
      chest.add(wg);
      if (isFairy) {
        const upper = new THREE.Mesh(track(new THREE.CircleGeometry(0.32, 18)), wingMat);
        upper.position.set(side * 0.24, 0.14, -0.04);
        upper.scale.set(1.25, 0.78, 1);
        upper.rotation.z = side * 0.35;
        wg.add(upper);
        const lower = new THREE.Mesh(track(new THREE.CircleGeometry(0.22, 18)), wingMat);
        lower.position.set(side * 0.18, -0.16, -0.04);
        lower.scale.set(1.05, 0.72, 1);
        lower.rotation.z = side * -0.45;
        wg.add(lower);
      } else {
        const featherCount = isDemon ? 6 : 8;
        for (let i = 0; i < featherCount; i++) {
          const frac = i / (featherCount - 1);
          const len = isDemon ? 0.56 - frac * 0.18 : 0.62 - frac * 0.26;
          const feather = new THREE.Mesh(
            track(new THREE.CapsuleGeometry(isDemon ? 0.056 : 0.044, len - 0.08, 4, 8)),
            i === 0 && (isNeon || isDemon) ? edgeMat : wingMat
          );
          feather.scale.set(0.35, 1, 1);
          feather.position.set(side * (len * 0.48 + 0.02), 0.2 - frac * 0.46, -0.02 - frac * 0.04);
          feather.rotation.z = side * (0.58 - frac * 0.92 + Math.PI / 2);
          feather.rotation.y = side * -0.16;
          wg.add(feather);
        }
      }
      return wg;
    };
    leftWing = buildWing(-1);
    rightWing = buildWing(1);
  }

  // ===== SEAMLESS TAPERED ARMS, SLEEVES & SCULPTED HANDS =====
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * shoulderWidth, 0.265, 0);
    chest.add(shoulder);

    const upperArmMat = isTank || isShortSleeve ? armSkinMat : topMat;
    const upperGeo = track(
      createOrientedLathe(
        isJacket
          ? [
              [0.052, -0.29],
              [0.056, -0.18],
              [0.068, -0.06],
              [0.066, 0.0],
              [0.042, 0.04],
            ]
          : [
              [0.043, -0.29],
              [0.048, -0.18],
              [0.056, -0.06],
              [0.055, 0.0],
              [0.036, 0.036],
            ],
        20
      )
    );
    const upperArm = new THREE.Mesh(upperGeo, upperArmMat);
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    if (isShortSleeve) {
      const sleeveGeo = track(
        createOrientedLathe(
          [
            [0.058, -0.135],
            [0.062, -0.07],
            [0.066, 0.0],
            [0.042, 0.038],
          ],
          20
        )
      );
      const sleeve = new THREE.Mesh(sleeveGeo, topMat);
      shoulder.add(sleeve);
    }

    const elbow = new THREE.Group();
    elbow.position.y = -0.285;
    shoulder.add(elbow);

    const longSleeve = isJacket || isHoodie;
    const foreGeo = track(
      createOrientedLathe(
        longSleeve
          ? [
              [0.038, -0.255],
              [0.044, -0.14],
              [0.05, -0.03],
              [0.048, 0.015],
            ]
          : [
              [0.03, -0.255],
              [0.036, -0.14],
              [0.043, -0.03],
              [0.041, 0.015],
            ],
        20
      )
    );
    const forearm = new THREE.Mesh(foreGeo, longSleeve ? topMat : armSkinMat);
    forearm.castShadow = true;
    elbow.add(forearm);

    if (longSleeve) {
      const cuff = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.04, 0.009, 8, 20)),
        topStyle === 'jacket_bomber' ? goldMat : darkTrimMat
      );
      cuff.position.y = -0.242;
      cuff.rotation.x = Math.PI / 2;
      elbow.add(cuff);
    } else if (opts?.isVip || opts?.isAdmin) {
      const watch = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.032, 0.005, 6, 16)),
        goldMat
      );
      watch.position.y = -0.22;
      watch.rotation.x = Math.PI / 2;
      elbow.add(watch);
    }

    // Sculpted hand (palm + fingers + thumb silhouette)
    const handGroup = new THREE.Group();
    handGroup.position.y = -0.268;
    elbow.add(handGroup);
    const palm = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.024, 0.032, 6, 10)), skinMat);
    palm.scale.set(0.95, 1.0, 0.6);
    handGroup.add(palm);
    const thumb = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.009, 0.024, 4, 8)), skinMat);
    thumb.position.set(side * -0.024, -0.004, 0.012);
    thumb.rotation.z = side * 0.45;
    handGroup.add(thumb);

    // 3D Rings on hands
    const ringItem = appearance.ringId ? CATALOG_BY_ID[appearance.ringId] : undefined;
    if (ringItem && ringItem.styleKey !== 'none') {
      const rColor = ringItem.swatch || '#e5a93c';
      const rAccent = ringItem.accentSwatch || '#ffffff';
      const rMat = track(
        new THREE.MeshStandardMaterial({
          color: rColor,
          roughness: 0.16,
          metalness: 0.92,
          emissive: rColor === '#22d3ee' ? rColor : '#000000',
          emissiveIntensity: rColor === '#22d3ee' ? 0.65 : 0,
        })
      );
      const band = new THREE.Mesh(track(new THREE.TorusGeometry(0.022, 0.0046, 6, 14)), rMat);
      band.position.set(0, -0.022, 0.006);
      band.rotation.x = Math.PI / 2;
      handGroup.add(band);
      if (ringItem.styleKey === 'ring_set') {
        const band2 = new THREE.Mesh(track(new THREE.TorusGeometry(0.019, 0.004, 6, 14)), rMat);
        band2.position.set(side * 0.012, -0.028, 0.006);
        band2.rotation.x = Math.PI / 2;
        handGroup.add(band2);
      } else if (ringItem.styleKey === 'ring_gem') {
        const gemMat = track(
          new THREE.MeshStandardMaterial({
            color: rAccent,
            emissive: rAccent,
            emissiveIntensity: 0.55,
            roughness: 0.06,
            metalness: 0.4,
          })
        );
        const gem = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.011, 0)), gemMat);
        gem.position.set(0, -0.022, 0.026);
        handGroup.add(gem);
      }
    }

    return { shoulder, elbow };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // ===== CONTOURED LEGS & SCULPTED SNEAKERS / BOOTS =====
  const shoeGeos = createSculptedShoeGeometry(shoeItem?.styleKey || 'sneaker');
  const sharedShoeUpper = track(shoeGeos.upper);
  const sharedShoeSole = track(shoeGeos.sole);

  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * (hipWidth * 0.56), -0.05, 0);
    pelvis.add(hip);

    const thighGeo = track(
      createOrientedLathe(
        isF
          ? [
              [0.058, -0.425],
              [0.068, -0.24],
              [0.082, -0.08],
              [0.078, 0.02],
            ]
          : [
              [0.058, -0.425],
              [0.066, -0.24],
              [0.078, -0.08],
              [0.075, 0.02],
            ],
        20
      )
    );
    const thigh = new THREE.Mesh(thighGeo, bottomMat);
    thigh.castShadow = true;
    hip.add(thigh);

    if (bottomItem?.styleKey === 'pants_cargo') {
      const pocket = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.022, 0.09, 4, 8)),
        bottomMat
      );
      pocket.scale.set(0.6, 1, 1.4);
      pocket.position.set(side * 0.074, -0.2, 0);
      hip.add(pocket);
    }

    const knee = new THREE.Group();
    knee.position.y = -0.42;
    hip.add(knee);

    const calfGeo = track(
      createOrientedLathe(
        [
          [0.044, -0.39],
          [0.052, -0.24],
          [0.061, -0.11],
          [0.058, 0.02],
        ],
        20
      )
    );
    const calf = new THREE.Mesh(calfGeo, isShorts ? skinMat : bottomMat);
    calf.castShadow = true;
    knee.add(calf);

    // Sculpted beveled sneaker / high-top / boot
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.405, 0.02);
    knee.add(shoeGroup);

    const upper = new THREE.Mesh(sharedShoeUpper, shoeMat);
    upper.castShadow = true;
    shoeGroup.add(upper);

    const sole = new THREE.Mesh(sharedShoeSole, soleMat);
    shoeGroup.add(sole);

    // Neat curved laces bars
    for (let i = 0; i < 3; i++) {
      const lace = new THREE.Mesh(
        track(new THREE.CapsuleGeometry(0.0045, 0.036, 4, 6)),
        shoeItem?.accentSwatch ? goldMat : soleMat
      );
      lace.rotation.z = Math.PI / 2;
      lace.position.set(0, 0.062 + i * 0.014, 0.058 - i * 0.018);
      shoeGroup.add(lace);
    }

    return { hip, knee };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  const nameAnchor = new THREE.Object3D();
  nameAnchor.position.set(0, 2.04 * (appearance.heightScale || 1), 0);
  root.add(nameAnchor);

  root.scale.setScalar(appearance.heightScale || 1);

  return {
    root,
    pelvis,
    spine,
    chest,
    neck,
    head,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    nameAnchor,
    leftWing,
    rightWing,
    haloGroup,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
