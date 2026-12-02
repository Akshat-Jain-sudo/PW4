import { Compass, GraduationCap } from 'lucide-react';
import type { ProfileData } from '../../data/profile';
import { RoyalDivider } from '../ui/RoyalDivider';

interface AboutSectionProps {
  profile: ProfileData;
  sectionRef: React.RefObject<HTMLElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
}

export function AboutSection({ profile, sectionRef, stageRef }: AboutSectionProps) {
  return (
    <section
      id="about"
      ref={sectionRef}
      className="imperial-section"
      aria-label="About"
    >
      <div className="imperial-stage">
        <div className="imperial-stage-inner imperial-two-col">
          {/* Open left corridor so the 3D particle ABOUT heading & profile silhouette lead */}
          <div className="imperial-spacer" />

          <div
            ref={stageRef}
            className="royal-panel assembly-reveal"
            data-interactive="true"
            style={{ padding: '1.85rem' }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.75rem',
              }}
            >
              <span className="font-tech" style={{ fontSize: '0.76rem', color: 'var(--antique-gold)' }}>
                I // ROYAL REVELATION
              </span>
              <Compass size={15} color="#075C43" />
            </div>

            <RoyalDivider />

            <div
              style={{
                marginTop: '1.1rem',
                padding: '0.9rem 1rem',
                background: 'rgba(5, 5, 5, 0.72)',
                border: '1px solid var(--border-engraved)',
                marginBottom: '1.1rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <GraduationCap size={16} color="#E4C98B" />
                <span className="font-royal" style={{ fontSize: '0.95rem', color: 'var(--champagne-gold)' }}>
                  {profile.degree}
                </span>
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                {profile.university}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.15rem' }}>
              {profile.introduction.map((para, idx) => (
                <p
                  key={idx}
                  style={{
                    margin: 0,
                    fontSize: '0.91rem',
                    lineHeight: 1.65,
                    color: idx === 0 ? 'var(--text-primary)' : 'var(--metallic-silver)',
                  }}
                >
                  {para}
                </p>
              ))}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <div
                className="font-tech"
                style={{ fontSize: '0.72rem', color: 'var(--antique-gold)', marginBottom: '0.45rem' }}
              >
                TECHNICAL BACKGROUND
              </div>
              <p style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.58, color: 'var(--text-secondary)' }}>
                {profile.technicalBackground}
              </p>
            </div>

            <div>
              <div
                className="font-tech"
                style={{ fontSize: '0.72rem', color: 'var(--antique-gold)', marginBottom: '0.45rem' }}
              >
                DISCIPLINES & INTERESTS
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {profile.interests.map((interest) => (
                  <span key={interest} className="imperial-tag is-emerald">
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
