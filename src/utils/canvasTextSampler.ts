import { ROYAL_RGB, mixRgb, type RGBTuple } from './math';
import { mulberry32 } from './seededRandom';

export interface SampledPoint {
  x: number;
  y: number;
  z: number;
  r: number;
  g: number;
  b: number;
  size: number;
  role: number; // 1.0 = focal text/image, 0.65 = structural frame, 0.15 = ambient dust
}

function getCanvas2D(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return ctx;
}

export function pickRoyalParticleColor(
  rng: () => number,
  isEdge: boolean,
  emeraldRatio = 0.12
): RGBTuple {
  const roll = rng();
  if (roll < emeraldRatio) {
    return isEdge
      ? ROYAL_RGB.emeraldRoyal
      : mixRgb(ROYAL_RGB.emeraldRoyal, ROYAL_RGB.goldAntique, 0.32);
  }
  if (roll < emeraldRatio + 0.22) {
    return isEdge ? ROYAL_RGB.ivoryText : ROYAL_RGB.silverMetal;
  }
  return isEdge
    ? ROYAL_RGB.goldChampagne
    : mixRgb(ROYAL_RGB.goldAntique, ROYAL_RGB.goldChampagne, rng() * 0.45);
}

/**
 * Samples a canvas-rendered text mask at high density with Z-plane depth jitter
 * so assembled typography reads crisply even at 120k particles.
 */
