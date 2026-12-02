import { useState } from 'react';
import { EngravedCard } from '../components/ui/EngravedCard';
import { GoldDivider } from '../components/ui/GoldDivider';
import { SectionLabel } from '../components/ui/SectionLabel';
import { SKILLS_DATA, type SkillCategory } from '../data/skills';
import { usePortfolioStore } from '../store/usePortfolioStore';

interface SkillsProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  onSelectNodePulse: (cat: SkillCategory) => void;
}

export function Skills({ sectionRef, stageRef, onSelectNodePulse }: SkillsProps) {
  const [selectedId, setSelectedId] = useState(SKILLS_DATA[0].id);
  const setHoveredSkillId = usePortfolioStore((s) => s.setHoveredSkillId);

  const selected = SKILLS_DATA.find((c) => c.id === selectedId) ?? SKILLS_DATA[0];

  const handleHover = (catId: string | null) => {
    setHoveredSkillId(catId);
  };

  const handleClick = (cat: SkillCategory) => {
    setSelectedId(cat.id);
    onSelectNodePulse(cat);
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="story-section"
      aria-label="Skills — The Royal Knowledge Network"
    >
      <div
        className="story-sticky-stage"
        style={{ alignItems: 'flex-end', paddingBottom: '2.25rem' }}
      >
        <div ref={stageRef} className="story-container particle-reveal" style={{ maxWidth: '960px' }}>
          <EngravedCard style={{ padding: '1.35rem 1.5rem' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                marginBottom: '0.75rem',
              }}
            >
              <SectionLabel indexLabel="II" title="The Royal Knowledge Network" />
              <span className="font-label" style={{ fontSize: '0.64rem', color: 'var(--text-secondary)' }}>
                Hover Node To Focus Camera
              </span>
            </div>

            <GoldDivider glyph="✦" />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
                gap: '0.55rem',
                margin: '0.9rem 0',
              }}
            >
              {SKILLS_DATA.map((cat) => {
                const isSelected = cat.id === selected.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onMouseEnter={() => handleHover(cat.id)}
                    onMouseLeave={() => handleHover(null)}
                    onFocus={() => handleHover(cat.id)}
                    onBlur={() => handleHover(null)}
                    onClick={() => handleClick(cat)}
                    style={{
                      textAlign: 'left',
                      padding: '0.62rem 0.78rem',
                      background: isSelected
                        ? 'rgba(197, 161, 91, 0.1)'
                        : 'var(--surface-abyss)',
                      border: `1px solid ${
                        isSelected ? 'var(--gold-antique)' : 'var(--hairline-silver)'
                      }`,
                      color: isSelected ? 'var(--gold-champagne)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    <div className="font-label" style={{ fontSize: '0.62rem', opacity: 0.85 }}>
                      {cat.skills.length} Nodes
                    </div>
                    <div
                      className="font-display"
                      style={{ fontSize: '0.98rem', marginTop: '0.15rem' }}
                    >
                      {cat.title}
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                padding: '0.85rem 1rem',
                background: 'var(--surface-abyss)',
                border: '1px solid var(--hairline-silver)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                  marginBottom: '0.55rem',
                }}
              >
                <span
                  className="font-display engraved-text"
                  style={{ fontSize: '1.1rem', color: 'var(--gold-champagne)' }}
                >
                  {selected.title}
                </span>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {selected.summary}
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {selected.skills.map((skill) => (
                  <span
                    key={skill}
                    className={`tech-chip ${selected.accent === 'emerald' ? 'is-emerald' : 'is-gold'}`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </EngravedCard>
        </div>
      </div>
    </section>
  );
}
