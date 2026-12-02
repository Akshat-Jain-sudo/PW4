import { ArrowDown } from 'lucide-react';
import type { ProfileData } from '../../data/profile';
import { RoyalDivider } from '../ui/RoyalDivider';

interface HeroSectionProps {
  profile: ProfileData;
  webglAvailable: boolean;
  sectionRef: React.RefObject<HTMLElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  onNavigate: (id: string) => void;
}

export function HeroSection({
  profile,
  webglAvailable,
  sectionRef,
  stageRef,
  onNavigate,
}: HeroSectionProps) {
  return (
    <section
      id="hero"
      ref={sectionRef}
      className="imperial-section is-hero"
      aria-label="Hero Identity"
    >
      <div className="imperial-stage hero-stage">
        <div
          ref={stageRef}
          className="imperial-stage-inner hero-identity-band assembly-reveal"
        >
          {!webglAvailable && (
            <h1
              className="font-royal"
              style={{
                fontSize: 'clamp(2.4rem, 6vw, 4.5rem)',
                margin: '0 0 0.25rem',
                color: 'var(--champagne-gold)',
              }}
            >
              {profile.name}
            </h1>
          )}

          <div style={{ width: '240px' }}>
            <RoyalDivider />
          </div>

          <h2 className="hero-role">{profile.roleTitle}</h2>
          <p className="hero-summary">{profile.heroSummary}</p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.35rem' }}>
            <button
              type="button"
              className="royal-btn is-gold"
              onClick={() => onNavigate('projects')}
            >
              <span>Enter The Royal Archive</span>
              <ArrowDown size={13} />
            </button>
            <button
              type="button"
              className="royal-btn is-emerald"
              onClick={() => onNavigate('about')}
            >
              <span>Begin Ascension</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
