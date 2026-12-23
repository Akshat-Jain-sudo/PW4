import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ParticleTransitionChoreographer } from '../animations/transitions';
import type { EvaluatedTransition } from '../animations/transitions';
import { PROFILE_CONTENT } from '../data/profile';
import { PROJECTS_CONTENT } from '../data/projects';
import { buildProfileSilhouetteFormation } from '../formations/profileSilhouette';
import { buildProjectCardFormation } from '../formations/projectCards';
import { usePortfolioStore } from '../store/usePortfolioStore';
import { sampleImageUrlMask } from '../utils/canvasTextSampler';
import { ROYAL_TOKENS } from '../utils/math';
import type { ParticleEngine, QualitySettings } from './ParticleEngine';

interface ParticleSystemProps {
  engine: ParticleEngine;
  settings: QualitySettings;
  choreographer: ParticleTransitionChoreographer;
  scrollVelocityRef: React.MutableRefObject<number>;
  isTabHiddenRef: React.MutableRefObject<boolean>;
  onEvaluatedFrame?: (snapshot: EvaluatedTransition) => void;
}

export function ParticleSystem({
  engine,
  settings,
  choreographer,
  scrollVelocityRef,
  isTabHiddenRef,
  onEvaluatedFrame,
}: ParticleSystemProps) {
  const { size, gl } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const goldArcsRef = useRef<THREE.LineSegments>(null);
  const emeraldArcsRef = useRef<THREE.LineSegments>(null);
  const groupRef = useRef<THREE.Group>(null);
  const contactWaveFiredRef = useRef(false);
  const loggedDevInfoRef = useRef('');

  const hoveredSkillId = usePortfolioStore((s) => s.hoveredSkillId);
  const easterEgg = usePortfolioStore((s) => s.easterEgg);

  // Build Skills network wireframe arcs & node sprite geometry
  const { goldArcGeom, emeraldArcGeom } = useMemo(() => {
    const toGeom = (accent: 'gold' | 'emerald') => {
      const list = engine.skillArcs.filter((a) => a.accent === accent);
      const arr = new Float32Array(list.length * 6);
      list.forEach((arc, i) => {
        const i6 = i * 6;
        arr[i6] = arc.from[0];
        arr[i6 + 1] = arc.from[1];
        arr[i6 + 2] = arc.from[2];
        arr[i6 + 3] = arc.to[0];
        arr[i6 + 4] = arc.to[1];
        arr[i6 + 5] = arc.to[2];
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      return g;
    };
    return {
      goldArcGeom: toGeom('gold'),
      emeraldArcGeom: toGeom('emerald'),
    };
  }, [engine]);

  const goldArcMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color(ROYAL_TOKENS.goldAntique),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const emeraldArcMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color(ROYAL_TOKENS.emeraldRoyal),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  useEffect(() => {
    return () => {
      goldArcGeom.dispose();
      emeraldArcGeom.dispose();
      goldArcMat.dispose();
      emeraldArcMat.dispose();
    };
  }, [goldArcGeom, emeraldArcGeom, goldArcMat, emeraldArcMat]);

  // Load any custom user-provided portrait or project images asynchronously
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (PROFILE_CONTENT.portraitImageUrl) {
        const pts = await sampleImageUrlMask(PROFILE_CONTENT.portraitImageUrl, {
          centerX: -2.55,
          centerY: -0.22,
          worldWidth: 3.15,
          worldHeight: 3.75,
          seed: 2002,
          portraitMode: true,
        });
        if (!cancelled && pts) {
          engine.updateCustomFormation(
            'about',
            buildProfileSilhouetteFormation(PROFILE_CONTENT, engine.particleCount, pts)
          );
        }
      }

      for (let i = 0; i < PROJECTS_CONTENT.length; i++) {
        const proj = PROJECTS_CONTENT[i];
        if (!proj.imageUrl) continue;
        const pts = await sampleImageUrlMask(proj.imageUrl, {
          centerX: -1.65,
          centerY: -0.56,
          worldWidth: 2.9,
          worldHeight: 2.25,
          seed: 4300 + i,
        });
        if (!cancelled && pts) {
          const buf = buildProjectCardFormation(proj, i, engine.particleCount, pts);
          engine.updateCustomFormation(buf.id, buf);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [engine]);

  // Enforce renderer pixel ratio cap <= 1.75
  useEffect(() => {
    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  }, [gl]);

  const targetZRef = useRef(9.6);
  const lookAtTargetRef = useRef(new THREE.Vector3(0, 0, -0.4));
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    targetZRef.current =
      aspect < 0.72 ? 15.6 : aspect < 1.05 ? 12.8 : aspect < 1.35 ? 10.8 : 9.6;
  }, [size.width, size.height]);

  useFrame((state, delta) => {
    if (isTabHiddenRef.current) return;

    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.getElapsedTime();
    const snapshot = choreographer.evaluate();

    engine.morphController.morphTo(snapshot.fromId, snapshot.toId, snapshot.morph);

    // Decay scroll velocity smoothly to 0 when visitor stops scrolling
    scrollVelocityRef.current *= Math.exp(-dt * 10);
    if (Math.abs(scrollVelocityRef.current) < 0.001) {
      scrollVelocityRef.current = 0;
    }

    // Log renderer.info in dev when active target changes to verify constant particle count
    if (import.meta.env.DEV && loggedDevInfoRef.current !== snapshot.toId) {
      loggedDevInfoRef.current = snapshot.toId;
      console.debug('[ParticleEngine]', {
        formation: `${snapshot.fromId} -> ${snapshot.toId}`,
        particleCount: engine.particleCount,
        geometries: gl.info.memory.geometries,
        programs: gl.info.programs?.length ?? 0,
      });
    }

    // Final Ascension: golden energy wave through the whole contact seal
    const contactAssembly = snapshot.sectionAssembly.contact;
    if (contactAssembly >= 0.9 && !contactWaveFiredRef.current) {
      contactWaveFiredRef.current = true;
      engine.interactionController.triggerPulse({
        origin: [0, -0.15, 0.25],
        strength: 1.25,
        tone: 'gold',
      });
    } else if (contactAssembly < 0.3) {
      contactWaveFiredRef.current = false;
    }

    const wave = engine.interactionController.step(
      dt,
      state.camera,
      !settings.reducedMotion
    );

    engine.updateShaderUniforms({
      elapsed,
      morph: snapshot.morph,
      burst: snapshot.burst,
      scatterFactor: snapshot.scatterFactor,
      turbulence: settings.reducedMotion ? 0.12 : 1.0,
      waveT: wave.waveT,
      waveStrength: wave.waveStrength,
      waveColorMix: wave.waveColorMix,
      waveOrigin: wave.waveOrigin,
      shineProgress: wave.shineProgress,
      cardAttractStrength: wave.cardAttractStrength,
      scrollVelocity: scrollVelocityRef.current,
    });

    const skillsAssembly = snapshot.sectionAssembly.skills;
    const arcAlpha = Math.max(0, (skillsAssembly - 0.35) / 0.65);

    if (goldArcsRef.current) {
      (goldArcsRef.current.material as THREE.LineBasicMaterial).opacity = arcAlpha * 0.32;
      goldArcsRef.current.visible = arcAlpha > 0.02;
    }
    if (emeraldArcsRef.current) {
      (emeraldArcsRef.current.material as THREE.LineBasicMaterial).opacity = arcAlpha * 0.45;
      emeraldArcsRef.current.visible = arcAlpha > 0.02;
    }

    // Camera easing: hovered skill node focus, Konami 3s throne-room flythrough, or gentle ±0.3 parallax
    let targetCamX = 0;
    let targetCamY = 0;
    let targetCamZ = targetZRef.current;
    let lookX = 0;
    let lookY = 0;
    let lookZ = -0.4;

    if (easterEgg === 'konami') {
      targetCamX = Math.sin(elapsed * 1.4) * 3.2;
      targetCamY = 0.8 + Math.cos(elapsed * 1.1) * 0.6;
      targetCamZ = 4.2;
      lookZ = -2.2;
    } else if (hoveredSkillId && skillsAssembly > 0.5) {
      const node = engine.skillNodes.find((n) => n.id.startsWith(hoveredSkillId));
      if (node) {
        targetCamX = node.position[0] * 0.24;
        targetCamY = node.position[1] * 0.24;
        targetCamZ = targetZRef.current - 0.65;
        lookX = node.position[0] * 0.14;
        lookY = node.position[1] * 0.14;
      }
    } else if (!settings.reducedMotion) {
      const parallax = settings.tier === 'mobile' ? 0.14 : 0.3;
      targetCamX =
        engine.interactionController.ndcX * parallax + Math.sin(elapsed * 0.18) * 0.12;
      targetCamY =
        engine.interactionController.ndcY * parallax * 0.65 + Math.cos(elapsed * 0.14) * 0.08;
    }

    state.camera.position.x += (targetCamX - state.camera.position.x) * Math.min(1, dt * 3.2);
    state.camera.position.y += (targetCamY - state.camera.position.y) * Math.min(1, dt * 3.2);
    state.camera.position.z += (targetCamZ - state.camera.position.z) * Math.min(1, dt * 3.5);
    lookAtTargetRef.current.x += (lookX - lookAtTargetRef.current.x) * Math.min(1, dt * 3.5);
    lookAtTargetRef.current.y += (lookY - lookAtTargetRef.current.y) * Math.min(1, dt * 3.5);
    lookAtTargetRef.current.z += (lookZ - lookAtTargetRef.current.z) * Math.min(1, dt * 3.5);
    state.camera.lookAt(lookAtTargetRef.current);

    if (groupRef.current) {
      if (easterEgg === 'shield') {
        groupRef.current.rotation.z += dt * 2.2;
      } else {
        groupRef.current.rotation.z += (0 - groupRef.current.rotation.z) * Math.min(1, dt * 4);
      }
      const targetRotY = settings.reducedMotion
        ? 0
        : engine.interactionController.ndcX * 0.028;
      const targetRotX = settings.reducedMotion
        ? 0
        : -engine.interactionController.ndcY * 0.02;
      groupRef.current.rotation.y +=
        (targetRotY - groupRef.current.rotation.y) * Math.min(1, dt * 5);
      groupRef.current.rotation.x +=
        (targetRotX - groupRef.current.rotation.x) * Math.min(1, dt * 5);
    }

    onEvaluatedFrame?.(snapshot);
  });

  return (
    <group ref={groupRef}>
      <points
        ref={pointsRef}
        geometry={engine.geometry}
        material={engine.material}
        frustumCulled={false}
      />
      <lineSegments
        ref={goldArcsRef}
        geometry={goldArcGeom}
        material={goldArcMat}
        visible={false}
      />
      <lineSegments
        ref={emeraldArcsRef}
        geometry={emeraldArcGeom}
        material={emeraldArcMat}
        visible={false}
      />
    </group>
  );
}
