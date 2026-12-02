import { lazy, Suspense } from 'react';
import type { ParticleSceneProps } from './ParticleScene';

const LazyParticleScene = lazy(() =>
  import('./ParticleScene').then((mod) => ({ default: mod.ParticleScene }))
);

export interface ParticleEngineProps extends ParticleSceneProps {
  webglAvailable: boolean;
  ready: boolean;
}

export function ParticleEngine({
  webglAvailable,
  ready,
  ...sceneProps
}: ParticleEngineProps) {
  if (!webglAvailable || !ready) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <LazyParticleScene {...sceneProps} />
    </Suspense>
  );
}
