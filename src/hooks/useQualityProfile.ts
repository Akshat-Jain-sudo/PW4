import { useEffect, useState } from 'react';
import type { QualityProfile } from '../particles/types';

export function detectQualityProfile(): QualityProfile {
  if (typeof window === 'undefined') {
    return {
      tier: 'desktop',
      particleCount: 16500,
      dpr: [1, 1.75],
      enablePostprocessing: true,
      enableReflections: true,
      sizeMultiplier: 1.0,
    };
  }

  const prefersReduced =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (prefersReduced) {
    return {
      tier: 'reduced',
      particleCount: 3400,
      dpr: [1, 1.25],
      enablePostprocessing: false,
      enableReflections: false,
      sizeMultiplier: 1.15,
    };
  }

  const width = window.innerWidth;
  const cores = navigator.hardwareConcurrency ?? 8;

  if (width < 640) {
    return {
      tier: 'mobile',
      particleCount: 6800,
      dpr: [1, 1.35],
      enablePostprocessing: false,
      enableReflections: false,
      sizeMultiplier: 1.15,
    };
  }

  if (width < 1024 || cores <= 4) {
    return {
      tier: 'tablet',
      particleCount: 11500,
      dpr: [1, 1.5],
      enablePostprocessing: true,
      enableReflections: false,
      sizeMultiplier: 1.05,
    };
  }

  return {
    tier: 'desktop',
    particleCount: 16500,
    dpr: [1, 1.75],
    enablePostprocessing: true,
    enableReflections: true,
    sizeMultiplier: 1.0,
  };
}

export function useQualityProfile(): QualityProfile {
  const [profile, setProfile] = useState<QualityProfile>(() => detectQualityProfile());

  useEffect(() => {
    const onResize = () => {
      const next = detectQualityProfile();
      setProfile((prev) => (prev.tier === next.tier ? prev : next));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return profile;
}
