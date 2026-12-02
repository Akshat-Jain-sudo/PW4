import type { QualityProfile } from '../particles/types';
import { ArchitecturalElements } from './ArchitecturalElements';
import { RoyalLighting } from './RoyalLighting';

interface RoyalEnvironmentProps {
  quality: QualityProfile;
  isTabHiddenRef: React.MutableRefObject<boolean>;
}

export function RoyalEnvironment({
  quality,
  isTabHiddenRef,
}: RoyalEnvironmentProps) {
  return (
    <group>
      <RoyalLighting enableShadows={quality.tier === 'desktop'} />
      <ArchitecturalElements
        enableReflections={quality.enableReflections}
        isTabHiddenRef={isTabHiddenRef}
      />
    </group>
  );
}
