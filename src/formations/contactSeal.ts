import {
  packDeterministicFormation,
  type PackedFormation,
} from '../particles/ParticleTargetGenerator';
import { sampleCanvasTextPoints, type SampledPoint } from '../utils/canvasTextSampler';
import { ROYAL_RGB } from '../utils/math';
import { mulberry32 } from '../utils/seededRandom';

export function buildContactSealFormation(
  heading: string,
  particleCount: number
): PackedFormation {
  const pts: SampledPoint[] = [];
  const rng = mulberry32(6001);

  pts.push(
    ...sampleCanvasTextPoints(heading, {
      worldWidth: 3.7,
      centerX: 0,
      centerY: 2.42,
      centerZ: 0.14,
      fontSizePx: 146,
      step: 2,
      seed: 6002,
    })
  );

  // Symmetric 8-pointed imperial octagram mandala seal
  const cy = -0.15;
  const rings = [
    { radius: 2.52, sides: 8, z: -0.18, col: ROYAL_RGB.goldAntique, count: 460, rot: 0 },
    { radius: 2.08, sides: 8, z: 0.0, col: ROYAL_RGB.goldChampagne, count: 400, rot: Math.PI / 8 },
    { radius: 1.48, sides: 8, z: 0.12, col: ROYAL_RGB.emeraldRoyal, count: 320, rot: 0 },
    { radius: 0.96, sides: 16, z: 0.24, col: ROYAL_RGB.ivoryText, count: 240, rot: 0 },
  ];

  for (const ring of rings) {
    for (let i = 0; i < ring.count; i++) {
      const eIdx = Math.floor((i / ring.count) * ring.sides);
      const eT = ((i / ring.count) * ring.sides) % 1;
      const a1 = (eIdx / ring.sides) * Math.PI * 2 + ring.rot;
      const a2 = ((eIdx + 1) / ring.sides) * Math.PI * 2 + ring.rot;
      pts.push({
        x: (Math.cos(a1) * (1 - eT) + Math.cos(a2) * eT) * ring.radius,
        y: cy + (Math.sin(a1) * (1 - eT) + Math.sin(a2) * eT) * ring.radius,
        z: ring.z + (rng() - 0.5) * 0.06,
        r: ring.col[0],
        g: ring.col[1],
        b: ring.col[2],
        size: 1.15 + rng() * 0.35,
        role: 0.9,
      });
    }
  }

  for (let i = 0; i < 420; i++) {
    const th = rng() * Math.PI * 2;
    const ph = Math.acos(2 * rng() - 1);
    const r = Math.pow(rng(), 0.5) * 0.46;
    const col = rng() < 0.72 ? ROYAL_RGB.goldChampagne : ROYAL_RGB.emeraldRoyal;
    pts.push({
      x: r * Math.sin(ph) * Math.cos(th),
      y: cy + r * Math.cos(ph),
      z: 0.3 + r * Math.sin(ph) * Math.sin(th),
      r: col[0],
      g: col[1],
      b: col[2],
      size: 1.2 + rng() * 0.38,
      role: 0.95,
    });
  }

  for (let s = 0; s < 8; s++) {
    const ang = (s / 8) * Math.PI * 2;
    for (let k = 0; k < 28; k++) {
      const rad = 0.54 + (k / 27) * 1.94;
      pts.push({
        x: Math.cos(ang) * rad,
        y: cy + Math.sin(ang) * rad,
        z: -0.04,
        r: ROYAL_RGB.goldAntique[0],
        g: ROYAL_RGB.goldAntique[1],
        b: ROYAL_RGB.goldAntique[2],
        size: 0.9,
        role: 0.68,
      });
    }
  }

  return packDeterministicFormation('contact', pts, particleCount, 6001, 0.14);
}

