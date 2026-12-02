export const ROYAL_TOKENS = {
  bgPrimary: '#080706',
  bgSecondary: '#12100D',
  royalBlack: '#050505',
  goldAntique: '#C5A15B',
  goldChampagne: '#E4C98B',
  goldShadow: '#8A6B33',
  emeraldRoyal: '#075C43',
  emeraldDeep: '#06382C',
  silverMetal: '#B7B5AF',
  textPrimary: '#F4EFE5',
  textSecondary: '#A49B8C',
} as const;

export type RGBTuple = readonly [number, number, number];

export const ROYAL_RGB = {
  goldAntique: [0.773, 0.631, 0.357] as const,
  goldChampagne: [0.894, 0.788, 0.545] as const,
  goldShadow: [0.541, 0.42, 0.2] as const,
  emeraldRoyal: [0.027, 0.361, 0.263] as const,
  emeraldDeep: [0.024, 0.22, 0.173] as const,
  silverMetal: [0.718, 0.71, 0.686] as const,
  ivoryText: [0.957, 0.937, 0.898] as const,
} as const;

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function mixRgb(a: RGBTuple, b: RGBTuple, t: number): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}
