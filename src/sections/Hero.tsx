import { ArrowDown } from 'lucide-react';
import { GoldDivider } from '../components/ui/GoldDivider';
import { RoyalButton } from '../components/ui/RoyalButton';
import { PROFILE_CONTENT } from '../data/profile';
import { usePortfolioStore } from '../store/usePortfolioStore';

interface HeroProps {
  webglSupported: boolean;
  sectionRef: React.RefObject<HTMLElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  onNavigate: (id: string) => void;
  onSkipIntro: () => void;
}

export function Hero({
  webglSupported,
  sectionRef,
  stageRef,
  onNavigate,
  onSkipIntro,
}: HeroProps) {
  const introComplete = usePortfolioStore((s) => s.introComplete);
  const skipButtonVisible = usePortfolioStore((s) => s.skipButtonVisible);
  const awakeningProgress = usePortfolioStore((s) => s.awakeningProgress);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="story-section is-hero"
      aria-label="Hero Identity"
    >
      {/* Opening Awakening HUD + Skip-Intro after 1.5s */}
      {!introComplete && webglSupported && (
        <div
          style={{
            position: 'fixed',
            left: '50%',
            bottom: '12%',
            transform: 'translateX(-50%)',
            zIndex: 25,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.65rem',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
          aria-live="polite"
        >
          <span
            className="font-label engraved-text"
            style={{ fontSize: '0.7rem', color: 'var(--gold-champagne)' }}
          >
            {awakeningProgress < 0.14
              ? 'IMPERIAL CHAMBER // AWAKENING'
              : 'CONVERGING PARTICLE MATRIX'}
          </span>
          <div
            style={{
              width: '220px',
              height: '1px',
              background: 'var(--hairline-silver)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.round(awakeningProgress * 100)}%`,
                background:
                  'linear-gradient(90deg, var(--emerald-royal), var(--gold-antique), var(--gold-champagne))',
              }}
            />
          </div>
          {skipButtonVisible && (
            <div style={{ pointerEvents: 'auto', marginTop: '0.35rem' }}>
              <RoyalButton onClick={onSkipIntro} variant="gold">
                Skip Intro
              </RoyalButton>
            </div>
          )}
        </div>
      )}

      <div
        className="story-sticky-stage"
        style={{ alignItems: 'flex-end', paddingBottom: '4.25rem' }}
      >
        <div
          ref={stageRef}
          className="story-container particle-reveal"
          style={{
            maxWidth: '780px',
            margin: '0 auto',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.9rem',
          }}
        >
          {/* LCP-safe styled poster when WebGL is disabled */}
          {!webglSupported && (
            <h1
              className="font-display engraved-text"
              style={{
                fontSize: 'clamp(2.6rem, 6.5vw, 4.8rem)',
                margin: 0,
                color: 'var(--gold-champagne)',
              }}
            >
              {PROFILE_CONTENT.name}
            </h1>
          )}

          <div style={{ width: '240px' }}>
            <GoldDivider glyph="⚜" />
          </div>

          <h2
            className="font-display engraved-text"
            style={{
              margin: 0,
              fontSize: 'clamp(1.25rem, 2.2vw, 1.85rem)',
              fontWeight: 600,
              color: 'var(--gold-champagne)',
            }}
          >
            {PROFILE_CONTENT.subtitle}
          </h2>

          <p
            className="body-copy"
            style={{
              margin: 0,
              maxWidth: '58ch',
              fontSize: '0.95rem',
              color: 'var(--silver-metal)',
            }}
          >
            {PROFILE_CONTENT.tagline}
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '0.75rem',
              marginTop: '0.35rem',
            }}
          >
            <RoyalButton variant="gold" onClick={() => onNavigate('projects')}>
              <span>Explore Archive</span>
              <ArrowDown size={13} />
            </RoyalButton>
            <RoyalButton variant="emerald" onClick={() => onNavigate('about')}>
              <span>Begin Ascension</span>
            </RoyalButton>
          </div>
        </div>
      </div>
    </section>
  );
}
