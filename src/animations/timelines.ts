import gsap from 'gsap';
import type { ParticleInteractionController } from '../particles/ParticleInteractionController';
import type { ParticleTransitionManager } from './transitions';

export interface AwakeningTimelineOptions {
  reducedMotion: boolean;
  transitionManager: ParticleTransitionManager;
  interactionController: ParticleInteractionController;
  onProgress: (progress: number) => void;
  onHudReveal: () => void;
  onComplete: () => void;
}

export function createRoyalAwakeningTimeline(options: AwakeningTimelineOptions): () => void {
  const {
    reducedMotion,
    transitionManager,
    interactionController,
    onProgress,
    onHudReveal,
    onComplete,
  } = options;

  if (reducedMotion) {
    transitionManager.setBootProgress(1);
    onProgress(1);
    onHudReveal();
    onComplete();
    return () => {};
  }

  transitionManager.setBootProgress(0);
  const proxy = { p: 0 };
  let hudSent = false;
  let shineSent = false;

  const pulseTimer = window.setTimeout(() => {
    interactionController.triggerEnergyWave({
      origin: [0, 0.38, 0],
      strength: 1.25,
      tone: 'gold',
    });
  }, 850);

  const tween = gsap.to(proxy, {
    p: 1,
    duration: 2.55,
    delay: 0.95,
    ease: 'power3.inOut',
    onUpdate: () => {
      transitionManager.setBootProgress(proxy.p);
      onProgress(proxy.p);

      if (proxy.p >= 0.88 && !shineSent) {
        shineSent = true;
        interactionController.triggerMetallicShine();
      }
      if (proxy.p >= 0.85 && !hudSent) {
        hudSent = true;
        onHudReveal();
      }
    },
    onComplete: () => {
      transitionManager.setBootProgress(1);
      onProgress(1);
      if (!shineSent) interactionController.triggerMetallicShine();
      if (!hudSent) onHudReveal();
      onComplete();
    },
  });

  return () => {
    window.clearTimeout(pulseTimer);
    tween.kill();
  };
}
