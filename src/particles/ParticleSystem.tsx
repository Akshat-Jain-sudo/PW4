import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ParticleTransitionManager } from '../animations/transitions';
import type { ImperialRecord } from '../data/achievements';
import type { ProfileData } from '../data/profile';
import type { ProjectItem } from '../data/projects';
import type { SkillCategoryData } from '../data/skills';
import { ParticleInteractionController } from './ParticleInteractionController';
import { ParticleMorphController } from './ParticleMorphController';
import { createRoyalParticleMaterial } from './ParticleShaderMaterial';
import {
  ParticleTargetGenerator,
  sampleImageUrlSilhouette,
} from './ParticleTargetGenerator';
import type { MorphState, QualityProfile } from './types';

function createDeterministicSeeds(count: number): Float32Array {
  const seeds = new Float32Array(count * 3);
  let s = 149281;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    seeds[i3] = next();
    seeds[i3 + 1] = next();
    seeds[i3 + 2] = next();
  }
  return seeds;
}

export interface ParticleSystemProps {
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

export function ParticleSystem({
  profile,
  skills,
  projects,
  achievementsHeading,
  records,
  contactHeading,
  quality,
  transitionManager,
  interactionController,
  scrollVelocityRef,
  isTabHiddenRef,
  onMorphFrame,
}: ParticleSystemProps) {
  const { size, gl } = useThree();
  const pointsRef = useRef<THREE.Points>(null);
  const goldLinesRef = useRef<THREE.LineSegments>(null);
  const emeraldLinesRef = useRef<THREE.LineSegments>(null);
  const groupRef = useRef<THREE.Group>(null);
  const contactWaveFiredRef = useRef(false);

  const { generator, buffers, skillEdges } = useMemo(() => {
    const gen = new ParticleTargetGenerator(quality.particleCount);
    const result = gen.generateAll({
      profile,
      skills,
      projects,
      achievementsHeading,
      records,
      contactHeading,
    });
    return { generator: gen, ...result };
  }, [quality.particleCount, profile, skills, projects, achievementsHeading, records, contactHeading]);

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const scatter = buffers.get('scatter')!;
    const hero = buffers.get('hero')!;

    geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(scatter.positions), 3));
    geom.setAttribute('aFromPos', new THREE.BufferAttribute(new Float32Array(scatter.positions), 3));
    geom.setAttribute('aToPos', new THREE.BufferAttribute(new Float32Array(hero.positions), 3));
    geom.setAttribute('aFromColor', new THREE.BufferAttribute(new Float32Array(scatter.colors), 3));
    geom.setAttribute('aToColor', new THREE.BufferAttribute(new Float32Array(hero.colors), 3));
    geom.setAttribute('aFromSize', new THREE.BufferAttribute(new Float32Array(scatter.sizes), 1));
    geom.setAttribute('aToSize', new THREE.BufferAttribute(new Float32Array(hero.sizes), 1));
    geom.setAttribute('aFromRole', new THREE.BufferAttribute(new Float32Array(scatter.roles), 1));
    geom.setAttribute('aToRole', new THREE.BufferAttribute(new Float32Array(hero.roles), 1));
    geom.setAttribute(
      'aSeed',
      new THREE.BufferAttribute(createDeterministicSeeds(quality.particleCount), 3)
    );

    geom.computeBoundingSphere();
    return geom;
  }, [quality.particleCount, buffers]);

  const { goldEdgeGeom, emeraldEdgeGeom } = useMemo(() => {
    const goldEdges = skillEdges.filter((e) => e.accent === 'gold');
    const emeraldEdges = skillEdges.filter((e) => e.accent === 'emerald');

    const toGeom = (edges: typeof skillEdges) => {
      const g = new THREE.BufferGeometry();
      const arr = new Float32Array(edges.length * 6);
      edges.forEach((edge, i) => {
        const i6 = i * 6;
        arr[i6] = edge.from[0];
        arr[i6 + 1] = edge.from[1];
        arr[i6 + 2] = edge.from[2];
        arr[i6 + 3] = edge.to[0];
        arr[i6 + 4] = edge.to[1];
        arr[i6 + 5] = edge.to[2];
      });
      g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      return g;
    };

    return {
      goldEdgeGeom: toGeom(goldEdges),
      emeraldEdgeGeom: toGeom(emeraldEdges),
    };
  }, [skillEdges]);

  const goldLineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color('#C5A15B'),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const emeraldLineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color('#075C43'),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  const particleMaterial = useMemo(() => {
    const dpr = Math.min(gl.getPixelRatio(), quality.dpr[1]);
    return createRoyalParticleMaterial(dpr, quality.sizeMultiplier);
  }, [gl, quality.dpr, quality.sizeMultiplier]);

  const morphController = useMemo(
    () => new ParticleMorphController(geometry, buffers),
    [geometry, buffers]
  );

  useEffect(() => {
    let cancelled = false;
    const loadImages = async () => {
      if (profile.portraitImageUrl) {
        const pts = await sampleImageUrlSilhouette(profile.portraitImageUrl, {
          centerX: -2.55,
          centerY: -0.15,
          worldWidth: 3.45,
          worldHeight: 3.55,
          seed: 2002,
        });
        if (!cancelled && pts) {
          buffers.set('about', generator.generateAbout(profile, pts));
          morphController.updateBuffers(buffers);
        }
      }

      for (let i = 0; i < projects.length; i++) {
        const proj = projects[i];
        if (!proj.imageUrl) continue;
        const pts = await sampleImageUrlSilhouette(proj.imageUrl, {
          centerX: -1.65,
          centerY: -0.56,
          worldWidth: 2.9,
          worldHeight: 2.25,
          seed: 4300 + i,
        });
        if (!cancelled && pts) {
          const buf = generator.generateProject(proj, i, pts);
          buffers.set(buf.id, buf);
          morphController.updateBuffers(buffers);
        }
      }
    };
    void loadImages();
    return () => {
      cancelled = true;
    };
  }, [profile, projects, generator, buffers, morphController]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      particleMaterial.dispose();
      goldEdgeGeom.dispose();
      emeraldEdgeGeom.dispose();
      goldLineMat.dispose();
      emeraldLineMat.dispose();
    };
  }, [
    geometry,
    particleMaterial,
    goldEdgeGeom,
    emeraldEdgeGeom,
    goldLineMat,
    emeraldLineMat,
  ]);

  const targetZRef = useRef(9.6);
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    targetZRef.current =
      aspect < 0.72 ? 15.6 : aspect < 1.05 ? 12.8 : aspect < 1.35 ? 10.8 : 9.6;
  }, [size.width, size.height]);

  useFrame((state, delta) => {
    if (isTabHiddenRef.current) return;

    const elapsed = state.clock.getElapsedTime();
    const snapshot = transitionManager.evaluate();

    morphController.setFormationPair(snapshot.fromId, snapshot.toId);

    // Final Ascension celebratory golden wave when Contact structure locks in
    const contactAssembly = snapshot.morphState.sectionAssembly.contact;
    if (contactAssembly > 0.9 && !contactWaveFiredRef.current) {
      contactWaveFiredRef.current = true;
      interactionController.triggerEnergyWave({
        origin: [0, -0.15, 0.25],
        strength: 1.2,
        tone: 'gold',
      });
    } else if (contactAssembly < 0.3) {
      contactWaveFiredRef.current = false;
    }

    const wave = interactionController.step(
      delta,
      elapsed,
      state.camera,
      quality.tier !== 'reduced'
    );

    const ptsMat = pointsRef.current?.material as THREE.ShaderMaterial | undefined;
    if (ptsMat) {
      const u = ptsMat.uniforms;
      u.uTime.value = elapsed;
      u.uMorph.value = snapshot.morph;
      u.uScatterFactor.value = snapshot.scatterFactor;
      u.uTurbulence.value = quality.tier === 'reduced' ? 0.15 : 1.0;
      u.uMouseWorld.value.set(
        interactionController.pointer.worldX,
        interactionController.pointer.worldY,
        interactionController.pointer.worldZ
      );
      u.uMouseActive.value = interactionController.pointer.active;
      u.uInteractionMode.value = interactionController.pointer.mode === 'repel' ? 1.0 : -1.0;
      u.uWaveTime.value = wave.waveTime;
      u.uWaveOrigin.value.copy(wave.waveOrigin);
      u.uWaveStrength.value = wave.waveStrength;
      u.uWaveColorMix.value = wave.waveColorMix;
      u.uShineProgress.value = wave.shineProgress;
      u.uScrollVelocity.value = scrollVelocityRef.current;
    }

    const skillsAssembly = snapshot.morphState.sectionAssembly.skills;
    const edgeOpacity = Math.max(0, (skillsAssembly - 0.35) / 0.65);

    const gMat = goldLinesRef.current?.material as THREE.LineBasicMaterial | undefined;
    if (goldLinesRef.current && gMat) {
      gMat.opacity = edgeOpacity * 0.34;
      goldLinesRef.current.visible = gMat.opacity > 0.01;
    }

    const eMat = emeraldLinesRef.current?.material as THREE.LineBasicMaterial | undefined;
    if (emeraldLinesRef.current && eMat) {
      eMat.opacity = edgeOpacity * 0.45;
      emeraldLinesRef.current.visible = eMat.opacity > 0.01;
    }

    // Cinematic royal chamber camera motion & parallax
    const parallaxScale = quality.tier === 'mobile' ? 0.18 : 0.46;
    const driftX = quality.tier === 'reduced' ? 0 : Math.sin(elapsed * 0.18) * 0.14;
    const driftY = quality.tier === 'reduced' ? 0 : Math.cos(elapsed * 0.14) * 0.08;
    const targetCamX = interactionController.pointer.ndcX * parallaxScale + driftX;
    const targetCamY = interactionController.pointer.ndcY * parallaxScale * 0.6 + driftY;

    state.camera.position.x += (targetCamX - state.camera.position.x) * Math.min(1, delta * 3.2);
    state.camera.position.y += (targetCamY - state.camera.position.y) * Math.min(1, delta * 3.2);
    state.camera.position.z +=
      (targetZRef.current - state.camera.position.z) * Math.min(1, delta * 5.5);
    state.camera.lookAt(0, 0, -1.5);

    if (groupRef.current) {
      groupRef.current.rotation.y =
        interactionController.pointer.ndcX * 0.032 * (quality.tier === 'reduced' ? 0 : 1);
      groupRef.current.rotation.x =
        -interactionController.pointer.ndcY * 0.022 * (quality.tier === 'reduced' ? 0 : 1);
    }

    onMorphFrame?.(snapshot.morphState);
  });

  return (
    <group ref={groupRef}>
      <points
        ref={pointsRef}
        geometry={geometry}
        material={particleMaterial}
        frustumCulled={false}
      />
      <lineSegments
        ref={goldLinesRef}
        geometry={goldEdgeGeom}
        material={goldLineMat}
        visible={false}
      />
      <lineSegments
        ref={emeraldLinesRef}
        geometry={emeraldEdgeGeom}
        material={emeraldLineMat}
        visible={false}
      />
    </group>
  );
}
