import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ORDERED_SECTIONS, type ParticleTransitionChoreographer } from './transitions';

gsap.registerPlugin(ScrollTrigger);

export interface ScrollChoreographyParams {
  reducedMotion: boolean;
  choreographer: ParticleTransitionChoreographer;
  scrollVelocityRef: React.MutableRefObject<number>;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
  onEarlyScrollUnlock: () => void;
}

function measureSectionAnchors(): number[] {
  const maxScroll = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight
  );
  return ORDERED_SECTIONS.map((id, idx) => {
    if (idx === 0) return 0;
    const el = document.getElementById(id);
    if (!el) return idx / (ORDERED_SECTIONS.length - 1);
    const rect = el.getBoundingClientRect();
    const absTop = rect.top + window.scrollY;
    return Math.max(0, Math.min(1, absTop / maxScroll));
  });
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
        duration: 1.15,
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
        return window.scrollY;
      },
      getBoundingClientRect() {
        return {
          top: 0,
          left: 0,
          width: window.innerWidth,
          height: window.innerHeight,
        };
      },
      pinType: 'transform',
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

  const syncAnchors = () => {
    choreographer.setSectionAnchors(measureSectionAnchors());
  };

  syncAnchors();

  const masterTrigger = ScrollTrigger.create({
    trigger: scroller,
    start: 'top top',
    end: () => `+=${Math.max(1, scroller.scrollHeight - window.innerHeight)}`,
    scrub: true,
    onRefresh: syncAnchors,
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

  // Sync initial scroll position if reloaded mid-page
  const initialMax = Math.max(1, scroller.scrollHeight - window.innerHeight);
  const initialProgress = Math.max(0, Math.min(1, window.scrollY / initialMax));
  if (initialProgress > 0.015) {
    choreographer.setScrollProgress(initialProgress);
    onEarlyScrollUnlock();
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${initialProgress.toFixed(4)})`;
    }
  }

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          syncAnchors();
          ScrollTrigger.refresh();
        })
      : null;
  resizeObserver?.observe(document.body);

  ScrollTrigger.refresh();

  return {
    scrollToSection: (el: HTMLElement) => {
      if (lenis) {
        lenis.scrollTo(el, { duration: 1.3 });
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
      resizeObserver?.disconnect();
      masterTrigger.kill();
      if (lenis) {
        gsap.ticker.remove(onTick);
        lenis.destroy();
      }
    },
  };
}
