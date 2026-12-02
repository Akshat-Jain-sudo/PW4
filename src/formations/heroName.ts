import type { ProfileContent } from '../data/profile';
import {
  packDeterministicFormation,
  type PackedFormation,
} from '../particles/ParticleTargetGenerator';
import { sampleCanvasTextPoints, type SampledPoint } from '../utils/canvasTextSampler';
import { ROYAL_RGB } from '../utils/math';
import { mulberry32 } from '../utils/seededRandom';

export function buildHeroNameFormation(
  profile: ProfileContent,
  particleCount: number
): PackedFormation {
  const pts: SampledPoint[] = [];
  const rng = mulberry32(1001);

  // High-density royal serif typography: AKSHAT JAIN
  pts.push(
    ...sampleCanvasTextPoints(profile.name, {
      worldWidth: 8.9,
      centerX: 0,
      centerY: 0.48,
      centerZ: 0.14,
      fontSizePx: 162,
      step: 2,
      zJitter: 0.18,
      seed: 1002,
      emeraldRatio: 0.1,
    })
  );

  // Crown chevron crest above name
  for (let i = -95; i <= 95; i++) {
    const t = i / 95;
    const x = t * 1.18;
    const yPeak = Math.abs(t) < 0.25 ? 0.34 - Math.abs(t) * 0.8 : 0.14 + Math.abs(t) * 0.14;
    const col = Math.abs(t) < 0.08 ? ROYAL_RGB.emeraldRoyal : ROYAL_RGB.goldChampagne;
    pts.push({
      x,
      y: 1.56 + yPeak,
      z: 0.02,
      r: col[0],
      g: col[1],
      b: col[2],
      size: 1.15,
      role: 0.74,
    });
  }

  // Engraved horizontal baseline rail
  for (let i = 0; i < 240; i++) {
    const t = (i / 239) * 2 - 1;
    const col = Math.abs(t) < 0.12 ? ROYAL_RGB.goldChampagne : ROYAL_RGB.goldAntique;
    pts.push({
      x: t * 4.65,
      y: -0.44,
      z: -0.04,
      r: col[0],
      g: col[1],
      b: col[2],
      size: 0.9,
      role: 0.65,
    });
  }

  // Segmented imperial outer halo
  for (let i = 0; i < 360; i++) {
    const a = (i / 360) * Math.PI * 2;
    if (Math.sin(a * 4) < -0.52) continue;
    const col = rng() < 0.22 ? ROYAL_RGB.emeraldRoyal : ROYAL_RGB.goldAntique;
    pts.push({
      x: Math.cos(a) * 5.55,
      y: Math.sin(a) * 2.2 + 0.44,
      z: -0.95,
      r: col[0],
      g: col[1],
      b: col[2],
      size: 0.85,
      role: 0.48,
    });
  }

  return packDeterministicFormation('hero', pts, particleCount, 1001, 0.15);
}
