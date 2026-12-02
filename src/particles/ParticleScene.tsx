import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import type { ParticleTransitionManager } from '../animations/transitions';
import type { ImperialRecord } from '../data/achievements';
import type { ProfileData } from '../data/profile';
import type { ProjectItem } from '../data/projects';
import type { SkillCategoryData } from '../data/skills';
import { RoyalEnvironment } from '../environment/RoyalEnvironment';
import type { ParticleInteractionController } from './ParticleInteractionController';
import { ParticleSystem } from './ParticleSystem';
import type { MorphState, QualityProfile } from './types';

export interface ParticleSceneProps {
  profile: ProfileData;
  skills: SkillCategoryData[];
  projects: ProjectItem[];
  achievementsHeading: string;
  records: ImperialRecord[];
  contactHeading: string;
  quality: QualityProfile;
  transitionManager: ParticleTransitionManager;
  interactionController: ParticleInteractionController;
  scrollVelocityRef: React.MutableRefObject<number>;
  isTabHiddenRef: React.MutableRefObject<boolean>;
  onMorphFrame?: (state: MorphState) => void;
}

export function ParticleScene(props: ParticleSceneProps) {
  const { quality, isTabHiddenRef } = props;

  return (
    <div className="royal-canvas-layer" aria-hidden="true">
      <Canvas
        shadows={quality.tier === 'desktop'}
        dpr={quality.dpr}
        camera={{ position: [0, 0, 9.6], fov: 45, near: 0.1, far: 65 }}
        gl={{
          antialias: quality.tier === 'desktop',
          alpha: false,
          powerPreference: 'high-performance',
        }}
        style={{ background: '#080706' }}
      >
        <RoyalEnvironment quality={quality} isTabHiddenRef={isTabHiddenRef} />

        <ParticleSystem {...props} />

        {quality.enablePostprocessing && (
          <EffectComposer multisampling={0}>
            {/* Restrained metallic bloom — avoids overexposure while catching champagne gold glints */}
            <Bloom
              intensity={0.38}
              luminanceThreshold={0.62}
              luminanceSmoothing={0.32}
              mipmapBlur
            />
            <Vignette eskil={false} offset={0.24} darkness={0.65} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
