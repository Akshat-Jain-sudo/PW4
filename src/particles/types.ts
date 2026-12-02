export type FormationId =
  | 'scatter'
  | 'hero'
  | 'about'
  | 'skills'
  | 'projects'
  | 'achievements'
  | 'contact';

export type InteractionMode = 'repel' | 'attract';

export interface QualityProfile {
  tier: 'desktop' | 'tablet' | 'mobile' | 'reduced';
  particleCount: number;
  dpr: [number, number];
  enablePostprocessing: boolean;
  enableReflections: boolean;
  sizeMultiplier: number;
}

export interface FormationBuffer {
  id: string;
  positions: Float32Array;
  colors: Float32Array;
  sizes: Float32Array;
  /** 1.0 = primary typography / focal silhouette, 0.6 = architectural frame/node, 0.15 = ambient dust */
  roles: Float32Array;
}

export interface SkillNetworkEdge {
  from: [number, number, number];
  to: [number, number, number];
  accent: 'gold' | 'emerald';
}

export interface MorphState {
  fromId: string;
  toId: string;
  progress: number;
  stability: number;
  activeSectionIndex: number;
  sectionAssembly: Record<Exclude<FormationId, 'scatter'>, number>;
}

export interface PointerState {
  ndcX: number;
  ndcY: number;
  worldX: number;
  worldY: number;
  worldZ: number;
  active: number;
  velocity: number;
  mode: InteractionMode;
}
