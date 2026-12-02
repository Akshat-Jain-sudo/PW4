import { ROYAL_RGB, mixRgb } from '../utils/math';
import { mulberry32 } from '../utils/seededRandom';
import type { SampledPoint } from '../utils/canvasTextSampler';

export interface PackedFormation {
  id: string;
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  randoms: Float32Array;
}

/**
 * Deterministically maps sampled focal geometry + ambient royal dust into fixed-size
 * Float32Arrays of length `particleCount` so particle index `i` maintains identity
 * across every formation in the app lifetime.
 */
export function packDeterministicFormation(
  id: string,
  focalPoints: SampledPoint[],
  particleCount: number,
  seed: number,
  ambientRatio = 0.14
): PackedFormation {
  const rng = mulberry32(seed);
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);
  const randoms = new Float32Array(particleCount);

  // Sort focal points once along deterministic diagonal sweep for coherent streams
  const sorted = [...focalPoints].sort((a, b) => {
    const scoreA = a.x * 0.72 + a.y * 0.48 + a.z * 0.2;
    const scoreB = b.x * 0.72 + b.y * 0.48 + b.z * 0.2;
    return scoreA - scoreB;
  });

  const focalLimit = Math.floor(particleCount * (1 - ambientRatio));
  const len = sorted.length;

  if (len > 0 && focalLimit > 0) {
    for (let i = 0; i < focalLimit; i++) {
      // Deterministic fractional correspondence across the sorted focal contour
      const srcIdx = Math.min(len - 1, Math.floor((i / focalLimit) * len));
      const pt = sorted[srcIdx];
      const i3 = i * 3;

      // Microscopic sub-pixel jitter so dense 120k particles shimmer organically without clumping
      positions[i3] = pt.x + (rng() - 0.5) * 0.018;
      positions[i3 + 1] = pt.y + (rng() - 0.5) * 0.018;
      positions[i3 + 2] = pt.z + (rng() - 0.5) * 0.025;

      colors[i3] = pt.r;
      colors[i3 + 1] = pt.g;
      colors[i3 + 2] = pt.b;

      sizes[i] = pt.size;
      randoms[i] = pt.role;
    }
  }

  // Remaining slots populate subtle surrounding chamber dust
  for (let i = focalLimit; i < particleCount; i++) {
    const i3 = i * 3;
    const angle = rng() * Math.PI * 2;
    const radius = 2.6 + rng() * 6.2;
    positions[i3] = Math.cos(angle) * radius * 1.38;
    positions[i3 + 1] = (rng() - 0.5) * 7.2;
    positions[i3 + 2] = -1.4 - rng() * 4.8;

    const col =
      rng() < 0.2
        ? ROYAL_RGB.emeraldDeep
        : rng() < 0.65
          ? mixRgb(ROYAL_RGB.goldShadow, ROYAL_RGB.goldAntique, rng() * 0.4)
          : ROYAL_RGB.silverMetal;

    colors[i3] = col[0];
    colors[i3 + 1] = col[1];
    colors[i3 + 2] = col[2];

    sizes[i] = 0.5 + rng() * 0.6;
    randoms[i] = 0.14;
  }

  return { id, positions, colors, sizes, randoms };
}

export function generateRandomCloudFormation(
  particleCount: number,
  seed = 42
): PackedFormation {
  const rng = mulberry32(seed);
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);
  const randoms = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    const radius = 1.4 + Math.pow(rng(), 0.72) * 8.4;

    positions[i3] = radius * Math.sin(phi) * Math.cos(theta) * 1.45;
    positions[i3 + 1] = radius * Math.cos(phi) * 0.86;
    positions[i3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 1.1;

    const roll = rng();
    const col =
      roll < 0.38
        ? ROYAL_RGB.goldAntique
        : roll < 0.62
          ? ROYAL_RGB.goldChampagne
          : roll < 0.74
            ? ROYAL_RGB.emeraldRoyal
            : roll < 0.88
              ? ROYAL_RGB.silverMetal
              : ROYAL_RGB.goldShadow;

    colors[i3] = col[0];
    colors[i3 + 1] = col[1];
    colors[i3 + 2] = col[2];

    sizes[i] = 0.65 + rng() * 1.3;
    randoms[i] = 0.25;
  }

  return { id: 'scatter', positions, colors, sizes, randoms };
}
