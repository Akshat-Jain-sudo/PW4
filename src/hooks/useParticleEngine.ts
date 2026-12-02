import { useMemo } from 'react';
import { acquireParticleEngine, resolveQualitySettings, type ParticleEngine } from '../particles/ParticleEngine';
import { useIsMobile } from './useIsMobile';
import { useReducedMotion } from './useReducedMotion';

export function useParticleEngine(): {
  engine: ParticleEngine;
  settings: ReturnType<typeof resolveQualitySettings>;
} {
  const { tier } = useIsMobile();
  const reducedMotion = useReducedMotion();

  const settings = useMemo(
    () => resolveQualitySettings(tier, reducedMotion),
    [tier, reducedMotion]
  );

  const engine = useMemo(() => acquireParticleEngine(settings), [settings]);

  return { engine, settings };
}
