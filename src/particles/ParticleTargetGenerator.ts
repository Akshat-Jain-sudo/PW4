import type { ImperialRecord } from '../data/achievements';
import type { ProfileData } from '../data/profile';
import type { ProjectItem } from '../data/projects';
import type { SkillCategoryData } from '../data/skills';
import { createSeededRng, mixRgb, ROYAL_PALETTE } from '../utils/prng';
import type { FormationBuffer, SkillNetworkEdge } from './types';

interface RawPoint {
  x: number;
  y: number;
  z: number;
  r: number;
  g: number;
  b: number;
  size: number;
  role: number;
}

function getOffscreenCanvas(width: number, height: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('2D canvas unavailable for particle target sampling');
  }
  return { canvas, ctx };
}

function pickRoyalColor(
  rng: () => number,
  isEdge: boolean,
  emeraldWeight = 0.14
): [number, number, number] {
  const roll = rng();
  if (roll < emeraldWeight) {
    return isEdge
      ? [...ROYAL_PALETTE.royalEmerald]
      : mixRgb(ROYAL_PALETTE.royalEmerald, ROYAL_PALETTE.antiqueGold, 0.35);
  }
  if (roll < emeraldWeight + 0.24) {
    return isEdge ? [...ROYAL_PALETTE.ivoryText] : [...ROYAL_PALETTE.metallicSilver];
  }
  return isEdge
    ? [...ROYAL_PALETTE.champagneGold]
    : mixRgb(ROYAL_PALETTE.antiqueGold, ROYAL_PALETTE.champagneGold, rng() * 0.45);
}

function sampleRoyalTextPoints(
  text: string,
  options: {
    worldWidth: number;
    centerX?: number;
    centerY?: number;
    centerZ?: number;
    fontSizePx?: number;
    step?: number;
    zThickness?: number;
    seed?: number;
    serif?: boolean;
    emeraldWeight?: number;
  }
): RawPoint[] {
  const {
    worldWidth,
    centerX = 0,
    centerY = 0,
    centerZ = 0,
    fontSizePx = 152,
    step = 2,
    zThickness = 0.14,
    seed = 101,
    serif = true,
    emeraldWeight = 0.12,
  } = options;

  const width = 1360;
  const height = 320;
  const { ctx } = getOffscreenCanvas(width, height);
  const rng = createSeededRng(seed);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = serif
    ? `700 ${fontSizePx}px "Cinzel", "Cormorant Garamond", Georgia, serif`
    : `600 ${fontSizePx}px "Barlow Condensed", "Inter", sans-serif`;

  const chars = text.split('');
  const tracking = fontSizePx * (serif ? 0.09 : 0.06);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalPxWidth =
    widths.reduce((acc, w) => acc + w, 0) + Math.max(0, chars.length - 1) * tracking;
  let cursorX = width * 0.5 - totalPxWidth * 0.5;

  for (let i = 0; i < chars.length; i++) {
    const w = widths[i];
    ctx.fillText(chars[i], cursorX + w * 0.5, height * 0.5);
    cursorX += w + tracking;
  }

  const data = ctx.getImageData(0, 0, width, height).data;
  const scale = worldWidth / Math.max(totalPxWidth, 1);
  const points: RawPoint[] = [];

  for (let y = step; y < height - step; y += step) {
    for (let x = step; x < width - step; x += step) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha < 105) continue;

      const aL = data[(y * width + (x - step)) * 4 + 3];
      const aR = data[(y * width + (x + step)) * 4 + 3];
      const aU = data[((y - step) * width + x) * 4 + 3];
      const aD = data[((y + step) * width + x) * 4 + 3];
      const isEdge = aL < 90 || aR < 90 || aU < 90 || aD < 90;

      if (!isEdge && rng() > 0.74) continue;

      const col = pickRoyalColor(rng, isEdge, emeraldWeight);
      points.push({
        x: centerX + (x - width * 0.5) * scale + (rng() - 0.5) * 0.014,
        y: centerY - (y - height * 0.5) * scale + (rng() - 0.5) * 0.014,
        z: centerZ + (rng() - 0.5) * zThickness,
        r: col[0],
        g: col[1],
        b: col[2],
        size: isEdge ? 1.28 + rng() * 0.42 : 0.85 + rng() * 0.38,
        role: 1.0,
      });
    }
  }

  return points;
}

