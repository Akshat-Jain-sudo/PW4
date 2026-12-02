import * as THREE from 'three';
import { buildFormationRegistry } from '../formations/index.ts';
import type { SkillArcSegment, SkillNodeAnchor } from '../formations/skillsNetwork';
import { mulberry32 } from '../utils/seededRandom';
import { ParticleInteractionController } from './ParticleInteractionController';
import { ParticleMorphController } from './ParticleMorphController';
import { createParticleShaderMaterial } from './ParticleShaderMaterial';
import type { PackedFormation } from './ParticleTargetGenerator';

export interface QualitySettings {
  tier: 'desktop' | 'tablet' | 'mobile';
  reducedMotion: boolean;
  particleCount: number;
  dpr: number;
  enablePostprocessing: boolean;
  enableReflections: boolean;
  sizeMultiplier: number;
}

export function resolveQualitySettings(
  tier: 'desktop' | 'tablet' | 'mobile',
  reducedMotion: boolean
): QualitySettings {
  const baseCount = tier === 'desktop' ? 120000 : tier === 'tablet' ? 40000 : 18000;
  const particleCount = reducedMotion ? Math.floor(baseCount * 0.5) : baseCount;
  const rawDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const maxDpr = tier === 'mobile' ? 1.35 : 1.75;

  return {
    tier,
    reducedMotion,
    particleCount,
    dpr: Math.min(rawDpr, maxDpr),
    enablePostprocessing: tier !== 'mobile' && !reducedMotion,
    enableReflections: tier === 'desktop' && !reducedMotion,
    // Slightly thicker point size at lower counts so mobile 18k still fills cleanly
    sizeMultiplier: tier === 'desktop' ? 1.0 : tier === 'tablet' ? 1.45 : 1.9,
  };
}

function createSeedAttribute(count: number): Float32Array {
  const arr = new Float32Array(count * 3);
  const rng = mulberry32(149281);
  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    arr[i3] = rng();
    arr[i3 + 1] = rng();
    arr[i3 + 2] = rng();
  }
  return arr;
}

/**
 * Singleton GPU Particle Engine.
 * Owns ONE BufferGeometry, ONE ShaderMaterial, and deterministic formation targets
 * for the entire lifetime of the application.
 */
export class ParticleEngine {
  public readonly particleCount: number;
  public readonly geometry: THREE.BufferGeometry;
  public readonly material: THREE.ShaderMaterial;
  public readonly morphController: ParticleMorphController;
  public readonly interactionController: ParticleInteractionController;
  public readonly skillArcs: SkillArcSegment[];
  public readonly skillNodes: SkillNodeAnchor[];

  private readonly formations: Map<string, PackedFormation>;

  constructor(settings: QualitySettings) {
    this.particleCount = settings.particleCount;
    const registry = buildFormationRegistry(this.particleCount);
    this.formations = registry.formations;
    this.skillArcs = registry.skillArcs;
    this.skillNodes = registry.skillNodes;

    const scatter = this.formations.get('scatter')!;
    const hero = this.formations.get('hero')!;

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array(scatter.positions), 3)
    );
    this.geometry.setAttribute(
      'aTargetA',
      new THREE.BufferAttribute(new Float32Array(scatter.positions), 3)
    );
    this.geometry.setAttribute(
      'aTargetB',
      new THREE.BufferAttribute(new Float32Array(hero.positions), 3)
    );
    this.geometry.setAttribute(
      'aColorA',
      new THREE.BufferAttribute(new Float32Array(scatter.colors), 3)
    );
    this.geometry.setAttribute(
      'aColorB',
      new THREE.BufferAttribute(new Float32Array(hero.colors), 3)
    );
    this.geometry.setAttribute(
      'aSize',
      new THREE.BufferAttribute(new Float32Array(hero.sizes), 1)
    );
    this.geometry.setAttribute(
      'aRandom',
      new THREE.BufferAttribute(new Float32Array(hero.randoms), 1)
    );
    this.geometry.setAttribute(
      'aSeed',
      new THREE.BufferAttribute(createSeedAttribute(this.particleCount), 3)
    );
    this.geometry.computeBoundingSphere();

    this.material = createParticleShaderMaterial(settings.dpr, settings.sizeMultiplier);
    this.morphController = new ParticleMorphController(this.geometry, this.formations);
    this.interactionController = new ParticleInteractionController();
  }

  public updateCustomFormation(id: string, formation: PackedFormation): void {
    this.formations.set(id, formation);
    this.morphController.updateFormations(this.formations);
  }

  public updateShaderUniforms(params: {
    elapsed: number;
    morph: number;
    burst: number;
    scatterFactor: number;
    turbulence: number;
    waveT: number;
    waveStrength: number;
    waveColorMix: number;
    waveOrigin: THREE.Vector3;
    shineProgress: number;
    cardAttractStrength: number;
    scrollVelocity: number;
  }): void {
    const u = this.material.uniforms;
    u.uTime.value = params.elapsed;
    u.uProgress.value = params.morph;
    u.uBurst.value = params.burst;
    u.uScatterFactor.value = params.scatterFactor;
    u.uTurbulence.value = params.turbulence;
    u.uMouse3D.value.copy(this.interactionController.mouse3D);
    u.uMouseActive.value = this.interactionController.active;
    u.uInteractionMode.value = this.interactionController.interactionMode;
    u.uWaveT.value = params.waveT;
    u.uWaveOrigin.value.copy(params.waveOrigin);
    u.uWaveStrength.value = params.waveStrength;
    u.uWaveColorMix.value = params.waveColorMix;
    u.uShineProgress.value = params.shineProgress;
    u.uCardAttractPos.value.copy(this.interactionController.cardAttractTarget);
    u.uCardAttractStrength.value = params.cardAttractStrength;
    u.uScrollVelocity.value = params.scrollVelocity;
  }

  public dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}

let singletonEngine: ParticleEngine | null = null;
let singletonSignature = '';

export function acquireParticleEngine(settings: QualitySettings): ParticleEngine {
  const sig = `${settings.particleCount}:${settings.dpr.toFixed(2)}:${settings.sizeMultiplier.toFixed(2)}`;
  if (!singletonEngine || singletonSignature !== sig) {
    singletonEngine?.dispose();
    singletonEngine = new ParticleEngine(settings);
    singletonSignature = sig;
  }
  return singletonEngine;
}
