import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { setupRoyalScrollChoreography } from './animations/scrollAnimations';
import { createRoyalAwakeningTimeline } from './animations/timelines';
import { ParticleTransitionManager } from './animations/transitions';
import { ImperialShell } from './components/layout/ImperialShell';
import { ImperialNav } from './components/navigation/ImperialNav';
import { AboutSection } from './components/sections/AboutSection';
import { AchievementsSection } from './components/sections/AchievementsSection';
import { ContactSection } from './components/sections/ContactSection';
import { HeroSection } from './components/sections/HeroSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { AwakeningOverlay } from './components/ui/AwakeningOverlay';
import { ACHIEVEMENTS_HEADING, IMPERIAL_RECORDS } from './data/achievements';
import { PROFILE_DATA } from './data/profile';
import { PROJECTS_DATA } from './data/projects';
import { SKILL_CATEGORIES, type SkillCategoryData } from './data/skills';
import { CONTACT_DATA } from './data/socialLinks';
import { useQualityProfile } from './hooks/useQualityProfile';
import { useTabVisibility } from './hooks/useTabVisibility';
import { useWebGLSupport } from './hooks/useWebGLSupport';
import { ParticleEngine } from './particles/ParticleEngine';
import { ParticleInteractionController } from './particles/ParticleInteractionController';
import type { InteractionMode, MorphState } from './particles/types';

