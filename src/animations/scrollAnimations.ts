import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { ParticleTransitionChoreographer } from './transitions';

gsap.registerPlugin(ScrollTrigger);

export interface ScrollChoreographyParams {
  reducedMotion: boolean;
  choreographer: ParticleTransitionChoreographer;
  scrollVelocityRef: React.MutableRefObject<number>;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
  onEarlyScrollUnlock: () => void;
}

export function initScrollChoreography(params: ScrollChoreographyParams): {
  scrollToSection: (el: HTMLElement) => void;
  scrollToTop: (onComplete?: () => void) => void;
  cleanup: () => void;
} {
  const {
    reducedMotion,
    choreographer,
    scrollVelocityRef,
    progressBarRef,
    onEarlyScrollUnlock,
  } = params;

  const scroller = document.documentElement;
  const lenis = reducedMotion
    ? null
    : new Lenis({
        duration: 1.18,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.35,
      });

  if (lenis) {
    ScrollTrigger.scrollerProxy(scroller, {
      scrollTop(value?: number) {
        if (typeof value === 'number') {
          lenis.scrollTo(value, { immediate: true });
        }
        return lenis.scroll;
      },
      getBoundingClientRect() {
        return {
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        };
      },
      pinType: 'fixed',
    });

    lenis.on('scroll', ScrollTrigger.update);
  }

  const onTick = (time: number) => {
    lenis?.raf(time * 1000);
  };

  if (lenis) {
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
  }

  const masterTrigger = ScrollTrigger.create({
    trigger: scroller,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => {
      choreographer.setScrollProgress(self.progress);
      scrollVelocityRef.current = self.getVelocity() / 1800;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
      }

      if (self.progress > 0.015 && choreographer.getBootProgress() < 1) {
        onEarlyScrollUnlock();
      }
    },
  });

  ScrollTrigger.refresh();

  return {
    scrollToSection: (el: HTMLElement) => {
      if (lenis) {
        lenis.scrollTo(el, { duration: 1.35 });
      } else {
        el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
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
      masterTrigger.kill();
      if (lenis) {
        gsap.ticker.remove(onTick);
        lenis.destroy();
      }
    },
  };
}