function sampleGoldFramePoints(options: {
  centerX: number;
  centerY: number;
  centerZ?: number;
  width: number;
  height: number;
  chamfer?: number;
  densityPerUnit?: number;
  seed?: number;
  role?: number;
  emeraldCorners?: boolean;
}): RawPoint[] {
  const {
    centerX,
    centerY,
    centerZ = 0,
    width,
    height,
    chamfer = 0.22,
    densityPerUnit = 74,
    seed = 202,
    role = 0.78,
    emeraldCorners = true,
  } = options;

  const rng = createSeededRng(seed);
  const hw = width * 0.5;
  const hh = height * 0.5;
  const c = Math.min(chamfer, hw * 0.25, hh * 0.25);

  const verts: Array<[number, number]> = [
    [-hw + c, hh],
    [hw - c, hh],
    [hw, hh - c],
    [hw, -hh + c],
    [hw - c, -hh],
    [-hw + c, -hh],
    [-hw, -hh + c],
    [-hw, hh - c],
  ];

  const points: RawPoint[] = [];
  for (let i = 0; i < verts.length; i++) {
    const [x1, y1] = verts[i];
    const [x2, y2] = verts[(i + 1) % verts.length];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(8, Math.floor(len * densityPerUnit));
    const isCorner = i % 2 === 1;

    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const col =
        emeraldCorners && isCorner
          ? ROYAL_PALETTE.royalEmerald
          : rng() < 0.32
            ? ROYAL_PALETTE.champagneGold
            : ROYAL_PALETTE.antiqueGold;

      points.push({
        x: centerX + x1 + (x2 - x1) * t + (rng() - 0.5) * 0.02,
        y: centerY + y1 + (y2 - y1) * t + (rng() - 0.5) * 0.02,
        z: centerZ + (rng() - 0.5) * 0.06,
        r: col[0],
        g: col[1],
        b: col[2],
        size: isCorner ? 1.35 : 0.95 + rng() * 0.35,
        role,
      });
    }
  }
  return points;
}

function extractCanvasSilhouette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: {
    centerX: number;
    centerY: number;
    worldWidth: number;
    worldHeight: number;
    rng: () => number;
    step: number;
    zThickness: number;
  }
): RawPoint[] {
  const { centerX, centerY, worldWidth, worldHeight, rng, step, zThickness } = options;
  const data = ctx.getImageData(0, 0, width, height).data;
  const pts: RawPoint[] = [];

  for (let y = step; y < height - step; y += step) {
    for (let x = step; x < width - step; x += step) {
      const idx = (y * width + x) * 4;
      const alpha = data[idx + 3] / 255;
      const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
      const strength = alpha * Math.max(lum, 0.25);
      if (strength < 0.08) continue;

      const aL = data[(y * width + (x - step)) * 4 + 3] / 255;
      const aR = data[(y * width + (x + step)) * 4 + 3] / 255;
      const isEdge = Math.abs(aL - aR) > 0.22 || strength > 0.72;
      if (!isEdge && rng() > 0.45) continue;

      const col = pickRoyalColor(rng, isEdge, 0.18);
      pts.push({
        x: centerX + ((x / width) - 0.5) * worldWidth + (rng() - 0.5) * 0.018,
        y: centerY - ((y / height) - 0.5) * worldHeight + (rng() - 0.5) * 0.018,
        z: (strength - 0.38) * zThickness + (rng() - 0.5) * 0.1,
        r: col[0],
        g: col[1],
        b: col[2],
        size: isEdge ? 1.25 + rng() * 0.4 : 0.8 + rng() * 0.35,
        role: isEdge ? 0.96 : 0.72,
      });
    }
  }
  return pts;
}

