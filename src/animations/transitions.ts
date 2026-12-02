import type { EasterEggMode, SectionKey } from '../store/usePortfolioStore';

export const ORDERED_SECTIONS: SectionKey[] = [
  'hero',
  'about',
  'skills',
  'projects',
  'achievements',
  'contact',
];

export interface EvaluatedTransition {
  fromId: string;
  toId: string;
  morph: number;
  burst: number;
  scatterFactor: number;
  activeSectionIndex: number;
  sectionAssembly: Record<SectionKey, number>;
  settledSections: Record<SectionKey, boolean>;
}

export class ParticleTransitionChoreographer {
  private bootProgress = 0;
  private scrollProgress = 0;
  private activeProjectId = 'symbiote';
  private prevProjectId = 'symbiote';
  private projectSubMorph = 1;
  private reducedMotion = false;
  private easterEgg: EasterEggMode = 'none';
  private easterMorph = 0;

  public setReducedMotion(v: boolean): void {
    this.reducedMotion = v;
  }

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
      this.prevProjectId = this.activeProjectId;
      this.activeProjectId = projectId;
    }
    this.projectSubMorph = Math.max(0, Math.min(1, subMorph));
  }

  public updateProjectSubMorph(p: number): void {
    this.projectSubMorph = Math.max(0, Math.min(1, p));
  }

  public setEasterEggFormation(mode: EasterEggMode, morph: number): void {
    this.easterEgg = mode;
    this.easterMorph = Math.max(0, Math.min(1, morph));
  }

  public evaluate(): EvaluatedTransition {
    const projectTargetKey = `projects-${this.activeProjectId}`;
    const prevProjectKey = `projects-${this.prevProjectId}`;

    if (this.scrollProgress < 0.015 && this.bootProgress < 0.999 && !this.reducedMotion) {
      const assembly = this.computeSectionAssembly(0, this.bootProgress);
      const settled = this.computeSettled(assembly);
      return {
        fromId: 'scatter',
        toId: 'hero',
        morph: this.bootProgress,
        burst: Math.sin(this.bootProgress * Math.PI),
        scatterFactor: 1 - this.bootProgress,
        activeSectionIndex: 0,
        sectionAssembly: assembly,
        settledSections: settled,
      };
    }

    const totalSegs = ORDERED_SECTIONS.length - 1; // 5
    const scaled = this.scrollProgress * totalSegs; // 0..5
    const segIdx = Math.min(totalSegs - 1, Math.floor(scaled));
    const local = scaled - segIdx;

    const morphStart = 0.18;
    const morphEnd = 0.76;
    let segMorph: number;
    if (this.reducedMotion) {
      segMorph = local < 0.5 ? 0 : 1;
    } else if (local <= morphStart) {
      segMorph = 0;
    } else if (local >= morphEnd) {
      segMorph = 1;
    } else {
      segMorph = (local - morphStart) / (morphEnd - morphStart);
    }

    const rawFrom = ORDERED_SECTIONS[segIdx];
    const rawTo = ORDERED_SECTIONS[segIdx + 1];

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
      morph = this.reducedMotion ? 1 : this.projectSubMorph;
    }

    const activeSectionIndex = segMorph < 0.5 ? segIdx : segIdx + 1;
    const dominantId = morph < 0.5 ? fromId : toId;

    // Easter egg override for "royal" crown or 3s logo hover shield
    if (this.easterEgg === 'crown' && this.easterMorph > 0.001) {
      fromId = dominantId;
      toId = 'crown';
      morph = this.easterMorph;
    } else if (this.easterEgg === 'shield' && this.easterMorph > 0.001) {
      fromId = dominantId;
      toId = 'shield';
      morph = this.easterMorph;
    }

    const sectionAssembly = this.computeSectionAssembly(scaled, this.bootProgress);
    const settledSections = this.computeSettled(sectionAssembly);

    return {
      fromId,
      toId,
      morph,
      burst: this.reducedMotion ? 0 : Math.sin(morph * Math.PI),
      scatterFactor: 0,
      activeSectionIndex,
      sectionAssembly,
      settledSections,
    };
  }

  private computeSectionAssembly(
    scaledScroll: number,
    bootProgress: number
  ): Record<SectionKey, number> {
    if (this.reducedMotion) {
      return {
        hero: 1,
        about: 1,
        skills: 1,
        projects: 1,
        achievements: 1,
        contact: 1,
      };
    }

    const band = (center: number, radius = 0.62) => {
      const dist = Math.abs(scaledScroll - center);
      if (dist >= radius) return 0;
      const t = 1 - dist / radius;
      return Math.min(1, Math.max(0, t * 1.48));
    };

    const heroReady =
      bootProgress < 0.999 && scaledScroll < 0.08
        ? Math.max(0, (bootProgress - 0.68) / 0.32)
        : band(0, 0.56);

    return {
      hero: heroReady,
      about: band(1, 0.58),
      skills: band(2, 0.58),
      projects: band(3, 0.68),
      achievements: band(4, 0.58),
      contact: band(5, 0.62),
    };
  }

  private computeSettled(assembly: Record<SectionKey, number>): Record<SectionKey, boolean> {
    return {
      hero: assembly.hero >= 0.85,
      about: assembly.about >= 0.82,
      skills: assembly.skills >= 0.82,
      projects: assembly.projects >= 0.8,
      achievements: assembly.achievements >= 0.82,
      contact: assembly.contact >= 0.84,
    };
  }
}
