import { useEffect, useMemo, useRef } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createSeededRng } from '../utils/prng';
import { createRoyalMaterials } from './Materials';

interface ArchitecturalElementsProps {
  enableReflections: boolean;
  isTabHiddenRef: React.MutableRefObject<boolean>;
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

export function ArchitecturalElements({
  enableReflections,
  isTabHiddenRef,
}: ArchitecturalElementsProps) {
  const materials = useMemo(() => createRoyalMaterials(), []);
  const shaftMeshRef = useRef<THREE.InstancedMesh>(null);
  const plinthMeshRef = useRef<THREE.InstancedMesh>(null);
  const collarMeshRef = useRef<THREE.InstancedMesh>(null);
  const dustRef = useRef<THREE.Points>(null);

  useEffect(() => {
    return () => {
      materials.dispose();
    };
  }, [materials]);

  // Populate instanced marble pillars & brushed-gold collars once
  useEffect(() => {
    const dummy = new THREE.Object3D();

    PILLAR_COORDS.forEach(([x, z], idx) => {
      if (shaftMeshRef.current) {
        dummy.position.set(x, 0.2, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        shaftMeshRef.current.setMatrixAt(idx, dummy.matrix);
      }

      if (plinthMeshRef.current) {
        dummy.position.set(x, -4.05, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        plinthMeshRef.current.setMatrixAt(idx, dummy.matrix);
      }

      if (collarMeshRef.current) {
        dummy.position.set(x, 3.85, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        collarMeshRef.current.setMatrixAt(idx, dummy.matrix);
      }
    });

    if (shaftMeshRef.current) shaftMeshRef.current.instanceMatrix.needsUpdate = true;
    if (plinthMeshRef.current) plinthMeshRef.current.instanceMatrix.needsUpdate = true;
    if (collarMeshRef.current) collarMeshRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  // Subtle distant floating golden ambient dust inside the chamber
  const dustGeometry = useMemo(() => {
    const count = 240;
    const rng = createSeededRng(7331);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rng() - 0.5) * 24;
      pos[i * 3 + 1] = -3.8 + rng() * 9.5;
      pos[i * 3 + 2] = -4.5 - rng() * 18;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  const dustMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: new THREE.Color('#E4C98B'),
        size: 0.055,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => {
    return () => {
      dustGeometry.dispose();
      dustMaterial.dispose();
    };
  }, [dustGeometry, dustMaterial]);

  useFrame((_, delta) => {
    if (isTabHiddenRef.current || !dustRef.current) return;
    dustRef.current.rotation.y += delta * 0.012;
  });

  return (
    <group>
      {/* Monumental Dark Marble Pillar Shafts */}
      <instancedMesh
        ref={shaftMeshRef}
        args={[undefined, undefined, PILLAR_COORDS.length]}
        material={materials.darkMarble}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.58, 0.72, 8.8, 12]} />
      </instancedMesh>

      {/* Pillar Marble Plinth Bases */}
      <instancedMesh
        ref={plinthMeshRef}
        args={[undefined, undefined, PILLAR_COORDS.length]}
        material={materials.darkMarble}
        receiveShadow
      >
        <boxGeometry args={[1.85, 0.5, 1.85]} />
      </instancedMesh>

      {/* Brushed Gold Pillar Capital Collars */}
      <instancedMesh
        ref={collarMeshRef}
        args={[undefined, undefined, PILLAR_COORDS.length]}
        material={materials.brushedGold}
      >
        <cylinderGeometry args={[0.82, 0.64, 0.38, 12]} />
      </instancedMesh>

      {/* Distant Stepped Imperial Horizon Arches */}
      {[-15.5, -23.0].map((zPos, i) => (
        <group key={zPos} position={[0, 0.2, zPos]}>
          <mesh material={materials.darkMarble} position={[0, 4.4, 0]}>
            <torusGeometry args={[9.4 + i * 2.2, 0.36, 8, 48, Math.PI]} />
          </mesh>
          <mesh material={materials.brushedGold} position={[0, 4.4, 0.22]}>
            <torusGeometry args={[9.05 + i * 2.2, 0.045, 6, 48, Math.PI]} />
          </mesh>
        </group>
      ))}

      {/* Subtle Emerald Beacon Jewels Recessed Along Chamber Sides */}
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

      {/* Reflective Polished Dark Stone Chamber Floor */}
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
            color="#0B0A09"
            metalness={0.48}
            mirror={0.32}
          />
        ) : (
          <primitive object={materials.floorStone} attach="material" />
        )}
      </mesh>

      {/* Flush Antique-Gold Imperial Floor Inlay Rings */}
      {[4.8, 8.2, 11.8].map((radius) => (
        <mesh
          key={`ring-${radius}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -4.285, -8]}
          material={materials.brushedGold}
        >
          <ringGeometry args={[radius - 0.03, radius, 64]} />
        </mesh>
      ))}

      <points ref={dustRef} geometry={dustGeometry} material={dustMaterial} />
    </group>
  );
}
