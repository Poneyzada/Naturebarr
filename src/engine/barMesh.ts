import * as THREE from 'three';
import type { FlavorData } from '../data/products';

export const BAR_ASPECT = 2.04; // height / width ratio matching reference protein bar

/**
 * Shared pillowed foil wrapper geometry (front + mirrored back with crimp teeth)
 */
export function createBarGeometry(): {
  frontGeo: THREE.BufferGeometry;
  backGeo: THREE.BufferGeometry;
} {
  const segX = 32;
  const segY = 68;
  const crimpZone = 0.068; // top & bottom flat crimped seals
  const teethCount = 15;

  const makeHalf = (isBack: boolean): THREE.BufferGeometry => {
    const geo = new THREE.PlaneGeometry(1, BAR_ASPECT, segX, segY);
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;

    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i); // 0..1 left-to-right
      const v = uv.getY(i); // 0..1 bottom-to-top
      let x = pos.getX(i);
      let y = pos.getY(i);

      // Subtle zigzag crimp teeth at very top and bottom edges
      const edgeTooth =
        Math.abs(((u * teethCount) % 1) - 0.5) * 2 * 0.015;
      if (v > 0.985) {
        y += edgeTooth * ((v - 0.985) / 0.015);
      } else if (v < 0.015) {
        y -= edgeTooth * ((0.015 - v) / 0.015);
      }

      // Distance inside pillow body (0 at crimp zones, 1 at center)
      let bodyV = 0;
      if (v > crimpZone && v < 1 - crimpZone) {
        const innerV = (v - crimpZone) / (1 - crimpZone * 2);
        bodyV = Math.sin(Math.PI * innerV);
      }

      // Plump pillow cross-section across width
      const bodyU = Math.sin(Math.PI * u);
      const pillowZ =
        Math.pow(Math.max(0, bodyU), 0.58) *
        Math.pow(Math.max(0, bodyV), 0.48) *
        0.145;

      // Subtle horizontal crimp ridges in top & bottom seal bands
      let crimpRipple = 0;
      if (v <= crimpZone || v >= 1 - crimpZone) {
        crimpRipple = Math.sin(v * 340) * 0.0045;
      }

      // Slight waist pinch near top/bottom seal transitions for realistic flow-pack feel
      const waist = 1 - 0.025 * Math.pow(Math.max(0, bodyV), 2);
      x *= waist;

      const z = (pillowZ + crimpRipple + 0.004) * (isBack ? -1 : 1);
      pos.setXYZ(i, x, y, z);

      if (isBack) {
        // Flip U horizontally so back text reads left-to-right when viewing the rear
        uv.setX(i, 1 - u);
      }
    }

    if (isBack) {
      // Reverse triangle winding so outward normals face -Z
      const idx = geo.index;
      if (idx) {
        for (let i = 0; i < idx.count; i += 3) {
          const b = idx.getX(i + 1);
          const c = idx.getX(i + 2);
          idx.setX(i + 1, c);
          idx.setX(i + 2, b);
        }
        idx.needsUpdate = true;
      }
    }

    geo.computeVertexNormals();
    return geo;
  };

  return {
    frontGeo: makeHalf(false),
    backGeo: makeHalf(true),
  };
}

/**
 * Generates a crisp, high-DPI procedural back wrapper texture with real PT-BR
 * NatureBarr Yes Protein nutritional facts, ingredients, lactose-free/honey callouts & barcode.
 */
