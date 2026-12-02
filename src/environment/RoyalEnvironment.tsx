import { ArchitecturalElements } from './ArchitecturalElements';
import { GodRays } from './GodRays';
import { GoldDust } from './GoldDust';
import { RoyalLighting } from './RoyalLighting';

interface RoyalEnvironmentProps {
  enableShadows: boolean;
  enableReflections: boolean;
  isReducedMotion: boolean;
  isTabHiddenRef: React.MutableRefObject<boolean>;
}

export function RoyalEnvironment({
  enableShadows,
  enableReflections,
  isReducedMotion,
  isTabHiddenRef,
}: RoyalEnvironmentProps) {
  return (
    <group>
      <RoyalLighting enableShadows={enableShadows} />
      <ArchitecturalElements enableReflections={enableReflections} />
      <GoldDust isTabHiddenRef={isTabHiddenRef} count={isReducedMotion ? 110 : 280} />
      {!isReducedMotion && <GodRays isTabHiddenRef={isTabHiddenRef} />}
    </group>
  );
}
