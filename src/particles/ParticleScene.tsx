import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, SMAA, Vignette } from '@react-three/postprocessing';
import type { EvaluatedTransition, ParticleTransitionChoreographer } from '../animations/transitions';
import { RoyalEnvironment } from '../environment/RoyalEnvironment';
import { ROYAL_TOKENS } from '../utils/math';
import type { ParticleEngine, QualitySettings } from './ParticleEngine';
import { ParticleSystem } from './ParticleSystem';

export interface ParticleSceneProps {
  engine: ParticleEngine;
  settings: QualitySettings;
  choreographer: ParticleTransitionChoreographer;
  scrollVelocityRef: React.MutableRefObject<number>;
  isTabHiddenRef: React.MutableRefObject<boolean>;
  onEvaluatedFrame?: (snapshot: EvaluatedTransition) => void;
}

export function ParticleScene({
  engine,
  settings,
  choreographer,
  scrollVelocityRef,
  isTabHiddenRef,
  onEvaluatedFrame,
}: ParticleSceneProps) {
  return (
    <div className="canvas-stage-root" aria-hidden="true">
      <Canvas
        shadows={settings.tier === 'desktop' && !settings.reducedMotion}
        dpr={settings.dpr}
        camera={{ position: [0, 0, 9.6], fov: 45, near: 0.1, far: 65 }}
        gl={{
          antialias: settings.tier === 'desktop',
          alpha: false,
          powerPreference: 'high-performance',
        }}
        style={{ background: ROYAL_TOKENS.bgPrimary }}
      >
        <RoyalEnvironment
          enableShadows={settings.tier === 'desktop' && !settings.reducedMotion}
          enableReflections={settings.enableReflections}
          isReducedMotion={settings.reducedMotion}
          isTabHiddenRef={isTabHiddenRef}
        />

        <ParticleSystem
          engine={engine}
          settings={settings}
          choreographer={choreographer}
          scrollVelocityRef={scrollVelocityRef}
          isTabHiddenRef={isTabHiddenRef}
          onEvaluatedFrame={onEvaluatedFrame}
        />

        {settings.enablePostprocessing && (
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.34}
              luminanceThreshold={0.64}
              luminanceSmoothing={0.32}
              mipmapBlur
            />
            <Vignette eskil={false} offset={0.24} darkness={0.68} />
            <SMAA />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
