import { create } from 'zustand';

export type FormationKey =
  | 'scatter'
  | 'hero'
  | 'about'
  | 'skills'
  | 'projects'
  | 'achievements'
  | 'contact'
  | 'crown';

export type SectionKey = 'hero' | 'about' | 'skills' | 'projects' | 'achievements' | 'contact';

export type EasterEggMode = 'none' | 'crown' | 'konami' | 'shield';

interface PortfolioStoreState {
  currentFormation: string;
  targetFormation: string;
  morphProgress: number;
  activeSection: SectionKey;
  activeSectionIndex: number;
  scrollProgress: number;

  loadingComplete: boolean;
  introComplete: boolean;
  introSkipped: boolean;
  skipButtonVisible: boolean;
  awakeningProgress: number;

  audioEnabled: boolean;
  hoveredSkillId: string | null;
  activeProjectIndex: number;
  settledSections: Record<SectionKey, boolean>;
  visitedThresholds: Record<SectionKey, boolean>;
  easterEgg: EasterEggMode;
  webglSupported: boolean;

  setLoadingComplete: (v: boolean) => void;
  setAwakeningProgress: (p: number) => void;
  setSkipButtonVisible: (v: boolean) => void;
  markIntroComplete: (skipped?: boolean) => void;
  resetIntro: () => void;
  toggleAudio: () => void;
  setHoveredSkillId: (id: string | null) => void;
  setActiveProjectIndex: (idx: number) => void;
  setFormationTelemetry: (params: {
    fromId: string;
    toId: string;
    morph: number;
    activeSectionIndex: number;
    scrollProgress: number;
    settledSections: Record<SectionKey, boolean>;
  }) => void;
  markThresholdVisited: (section: SectionKey) => void;
  setEasterEgg: (mode: EasterEggMode) => void;
  setWebglSupported: (v: boolean) => void;
}

const SECTION_KEYS: SectionKey[] = [
  'hero',
  'about',
  'skills',
  'projects',
  'achievements',
  'contact',
];

function readStoredAudio(): boolean {
  try {
    return window.localStorage.getItem('royal_audio_enabled') === 'true';
  } catch {
    return false;
  }
}

function readSkippedSession(): boolean {
  try {
    return window.sessionStorage.getItem('royal_intro_skipped') === 'true';
  } catch {
    return false;
  }
}

export const usePortfolioStore = create<PortfolioStoreState>((set) => ({
  currentFormation: 'scatter',
  targetFormation: 'hero',
  morphProgress: 0,
  activeSection: 'hero',
  activeSectionIndex: 0,
  scrollProgress: 0,

  loadingComplete: false,
  introComplete: readSkippedSession(),
  introSkipped: readSkippedSession(),
  skipButtonVisible: false,
  awakeningProgress: readSkippedSession() ? 1 : 0,

  audioEnabled: typeof window !== 'undefined' ? readStoredAudio() : false,
  hoveredSkillId: null,
  activeProjectIndex: 0,
  settledSections: {
    hero: readSkippedSession(),
    about: false,
    skills: false,
    projects: false,
    achievements: false,
    contact: false,
  },
  visitedThresholds: {
    hero: true,
    about: false,
    skills: false,
    projects: false,
    achievements: false,
    contact: false,
  },
  easterEgg: 'none',
  webglSupported: true,

  setLoadingComplete: (v) => set({ loadingComplete: v }),
  setAwakeningProgress: (p) => set({ awakeningProgress: p }),
  setSkipButtonVisible: (v) => set({ skipButtonVisible: v }),
  markIntroComplete: (skipped = false) => {
    try {
      if (skipped) {
        window.sessionStorage.setItem('royal_intro_skipped', 'true');
      }
    } catch {
      // Ignore storage failures
    }
    set({
      introComplete: true,
      introSkipped: skipped,
      skipButtonVisible: false,
      awakeningProgress: 1,
    });
  },
  resetIntro: () => {
    try {
      window.sessionStorage.removeItem('royal_intro_skipped');
    } catch {
      // Ignore
    }
    set({
      introComplete: false,
      introSkipped: false,
      skipButtonVisible: false,
      awakeningProgress: 0,
    });
  },
  toggleAudio: () =>
    set((state) => {
      const next = !state.audioEnabled;
      try {
        window.localStorage.setItem('royal_audio_enabled', String(next));
      } catch {
        // Ignore
      }
      return { audioEnabled: next };
    }),
  setHoveredSkillId: (id) => set({ hoveredSkillId: id }),
  setActiveProjectIndex: (idx) => set({ activeProjectIndex: idx }),
  setFormationTelemetry: ({
    fromId,
    toId,
    morph,
    activeSectionIndex,
    scrollProgress,
    settledSections,
  }) =>
    set({
      currentFormation: fromId,
      targetFormation: toId,
      morphProgress: morph,
      activeSectionIndex,
      activeSection: SECTION_KEYS[activeSectionIndex] ?? 'hero',
      scrollProgress,
      settledSections,
    }),
  markThresholdVisited: (section) =>
    set((state) => ({
      visitedThresholds: { ...state.visitedThresholds, [section]: true },
    })),
  setEasterEgg: (mode) => set({ easterEgg: mode }),
  setWebglSupported: (v) => set({ webglSupported: v }),
}));