/** Easter Egg formation: Imperial Crown when typing "royal" */
export function buildRoyalCrownFormation(particleCount: number): PackedFormation {
  const pts: SampledPoint[] = [];
  const rng = mulberry32(7777);

  // Crown base band
  for (let i = 0; i < 240; i++) {
    const t = (i / 239) * 2 - 1;
    pts.push({
      x: t * 2.2,
      y: -0.65 + Math.cos(t * 1.4) * 0.08,
      z: Math.sin(t * 2.2) * 0.18,
      r: ROYAL_RGB.goldAntique[0],
      g: ROYAL_RGB.goldAntique[1],
      b: ROYAL_RGB.goldAntique[2],
      size: 1.3,
      role: 0.95,
    });
  }

  // Five crown spires with emerald jewel tips
  const peaks = [-2.0, -1.0, 0.0, 1.0, 2.0];
  const heights = [0.65, 1.05, 1.45, 1.05, 0.65];
  peaks.forEach((px, idx) => {
    const py = heights[idx];
    const leftX = px - 0.5;
    const rightX = px + 0.5;
    for (let s = 0; s < 45; s++) {
      const t = s / 44;
      pts.push({
        x: leftX + (px - leftX) * t,
        y: -0.58 + (py + 0.58) * t,
        z: 0,
        r: ROYAL_RGB.goldChampagne[0],
        g: ROYAL_RGB.goldChampagne[1],
        b: ROYAL_RGB.goldChampagne[2],
        size: 1.25,
        role: 0.95,
      });
      pts.push({
        x: px + (rightX - px) * t,
        y: py + (-0.58 - py) * t,
        z: 0,
        r: ROYAL_RGB.goldChampagne[0],
        g: ROYAL_RGB.goldChampagne[1],
        b: ROYAL_RGB.goldChampagne[2],
        size: 1.25,
        role: 0.95,
      });
    }
    // Emerald crown finial
    for (let j = 0; j < 28; j++) {
      const a = rng() * Math.PI * 2;
      const r = rng() * 0.14;
      pts.push({
        x: px + Math.cos(a) * r,
        y: py + 0.14 + Math.sin(a) * r,
        z: 0.08,
        r: ROYAL_RGB.emeraldRoyal[0],
        g: ROYAL_RGB.emeraldRoyal[1],
        b: ROYAL_RGB.emeraldRoyal[2],
        size: 1.45,
        role: 1.0,
      });
    }
  });

  return packDeterministicFormation('crown', pts, particleCount, 7777, 0.18);
}

/** Easter Egg formation: Spinning Imperial Shield Sigil on 3s logo hover */
export function buildShieldSigilFormation(particleCount: number): PackedFormation {
  const pts: SampledPoint[] = [];
  for (let i = 0; i < 360; i++) {
    const a = (i / 360) * Math.PI * 2;
    pts.push({
      x: Math.cos(a) * 1.9,
      y: Math.sin(a) * 1.9,
      z: 0.1,
      r: ROYAL_RGB.goldChampagne[0],
      g: ROYAL_RGB.goldChampagne[1],
      b: ROYAL_RGB.goldChampagne[2],
      size: 1.25,
      role: 0.95,
    });
  }
  for (let s = 0; s < 6; s++) {
    const a1 = (s / 6) * Math.PI * 2;
    const a2 = ((s + 2) / 6) * Math.PI * 2;
    for (let k = 0; k < 55; k++) {
      const t = k / 54;
      pts.push({
        x: (Math.cos(a1) * (1 - t) + Math.cos(a2) * t) * 1.75,
        y: (Math.sin(a1) * (1 - t) + Math.sin(a2) * t) * 1.75,
        z: 0.15,
        r: s % 2 === 0 ? ROYAL_RGB.emeraldRoyal[0] : ROYAL_RGB.goldAntique[0],
        g: s % 2 === 0 ? ROYAL_RGB.emeraldRoyal[1] : ROYAL_RGB.goldAntique[1],
        b: s % 2 === 0 ? ROYAL_RGB.emeraldRoyal[2] : ROYAL_RGB.goldAntique[2],
        size: 1.2,
        role: 0.92,
      });
    }
  }
  return packDeterministicFormation('shield', pts, particleCount, 8888, 0.16);
}
