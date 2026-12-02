import * as THREE from 'three';
import type { PackedFormation } from './ParticleTargetGenerator';

export class ParticleMorphController {
  private readonly geometry: THREE.BufferGeometry;
  private formations: Map<string, PackedFormation>;
  private activeFromId = '';
  private activeToId = '';
  private currentProgress = 0;

  constructor(
    geometry: THREE.BufferGeometry,
    formations: Map<string, PackedFormation>
  ) {
    this.geometry = geometry;
    this.formations = formations;
  }

  public updateFormations(formations: Map<string, PackedFormation>): void {
    this.formations = formations;
    this.activeFromId = '';
    this.activeToId = '';
  }

  public getFormation(id: string): PackedFormation | undefined {
    return this.formations.get(id);
  }

  public morphTo(fromId: string, toId: string, progress: number): number {
    this.currentProgress = Math.max(0, Math.min(1, progress));
    const fromBuf = this.formations.get(fromId);
    const toBuf = this.formations.get(toId);
    if (!fromBuf || !toBuf) return this.currentProgress;

    if (this.activeFromId !== fromId) {
      this.uploadSlot('A', fromBuf);
      this.activeFromId = fromId;
    }

    if (this.activeToId !== toId) {
      this.uploadSlot('B', toBuf);
      this.activeToId = toId;
    }

    return this.currentProgress;
  }

  private uploadSlot(slot: 'A' | 'B', buf: PackedFormation): void {
    const posAttr = this.geometry.getAttribute(`aTarget${slot}`) as THREE.BufferAttribute;
    const colAttr = this.geometry.getAttribute(`aColor${slot}`) as THREE.BufferAttribute;
    (posAttr.array as Float32Array).set(buf.positions);
    (colAttr.array as Float32Array).set(buf.colors);
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;

    if (slot === 'B') {
      const sizeAttr = this.geometry.getAttribute('aSize') as THREE.BufferAttribute;
      const randAttr = this.geometry.getAttribute('aRandom') as THREE.BufferAttribute;
      (sizeAttr.array as Float32Array).set(buf.sizes);
      (randAttr.array as Float32Array).set(buf.randoms);
      sizeAttr.needsUpdate = true;
      randAttr.needsUpdate = true;
    }
  }
}