export function sampleCanvasTextPoints(
  text: string,
  options: {
    worldWidth: number;
    centerX?: number;
    centerY?: number;
    centerZ?: number;
    fontSizePx?: number;
    step?: number;
    zJitter?: number;
    seed?: number;
    fontFamily?: string;
    emeraldRatio?: number;
    trackingFactor?: number;
  }
): SampledPoint[] {
  const {
    worldWidth,
    centerX = 0,
    centerY = 0,
    centerZ = 0,
    fontSizePx = 160,
    step = 1,
    zJitter = 0.16,
    seed = 101,
    fontFamily = '"Cormorant Garamond", Georgia, serif',
    emeraldRatio = 0.11,
    trackingFactor = 0.085,
  } = options;

  const width = 1440;
  const height = 340;
  const ctx = getCanvas2D(width, height);
  const rng = mulberry32(seed);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${fontSizePx}px ${fontFamily}`;

  const chars = text.split('');
  const tracking = fontSizePx * trackingFactor;
  const charWidths = chars.map((c) => ctx.measureText(c).width);
  const totalWidth =
    charWidths.reduce((sum, w) => sum + w, 0) + Math.max(0, chars.length - 1) * tracking;
  let cursor = width * 0.5 - totalWidth * 0.5;

  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursor + charWidths[i] * 0.5, height * 0.5);
    cursor += charWidths[i] + tracking;
  }

  const pixels = ctx.getImageData(0, 0, width, height).data;
  const scale = worldWidth / Math.max(totalWidth, 1);
  const points: SampledPoint[] = [];

  for (let y = step; y < height - step; y += step) {
    for (let x = step; x < width - step; x += step) {
      const alpha = pixels[(y * width + x) * 4 + 3];
      if (alpha < 110) continue;

      const aL = pixels[(y * width + (x - step)) * 4 + 3];
      const aR = pixels[(y * width + (x + step)) * 4 + 3];
      const aU = pixels[((y - step) * width + x) * 4 + 3];
      const aD = pixels[((y + step) * width + x) * 4 + 3];
      const isEdge = aL < 95 || aR < 95 || aU < 95 || aD < 95;

      // Dense edge sculpting, slightly lighter interior fill
      if (!isEdge && rng() > 0.68) continue;

      const col = pickRoyalParticleColor(rng, isEdge, emeraldRatio);
      points.push({
        x: centerX + (x - width * 0.5) * scale + (rng() - 0.5) * 0.012,
        y: centerY - (y - height * 0.5) * scale + (rng() - 0.5) * 0.012,
        z: centerZ + (rng() - 0.5) * zJitter,
        r: col[0],
        g: col[1],
        b: col[2],
        size: isEdge ? 1.25 + rng() * 0.45 : 0.8 + rng() * 0.35,
        role: 1.0,
      });
    }
  }

  return points;
}

/**
 * Samples luminance-thresholded 3D coordinates from any 2D canvas drawing or image.
 */
export function sampleCanvasLuminancePoints(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: {
    centerX: number;
    centerY: number;
    worldWidth: number;
    worldHeight: number;
    seed: number;
    step?: number;
    zDepth?: number;
    emeraldRatio?: number;
  }
): SampledPoint[] {
  const {
    centerX,
    centerY,
    worldWidth,
    worldHeight,
    seed,
    step = 2,
    zDepth = 0.36,
    emeraldRatio = 0.16,
  } = options;

  const rng = mulberry32(seed);
  const data = ctx.getImageData(0, 0, width, height).data;
  const pts: SampledPoint[] = [];

  for (let y = step; y < height - step; y += step) {
    for (let x = step; x < width - step; x += step) {
      const idx = (y * width + x) * 4;
      const alpha = data[idx + 3] / 255;
      const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255;
      const strength = alpha * Math.max(lum, 0.22);
      if (strength < 0.08) continue;

      const aL = data[(y * width + (x - step)) * 4 + 3] / 255;
      const aR = data[(y * width + (x + step)) * 4 + 3] / 255;
      const isEdge = Math.abs(aL - aR) > 0.22 || strength > 0.72;
      if (!isEdge && rng() > 0.42) continue;

      const col = pickRoyalParticleColor(rng, isEdge, emeraldRatio);
      pts.push({
        x: centerX + ((x / width) - 0.5) * worldWidth + (rng() - 0.5) * 0.015,
        y: centerY - ((y / height) - 0.5) * worldHeight + (rng() - 0.5) * 0.015,
        z: (strength - 0.4) * zDepth + (rng() - 0.5) * 0.1,
        r: col[0],
        g: col[1],
        b: col[2],
        size: isEdge ? 1.25 + rng() * 0.38 : 0.8 + rng() * 0.32,
        role: isEdge ? 0.96 : 0.74,
      });
    }
  }

  return pts;
}

/**
 * Samples chamfered gold card outlines with optional subtle interior fill.
 */
export function sampleChamferedCardPoints(options: {
  centerX: number;
  centerY: number;
  centerZ?: number;
  width: number;
  height: number;
  chamfer?: number;
  edgeDensity?: number;
  interiorFillCount?: number;
  seed?: number;
  role?: number;
}): SampledPoint[] {
  const {
    centerX,
    centerY,
    centerZ = 0,
    width,
    height,
    chamfer = 0.22,
    edgeDensity = 120,
    interiorFillCount = 0,
    seed = 202,
    role = 0.78,
  } = options;

  const rng = mulberry32(seed);
  const hw = width * 0.5;
  const hh = height * 0.5;
  const c = Math.min(chamfer, hw * 0.25, hh * 0.25);

  const vertices: Array<[number, number]> = [
    [-hw + c, hh],
    [hw - c, hh],
    [hw, hh - c],
    [hw, -hh + c],
    [hw - c, -hh],
    [-hw + c, -hh],
    [-hw, -hh + c],
    [-hw, hh - c],
  ];

  const points: SampledPoint[] = [];

  for (let i = 0; i < vertices.length; i++) {
    const [x1, y1] = vertices[i];
    const [x2, y2] = vertices[(i + 1) % vertices.length];
    const segLen = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(12, Math.floor(segLen * edgeDensity));
    const isCorner = i % 2 === 1;

    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const col = isCorner
        ? ROYAL_RGB.emeraldRoyal
        : rng() < 0.35
          ? ROYAL_RGB.goldChampagne
          : ROYAL_RGB.goldAntique;

      points.push({
        x: centerX + x1 + (x2 - x1) * t + (rng() - 0.5) * 0.018,
        y: centerY + y1 + (y2 - y1) * t + (rng() - 0.5) * 0.018,
        z: centerZ + (rng() - 0.5) * 0.06,
        r: col[0],
        g: col[1],
        b: col[2],
        size: isCorner ? 1.35 : 0.95 + rng() * 0.32,
        role,
      });
    }
  }

  for (let f = 0; f < interiorFillCount; f++) {
    const col = mixRgb(ROYAL_RGB.goldShadow, ROYAL_RGB.silverMetal, rng() * 0.45);
    points.push({
      x: centerX + (rng() - 0.5) * (width - 0.22),
      y: centerY + (rng() - 0.5) * (height - 0.22),
      z: centerZ - 0.08 + (rng() - 0.5) * 0.05,
      r: col[0],
      g: col[1],
      b: col[2],
      size: 0.65 + rng() * 0.25,
      role: 0.38,
    });
  }

  return points;
}

function samplePortraitSobelPoints(
  img: HTMLImageElement,
  options: {
    centerX: number;
    centerY: number;
    worldWidth: number;
    worldHeight: number;
    seed: number;
  }
): SampledPoint[] {
  const { centerX, centerY, worldWidth, worldHeight, seed } = options;
  const w = 240;
  const h = 300;
  const ctx = getCanvas2D(w, h);

  // Center-crop / cover preserve natural portrait proportions
  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const targetAspect = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;
  if (imgAspect > targetAspect) {
    sw = img.naturalHeight * targetAspect;
    sx = (img.naturalWidth - sw) * 0.5;
  } else {
    sh = img.naturalWidth / targetAspect;
    sy = (img.naturalHeight - sh) * 0.2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);

  const data = ctx.getImageData(0, 0, w, h).data;
  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const p = i * 4;
    lum[i] = (data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114) / 255;
  }

  const rng = mulberry32(seed);
  const pts: SampledPoint[] = [];
  const step = 2;

  for (let y = step; y < h - step; y += step) {
    for (let x = step; x < w - step; x += step) {
      const idx = y * w + x;
      // Elliptical subject focus centered slightly above midline (head & torso)
      const nx = (x / w - 0.5) * 2.0;
      const ny = (y / h - 0.44) * 1.85;
      const radial = Math.hypot(nx * 1.15, ny * 0.92);
      if (radial > 1.12) continue;

      const subjectMask = Math.max(0, 1 - Math.pow(radial / 1.12, 2.2));
      const gx =
        -lum[(y - 1) * w + (x - 1)] +
        lum[(y - 1) * w + (x + 1)] -
        2 * lum[y * w + (x - 1)] +
        2 * lum[y * w + (x + 1)] -
        lum[(y + 1) * w + (x - 1)] +
        lum[(y + 1) * w + (x + 1)];
      const gy =
        -lum[(y - 1) * w + (x - 1)] -
        2 * lum[(y - 1) * w + x] -
        lum[(y - 1) * w + (x + 1)] +
        lum[(y + 1) * w + (x - 1)] +
        2 * lum[(y + 1) * w + x] +
        lum[(y + 1) * w + (x + 1)];

      const edge = Math.min(1, Math.hypot(gx, gy) * 1.35);
      const l = lum[idx];
      const isStrongEdge = edge > 0.22;

      if (!isStrongEdge && rng() > 0.28 * subjectMask) continue;
      if (isStrongEdge && rng() > 0.88 * (0.45 + 0.55 * subjectMask)) continue;

      const col = isStrongEdge
        ? l > 0.55
          ? ROYAL_RGB.goldChampagne
          : ROYAL_RGB.goldAntique
        : l > 0.62
          ? ROYAL_RGB.goldChampagne
          : l > 0.32
            ? ROYAL_RGB.silverMetal
            : ROYAL_RGB.emeraldRoyal;

      pts.push({
        x: centerX + (x / w - 0.5) * worldWidth + (rng() - 0.5) * 0.014,
        y: centerY - (y / h - 0.5) * worldHeight + (rng() - 0.5) * 0.014,
        z: (edge * 0.28 + (l - 0.45) * 0.16) + (rng() - 0.5) * 0.08,
        r: col[0],
        g: col[1],
        b: col[2],
        size: isStrongEdge ? 1.28 + rng() * 0.42 : 0.78 + rng() * 0.35,
        role: isStrongEdge ? 0.98 : 0.74,
      });
    }
  }

  return pts;
}

export async function sampleImageUrlMask(
  url: string,
  options: {
    centerX: number;
    centerY: number;
    worldWidth: number;
    worldHeight: number;
    seed: number;
    portraitMode?: boolean;
  }
): Promise<SampledPoint[] | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (options.portraitMode) {
        const pts = samplePortraitSobelPoints(img, options);
        resolve(pts.length > 80 ? pts : null);
        return;
      }
      const size = 280;
      const ctx = getCanvas2D(size, size);
      ctx.drawImage(img, 0, 0, size, size);
      const pts = sampleCanvasLuminancePoints(ctx, size, size, {
        ...options,
        step: 2,
        zDepth: 0.38,
      });
      resolve(pts.length > 80 ? pts : null);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}
