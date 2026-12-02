import { Environment, Lightformer } from '@react-three/drei';
import { ROYAL_TOKENS } from '../utils/math';

interface RoyalLightingProps {
  enableShadows: boolean;
}

export function RoyalLighting({ enableShadows }: RoyalLightingProps) {
  return (
    <>
      <color attach="background" args={[ROYAL_TOKENS.bgPrimary]} />
      <fog attach="fog" args={[ROYAL_TOKENS.bgPrimary, 11, 34]} />

      {/* Subtle 3-point royal lighting */}
      <hemisphereLight args={[ROYAL_TOKENS.goldChampagne, ROYAL_TOKENS.royalBlack, 0.24]} />

      {/* Warm gold key light upper-right */}
      <directionalLight
        position={[8, 10, 6]}
        intensity={1.2}
        color={ROYAL_TOKENS.goldChampagne}
        castShadow={enableShadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      {/* Emerald rim light off-screen left */}
      <pointLight
        position={[-11, 2.2, -9]}
        intensity={18}
        distance={24}
        color={ROYAL_TOKENS.emeraldRoyal}
      />
      <pointLight
        position={[10, 1.5, -13]}
        intensity={10}
        distance={20}
        color={ROYAL_TOKENS.emeraldDeep}
      />
      <pointLight
        position={[0, 4.8, -18]}
        intensity={16}
        distance={26}
        color={ROYAL_TOKENS.goldAntique}
      />

      {/* Procedural metallic environment reflections */}
      <Environment resolution={128}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={1.7}
            color={ROYAL_TOKENS.goldChampagne}
            position={[3, 5, -4]}
            scale={[12, 2.2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.0}
            color={ROYAL_TOKENS.emeraldRoyal}
            position={[-7, -2, -6]}
            scale={[6, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.95}
            color={ROYAL_TOKENS.silverMetal}
            position={[6, 2, -5]}
            scale={[6, 8, 1]}
          />
        </group>
      </Environment>
    </>
  );
}