function sampleProceduralRoyalSilhouette(
  kind: 'profile' | ProjectItem['silhouetteKind'],
  options: {
    centerX: number;
    centerY: number;
    worldWidth: number;
    worldHeight: number;
    seed?: number;
  }
): RawPoint[] {
  const { centerX, centerY, worldWidth, worldHeight, seed = 404 } = options;
  const size = 360;
  const { ctx } = getOffscreenCanvas(size, size);
  const rng = createSeededRng(seed);

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 3.5;

  const cx = size * 0.5;
  const cy = size * 0.5;

  if (kind === 'profile') {
    // Sculpted futuristic imperial bust silhouette (clean editorial geometry)
    ctx.beginPath();
    ctx.moveTo(cx - 104, size - 24);
    ctx.lineTo(cx - 84, cy + 54);
    ctx.lineTo(cx - 42, cy + 30);
    ctx.lineTo(cx - 42, cy - 10);
    ctx.quadraticCurveTo(cx - 50, cy - 92, cx, cy - 110);
    ctx.quadraticCurveTo(cx + 50, cy - 92, cx + 42, cy - 10);
    ctx.lineTo(cx + 42, cy + 30);
    ctx.lineTo(cx + 84, cy + 54);
    ctx.lineTo(cx + 104, size - 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle geometric halo & sovereign collar lines
    ctx.beginPath();
    ctx.arc(cx, cy - 48, 86, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 72, cy + 68);
    ctx.lineTo(cx, cy + 92);
    ctx.lineTo(cx + 72, cy + 68);
    ctx.stroke();
  } else if (kind === 'symbiote') {
    // Commerce Intelligence: multi-platform nodes converging into central price nexus
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.arc(cx, cy, 68, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const ox = cx + Math.cos(a) * 118;
      const oy = cy + Math.sin(a) * 118;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
      ctx.lineTo(ox, oy);
      ctx.stroke();
      ctx.strokeRect(ox - 16, oy - 16, 32, 32);
    }
  } else if (kind === 'codetoword') {
    // Source code AST brackets -> structured academic lab report document
    ctx.beginPath();
    ctx.moveTo(64, 108);
    ctx.lineTo(36, 180);
    ctx.lineTo(64, 252);
    ctx.moveTo(132, 108);
    ctx.lineTo(160, 180);
    ctx.lineTo(132, 252);
    ctx.moveTo(110, 102);
    ctx.lineTo(86, 258);
    ctx.stroke();

    ctx.strokeRect(202, 74, 118, 212);
    ctx.fillStyle = '#ffffff';
    for (let row = 0; row < 6; row++) {
      const w = row === 0 ? 74 : row % 2 === 0 ? 86 : 64;
      ctx.fillRect(218, 98 + row * 28, w, 8);
    }
  } else if (kind === 'archive-iii') {
    for (let i = 0; i < 3; i++) {
      const oy = 96 + i * 56;
      ctx.beginPath();
      ctx.moveTo(cx, oy - 36);
      ctx.lineTo(cx + 96, oy);
      ctx.lineTo(cx, oy + 36);
      ctx.lineTo(cx - 96, oy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const px = cx + Math.cos(a) * 118;
      const py = cy + Math.sin(a) * 118;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 56, 0, Math.PI * 2);
    ctx.stroke();
  }

  return extractCanvasSilhouette(ctx, size, size, {
    centerX,
    centerY,
    worldWidth,
    worldHeight,
    rng,
    step: 3,
    zThickness: 0.34,
  });
}

export async function sampleImageUrlSilhouette(
  url: string,
  options: {
    centerX: number;
    centerY: number;
    worldWidth: number;
    worldHeight: number;
    seed?: number;
  }
): Promise<RawPoint[] | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const size = 280;
      const { ctx } = getOffscreenCanvas(size, size);
      ctx.drawImage(img, 0, 0, size, size);
      const pts = extractCanvasSilhouette(ctx, size, size, {
        ...options,
        rng: createSeededRng(options.seed ?? 888),
        step: 3,
        zThickness: 0.38,
      });
      resolve(pts.length > 80 ? pts : null);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function packBuffer(
  id: string,
  focal: RawPoint[],
  totalCount: number,
  seed: number
): FormationBuffer {
  const rng = createSeededRng(seed);
  const positions = new Float32Array(totalCount * 3);
  const colors = new Float32Array(totalCount * 3);
  const sizes = new Float32Array(totalCount);
  const roles = new Float32Array(totalCount);

  const sorted = [...focal].sort((a, b) => {
    const sa = a.x * 0.72 + a.y * 0.48 + a.z * 0.2;
    const sb = b.x * 0.72 + b.y * 0.48 + b.z * 0.2;
    return sa - sb;
  });

  const maxFocal = Math.floor(totalCount * 0.88);
  const focalSlots = Math.min(sorted.length, maxFocal);

  if (sorted.length > 0 && focalSlots > 0) {
    const stride = sorted.length / focalSlots;
    for (let i = 0; i < focalSlots; i++) {
      const pt = sorted[Math.min(sorted.length - 1, Math.floor(i * stride))];
      const i3 = i * 3;
      positions[i3] = pt.x;
      positions[i3 + 1] = pt.y;
      positions[i3 + 2] = pt.z;
      colors[i3] = pt.r;
      colors[i3 + 1] = pt.g;
      colors[i3 + 2] = pt.b;
      sizes[i] = pt.size;
      roles[i] = pt.role;
    }
  }

  for (let i = focalSlots; i < totalCount; i++) {
    const i3 = i * 3;
    const angle = rng() * Math.PI * 2;
    const rad = 2.6 + rng() * 6.0;
    positions[i3] = Math.cos(angle) * rad * 1.35;
    positions[i3 + 1] = (rng() - 0.5) * 6.8;
    positions[i3 + 2] = -1.4 - rng() * 4.6;

    const col =
      rng() < 0.24
        ? ROYAL_PALETTE.deepEmerald
        : rng() < 0.62
          ? ROYAL_PALETTE.bronzeShadow
          : ROYAL_PALETTE.metallicSilver;
    colors[i3] = col[0];
    colors[i3 + 1] = col[1];
    colors[i3 + 2] = col[2];
    sizes[i] = 0.55 + rng() * 0.65;
    roles[i] = 0.14;
  }

  return { id, positions, colors, sizes, roles };
}

export class ParticleTargetGenerator {
  private readonly count: number;

  constructor(count: number) {
    this.count = count;
  }

  public generateScatter(): FormationBuffer {
    const rng = createSeededRng(42);
    const positions = new Float32Array(this.count * 3);
    const colors = new Float32Array(this.count * 3);
    const sizes = new Float32Array(this.count);
    const roles = new Float32Array(this.count);

    for (let i = 0; i < this.count; i++) {
      const i3 = i * 3;
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      const r = 1.5 + Math.pow(rng(), 0.72) * 8.2;

      positions[i3] = r * Math.sin(phi) * Math.cos(theta) * 1.45;
      positions[i3 + 1] = r * Math.cos(phi) * 0.85;
      positions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 1.2;

      const roll = rng();
      const col =
        roll < 0.34
          ? ROYAL_PALETTE.antiqueGold
          : roll < 0.58
            ? ROYAL_PALETTE.champagneGold
            : roll < 0.72
              ? ROYAL_PALETTE.royalEmerald
              : roll < 0.86
                ? ROYAL_PALETTE.metallicSilver
                : ROYAL_PALETTE.bronzeShadow;

      colors[i3] = col[0];
      colors[i3 + 1] = col[1];
      colors[i3 + 2] = col[2];
      sizes[i] = 0.65 + rng() * 1.3;
      roles[i] = 0.25;
    }

    return { id: 'scatter', positions, colors, sizes, roles };
  }

  public generateHero(profile: ProfileData): FormationBuffer {
    const pts: RawPoint[] = [];
    const rng = createSeededRng(1001);

    // Primary royal serif typography: AKSHAT JAIN
    pts.push(
      ...sampleRoyalTextPoints(profile.name, {
        worldWidth: 8.8,
        centerX: 0,
        centerY: 0.5,
        centerZ: 0.14,
        fontSizePx: 158,
        step: 2,
        zThickness: 0.15,
        seed: 1002,
        serif: true,
        emeraldWeight: 0.1,
      })
    );

    // Subtle royal crown / crest chevron above the name
    for (let i = -90; i <= 90; i++) {
      const t = i / 90;
      const x = t * 1.15;
      const peak = Math.abs(t) < 0.25 ? 0.34 - Math.abs(t) * 0.8 : 0.14 + Math.abs(t) * 0.14;
      const col = Math.abs(t) < 0.08 ? ROYAL_PALETTE.royalEmerald : ROYAL_PALETTE.champagneGold;
      pts.push({
        x,
        y: 1.56 + peak,
        z: 0.02,
        r: col[0],
        g: col[1],
        b: col[2],
        size: 1.15,
        role: 0.72,
      });
    }

    // Symmetrical antique gold horizon rails framing the identity
    for (let i = 0; i < 240; i++) {
      const t = (i / 239) * 2 - 1;
      const x = t * 4.65;
      const col = Math.abs(t) < 0.12 ? ROYAL_PALETTE.champagneGold : ROYAL_PALETTE.antiqueGold;
      pts.push({
        x,
        y: -0.42,
        z: -0.05,
        r: col[0],
        g: col[1],
        b: col[2],
        size: 0.9,
        role: 0.62,
      });
    }

    // Subtle imperial halo arc
    for (let i = 0; i < 320; i++) {
      const a = (i / 320) * Math.PI * 2;
      if (Math.sin(a * 4) < -0.5) continue;
      const col = rng() < 0.25 ? ROYAL_PALETTE.royalEmerald : ROYAL_PALETTE.antiqueGold;
      pts.push({
        x: Math.cos(a) * 5.5,
        y: Math.sin(a) * 2.18 + 0.46,
        z: -1.0,
        r: col[0],
        g: col[1],
        b: col[2],
        size: 0.88,
        role: 0.45,
      });
    }

    return packBuffer('hero', pts, this.count, 1001);
  }

  public generateAbout(
    profile: ProfileData,
    customPortrait?: RawPoint[] | null
  ): FormationBuffer {
    const pts: RawPoint[] = [];

    pts.push(
      ...sampleRoyalTextPoints(profile.aboutHeading, {
        worldWidth: 3.1,
        centerX: -2.55,
        centerY: 2.38,
        centerZ: 0.12,
        fontSizePx: 140,
        step: 2,
        seed: 2001,
        serif: true,
      })
    );

    const portrait =
      customPortrait ??
      sampleProceduralRoyalSilhouette('profile', {
        centerX: -2.55,
        centerY: -0.15,
        worldWidth: 3.45,
        worldHeight: 3.55,
        seed: 2002,
      });
    pts.push(...portrait);

    pts.push(
      ...sampleGoldFramePoints({
        centerX: -2.55,
        centerY: -0.15,
        centerZ: -0.12,
        width: 3.85,
        height: 3.95,
        chamfer: 0.46,
        densityPerUnit: 56,
        seed: 2003,
        role: 0.68,
      })
    );

    pts.push(
      ...sampleGoldFramePoints({
        centerX: 2.05,
        centerY: -0.05,
        centerZ: -0.22,
        width: 4.55,
        height: 4.1,
        chamfer: 0.18,
        densityPerUnit: 44,
        seed: 2004,
        role: 0.55,
      })
    );

    return packBuffer('about', pts, this.count, 2001);
  }

  public generateSkills(categories: SkillCategoryData[]): {
    buffer: FormationBuffer;
    edges: SkillNetworkEdge[];
  } {
    const pts: RawPoint[] = [];
    const rng = createSeededRng(3001);

    pts.push(
      ...sampleRoyalTextPoints('SKILLS', {
        worldWidth: 3.05,
        centerX: 0,
        centerY: 2.52,
        centerZ: 0.16,
        fontSizePx: 138,
        step: 2,
        seed: 3002,
        serif: true,
      })
    );

    const edges: SkillNetworkEdge[] = [];
    const allNodes: Array<{
      pos: [number, number, number];
      accent: 'gold' | 'emerald';
    }> = [];

    categories.forEach((cat, cIdx) => {
      const [cx, cy, cz] = cat.clusterCenter;
      const clusterPos: [number, number, number] = [cx, cy + 0.18, cz];
      allNodes.push({ pos: clusterPos, accent: cat.accent });

      // Central cluster hub
      for (let i = 0; i < 240; i++) {
        const theta = rng() * Math.PI * 2;
        const phi = Math.acos(2 * rng() - 1);
        const r = i < 90 ? rng() * 0.16 : 0.25 + (rng() - 0.5) * 0.06;
        const col =
          cat.accent === 'emerald'
            ? i < 90
              ? ROYAL_PALETTE.royalEmerald
              : ROYAL_PALETTE.champagneGold
            : i < 90
              ? ROYAL_PALETTE.champagneGold
              : ROYAL_PALETTE.antiqueGold;
        pts.push({
          x: clusterPos[0] + r * Math.sin(phi) * Math.cos(theta),
          y: clusterPos[1] + r * Math.cos(phi),
          z: clusterPos[2] + r * Math.sin(phi) * Math.sin(theta),
          r: col[0],
          g: col[1],
          b: col[2],
          size: i < 90 ? 1.45 : 1.05,
          role: 0.95,
        });
      }

      // Category title formed from condensed particle typography
      pts.push(
        ...sampleRoyalTextPoints(cat.id, {
          worldWidth: Math.min(2.65, 1.35 + cat.id.length * 0.065),
          centerX: clusterPos[0],
          centerY: clusterPos[1] + 0.62,
          centerZ: clusterPos[2] + 0.1,
          fontSizePx: 92,
          step: 3,
          seed: 3100 + cIdx,
          serif: false,
          emeraldWeight: cat.accent === 'emerald' ? 0.35 : 0.08,
        })
      );

      // Satellite skill nodes orbiting each cluster
      cat.items.forEach((_, sIdx) => {
        const ang = (sIdx / cat.items.length) * Math.PI * 2 + cIdx * 0.4;
        const satPos: [number, number, number] = [
          clusterPos[0] + Math.cos(ang) * 0.92,
          clusterPos[1] + Math.sin(ang) * 0.55 - 0.1,
          clusterPos[2] + Math.sin(ang * 2) * 0.25,
        ];
        edges.push({ from: clusterPos, to: satPos, accent: cat.accent });

        for (let k = 0; k < 68; k++) {
          const th = rng() * Math.PI * 2;
          const ph = Math.acos(2 * rng() - 1);
          const rad = 0.09 + rng() * 0.04;
          const col =
            cat.accent === 'emerald' ? ROYAL_PALETTE.royalEmerald : ROYAL_PALETTE.champagneGold;
          pts.push({
            x: satPos[0] + rad * Math.sin(ph) * Math.cos(th),
            y: satPos[1] + rad * Math.cos(ph),
            z: satPos[2] + rad * Math.sin(ph) * Math.sin(th),
            r: col[0],
            g: col[1],
            b: col[2],
            size: 1.15,
            role: 0.88,
          });
        }

        // Particle trail conduit between cluster & satellite
        for (let step = 1; step < 24; step++) {
          const t = step / 24;
          const col = mixRgb(
            ROYAL_PALETTE.antiqueGold,
            ROYAL_PALETTE.royalEmerald,
            cat.accent === 'emerald' ? t : 0.25
          );
          pts.push({
            x: clusterPos[0] + (satPos[0] - clusterPos[0]) * t,
            y: clusterPos[1] + (satPos[1] - clusterPos[1]) * t,
            z: clusterPos[2] + (satPos[2] - clusterPos[2]) * t,
            r: col[0],
            g: col[1],
            b: col[2],
            size: 0.85,
            role: 0.65,
          });
        }
      });
    });

    // Inter-cluster imperial backbone links
    for (let i = 0; i < allNodes.length; i++) {
      const a = allNodes[i];
      const b = allNodes[(i + 1) % allNodes.length];
      edges.push({ from: a.pos, to: b.pos, accent: 'gold' });
      for (let s = 1; s < 40; s++) {
        const t = s / 40;
        const col = mixRgb(ROYAL_PALETTE.champagneGold, ROYAL_PALETTE.royalEmerald, Math.abs(t - 0.5));
        pts.push({
          x: a.pos[0] + (b.pos[0] - a.pos[0]) * t,
          y: a.pos[1] + (b.pos[1] - a.pos[1]) * t,
          z: a.pos[2] + (b.pos[2] - a.pos[2]) * t,
          r: col[0],
          g: col[1],
          b: col[2],
          size: 0.9,
          role: 0.6,
        });
      }
    }

    return { buffer: packBuffer('skills', pts, this.count, 3001), edges };
  }

  public generateProject(
    project: ProjectItem,
    index: number,
    customImagePoints?: RawPoint[] | null
  ): FormationBuffer {
    const pts: RawPoint[] = [];

    pts.push(
      ...sampleRoyalTextPoints('PROJECTS', {
        worldWidth: 3.6,
        centerX: -2.25,
        centerY: 2.52,
        centerZ: 0.14,
        fontSizePx: 136,
        step: 2,
        seed: 4001,
        serif: true,
      })
    );

    // Gold particle card boundary
    pts.push(
      ...sampleGoldFramePoints({
        centerX: -1.65,
        centerY: -0.12,
        centerZ: 0.06,
        width: 4.95,
        height: 3.85,
        chamfer: 0.24,
        densityPerUnit: 84,
        seed: 4100 + index,
        role: 0.88,
      })
    );

    // Project title assembled from particles
    pts.push(
      ...sampleRoyalTextPoints(project.title, {
        worldWidth: Math.min(3.9, Math.max(2.1, project.title.length * 0.35)),
        centerX: -1.65,
        centerY: 1.2,
        centerZ: 0.16,
        fontSizePx: 118,
        step: 2,
        seed: 4200 + index,
        serif: true,
      })
    );

    // Image-based particle silhouette inside card
    const silhouette =
      customImagePoints ??
      sampleProceduralRoyalSilhouette(project.silhouetteKind, {
        centerX: -1.65,
        centerY: -0.56,
        worldWidth: 2.9,
        worldHeight: 2.25,
        seed: 4300 + index,
      });
    pts.push(...silhouette);

    // Right archive metadata frame
    pts.push(
      ...sampleGoldFramePoints({
        centerX: 2.5,
        centerY: 0.08,
        centerZ: -0.18,
        width: 3.25,
        height: 4.15,
        chamfer: 0.18,
        densityPerUnit: 45,
        seed: 4400 + index,
        role: 0.52,
      })
    );

    return packBuffer(`projects-${project.id}`, pts, this.count, 4001 + index);
  }

  public generateAchievements(heading: string, records: ImperialRecord[]): FormationBuffer {
    const pts: RawPoint[] = [];
    const rng = createSeededRng(5001);

    pts.push(
      ...sampleRoyalTextPoints(heading, {
        worldWidth: 4.7,
        centerX: 0,
        centerY: 2.52,
        centerZ: 0.14,
        fontSizePx: 132,
        step: 2,
        seed: 5002,
        serif: true,
      })
    );

    // Imperial timeline spine
    const spineX = -3.45;
    for (let i = 0; i < 240; i++) {
      const t = i / 239;
      pts.push({
        x: spineX + (rng() - 0.5) * 0.015,
        y: 1.55 - t * 3.35,
        z: 0,
        r: ROYAL_PALETTE.antiqueGold[0],
        g: ROYAL_PALETTE.antiqueGold[1],
        b: ROYAL_PALETTE.antiqueGold[2],
        size: 1.05,
        role: 0.82,
      });
    }

    records.slice(0, 6).forEach((rec, idx) => {
      const my = 1.4 - idx * 0.62;
      for (let k = 0; k < 44; k++) {
        const ang = (k / 44) * Math.PI * 2;
        const rad = 0.16;
        const dx = Math.sign(Math.cos(ang)) * Math.pow(Math.abs(Math.cos(ang)), 1.3) * rad;
        const dy = Math.sign(Math.sin(ang)) * Math.pow(Math.abs(Math.sin(ang)), 1.3) * rad;
        const col =
          idx % 2 === 0 ? ROYAL_PALETTE.champagneGold : ROYAL_PALETTE.royalEmerald;
        pts.push({
          x: spineX + dx,
          y: my + dy,
          z: 0.05,
          r: col[0],
          g: col[1],
          b: col[2],
          size: 1.25,
          role: 0.9,
        });
      }

      if (idx < 3) {
        const sy = 1.0 - idx * 1.25;
        pts.push(
          ...sampleGoldFramePoints({
            centerX: 2.3,
            centerY: sy,
            centerZ: -0.06,
            width: 2.85,
            height: 0.98,
            chamfer: 0.14,
            densityPerUnit: 46,
            seed: 5100 + idx,
            role: 0.68,
          })
        );
        pts.push(
          ...sampleRoyalTextPoints(rec.metricValue, {
            worldWidth: 1.15,
            centerX: 1.68,
            centerY: sy + 0.02,
            centerZ: 0.12,
            fontSizePx: 108,
            step: 3,
            seed: 5200 + idx,
            serif: true,
          })
        );
      }
    });

    return packBuffer('achievements', pts, this.count, 5001);
  }

  public generateContact(heading: string): FormationBuffer {
    const pts: RawPoint[] = [];
    const rng = createSeededRng(6001);

    pts.push(
      ...sampleRoyalTextPoints(heading, {
        worldWidth: 3.7,
        centerX: 0,
        centerY: 2.42,
        centerZ: 0.14,
        fontSizePx: 146,
        step: 2,
        seed: 6002,
        serif: true,
      })
    );

    // Grand Geometric Royal Imperial Mandala / Crown Sigil
    const cy = -0.15;
    const rings = [
      { radius: 2.5, sides: 8, z: -0.2, col: ROYAL_PALETTE.antiqueGold, count: 440, rot: 0 },
      { radius: 2.05, sides: 8, z: 0.0, col: ROYAL_PALETTE.champagneGold, count: 380, rot: Math.PI / 8 },
      { radius: 1.45, sides: 6, z: 0.12, col: ROYAL_PALETTE.royalEmerald, count: 300, rot: 0 },
      { radius: 0.95, sides: 12, z: 0.24, col: ROYAL_PALETTE.ivoryText, count: 220, rot: 0 },
    ];

    for (const ring of rings) {
      for (let i = 0; i < ring.count; i++) {
        const edgeIdx = Math.floor((i / ring.count) * ring.sides);
        const edgeT = ((i / ring.count) * ring.sides) % 1;
        const a1 = (edgeIdx / ring.sides) * Math.PI * 2 + ring.rot;
        const a2 = ((edgeIdx + 1) / ring.sides) * Math.PI * 2 + ring.rot;
        pts.push({
          x: (Math.cos(a1) * (1 - edgeT) + Math.cos(a2) * edgeT) * ring.radius,
          y: cy + (Math.sin(a1) * (1 - edgeT) + Math.sin(a2) * edgeT) * ring.radius,
          z: ring.z + (rng() - 0.5) * 0.06,
          r: ring.col[0],
          g: ring.col[1],
          b: ring.col[2],
          size: 1.15 + rng() * 0.35,
          role: 0.88,
        });
      }
    }

    // Central sovereign sphere
    for (let i = 0; i < 420; i++) {
      const theta = rng() * Math.PI * 2;
      const phi = Math.acos(2 * rng() - 1);
      const r = Math.pow(rng(), 0.5) * 0.48;
      const col = rng() < 0.72 ? ROYAL_PALETTE.champagneGold : ROYAL_PALETTE.royalEmerald;
      pts.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: cy + r * Math.cos(phi),
        z: 0.3 + r * Math.sin(phi) * Math.sin(theta),
        r: col[0],
        g: col[1],
        b: col[2],
        size: 1.2 + rng() * 0.4,
        role: 0.95,
      });
    }

    // Symmetrical radial imperial rays
    for (let s = 0; s < 12; s++) {
      const ang = (s / 12) * Math.PI * 2;
      for (let k = 0; k < 24; k++) {
        const rad = 0.58 + (k / 23) * 1.88;
        pts.push({
          x: Math.cos(ang) * rad,
          y: cy + Math.sin(ang) * rad,
          z: -0.05,
          r: ROYAL_PALETTE.antiqueGold[0],
          g: ROYAL_PALETTE.antiqueGold[1],
          b: ROYAL_PALETTE.antiqueGold[2],
          size: 0.88,
          role: 0.65,
        });
      }
    }

    return packBuffer('contact', pts, this.count, 6001);
  }

  public generateAll(params: {
    profile: ProfileData;
    skills: SkillCategoryData[];
    projects: ProjectItem[];
    achievementsHeading: string;
    records: ImperialRecord[];
    contactHeading: string;
  }): {
    buffers: Map<string, FormationBuffer>;
    skillEdges: SkillNetworkEdge[];
  } {
    const buffers = new Map<string, FormationBuffer>();
    buffers.set('scatter', this.generateScatter());
    buffers.set('hero', this.generateHero(params.profile));
    buffers.set('about', this.generateAbout(params.profile));

    const { buffer: skillsBuf, edges } = this.generateSkills(params.skills);
    buffers.set('skills', skillsBuf);

    params.projects.forEach((proj, idx) => {
      const buf = this.generateProject(proj, idx);
      buffers.set(buf.id, buf);
      if (idx === 0) buffers.set('projects', buf);
    });

    buffers.set(
      'achievements',
      this.generateAchievements(params.achievementsHeading, params.records)
    );
    buffers.set('contact', this.generateContact(params.contactHeading));

    return { buffers, skillEdges: edges };
  }
}
