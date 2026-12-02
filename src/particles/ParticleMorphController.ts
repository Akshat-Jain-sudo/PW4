import * as THREE from 'three';
import type { FormationBuffer } from './types';

export class ParticleMorphController {
  private geometry: THREE.BufferGeometry;
  private buffers: Map<string, FormationBuffer>;
  private activeFromId = '';
  private activeToId = '';

  constructor(
    geometry: THREE.BufferGeometry,
    buffers: Map<string, FormationBuffer>
  ) {
    this.geometry = geometry;
    this.buffers = buffers;
  }

  public updateBuffers(buffers: Map<string, FormationBuffer>): void {
    this.buffers = buffers;
    this.activeFromId = '';
    this.activeToId = '';
  }

  public setFormationPair(fromId: string, toId: string): void {
    const fromBuf = this.buffers.get(fromId);
    const toBuf = this.buffers.get(toId);
    if (!fromBuf || !toBuf) return;

    if (this.activeFromId !== fromId) {
      this.upload('aFrom', fromBuf);
      this.activeFromId = fromId;
    }

    if (this.activeToId !== toId) {
      this.upload('aTo', toBuf);
      this.activeToId = toId;
    }
  }

  private upload(prefix: 'aFrom' | 'aTo', buf: FormationBuffer): void {
    const pos = this.geometry.getAttribute(`${prefix}Pos`) as THREE.BufferAttribute;
    const col = this.geometry.getAttribute(`${prefix}Color`) as THREE.BufferAttribute;
    const size = this.geometry.getAttribute(`${prefix}Size`) as THREE.BufferAttribute;
    const role = this.geometry.getAttribute(`${prefix}Role`) as THREE.BufferAttribute;

    (pos.array as Float32Array).set(buf.positions);
    (col.array as Float32Array).set(buf.colors);
    (size.array as Float32Array).set(buf.sizes);
    (role.array as Float32Array).set(buf.roles);

    pos.needsUpdate = true;
    col.needsUpdate = true;
    size.needsUpdate = true;
    role.needsUpdate = true;
  }
}
