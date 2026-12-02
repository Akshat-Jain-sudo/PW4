import type { AchievementRecord } from '../data/achievements';
import {
  packDeterministicFormation,
  type PackedFormation,
} from '../particles/ParticleTargetGenerator';
import {
  sampleCanvasTextPoints,
  sampleChamferedCardPoints,
  type SampledPoint,
} from '../utils/canvasTextSampler';
import { ROYAL_RGB } from '../utils/math';
import { mulberry32 } from '../utils/seededRandom';

export function buildAchievementsTimelineFormation(
  heading: string,
  records: AchievementRecord[],
  particleCount: number
): PackedFormation {
  const pts: SampledPoint[] = [];
  const rng = mulberry32(5001);

  pts.push(
    ...sampleCanvasTextPoints(heading, {
      worldWidth: 4.7,
      centerX: 0,
      centerY: 2.52,
      centerZ: 0.14,
      fontSizePx: 132,
      step: 2,
      seed: 5002,
    })
  );

  // Engraved gold vertical axis
  const spineX = -3.45;
  for (let i = 0; i < 280; i++) {
    const t = i / 279;
    pts.push({
      x: spineX + (rng() - 0.5) * 0.014,
      y: 1.58 - t * 3.4,
      z: 0,
      r: ROYAL_RGB.goldAntique[0],
      g: ROYAL_RGB.goldAntique[1],
      b: ROYAL_RGB.goldAntique[2],
      size: 1.05,
      role: 0.85,
    });
  }

  // Emerald diamond markers + right metric card outlines
  records.slice(0, 6).forEach((rec, idx) => {
    const my = 1.42 - idx * 0.62;
    for (let k = 0; k < 48; k++) {
      const a = (k / 48) * Math.PI * 2;
      const rad = 0.16;
      const dx = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 1.3) * rad;
      const dy = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 1.3) * rad;
      const col = idx % 2 === 0 ? ROYAL_RGB.emeraldRoyal : ROYAL_RGB.goldChampagne;
      pts.push({
        x: spineX + dx,
        y: my + dy,
        z: 0.06,
        r: col[0],
        g: col[1],
        b: col[2],
        size: 1.25,
        role: 0.92,
      });
    }

    if (idx < 3) {
      const sy = 1.0 - idx * 1.25;
      pts.push(
        ...sampleChamferedCardPoints({
          centerX: 2.3,
          centerY: sy,
          centerZ: -0.06,
          width: 2.85,
          height: 0.98,
          chamfer: 0.14,
          edgeDensity: 75,
          seed: 5100 + idx,
          role: 0.7,
        })
      );
      pts.push(
        ...sampleCanvasTextPoints(rec.platform.toUpperCase(), {
          worldWidth: 1.5,
          centerX: 2.3,
          centerY: sy + 0.02,
          centerZ: 0.1,
          fontSizePx: 94,
          step: 3,
          seed: 5200 + idx,
          fontFamily: '"Inter", sans-serif',
        })
      );
    }
  });

  return packDeterministicFormation('achievements', pts, particleCount, 5001, 0.14);
}
