import { Award, ExternalLink } from 'lucide-react';
import type { ImperialRecord } from '../../data/achievements';
import { RoyalDivider } from '../ui/RoyalDivider';

interface AchievementsSectionProps {
  records: ImperialRecord[];
  sectionRef: React.RefObject<HTMLElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
}

export function AchievementsSection({
  records,
  sectionRef,
  stageRef,
}: AchievementsSectionProps) {
  return (
    <section
      id="achievements"
      ref={sectionRef}
      className="imperial-section"
      aria-label="The Imperial Records"
    >
      <div className="imperial-stage">
        <div
          ref={stageRef}
          className="imperial-stage-inner assembly-reveal"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '1.5rem',
            alignItems: 'start',
            paddingTop: '3.25rem',
          }}
        >
          {/* Left Panel: Engraved Timeline Records */}
          <div className="royal-panel" data-interactive="true" style={{ padding: '1.45rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.7rem',
              }}
            >
              <span className="font-tech" style={{ fontSize: '0.76rem', color: 'var(--antique-gold)' }}>
                IV // THE IMPERIAL RECORDS
              </span>
              <Award size={15} color="#E4C98B" />
            </div>

            <RoyalDivider />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', marginTop: '1rem' }}>
              {records.map((rec) => (
                <div
                  key={rec.id}
                  style={{
                    padding: '0.75rem 0.9rem',
                    borderLeft: '2px solid var(--antique-gold)',
                    background: 'rgba(5, 5, 5, 0.72)',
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
                    <span className="font-royal" style={{ fontSize: '0.92rem', color: 'var(--champagne-gold)' }}>
                      {rec.platform}
                    </span>
                    <span className="imperial-tag is-emerald">{rec.metricLabel}</span>
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginTop: '0.2rem' }}>
                    {rec.headline}
                  </div>
                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', lineHeight: 1.5, color: 'var(--text-secondary)' }}>
                    {rec.detail}
                  </p>
                  {rec.profileUrl && (
                    <a
                      href={rec.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="royal-btn"
                      style={{ marginTop: '0.55rem', padding: '0.32rem 0.6rem', fontSize: '0.7rem' }}
                    >
                      <span>Inspect Profile</span>
                      <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right Panel: Highlighted Numerical / Standing Slots */}
          <div className="royal-panel" data-interactive="true" style={{ padding: '1.45rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.7rem',
              }}
            >
              <span className="font-tech" style={{ fontSize: '0.76rem', color: 'var(--antique-gold)' }}>
                SOVEREIGN METRIC REGISTRY
              </span>
              <span className="font-tech" style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>
                EDITABLE IN DATA/ACHIEVEMENTS.TS
              </span>
            </div>

            <RoyalDivider />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginTop: '1rem' }}>
              {records.slice(0, 4).map((rec) => (
                <div
                  key={`stat-${rec.id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '0.9rem 1rem',
                    border: '1px solid var(--border-subtle)',
                    background: 'rgba(5, 5, 5, 0.72)',
                  }}
                >
                  <div
                    className="font-royal"
                    style={{
                      fontSize: '1.45rem',
                      color: 'var(--champagne-gold)',
                      minWidth: '82px',
                    }}
                  >
                    {rec.metricValue}
                  </div>
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                      {rec.platform} — {rec.metricLabel}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                      {rec.headline}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
