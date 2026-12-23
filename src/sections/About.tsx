import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';
import { EngravedCard } from '../components/ui/EngravedCard';
import { GoldDivider } from '../components/ui/GoldDivider';
import { SectionLabel } from '../components/ui/SectionLabel';
import { PROFILE_CONTENT } from '../data/profile';
import { usePortfolioStore } from '../store/usePortfolioStore';

interface AboutProps {
  reducedMotion: boolean;
  webglSupported: boolean;
  sectionRef: React.RefObject<HTMLElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  portraitRef: React.RefObject<HTMLDivElement | null>;
}

function TypewriterCopy({
  text,
  active,
  instant,
}: {
  text: string;
  active: boolean;
  instant: boolean;
}) {
  const [visibleChars, setVisibleChars] = useState(instant ? text.length : 0);

  useEffect(() => {
    if (instant || !active) return;

    let index = 0;
    const interval = window.setInterval(() => {
      index += 3;
      setVisibleChars(Math.min(text.length, index));
      if (index >= text.length) {
        window.clearInterval(interval);
      }
    }, 16);

    return () => window.clearInterval(interval);
  }, [active, instant, text]);

  const shownText = instant ? text : text.slice(0, visibleChars);

  return (
    <motion.p
      initial={false}
      animate={{ opacity: active || instant ? 1 : 0.35 }}
      transition={{ duration: 0.35 }}
      className="body-copy"
      style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-primary)' }}
    >
      {shownText}
    </motion.p>
  );
}

export function About({
  reducedMotion,
  webglSupported,
  sectionRef,
  stageRef,
  portraitRef,
}: AboutProps) {
  const settled = usePortfolioStore((s) => s.settledSections.about);
  const instant = reducedMotion || !webglSupported;

  return (
    <section
      id="about"
      ref={sectionRef}
      className="story-section"
      aria-label="About — Royal Revelation"
    >
      <div className="story-sticky-stage">
        <div className="story-container editorial-two-col">
          {/* Left column: particles form ABOUT + portrait silhouette first, then engraved portrait resolves */}
          <div
            className="silhouette-corridor"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              paddingTop: '5rem',
            }}
          >
            {PROFILE_CONTENT.portraitImageUrl && (
              <div
                ref={portraitRef}
                className="particle-reveal-center"
                style={{ width: 'min(285px, 76vw)' }}
              >
                <EngravedCard style={{ padding: '0.55rem' }}>
                  <div
                    style={{
                      position: 'relative',
                      aspectRatio: '3 / 4',
                      overflow: 'hidden',
                      background: 'var(--royal-black)',
                    }}
                  >
                    <img
                      src={PROFILE_CONTENT.portraitImageUrl}
                      alt={`${PROFILE_CONTENT.name} portrait`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: 'center top',
                        display: 'block',
                        filter: 'contrast(1.06) saturate(0.86) brightness(0.92)',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        pointerEvents: 'none',
                        background:
                          'radial-gradient(circle at 50% 38%, transparent 45%, rgba(8, 7, 6, 0.72) 100%)',
                        boxShadow: 'inset 0 0 24px rgba(8, 7, 6, 0.85)',
                      }}
                    />
                  </div>
                </EngravedCard>
              </div>
            )}
          </div>

          <div ref={stageRef} className="particle-reveal">
            <EngravedCard style={{ padding: '1.85rem' }}>
              <div style={{ marginBottom: '0.85rem' }}>
                <SectionLabel indexLabel="I" title="Royal Revelation" />
              </div>

              <GoldDivider glyph="✦" />

              {!webglSupported && (
                <h2
                  className="font-display engraved-text"
                  style={{
                    margin: '1rem 0 0',
                    fontSize: '1.8rem',
                    color: 'var(--gold-champagne)',
                  }}
                >
                  {PROFILE_CONTENT.aboutHeading}
                </h2>
              )}

              <div
                style={{
                  marginTop: '1.1rem',
                  marginBottom: '1.1rem',
                  padding: '0.95rem 1rem',
                  background: 'var(--surface-abyss)',
                  border: '1px solid var(--hairline-gold)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <GraduationCap size={16} color="var(--gold-champagne)" />
                  <span
                    className="font-display engraved-text"
                    style={{ fontSize: '1rem', color: 'var(--gold-champagne)' }}
                  >
                    {PROFILE_CONTENT.degree}
                  </span>
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                  {PROFILE_CONTENT.university}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  marginBottom: '1.15rem',
                }}
              >
                <TypewriterCopy
                  text={PROFILE_CONTENT.introParagraphs[0]}
                  active={settled}
                  instant={instant}
                />
                <p
                  className="body-copy"
                  style={{ margin: 0, fontSize: '0.88rem', color: 'var(--silver-metal)' }}
                >
                  {PROFILE_CONTENT.introParagraphs[1]}
                </p>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <div
                  className="font-label"
                  style={{ fontSize: '0.68rem', color: 'var(--gold-antique)', marginBottom: '0.4rem' }}
                >
                  Background
                </div>
                <p
                  className="body-copy"
                  style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}
                >
                  {PROFILE_CONTENT.background}
                </p>
              </div>

              <div>
                <div
                  className="font-label"
                  style={{ fontSize: '0.68rem', color: 'var(--gold-antique)', marginBottom: '0.45rem' }}
                >
                  Engineering Interests
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {PROFILE_CONTENT.interests.map((interest) => (
                    <span key={interest} className="tech-chip is-emerald">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </EngravedCard>
          </div>
        </div>
      </div>
    </section>
  );
}