export function App() {
  const quality = useQualityProfile();
  const webglAvailable = useWebGLSupport();
  const isTabHiddenRef = useTabVisibility();
  const isReducedOrStatic = quality.tier === 'reduced' || !webglAvailable;

  const [fontsReady, setFontsReady] = useState(false);
  const [awakeningVisible, setAwakeningVisible] = useState(!isReducedOrStatic);
  const [awakeningProgress, setAwakeningProgress] = useState(isReducedOrStatic ? 1 : 0);
  const [navVisible, setNavVisible] = useState(isReducedOrStatic);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('repel');
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);

  const transitionManager = useMemo(() => new ParticleTransitionManager(), []);
  const interactionController = useMemo(() => new ParticleInteractionController(), []);

  const scrollVelocityRef = useRef(0);
  const awakeningCleanupRef = useRef<(() => void) | null>(null);
  const scrollControlsRef = useRef<ReturnType<typeof setupRoyalScrollChoreography> | null>(null);
  const projectTweenRef = useRef<gsap.core.Tween | null>(null);

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const aboutSectionRef = useRef<HTMLElement | null>(null);
  const skillsSectionRef = useRef<HTMLElement | null>(null);
  const projectsSectionRef = useRef<HTMLElement | null>(null);
  const achievementsSectionRef = useRef<HTMLElement | null>(null);
  const contactSectionRef = useRef<HTMLElement | null>(null);

  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const aboutStageRef = useRef<HTMLDivElement | null>(null);
  const skillsStageRef = useRef<HTMLDivElement | null>(null);
  const projectsStageRef = useRef<HTMLDivElement | null>(null);
  const projectVisualStageRef = useRef<HTMLDivElement | null>(null);
  const achievementsStageRef = useRef<HTMLDivElement | null>(null);
  const contactStageRef = useRef<HTMLDivElement | null>(null);

  const lastPctRef = useRef(-1);
  const lastSectionRef = useRef(0);

  useEffect(() => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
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

  const launchAwakening = useCallback(() => {
    awakeningCleanupRef.current?.();
    lastPctRef.current = 0;

    awakeningCleanupRef.current = createRoyalAwakeningTimeline({
      reducedMotion: isReducedOrStatic,
      transitionManager,
      interactionController,
      onProgress: (p) => {
        const pct = Math.round(p * 100);
        if (pct !== lastPctRef.current) {
          lastPctRef.current = pct;
          setAwakeningProgress(p);
        }
      },
      onHudReveal: () => {
        setNavVisible(true);
      },
      onComplete: () => {
        setAwakeningVisible(false);
        setNavVisible(true);
        setAwakeningProgress(1);
      },
    });
  }, [isReducedOrStatic, transitionManager, interactionController]);

  useEffect(() => {
    if (!fontsReady) return;
    launchAwakening();
    return () => {
      awakeningCleanupRef.current?.();
    };
  }, [fontsReady, launchAwakening]);

  // If WebGL is unavailable, reveal all editorial panels immediately
  useEffect(() => {
    if (!webglAvailable) {
      [
        heroStageRef.current,
        aboutStageRef.current,
        skillsStageRef.current,
        projectsStageRef.current,
        projectVisualStageRef.current,
        achievementsStageRef.current,
        contactStageRef.current,
      ].forEach((el) => el?.style.setProperty('--assembly', '1'));
    }
  }, [webglAvailable]);

  // GSAP ScrollTrigger + Lenis bidirectional choreography
  useEffect(() => {
    const controls = setupRoyalScrollChoreography({
      reducedMotion: isReducedOrStatic,
      transitionManager,
      scrollVelocityRef,
      onEarlyScrollUnlock: () => {
        awakeningCleanupRef.current?.();
        transitionManager.setBootProgress(1);
        setAwakeningVisible(false);
        setNavVisible(true);
      },
    });

    scrollControlsRef.current = controls;
    return () => {
      controls.cleanup();
      scrollControlsRef.current = null;
    };
  }, [isReducedOrStatic, transitionManager]);

  // Pointer repulsion/attraction & click waves
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const ndcX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ndcY = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
      interactionController.setPointerNdc(ndcX, ndcY);
    };
    const onLeave = () => interactionController.clearPointer();
    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, textarea, [data-interactive="true"]')) return;
      interactionController.triggerEnergyWave({
        origin: [interactionController.pointer.worldX, interactionController.pointer.worldY, 0],
        strength: 0.95,
        tone: 'gold',
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [interactionController]);

  const handleMorphFrame = useCallback((state: MorphState) => {
    const setAssembly = (el: HTMLDivElement | null, val: number) => {
      el?.style.setProperty('--assembly', val.toFixed(3));
    };

    const { sectionAssembly, activeSectionIndex: idx } = state;
    setAssembly(heroStageRef.current, sectionAssembly.hero);
    setAssembly(aboutStageRef.current, sectionAssembly.about);
    setAssembly(skillsStageRef.current, sectionAssembly.skills);
    setAssembly(projectsStageRef.current, sectionAssembly.projects);
    setAssembly(
      projectVisualStageRef.current,
      Math.max(0, (sectionAssembly.projects - 0.56) / 0.44)
    );
    setAssembly(achievementsStageRef.current, sectionAssembly.achievements);
    setAssembly(contactStageRef.current, sectionAssembly.contact);

    if (idx !== lastSectionRef.current) {
      lastSectionRef.current = idx;
      setActiveSectionIndex(idx);
    }
  }, []);

  const handleNavigate = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    scrollControlsRef.current?.scrollToElement(el);
  }, []);

  const handleToggleMode = useCallback(() => {
    setInteractionMode((prev) => {
      const next: InteractionMode = prev === 'repel' ? 'attract' : 'repel';
      interactionController.setInteractionMode(next);
      return next;
    });
  }, [interactionController]);

  const handleTriggerWave = useCallback(() => {
    interactionController.triggerEnergyWave({
      origin: [0, 0, 0],
      strength: 1.25,
      tone: 'gold',
    });
    interactionController.triggerMetallicShine();
  }, [interactionController]);

  const handleReplayAwakening = useCallback(() => {
    const replay = () => {
      transitionManager.setScrollProgress(0);
      setNavVisible(isReducedOrStatic);
      setAwakeningVisible(!isReducedOrStatic);
      setAwakeningProgress(isReducedOrStatic ? 1 : 0);
      launchAwakening();
    };

    if (scrollControlsRef.current) {
      scrollControlsRef.current.scrollToTop(replay);
    } else {
      window.scrollTo({ top: 0 });
      replay();
    }
  }, [isReducedOrStatic, launchAwakening, transitionManager]);

  const handleSelectSkillCategory = useCallback(
    (cat: SkillCategoryData) => {
      interactionController.triggerEnergyWave({
        origin: [cat.clusterCenter[0], cat.clusterCenter[1] + 0.18, cat.clusterCenter[2]],
        strength: 1.1,
        tone: cat.accent,
      });
    },
    [interactionController]
  );

  const handleSelectProject = useCallback(
    (index: number) => {
      const proj = PROJECTS_DATA[index];
      if (!proj || index === activeProjectIndex) return;
      setActiveProjectIndex(index);

      projectTweenRef.current?.kill();
      transitionManager.setActiveProject(proj.id, 0);
      interactionController.triggerEnergyWave({
        origin: [-1.65, -0.12, 0.06],
        strength: 1.05,
        tone: 'gold',
      });

      const proxy = { p: 0 };
      projectTweenRef.current = gsap.to(proxy, {
        p: 1,
        duration: 0.85,
        ease: 'power2.inOut',
        onUpdate: () => transitionManager.updateProjectSubMorph(proxy.p),
        onComplete: () => transitionManager.updateProjectSubMorph(1),
      });
    },
    [activeProjectIndex, transitionManager, interactionController]
  );

  return (
    <>
      <ParticleEngine
        webglAvailable={webglAvailable}
        ready={fontsReady}
        profile={PROFILE_DATA}
        skills={SKILL_CATEGORIES}
        projects={PROJECTS_DATA}
        achievementsHeading={ACHIEVEMENTS_HEADING}
        records={IMPERIAL_RECORDS}
        contactHeading={CONTACT_DATA.heading}
        quality={quality}
        transitionManager={transitionManager}
        interactionController={interactionController}
        scrollVelocityRef={scrollVelocityRef}
        isTabHiddenRef={isTabHiddenRef}
        onMorphFrame={handleMorphFrame}
      />

      <AwakeningOverlay
        visible={awakeningVisible}
        progress={awakeningProgress}
        message={PROFILE_DATA.awakeningNote}
      />

      <ImperialNav
        visible={navVisible}
        activeSectionIndex={activeSectionIndex}
        interactionMode={interactionMode}
        particleCount={quality.particleCount}
        onToggleMode={handleToggleMode}
        onTriggerWave={handleTriggerWave}
        onReplayAwakening={handleReplayAwakening}
        onNavigate={handleNavigate}
      />

      <ImperialShell webglAvailable={webglAvailable}>
        <HeroSection
          profile={PROFILE_DATA}
          webglAvailable={webglAvailable}
          sectionRef={heroSectionRef}
          stageRef={heroStageRef}
          onNavigate={handleNavigate}
        />

        <AboutSection
          profile={PROFILE_DATA}
          sectionRef={aboutSectionRef}
          stageRef={aboutStageRef}
        />

        <SkillsSection
          categories={SKILL_CATEGORIES}
          sectionRef={skillsSectionRef}
          stageRef={skillsStageRef}
          onSelectCategory={handleSelectSkillCategory}
        />

        <ProjectsSection
          projects={PROJECTS_DATA}
          activeProjectIndex={activeProjectIndex}
          onSelectProject={handleSelectProject}
          sectionRef={projectsSectionRef}
          stageRef={projectsStageRef}
          visualStageRef={projectVisualStageRef}
        />

        <AchievementsSection
          records={IMPERIAL_RECORDS}
          sectionRef={achievementsSectionRef}
          stageRef={achievementsStageRef}
        />

        <ContactSection
          contact={CONTACT_DATA}
          sectionRef={contactSectionRef}
          stageRef={contactStageRef}
          onReplayAwakening={handleReplayAwakening}
        />
      </ImperialShell>
    </>
  );
}

export default App;
