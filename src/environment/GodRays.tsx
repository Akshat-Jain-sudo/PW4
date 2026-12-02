import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ROYAL_TOKENS } from '../utils/math';

interface GodRaysProps {
  isTabHiddenRef: React.MutableRefObject<boolean>;
}

export function GodRays({ isTabHiddenRef }: GodRaysProps) {
  const leftMeshRef = useRef<THREE.Mesh>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uGold: { value: new THREE.Color(ROYAL_TOKENS.goldAntique) },
          uEmerald: { value: new THREE.Color(ROYAL_TOKENS.emeraldRoyal) },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uGold;
          uniform vec3 uEmerald;
          varying vec2 vUv;

          void main() {
            float shaft1 = exp(-pow((vUv.x - 0.35 + (1.0 - vUv.y) * 0.16) * 5.2, 2.0));
            float shaft2 = exp(-pow((vUv.x - 0.68 - (1.0 - vUv.y) * 0.12) * 5.8, 2.0));
            float shimmer = 0.85 + 0.15 * sin(uTime * 0.4 + vUv.x * 10.0);
            float verticalFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.25, vUv.y);
            float edgeFade = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x);

            vec3 col = mix(uGold, uEmerald, 0.22 * shaft2);
            float alpha = (shaft1 * 0.065 + shaft2 * 0.045) * verticalFade * edgeFade * shimmer;
            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state) => {
    if (isTabHiddenRef.current || !leftMeshRef.current) return;
    const mat = leftMeshRef.current.material as THREE.ShaderMaterial;
    mat.uniforms.uTime.value = state.clock.getElapsedTime();
  });

  return (
    <group>
      <mesh
        ref={leftMeshRef}
        position={[-5.5, 1.8, -14.5]}
        rotation={[0, 0.15, -0.14]}
        material={material}
      >
        <planeGeometry args={[12, 13]} />
      </mesh>
      <mesh
        position={[5.5, 1.8, -17.5]}
        rotation={[0, -0.15, 0.12]}
        material={material}
      >
        <planeGeometry args={[12, 13]} />
      </mesh>
    </group>
  );
}
