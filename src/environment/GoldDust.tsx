import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ROYAL_TOKENS } from '../utils/math';
import { mulberry32 } from '../utils/seededRandom';

interface GoldDustProps {
  isTabHiddenRef: React.MutableRefObject<boolean>;
  count?: number;
}

export function GoldDust({ isTabHiddenRef, count = 280 }: GoldDustProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const rng = mulberry32(7331);
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rng() - 0.5) * 26;
      positions[i * 3 + 1] = -3.6 + rng() * 9.6;
      positions[i * 3 + 2] = -4.2 - rng() * 19;
      phases[i] = rng() * Math.PI * 2;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return g;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(ROYAL_TOKENS.goldChampagne) },
        },
        vertexShader: /* glsl */ `
          attribute float aPhase;
          uniform float uTime;
          varying float vAlpha;
          void main() {
            vec3 pos = position;
            pos.y += sin(uTime * 0.25 + aPhase) * 0.25;
            pos.x += cos(uTime * 0.18 + aPhase * 1.3) * 0.2;
            vec4 mv = modelViewMatrix * vec4(pos, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = clamp(24.0 / max(-mv.z, 1.0), 1.0, 3.8);
            vAlpha = 0.16 + 0.12 * sin(uTime * 0.6 + aPhase);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - vec2(0.5));
            if (d > 0.5) discard;
            float alpha = smoothstep(0.5, 0.05, d) * vAlpha;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    if (isTabHiddenRef.current || !pointsRef.current) return;
    const mat = pointsRef.current.material as THREE.ShaderMaterial;
    mat.uniforms.uTime.value = state.clock.getElapsedTime();
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}
