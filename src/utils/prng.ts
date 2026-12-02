export const ROYAL_PALETTE = {
  primaryBg: '#080706',
  secondaryBg: '#12100D',
  royalBlack: '#050505',
  antiqueGold: [0.773, 0.631, 0.357] as const, // #C5A15B
  champagneGold: [0.894, 0.788, 0.545] as const, // #E4C98B
  royalEmerald: [0.027, 0.361, 0.263] as const, // #075C43
  deepEmerald: [0.024, 0.22, 0.173] as const, // #06382C
  metallicSilver: [0.718, 0.71, 0.686] as const, // #B7B5AF
  ivoryText: [0.957, 0.937, 0.898] as const, // #F4EFE5
  bronzeShadow: [0.36, 0.29, 0.17] as const,
};

export function createSeededRng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function mixRgb(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}
