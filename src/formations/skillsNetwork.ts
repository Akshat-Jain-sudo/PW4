import type { SkillCategory } from '../data/skills';
import {
  packDeterministicFormation,
  type PackedFormation,
} from '../particles/ParticleTargetGenerator';
import { sampleCanvasTextPoints, type SampledPoint } from '../utils/canvasTextSampler';
import { ROYAL_RGB, mixRgb } from '../utils/math';
import { mulberry32 } from '../utils/seededRandom';

export interface SkillArcSegment {
  from: [number, number, number];
  to: [number, number, number];
  accent: 'gold' | 'emerald';
}

export interface SkillNodeAnchor {
  id: string;
  label: string;
  position: [number, number, number];
  accent: 'gold' | 'emerald';
}

export function buildSkillsNetworkFormation(
  categories: SkillCategory[],
  particleCount: number
): {
  formation: PackedFormation;
  arcs: SkillArcSegment[];
  nodes: SkillNodeAnchor[];
} {
  const pts: SampledPoint[] = [];
  const rng = mulberry32(3001);
  const arcs: SkillArcSegment[] = [];
  const nodes: SkillNodeAnchor[] = [];

  pts.push(
    ...sampleCanvasTextPoints('SKILLS', {
      worldWidth: 3.05,
      centerX: 0,
      centerY: 2.52,
      centerZ: 0.16,
      fontSizePx: 140,
      step: 2,
      seed: 3002,
    })
  );

  const hubPositions: Array<{ pos: [number, number, number]; accent: 'gold' | 'emerald' }> = [];

  categories.forEach((cat, cIdx) => {
    const hubPos: [number, number, number] = [cat.anchor[0], cat.anchor[1] + 0.18, cat.anchor[2]];
    hubPositions.push({ pos: hubPos, accent: cat.accent });
    nodes.push({ id: cat.id, label: cat.title, position: hubPos, accent: cat.accent });

    // Metallic cluster hub sphere
    for (let i = 0; i < 260; i++) {
      const th = rng() * Math.PI * 2;
      const ph = Math.acos(2 * rng() - 1);
      const r = i < 95 ? rng() * 0.16 : 0.25 + (rng() - 0.5) * 0.06;
      const col =
        cat.accent === 'emerald'
          ? i < 95
            ? ROYAL_RGB.emeraldRoyal
            : ROYAL_RGB.goldChampagne
          : i < 95
            ? ROYAL_RGB.goldChampagne
            : ROYAL_RGB.goldAntique;
      pts.push({
        x: hubPos[0] + r * Math.sin(ph) * Math.cos(th),
        y: hubPos[1] + r * Math.cos(ph),
        z: hubPos[2] + r * Math.sin(ph) * Math.sin(th),
        r: col[0],
        g: col[1],
        b: col[2],
        size: i < 95 ? 1.4 : 1.05,
        role: 0.95,
      });
    }

    // Category label in particles
    pts.push(
      ...sampleCanvasTextPoints(cat.title.toUpperCase(), {
        worldWidth: Math.min(2.45, 1.15 + cat.title.length * 0.09),
        centerX: hubPos[0],
        centerY: hubPos[1] + 0.62,
        centerZ: hubPos[2] + 0.08,
        fontSizePx: 92,
        step: 3,
        seed: 3100 + cIdx,
        fontFamily: '"Inter", sans-serif',
        emeraldRatio: cat.accent === 'emerald' ? 0.35 : 0.08,
      })
    );

    // Individual satellite skill nodes + curved arc conduits
    cat.skills.forEach((skillName, sIdx) => {
      const angle = (sIdx / cat.skills.length) * Math.PI * 2 + cIdx * 0.45;
      const satPos: [number, number, number] = [
        hubPos[0] + Math.cos(angle) * 0.96,
        hubPos[1] + Math.sin(angle) * 0.54 - 0.08,
        hubPos[2] + Math.sin(angle * 2) * 0.24,
      ];
      arcs.push({ from: hubPos, to: satPos, accent: cat.accent });
      nodes.push({
        id: `${cat.id}-${sIdx}`,
        label: skillName,
        position: satPos,
        accent: cat.accent,
      });

      for (let k = 0; k < 64; k++) {
        const th = rng() * Math.PI * 2;
        const ph = Math.acos(2 * rng() - 1);
        const rad = 0.09 + rng() * 0.035;
        const col = cat.accent === 'emerald' ? ROYAL_RGB.emeraldRoyal : ROYAL_RGB.goldChampagne;
        pts.push({
          x: satPos[0] + rad * Math.sin(ph) * Math.cos(th),
          y: satPos[1] + rad * Math.cos(ph),
          z: satPos[2] + rad * Math.sin(ph) * Math.sin(th),
          r: col[0],
          g: col[1],
          b: col[2],
          size: 1.12,
          role: 0.88,
        });
      }

      // Arc particle stream
      for (let step = 1; step < 24; step++) {
        const t = step / 24;
        const arcLift = Math.sin(t * Math.PI) * 0.14;
        const col = mixRgb(
          ROYAL_RGB.goldAntique,
          ROYAL_RGB.emeraldRoyal,
          cat.accent === 'emerald' ? t : 0.2
        );
        pts.push({
          x: hubPos[0] + (satPos[0] - hubPos[0]) * t,
          y: hubPos[1] + (satPos[1] - hubPos[1]) * t + arcLift,
          z: hubPos[2] + (satPos[2] - hubPos[2]) * t,
          r: col[0],
          g: col[1],
          b: col[2],
          size: 0.82,
          role: 0.62,
        });
      }
    });
  });

  // Inter-category gold/emerald lattice bridges
  for (let i = 0; i < hubPositions.length; i++) {
    const a = hubPositions[i];
    const b = hubPositions[(i + 1) % hubPositions.length];
    arcs.push({ from: a.pos, to: b.pos, accent: 'gold' });
    for (let s = 1; s < 40; s++) {
      const t = s / 40;
      const col = mixRgb(ROYAL_RGB.goldChampagne, ROYAL_RGB.emeraldRoyal, Math.abs(t - 0.5));
      pts.push({
        x: a.pos[0] + (b.pos[0] - a.pos[0]) * t,
        y: a.pos[1] + (b.pos[1] - a.pos[1]) * t + Math.sin(t * Math.PI) * 0.16,
        z: a.pos[2] + (b.pos[2] - a.pos[2]) * t,
        r: col[0],
        g: col[1],
        b: col[2],
        size: 0.88,
        role: 0.6,
      });
    }
  }

  return {
    formation: packDeterministicFormation('skills', pts, particleCount, 3001, 0.14),
    arcs,
    nodes,
  };
}
