import * as THREE from 'three';
import type { InteractionMode, PointerState } from './types';

export class ParticleInteractionController {
  public readonly pointer: PointerState = {
    ndcX: 0,
    ndcY: 0,
    worldX: 0,
    worldY: 0,
    worldZ: 0,
    active: 0,
    velocity: 0,
    mode: 'repel',
  };

  private targetActive = 0;
  private lastNdcX = 0;
  private lastNdcY = 0;
  private readonly raycaster = new THREE.Raycaster();
  private readonly plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  private readonly hit = new THREE.Vector3();
  private readonly ndc = new THREE.Vector2();

  private waveTime = 10;
  private waveStrength = 0;
  private waveColorMix = 0; // 0 = champagne gold, 1 = royal emerald
  private readonly waveOrigin = new THREE.Vector3(0, 0, 0);
  private nextAmbientWaveAt = 5.5;
  private shineProgress = -2.0;

  public setPointerNdc(ndcX: number, ndcY: number): void {
    this.pointer.ndcX = ndcX;
    this.pointer.ndcY = ndcY;
    this.targetActive = 1;
  }

  public clearPointer(): void {
    this.targetActive = 0;
  }

  public setInteractionMode(mode: InteractionMode): void {
    this.pointer.mode = mode;
  }

  public triggerEnergyWave(options?: {
    origin?: [number, number, number];
    strength?: number;
    tone?: 'gold' | 'emerald';
  }): void {
    const [ox, oy, oz] = options?.origin ?? [0, 0, 0];
    this.waveOrigin.set(ox, oy, oz);
    this.waveTime = 0;
    this.waveStrength = options?.strength ?? 1.05;
    this.waveColorMix = options?.tone === 'emerald' ? 1.0 : 0.0;
  }

  public triggerMetallicShine(): void {
    this.shineProgress = -1.35;
  }

  public step(
    delta: number,
    elapsed: number,
    camera: THREE.Camera,
    enableAmbientWaves: boolean
  ): {
    waveTime: number;
    waveStrength: number;
    waveColorMix: number;
    waveOrigin: THREE.Vector3;
    shineProgress: number;
  } {
    const dt = Math.min(delta, 0.05);

    this.pointer.active += (this.targetActive - this.pointer.active) * Math.min(1, dt * 8);
    const dx = this.pointer.ndcX - this.lastNdcX;
    const dy = this.pointer.ndcY - this.lastNdcY;
    const instVel = Math.hypot(dx, dy) / Math.max(dt, 0.008);
    this.pointer.velocity += (instVel - this.pointer.velocity) * Math.min(1, dt * 10);
    this.lastNdcX = this.pointer.ndcX;
    this.lastNdcY = this.pointer.ndcY;

    this.ndc.set(this.pointer.ndcX, this.pointer.ndcY);
    this.raycaster.setFromCamera(this.ndc, camera);
    if (this.raycaster.ray.intersectPlane(this.plane, this.hit)) {
      this.pointer.worldX += (this.hit.x - this.pointer.worldX) * Math.min(1, dt * 14);
      this.pointer.worldY += (this.hit.y - this.pointer.worldY) * Math.min(1, dt * 14);
      this.pointer.worldZ = 0;
    }

    if (enableAmbientWaves && elapsed >= this.nextAmbientWaveAt) {
      this.triggerEnergyWave({
        origin: [(Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 1.1, 0],
        strength: 0.72,
        tone: Math.random() > 0.35 ? 'gold' : 'emerald',
      });
      this.nextAmbientWaveAt = elapsed + 8.5;
    }

    if (this.waveStrength > 0.001) {
      this.waveTime += dt;
      this.waveStrength = Math.max(0, this.waveStrength - dt * 0.4);
    }

    if (this.shineProgress < 1.55) {
      this.shineProgress += dt * 1.65;
    }

    return {
      waveTime: this.waveTime,
      waveStrength: this.waveStrength,
      waveColorMix: this.waveColorMix,
      waveOrigin: this.waveOrigin,
      shineProgress: this.shineProgress,
    };
  }
}
