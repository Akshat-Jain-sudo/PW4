import { Environment, Lightformer } from '@react-three/drei';

interface RoyalLightingProps {
  enableShadows: boolean;
}

export function RoyalLighting({ enableShadows }: RoyalLightingProps) {
  return (
    <>
      <color attach="background" args={['#080706']} />
      <fog attach="fog" args={['#080706', 11, 34]} />

      {/* Subtle imperial chamber ambient & warm-to-obsidian hemisphere */}
      <hemisphereLight args={['#E4C98B', '#050505', 0.24]} />

      {/* Warm brushed-gold key light */}
      <directionalLight
        position={[7, 10, 6]}
        intensity={1.15}
        color="#E4C98B"
        castShadow={enableShadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={32}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      {/* Restrained emerald rim accents grazing distant pillars */}
      <pointLight position={[-9, 1.5, -11]} intensity={14} distance={20} color="#075C43" />
      <pointLight position={[9, 1.5, -11]} intensity={14} distance={20} color="#075C43" />
      <pointLight position={[0, 4.5, -18]} intensity={18} distance={26} color="#C5A15B" />

      {/* Procedural metallic reflection strips for authentic gold & marble specular highlights */}
      <Environment resolution={128}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#E4C98B"
            position={[0, 5, -4]}
            scale={[12, 2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.9}
            color="#075C43"
            position={[-6, -2, -6]}
            scale={[6, 8, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.9}
            color="#B7B5AF"
            position={[6, 2, -5]}
            scale={[6, 8, 1]}
          />
        </group>
      </Environment>
    </>
  );
}
