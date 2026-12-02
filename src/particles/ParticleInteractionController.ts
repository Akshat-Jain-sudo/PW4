import * as THREE from 'three';

export class ParticleInteractionController {
  public readonly mouse3D = new THREE.Vector3(0, 0, 0);
  public ndcX = 0;
  public ndcY = 0;
  public active = 0;
  public interactionMode: 1 | -1 = 1; // 1 = repel, -1 = attract on click/toggle
  public cardAttractTarget = new THREE.Vector3(-1.65, -0.12, 0);
  public cardAttractStrength = 0;

  private targetActive = 0;
  private targetCardAttract = 0;
  private readonly raycaster = new THREE.Raycaster();
  private readonly plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  private readonly hit = new THREE.Vector3();
  private readonly ndc = new THREE.Vector2();

  private waveT = 10;
  private waveStrength = 0;
  private waveColorMix = 0;
  private readonly waveOrigin = new THREE.Vector3(0, 0, 0);
  private idleSeconds = 0;
  private shineProgress = -2.0;

  public setPointerNdc(ndcX: number, ndcY: number): void {
    this.ndcX = ndcX;
    this.ndcY = ndcY;
    this.targetActive = 1;
    this.idleSeconds = 0;
  }

  public clearPointer(): void {
    this.targetActive = 0;
  }

  public setAttractMode(attract: boolean): void {
    this.interactionMode = attract ? -1 : 1;
  }

  public setCardHoverAttract(active: boolean, worldPos: [number, number, number] = [-1.65, -0.12, 0]): void {
    this.cardAttractTarget.set(worldPos[0], worldPos[1], worldPos[2]);
    this.targetCardAttract = active ? 1 : 0;
  }

  public triggerPulse(options?: {
    origin?: [number, number, number];
    strength?: number;
    tone?: 'gold' | 'emerald';
  }): void {
    const [x, y, z] = options?.origin ?? [0, 0, 0];
    this.waveOrigin.set(x, y, z);
    this.waveT = 0;
    this.waveStrength = options?.strength ?? 1.05;
    this.waveColorMix = options?.tone === 'emerald' ? 1.0 : 0.0;
    this.idleSeconds = 0;
  }

  public triggerShineSweep(): void {
    this.shineProgress = -1.35;
  }

  public step(
    delta: number,
    camera: THREE.Camera,
    enableIdlePulse: boolean
  ): {
    waveT: number;
    waveStrength: number;
    waveColorMix: number;
    waveOrigin: THREE.Vector3;
    shineProgress: number;
    cardAttractStrength: number;
  } {
    const dt = Math.min(delta, 0.05);

    this.active += (this.targetActive - this.active) * Math.min(1, dt * 8);
    this.cardAttractStrength +=
      (this.targetCardAttract - this.cardAttractStrength) * Math.min(1, dt * 6);

    this.ndc.set(this.ndcX, this.ndcY);
    this.raycaster.setFromCamera(this.ndc, camera);
    if (this.raycaster.ray.intersectPlane(this.plane, this.hit)) {
      this.mouse3D.lerp(this.hit, Math.min(1, dt * 14));
    }

    // "The Pulse" — every ~25s idle, faint gold wave ripples through current formation
    this.idleSeconds += dt;
    if (enableIdlePulse && this.idleSeconds >= 25.0) {
      this.triggerPulse({ origin: [0, 0, 0], strength: 0.72, tone: 'gold' });
    }

    if (this.waveStrength > 0.001) {
      this.waveT += dt;
      this.waveStrength = Math.max(0, this.waveStrength - dt * 0.42);
    }

    if (this.shineProgress < 1.55) {
      this.shineProgress += dt * 1.65;
    }

    return {
      waveT: this.waveT,
      waveStrength: this.waveStrength,
      waveColorMix: this.waveColorMix,
      waveOrigin: this.waveOrigin,
      shineProgress: this.shineProgress,
      cardAttractStrength: this.cardAttractStrength,
    };
  }
}
