import type { FormationId, MorphState } from '../particles/types';

export const IMPERIAL_SECTIONS: Array<Exclude<FormationId, 'scatter'>> = [
  'hero',
  'about',
  'skills',
  'projects',
  'achievements',
  'contact',
];

export interface TransitionSnapshot {
  fromId: string;
  toId: string;
  morph: number;
  scatterFactor: number;
  morphState: MorphState;
}

export class ParticleTransitionManager {
  private bootProgress = 0;
  private scrollProgress = 0;
  private activeProjectId = 'symbiote';
  private previousProjectId = 'symbiote';
  private projectSubMorph = 1;

  public setBootProgress(p: number): void {
    this.bootProgress = Math.max(0, Math.min(1, p));
  }

  public getBootProgress(): number {
    return this.bootProgress;
  }

  public setScrollProgress(p: number): void {
    this.scrollProgress = Math.max(0, Math.min(1, p));
  }

  public setActiveProject(projectId: string, subMorph: number): void {
    if (projectId !== this.activeProjectId) {
      this.previousProjectId = this.activeProjectId;
      this.activeProjectId = projectId;
    }
    this.projectSubMorph = Math.max(0, Math.min(1, subMorph));
  }

  public updateProjectSubMorph(p: number): void {
    this.projectSubMorph = Math.max(0, Math.min(1, p));
  }

  public evaluate(): TransitionSnapshot {
    const projectTargetKey = `projects-${this.activeProjectId}`;
    const prevProjectKey = `projects-${this.previousProjectId}`;

    if (this.scrollProgress < 0.015 && this.bootProgress < 0.999) {
      const sectionAssembly = this.computeAssembly(0, this.bootProgress);
      return {
        fromId: 'scatter',
        toId: 'hero',
        morph: this.bootProgress,
        scatterFactor: 1 - this.bootProgress,
        morphState: {
          fromId: 'scatter',
          toId: 'hero',
          progress: this.bootProgress,
          stability: this.bootProgress,
          activeSectionIndex: 0,
          sectionAssembly,
        },
      };
    }

    const totalSegments = IMPERIAL_SECTIONS.length - 1; // 5
    const scaled = this.scrollProgress * totalSegments; // 0..5
    const segIdx = Math.min(totalSegments - 1, Math.floor(scaled));
    const local = scaled - segIdx;

    const morphStart = 0.18;
    const morphEnd = 0.75;
    let segMorph: number;
    if (local <= morphStart) segMorph = 0;
    else if (local >= morphEnd) segMorph = 1;
    else segMorph = (local - morphStart) / (morphEnd - morphStart);

    const rawFrom = IMPERIAL_SECTIONS[segIdx];
    const rawTo = IMPERIAL_SECTIONS[segIdx + 1];

    let fromId: string = rawFrom === 'projects' ? projectTargetKey : rawFrom;
    let toId: string = rawTo === 'projects' ? projectTargetKey : rawTo;
    let morph = segMorph;

    const settledInProjects =
      (rawFrom === 'projects' && segMorph < 0.08) ||
      (rawTo === 'projects' && segMorph > 0.92);

    if (
      settledInProjects &&
      this.projectSubMorph < 0.999 &&
      prevProjectKey !== projectTargetKey
    ) {
      fromId = prevProjectKey;
      toId = projectTargetKey;
      morph = this.projectSubMorph;
    }

    const activeSectionIndex = segMorph < 0.5 ? segIdx : segIdx + 1;
    const stability = 1 - Math.sin(morph * Math.PI) * 0.85;
    const sectionAssembly = this.computeAssembly(scaled, this.bootProgress);

    return {
      fromId,
      toId,
      morph,
      scatterFactor: 0,
      morphState: {
        fromId,
        toId,
        progress: morph,
        stability,
        activeSectionIndex,
        sectionAssembly,
      },
    };
  }

  private computeAssembly(
    scaledScroll: number,
    bootProgress: number
  ): Record<Exclude<FormationId, 'scatter'>, number> {
    const band = (center: number, radius = 0.6) => {
      const dist = Math.abs(scaledScroll - center);
      if (dist >= radius) return 0;
      const t = 1 - dist / radius;
      return Math.min(1, Math.max(0, t * 1.45));
    };

    const heroReady =
      bootProgress < 0.999 && scaledScroll < 0.08
        ? Math.max(0, (bootProgress - 0.68) / 0.32)
        : band(0, 0.56);

    return {
      hero: heroReady,
      about: band(1, 0.58),
      skills: band(2, 0.58),
      projects: band(3, 0.66),
      achievements: band(4, 0.58),
      contact: band(5, 0.62),
    };
  }
}
