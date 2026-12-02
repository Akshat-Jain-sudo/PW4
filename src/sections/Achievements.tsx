import { useEffect, useState } from 'react';
import { Award, ExternalLink } from 'lucide-react';
import { EngravedCard } from '../components/ui/EngravedCard';
import { GoldDivider } from '../components/ui/GoldDivider';
import { RoyalButton } from '../components/ui/RoyalButton';
import { SectionLabel } from '../components/ui/SectionLabel';
import { ACHIEVEMENT_RECORDS } from '../data/achievements';
import { usePortfolioStore } from '../store/usePortfolioStore';

interface AchievementsProps {
  reducedMotion: boolean;
  webglSupported: boolean;
  sectionRef: React.RefObject<HTMLElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
}

function SettledCounter({
  value,
  suffix,
  badge,
  active,
  instant,
}: {
  value: number;
  suffix: string;
  badge: string;
  active: boolean;
  instant: boolean;
}) {
  const [display, setDisplay] = useState(instant ? value : 0);

  useEffect(() => {
    if (value === 0 || instant || !active) return;

    let raf = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(value * t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, active, instant]);

  if (value === 0) {
    return (
      <span className="font-label" style={{ fontSize: '0.82rem', color: 'var(--gold-champagne)' }}>
        {badge}
      </span>
    );
  }

  const shownValue = instant ? value : active ? display : 0;

  return (
    <span className="font-display engraved-text" style={{ fontSize: '1.4rem', color: 'var(--gold-champagne)' }}>
      {shownValue}
      {suffix}
    </span>
  );
}

export function Achievements({
  reducedMotion,
  webglSupported,
  sectionRef,
  stageRef,
}: AchievementsProps) {
  const settled = usePortfolioStore((s) => s.settledSections.achievements);
  const instant = reducedMotion || !webglSupported;

  return (
    <section
      id="achievements"
      ref={sectionRef}
      className="story-section"
      aria-label="Achievements — The Imperial Records"
    >
      <div className="story-sticky-stage">
        <div
          ref={stageRef}
          className="story-container particle-reveal"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '1.5rem',
            alignItems: 'start',
            paddingTop: '3.25rem',
          }}
        >
          <EngravedCard style={{ padding: '1.45rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.7rem',
              }}
            >
              <SectionLabel indexLabel="IV" title="The Imperial Records" />
              <Award size={15} color="var(--gold-champagne)" />
            </div>

            <GoldDivider glyph="✦" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.68rem', marginTop: '1rem' }}>
              {ACHIEVEMENT_RECORDS.map((rec) => (
                <div
                  key={rec.id}
                  style={{
                    padding: '0.72rem 0.9rem',
                    borderLeft: '2px solid var(--gold-antique)',
                    background: 'var(--surface-abyss)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.5rem',
                    }}
                  >
                    <span className="font-display" style={{ fontSize: '0.96rem', color: 'var(--gold-champagne)' }}>
                      {rec.platform}
                    </span>
                    <SettledCounter
                      value={rec.numericValue}
                      suffix={rec.numericSuffix}
                      badge={rec.placeholderBadge}
                      active={settled}
                      instant={instant}
                    />
                  </div>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-primary)', marginTop: '0.18rem' }}>
                    {rec.title}
                  </div>
                  <p className="body-copy" style={{ margin: '0.2rem 0 0', fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
                    {rec.detail}
                  </p>
                  {rec.url && (
                    <RoyalButton
                      href={rec.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ marginTop: '0.5rem', padding: '0.32rem 0.6rem', fontSize: '0.66rem' }}
                    >
                      <span>Profile</span>
                      <ExternalLink size={11} />
                    </RoyalButton>
                  )}
                </div>
              ))}
            </div>
          </EngravedCard>

          <EngravedCard style={{ padding: '1.45rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.7rem',
              }}
            >
              <SectionLabel indexLabel="IV·B" title="Verified Standing" />
              <span className="font-label" style={{ fontSize: '0.62rem', color: 'var(--text-secondary)' }}>
                src/data/achievements.ts
              </span>
            </div>

            <GoldDivider glyph="❦" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.78rem', marginTop: '1rem' }}>
              {ACHIEVEMENT_RECORDS.slice(0, 4).map((rec) => (
                <div
                  key={`stat-${rec.id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    padding: '0.9rem 1rem',
                    border: '1px solid var(--hairline-silver)',
                    background: 'var(--surface-abyss)',
                  }}
                >
                  <div>
                    <div className="font-display" style={{ fontSize: '0.96rem', color: 'var(--text-primary)' }}>
                      {rec.platform}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                      {rec.title}
                    </div>
                  </div>
                  <SettledCounter
                    value={rec.numericValue}
                    suffix={rec.numericSuffix}
                    badge={rec.placeholderBadge}
                    active={settled}
                    instant={instant}
                  />
                </div>
              ))}
            </div>
          </EngravedCard>
        </div>
      </div>
    </section>
  );
}
