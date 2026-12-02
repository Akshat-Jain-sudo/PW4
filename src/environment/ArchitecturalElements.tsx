import { useEffect, useMemo, useRef } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { ROYAL_TOKENS } from '../utils/math';
import { createImperialMaterials } from './Materials';

interface ArchitecturalElementsProps {
  enableReflections: boolean;
}

const PILLAR_COORDS: Array<[number, number]> = [
  [-8.6, -6.5],
  [8.6, -6.5],
  [-9.8, -11.5],
  [9.8, -11.5],
  [-11.0, -16.5],
  [11.0, -16.5],
  [-12.2, -21.5],
  [12.2, -21.5],
];

export function ArchitecturalElements({ enableReflections }: ArchitecturalElementsProps) {
  const materials = useMemo(() => createImperialMaterials(), []);
  const shaftRef = useRef<THREE.InstancedMesh>(null);
  const plinthRef = useRef<THREE.InstancedMesh>(null);
  const collarRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    return () => materials.dispose();
  }, [materials]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    PILLAR_COORDS.forEach(([x, z], idx) => {
      if (shaftRef.current) {
        dummy.position.set(x, 0.2, z);
        dummy.updateMatrix();
        shaftRef.current.setMatrixAt(idx, dummy.matrix);
      }
      if (plinthRef.current) {
        dummy.position.set(x, -4.05, z);
        dummy.updateMatrix();
        plinthRef.current.setMatrixAt(idx, dummy.matrix);
      }
      if (collarRef.current) {
        dummy.position.set(x, 3.85, z);
        dummy.updateMatrix();
        collarRef.current.setMatrixAt(idx, dummy.matrix);
      }
    });
    if (shaftRef.current) shaftRef.current.instanceMatrix.needsUpdate = true;
    if (plinthRef.current) plinthRef.current.instanceMatrix.needsUpdate = true;
    if (collarRef.current) collarRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      <instancedMesh
        ref={shaftRef}
        args={[undefined, undefined, PILLAR_COORDS.length]}
        material={materials.darkMarble}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.56, 0.72, 8.8, 12]} />
      </instancedMesh>

      <instancedMesh
        ref={plinthRef}
        args={[undefined, undefined, PILLAR_COORDS.length]}
        material={materials.darkMarble}
        receiveShadow
      >
        <boxGeometry args={[1.85, 0.5, 1.85]} />
      </instancedMesh>

      <instancedMesh
        ref={collarRef}
        args={[undefined, undefined, PILLAR_COORDS.length]}
        material={materials.brushedGold}
      >
        <cylinderGeometry args={[0.82, 0.64, 0.38, 12]} />
      </instancedMesh>

      {[-15.5, -23.0].map((zPos, i) => (
        <group key={zPos} position={[0, 0.2, zPos]}>
          <mesh material={materials.darkMarble} position={[0, 4.4, 0]}>
            <torusGeometry args={[9.4 + i * 2.2, 0.34, 8, 48, Math.PI]} />
          </mesh>
          <mesh material={materials.brushedGold} position={[0, 4.4, 0.22]}>
            <torusGeometry args={[9.08 + i * 2.2, 0.04, 6, 48, Math.PI]} />
          </mesh>
        </group>
      ))}

      {[-10.5, -18.0].map((zPos) => (
        <group key={`gem-${zPos}`}>
          <mesh position={[-7.8, -3.55, zPos]} material={materials.royalEmerald}>
            <octahedronGeometry args={[0.16, 0]} />
          </mesh>
          <mesh position={[7.8, -3.55, zPos]} material={materials.royalEmerald}>
            <octahedronGeometry args={[0.16, 0]} />
          </mesh>
        </group>
      ))}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -4.3, -10]} receiveShadow>
        <planeGeometry args={[52, 48]} />
        {enableReflections ? (
          <MeshReflectorMaterial
            blur={[260, 80]}
            resolution={512}
            mixBlur={0.9}
            mixStrength={14}
            roughness={0.34}
            depthScale={0.8}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.35}
            color={ROYAL_TOKENS.bgPrimary}
            metalness={0.48}
            mirror={0.3}
          />
        ) : (
          <primitive object={materials.floorStone} attach="material" />
        )}
      </mesh>

      {[4.8, 8.2, 11.8].map((radius) => (
        <mesh
          key={`ring-${radius}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -4.285, -8]}
          material={materials.brushedGold}
        >
          <ringGeometry args={[radius - 0.028, radius, 64]} />
        </mesh>
      ))}
    </group>
  );
}
