import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { ParticleTransitionManager } from './transitions';

gsap.registerPlugin(ScrollTrigger);

export interface ScrollChoreographyOptions {
  reducedMotion: boolean;
  transitionManager: ParticleTransitionManager;
  scrollVelocityRef: React.MutableRefObject<number>;
  onEarlyScrollUnlock: () => void;
}

export function setupRoyalScrollChoreography(options: ScrollChoreographyOptions): {
  scrollToElement: (el: HTMLElement) => void;
  scrollToTop: (onComplete?: () => void) => void;
  cleanup: () => void;
} {
  const { reducedMotion, transitionManager, scrollVelocityRef, onEarlyScrollUnlock } = options;

  const lenis = reducedMotion
    ? null
    : new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.35,
      });

  const onTick = (time: number) => {
    lenis?.raf(time * 1000);
  };

  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
  }

  const trigger = ScrollTrigger.create({
    trigger: document.documentElement,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      transitionManager.setScrollProgress(self.progress);
      scrollVelocityRef.current = self.getVelocity() / 1800;

      if (self.progress > 0.015 && transitionManager.getBootProgress() < 1) {
        onEarlyScrollUnlock();
      }
    },
  });

  ScrollTrigger.refresh();

  return {
    scrollToElement: (el: HTMLElement) => {
      if (lenis) {
        lenis.scrollTo(el, { duration: 1.35 });
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    },
    scrollToTop: (onComplete?: () => void) => {
      if (lenis && window.scrollY > 10) {
        lenis.scrollTo(0, { duration: 0.9, onComplete });
      } else {
        window.scrollTo({ top: 0 });
        onComplete?.();
      }
    },
    cleanup: () => {
      trigger.kill();
      if (lenis) {
        gsap.ticker.remove(onTick);
        lenis.destroy();
      }
    },
  };
}
