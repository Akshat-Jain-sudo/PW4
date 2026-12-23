import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { initScrollChoreography } from '../animations/scrollAnimations';
import {
  ORDERED_SECTIONS,
  ParticleTransitionChoreographer,
  type EvaluatedTransition,
} from '../animations/transitions';
import { Footer } from '../components/layout/Footer';
import { Navigation } from '../components/layout/Navigation';
import { ScrollProgress } from '../components/layout/ScrollProgress';
import { PROJECTS_CONTENT } from '../data/projects';
import type { SkillCategory } from '../data/skills';
import { useParticleEngine } from '../hooks/useParticleEngine';
import { About } from '../sections/About';
import { Achievements } from '../sections/Achievements';
import { Contact } from '../sections/Contact';
import { Hero } from '../sections/Hero';
import { Projects } from '../sections/Projects';
import { Skills } from '../sections/Skills';
import { usePortfolioStore, type SectionKey } from '../store/usePortfolioStore';
import { royalAudio } from '../utils/audio';

const LazyParticleScene = lazy(() =>
  import('../particles/ParticleScene').then((mod) => ({ default: mod.ParticleScene }))
);

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

const KONAMI_SEQ = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'KeyB',
  'KeyA',
];

export function App() {
  const webglSupported = useMemo(() => detectWebGL(), []);
  const { engine, settings } = useParticleEngine();
  const choreographer = useMemo(() => new ParticleTransitionChoreographer(), []);

  const [fontsReady, setFontsReady] = useState(false);

  const introComplete = usePortfolioStore((s) => s.introComplete);
  const activeProjectIndex = usePortfolioStore((s) => s.activeProjectIndex);
  const setActiveProjectIndex = usePortfolioStore((s) => s.setActiveProjectIndex);
  const setAwakeningProgress = usePortfolioStore((s) => s.setAwakeningProgress);
  const setSkipButtonVisible = usePortfolioStore((s) => s.setSkipButtonVisible);
  const markIntroComplete = usePortfolioStore((s) => s.markIntroComplete);
  const resetIntro = usePortfolioStore((s) => s.resetIntro);
  const setFormationTelemetry = usePortfolioStore((s) => s.setFormationTelemetry);
  const setEasterEgg = usePortfolioStore((s) => s.setEasterEgg);
  const setWebglSupported = usePortfolioStore((s) => s.setWebglSupported);

  const scrollVelocityRef = useRef(0);
  const isTabHiddenRef = useRef(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const cursorAuraRef = useRef<HTMLDivElement | null>(null);
  const thresholdFlashRef = useRef<HTMLDivElement | null>(null);

  const bootTweenRef = useRef<gsap.core.Tween | null>(null);
  const skipTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const projectTweenRef = useRef<gsap.core.Tween | null>(null);
  const easterTweenRef = useRef<gsap.core.Tween | null>(null);
  const scrollCtrlRef = useRef<ReturnType<typeof initScrollChoreography> | null>(null);

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const aboutSectionRef = useRef<HTMLElement | null>(null);
  const skillsSectionRef = useRef<HTMLElement | null>(null);
  const projectsSectionRef = useRef<HTMLElement | null>(null);
  const achievementsSectionRef = useRef<HTMLElement | null>(null);
  const contactSectionRef = useRef<HTMLElement | null>(null);

  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const aboutStageRef = useRef<HTMLDivElement | null>(null);
  const aboutPortraitRef = useRef<HTMLDivElement | null>(null);
  const skillsStageRef = useRef<HTMLDivElement | null>(null);
  const projectsStageRef = useRef<HTMLDivElement | null>(null);
  const projectVisualRef = useRef<HTMLDivElement | null>(null);
  const achievementsStageRef = useRef<HTMLDivElement | null>(null);
  const contactStageRef = useRef<HTMLDivElement | null>(null);

  const lastSectionIdxRef = useRef(0);
  const lastSettledSigRef = useRef('');
  const lastBootPctRef = useRef(-1);

  useEffect(() => {
    setWebglSupported(webglSupported);
    choreographer.setReducedMotion(settings.reducedMotion || !webglSupported);
  }, [webglSupported, settings.reducedMotion, choreographer, setWebglSupported]);

  useEffect(() => {
    const onVis = () => {
      isTabHiddenRef.current = document.hidden;
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    let settled = false;
    const finish = () => {
      if (!settled) {
        settled = true;
        setFontsReady(true);
      }
    };
    const timer = window.setTimeout(finish, 320);
    if (document.fonts?.ready) {
      document.fonts.ready.then(finish).catch(finish);
    } else {
      finish();
    }
    return () => window.clearTimeout(timer);
  }, []);

  const clearAwakeningTimers = useCallback(() => {
    bootTweenRef.current?.kill();
    if (skipTimerRef.current !== null) {
      window.clearTimeout(skipTimerRef.current);
      skipTimerRef.current = null;
    }
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = null;
    }
  }, []);

  const runAwakening = useCallback(() => {
    clearAwakeningTimers();
    const state = usePortfolioStore.getState();

    if (settings.reducedMotion || !webglSupported || state.introSkipped) {
      choreographer.setBootProgress(1);
      markIntroComplete(state.introSkipped);
      return;
    }

    choreographer.setBootProgress(0);
    lastBootPctRef.current = 0;

    // 1.5s Skip-Intro affordance
    skipTimerRef.current = window.setTimeout(() => {
      setSkipButtonVisible(true);
    }, 1500);

    // Golden energy pulse triggers convergence
    pulseTimerRef.current = window.setTimeout(() => {
      engine.interactionController.triggerPulse({
        origin: [0, 0.4, 0],
        strength: 1.25,
        tone: 'gold',
      });
    }, 850);

    const proxy = { p: 0 };
    let shineFired = false;

    bootTweenRef.current = gsap.to(proxy, {
      p: 1,
      duration: 2.5,
      delay: 0.95,
      ease: 'power3.inOut',
      onUpdate: () => {
        choreographer.setBootProgress(proxy.p);
        const pct = Math.round(proxy.p * 100);
        if (pct !== lastBootPctRef.current) {
          lastBootPctRef.current = pct;
          setAwakeningProgress(proxy.p);
        }
        if (proxy.p >= 0.88 && !shineFired) {
          shineFired = true;
          engine.interactionController.triggerShineSweep();
          royalAudio.playChime(usePortfolioStore.getState().audioEnabled);
        }
      },
      onComplete: () => {
        choreographer.setBootProgress(1);
        markIntroComplete(false);
      },
    });
  }, [
    clearAwakeningTimers,
    settings.reducedMotion,
    webglSupported,
    choreographer,
    engine,
    markIntroComplete,
    setAwakeningProgress,
    setSkipButtonVisible,
  ]);

  useEffect(() => {
    if (!fontsReady) return;
    runAwakening();
    return () => clearAwakeningTimers();
  }, [fontsReady, runAwakening, clearAwakeningTimers]);

  // Static reveal when WebGL is unavailable or reduced-motion active
  useEffect(() => {
    if (!webglSupported || settings.reducedMotion) {
      [
        heroStageRef.current,
        aboutStageRef.current,
        aboutPortraitRef.current,
        skillsStageRef.current,
        projectsStageRef.current,
        projectVisualRef.current,
        achievementsStageRef.current,
        contactStageRef.current,
      ].forEach((el) => el?.style.setProperty('--assembly', '1'));
    }
  }, [webglSupported, settings.reducedMotion]);

  // Lenis + GSAP ScrollTrigger master choreography
  useEffect(() => {
    const ctrl = initScrollChoreography({
      reducedMotion: settings.reducedMotion,
      choreographer,
      scrollVelocityRef,
      progressBarRef,
      onEarlyScrollUnlock: () => {
        clearAwakeningTimers();
        choreographer.setBootProgress(1);
        markIntroComplete(false);
      },
    });
    scrollCtrlRef.current = ctrl;
    return () => {
      ctrl.cleanup();
      scrollCtrlRef.current = null;
    };
  }, [settings.reducedMotion, choreographer, clearAwakeningTimers, markIntroComplete]);

  // Cursor Aura (200px radial gold glow) + Pointer repulsion/attraction
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const ndcX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ndcY = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
      engine.interactionController.setPointerNdc(ndcX, ndcY);

      if (cursorAuraRef.current) {
        cursorAuraRef.current.style.opacity = '1';
        cursorAuraRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };

    const onLeave = () => {
      engine.interactionController.clearPointer();
      if (cursorAuraRef.current) {
        cursorAuraRef.current.style.opacity = '0';
      }
    };

    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, textarea, [data-interactive="true"]')) return;
      engine.interactionController.setAttractMode(true);
      engine.interactionController.triggerPulse({
        origin: [engine.interactionController.mouse3D.x, engine.interactionController.mouse3D.y, 0],
        strength: 1.0,
        tone: 'gold',
      });
    };

    const onUp = (e: PointerEvent) => {
      engine.interactionController.setAttractMode(false);
      if (e.pointerType === 'touch') {
        engine.interactionController.clearPointer();
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [engine]);

  // Easter eggs: type "royal" -> crown silhouette; Konami -> 3s throne-room flythrough
  const triggerTransientFormation = useCallback(
    (mode: 'crown' | 'shield') => {
      easterTweenRef.current?.kill();
      setEasterEgg(mode);
      engine.interactionController.triggerPulse({ origin: [0, 0, 0], strength: 1.15, tone: 'gold' });

      const proxy = { p: 0 };
      easterTweenRef.current = gsap
        .timeline({
          onComplete: () => {
            choreographer.setEasterEggFormation('none', 0);
            setEasterEgg('none');
          },
        })
        .to(proxy, {
          p: 1,
          duration: 0.9,
          ease: 'power2.out',
          onUpdate: () => choreographer.setEasterEggFormation(mode, proxy.p),
        })
        .to(proxy, { p: 1, duration: 1.2 })
        .to(proxy, {
          p: 0,
          duration: 0.9,
          ease: 'power2.in',
          onUpdate: () => choreographer.setEasterEggFormation(mode, proxy.p),
        }) as unknown as gsap.core.Tween;
    },
    [choreographer, engine, setEasterEgg]
  );

  useEffect(() => {
    let wordBuffer = '';
    let konamiIdx = 0;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key.length === 1) {
        wordBuffer = (wordBuffer + e.key.toLowerCase()).slice(-5);
        if (wordBuffer === 'royal') {
          wordBuffer = '';
          triggerTransientFormation('crown');
        }
      }

      if (e.code === KONAMI_SEQ[konamiIdx]) {
        konamiIdx += 1;
        if (konamiIdx === KONAMI_SEQ.length) {
          konamiIdx = 0;
          setEasterEgg('konami');
          engine.interactionController.triggerPulse({ origin: [0, 0, -2], strength: 1.3, tone: 'gold' });
          window.setTimeout(() => {
            setEasterEgg('none');
          }, 3000);
        }
      } else {
        konamiIdx = e.code === KONAMI_SEQ[0] ? 1 : 0;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [engine, setEasterEgg, triggerTransientFormation]);

  // Synchronize particle assembly progress to DOM stages + Threshold Moments
  const handleEvaluatedFrame = useCallback(
    (snapshot: EvaluatedTransition) => {
      const setVar = (el: HTMLDivElement | null, val: number) => {
        el?.style.setProperty('--assembly', val.toFixed(3));
      };

      const a = snapshot.sectionAssembly;
      setVar(heroStageRef.current, a.hero);
      setVar(aboutStageRef.current, a.about);
      setVar(aboutPortraitRef.current, Math.max(0, (a.about - 0.56) / 0.44));
      setVar(skillsStageRef.current, a.skills);
      setVar(projectsStageRef.current, a.projects);
      setVar(projectVisualRef.current, Math.max(0, (a.projects - 0.56) / 0.44));
      setVar(achievementsStageRef.current, a.achievements);
      setVar(contactStageRef.current, a.contact);

      const settledSig = ORDERED_SECTIONS.map((k) => (snapshot.settledSections[k] ? '1' : '0')).join('');
      const sectionChanged = snapshot.activeSectionIndex !== lastSectionIdxRef.current;
      const settledChanged = settledSig !== lastSettledSigRef.current;

      if (sectionChanged || settledChanged) {
        if (sectionChanged) {
          lastSectionIdxRef.current = snapshot.activeSectionIndex;
          const secKey: SectionKey = ORDERED_SECTIONS[snapshot.activeSectionIndex] ?? 'hero';
          const store = usePortfolioStore.getState();

          if (!store.visitedThresholds[secKey] && !settings.reducedMotion) {
            store.markThresholdVisited(secKey);
            royalAudio.playWhoosh(store.audioEnabled);
            if (thresholdFlashRef.current) {
              gsap.fromTo(
                thresholdFlashRef.current,
                { opacity: 0.9 },
                { opacity: 0, duration: 0.4, ease: 'power2.out' }
              );
            }
          }
        }
        lastSettledSigRef.current = settledSig;

        setFormationTelemetry({
          fromId: snapshot.fromId,
          toId: snapshot.toId,
          morph: snapshot.morph,
          activeSectionIndex: snapshot.activeSectionIndex,
          scrollProgress: 0,
          settledSections: snapshot.settledSections,
        });
      }
    },
    [setFormationTelemetry, settings.reducedMotion]
  );

  const handleSkipIntro = useCallback(() => {
    clearAwakeningTimers();
    choreographer.setBootProgress(1);
    engine.interactionController.triggerShineSweep();
    markIntroComplete(true);
  }, [clearAwakeningTimers, choreographer, engine, markIntroComplete]);

  const handleReplayAwakening = useCallback(() => {
    const doReplay = () => {
      choreographer.setScrollProgress(0);
      resetIntro();
      runAwakening();
    };
    if (scrollCtrlRef.current) {
      scrollCtrlRef.current.scrollToTop(doReplay);
    } else {
      window.scrollTo({ top: 0 });
      doReplay();
    }
  }, [choreographer, resetIntro, runAwakening]);

  const handleNavigate = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    scrollCtrlRef.current?.scrollToSection(el);
  }, []);

  const handleSelectSkillPulse = useCallback(
    (cat: SkillCategory) => {
      engine.interactionController.triggerPulse({
        origin: [cat.anchor[0], cat.anchor[1] + 0.18, cat.anchor[2]],
        strength: 1.12,
        tone: cat.accent,
      });
    },
    [engine]
  );

  const handleSelectProject = useCallback(
    (index: number) => {
      const proj = PROJECTS_CONTENT[index];
      if (!proj || index === activeProjectIndex) return;
      setActiveProjectIndex(index);

      projectTweenRef.current?.kill();
      choreographer.setActiveProject(proj.id, 0);
      engine.interactionController.triggerPulse({
        origin: [-1.65, -0.12, 0.06],
        strength: 1.05,
        tone: 'gold',
      });
      royalAudio.playWhoosh(usePortfolioStore.getState().audioEnabled);

      const proxy = { p: 0 };
      projectTweenRef.current = gsap.to(proxy, {
        p: 1,
        duration: 0.85,
        ease: 'power2.inOut',
        onUpdate: () => choreographer.updateProjectSubMorph(proxy.p),
        onComplete: () => choreographer.updateProjectSubMorph(1),
      });
    },
    [activeProjectIndex, setActiveProjectIndex, choreographer, engine]
  );

  const handleCardHoverAttract = useCallback(
    (hovering: boolean) => {
      engine.interactionController.setCardHoverAttract(hovering, [-1.65, -0.12, 0.06]);
    },
    [engine]
  );

  return (
    <>
      <a href="#hero" className="skip-to-content">
        Skip to content
      </a>

      <ScrollProgress barRef={progressBarRef} />
      <div ref={cursorAuraRef} className="cursor-aura" aria-hidden="true" />
      <div ref={thresholdFlashRef} className="threshold-flash" aria-hidden="true" />

      {webglSupported && fontsReady && (
        <Suspense fallback={null}>
          <LazyParticleScene
            engine={engine}
            settings={settings}
            choreographer={choreographer}
            scrollVelocityRef={scrollVelocityRef}
            isTabHiddenRef={isTabHiddenRef}
            onEvaluatedFrame={handleEvaluatedFrame}
          />
        </Suspense>
      )}

      <Navigation
        visible={introComplete || !webglSupported || settings.reducedMotion}
        onNavigate={handleNavigate}
        onLogoShieldTrigger={() => triggerTransientFormation('shield')}
      />

      <main className="scroll-story-root">
        <Hero
          webglSupported={webglSupported}
          sectionRef={heroSectionRef}
          stageRef={heroStageRef}
          onNavigate={handleNavigate}
          onSkipIntro={handleSkipIntro}
        />

        <About
          reducedMotion={settings.reducedMotion}
          webglSupported={webglSupported}
          sectionRef={aboutSectionRef}
          stageRef={aboutStageRef}
          portraitRef={aboutPortraitRef}
        />

        <Skills
          sectionRef={skillsSectionRef}
          stageRef={skillsStageRef}
          onSelectNodePulse={handleSelectSkillPulse}
        />

        <Projects
          activeIndex={activeProjectIndex}
          onSelectProject={handleSelectProject}
          onCardHoverAttract={handleCardHoverAttract}
          sectionRef={projectsSectionRef}
          stageRef={projectsStageRef}
          visualStageRef={projectVisualRef}
        />

        <Achievements
          reducedMotion={settings.reducedMotion}
          webglSupported={webglSupported}
          sectionRef={achievementsSectionRef}
          stageRef={achievementsStageRef}
        />

        <Contact
          sectionRef={contactSectionRef}
          stageRef={contactStageRef}
          onReplayAwakening={handleReplayAwakening}
        />

        <Footer />
      </main>
    </>
  );
}

export default App;