export function createBackLabelTexture(flavor: FlavorData): THREE.CanvasTexture {
  const W = 512;
  const H = 1040;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(512 / 768, 1040 / 1560);
  const vW = 768;
  const vH = 1560;

  // Metallic satin base matching flavor backTint
  const grad = ctx.createLinearGradient(0, 0, vW, 0);
  grad.addColorStop(0, shadeHex(flavor.backTint, -18));
  grad.addColorStop(0.22, shadeHex(flavor.backTint, 12));
  grad.addColorStop(0.5, shadeHex(flavor.backTint, 4));
  grad.addColorStop(0.78, shadeHex(flavor.backTint, 14));
  grad.addColorStop(1, shadeHex(flavor.backTint, -22));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, vW, vH);

  // Subtle vertical foil seam line down center back (flow-pack fin seal)
  const seamGrad = ctx.createLinearGradient(vW * 0.44, 0, vW * 0.56, 0);
  seamGrad.addColorStop(0, 'rgba(0,0,0,0)');
  seamGrad.addColorStop(0.45, 'rgba(0,0,0,0.12)');
  seamGrad.addColorStop(0.5, 'rgba(255,255,255,0.16)');
  seamGrad.addColorStop(0.55, 'rgba(0,0,0,0.08)');
  seamGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = seamGrad;
  ctx.fillRect(vW * 0.44, 0, vW * 0.12, vH);

  // Top & bottom crimp bands
  const drawCrimp = (yStart: number, height: number) => {
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(0, yStart, vW, height);
    for (let y = yStart; y < yStart + height; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(0, y, vW, 3);
    }
  };
  drawCrimp(0, 108);
  drawCrimp(vH - 108, 108);

  // Brand header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1c1a1f';
  ctx.font = '800 54px "Archivo Black", "Inter", sans-serif';
  ctx.fillText('NATUREBARR', vW / 2, 206);

  ctx.font = '500 24px "DM Mono", monospace';
  ctx.fillStyle = 'rgba(28, 26, 31, 0.8)';
  ctx.fillText(`${flavor.name} · 60 G`, vW / 2, 248);

  // White rounded Nutrition Panel (matching reference #0090.png!)
  const px = 76;
  const py = 290;
  const pw = vW - 152;
  const ph = 540;
  roundRect(ctx, px, py, pw, ph, 24);
  ctx.fillStyle = 'rgba(252, 250, 247, 0.96)';
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1c1a1f';
  ctx.font = '800 34px "Archivo Black", "Inter", sans-serif';
  ctx.fillText('NUTRIÇÃO', px + 34, py + 58);

  ctx.font = '400 21px "DM Mono", monospace';
  ctx.fillStyle = '#4a464f';
  ctx.fillText('Porção de 60 g (1 barra)', px + 34, py + 92);

  // Thick divider
  ctx.fillStyle = '#1c1a1f';
  ctx.fillRect(px + 34, py + 114, pw - 68, 3);

  const rows: [string, string][] = [
    ['Valor energético', flavor.kcal],
    ['Proteínas (Whey)', `${flavor.protein} (${flavor.vdProtein})`],
    ['Carboidratos', flavor.carbs],
    ['Gorduras totais', flavor.fat],
    ['Fibra alimentar', flavor.fiber],
    ['Sódio', flavor.sodium],
    ['Lactose / Glúten', '0 g (Livre)'],
  ];

  let ry = py + 166;
  rows.forEach(([label, val], idx) => {
    ctx.font = idx === 1 ? '700 23px "DM Mono", monospace' : '400 22px "DM Mono", monospace';
    ctx.fillStyle = '#1c1a1f';
    ctx.textAlign = 'left';
    ctx.fillText(label, px + 34, ry);
    ctx.textAlign = 'right';
    ctx.fillText(val, px + pw - 34, ry);

    if (idx < rows.length - 1) {
      ctx.fillStyle = 'rgba(28, 26, 31, 0.14)';
      ctx.fillRect(px + 34, ry + 18, pw - 68, 1.5);
    }
    ry += 54;
  });

  // Ingredients section
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1c1a1f';
  ctx.font = '700 22px "DM Mono", monospace';
  ctx.fillText('INGREDIENTES', px + 8, 886);

  ctx.font = '400 20px "DM Mono", monospace';
  ctx.fillStyle = 'rgba(28, 26, 31, 0.88)';
  const nextY = wrapText(ctx, flavor.ingredients, px + 8, 922, pw - 16, 29);

  ctx.font = '700 18px "DM Mono", monospace';
  ctx.fillStyle = '#1c1a1f';
  wrapText(ctx, flavor.allergens, px + 8, nextY + 14, pw - 16, 25);

  // Barcode white pill
  const bx = 134;
  const by = 1148;
  const bw = vW - 268;
  const bh = 186;
  roundRect(ctx, bx, by, bw, bh, 18);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.fill();

  // Deterministic barcode stripes
  let cx = bx + 34;
  const seed = flavor.barcode.replace(/\s+/g, '');
  let barIdx = 0;
  while (cx < bx + bw - 38) {
    const code = seed.charCodeAt(barIdx % seed.length);
    const barW = ((code + barIdx * 7) % 3 === 0 ? 9 : (code + barIdx) % 2 === 0 ? 5 : 3);
    const gapW = ((code + barIdx * 3) % 2 === 0 ? 5 : 3);
    ctx.fillStyle = '#141317';
    ctx.fillRect(cx, by + 22, barW, 114);
    cx += barW + gapW;
    barIdx++;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#1c1a1f';
  ctx.font = '500 20px "DM Mono", monospace';
  ctx.fillText(flavor.barcode, vW / 2, by + 166);

  // Footer micro badge
  ctx.font = '500 21px "DM Mono", monospace';
  ctx.fillStyle = 'rgba(28, 26, 31, 0.78)';
  ctx.fillText('ADOÇADO COM MEL · SEM LACTOSE', vW / 2, 1396);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.05,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(20, 14, 18, 0.28)');
  grad.addColorStop(0.55, 'rgba(20, 14, 18, 0.11)');
  grad.addColorStop(1, 'rgba(20, 14, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineHeight;
  }
  return cy;
}

function shadeHex(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + percent));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + percent));
  const b = Math.min(255, Math.max(0, (num & 0xff) + percent));
  return `rgb(${r}, ${g}, ${b})`;
}
