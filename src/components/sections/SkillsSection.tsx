import { useState } from 'react';
import { Network } from 'lucide-react';
import type { SkillCategoryData } from '../../data/skills';
import { RoyalDivider } from '../ui/RoyalDivider';

interface SkillsSectionProps {
  categories: SkillCategoryData[];
  sectionRef: React.RefObject<HTMLElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  onSelectCategory: (cat: SkillCategoryData) => void;
}

export function SkillsSection({
  categories,
  sectionRef,
  stageRef,
  onSelectCategory,
}: SkillsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = categories[activeIndex] ?? categories[0];

  const handleSelect = (idx: number) => {
    setActiveIndex(idx);
    onSelectCategory(categories[idx]);
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="imperial-section"
      aria-label="The Royal Knowledge Network"
    >
      <div className="imperial-stage" style={{ alignItems: 'flex-end', paddingBottom: '2.25rem' }}>
        <div className="imperial-stage-inner">
          <div
            ref={stageRef}
            className="royal-panel assembly-reveal"
            data-interactive="true"
            style={{ padding: '1.35rem 1.5rem', maxWidth: '940px', margin: '0 auto' }}
          >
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Network size={15} color="#C5A15B" />
                <span className="font-tech" style={{ fontSize: '0.76rem', color: 'var(--antique-gold)' }}>
                  II // THE ROYAL KNOWLEDGE NETWORK
                </span>
              </div>
              <span className="font-tech" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                SELECT DOMAIN TO PULSE 3D CONDUITS
              </span>
            </div>

            <RoyalDivider />

            <div className="skill-cat-grid" style={{ marginTop: '0.9rem', marginBottom: '0.9rem' }}>
              {categories.map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`skill-cat-btn ${idx === activeIndex ? 'is-active' : ''}`}
                  onClick={() => handleSelect(idx)}
                >
                  <div className="font-tech" style={{ fontSize: '0.68rem', opacity: 0.78 }}>
                    0{idx + 1} // {cat.items.length} NODES
                  </div>
                  <div className="font-royal" style={{ fontSize: '0.82rem', marginTop: '0.18rem' }}>
                    {cat.label}
                  </div>
                </button>
              ))}
            </div>

            {active && (
              <div
                style={{
                  padding: '0.85rem 1rem',
                  background: 'rgba(5, 5, 5, 0.78)',
                  border: '1px solid var(--border-subtle)',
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
                  <span className="font-royal" style={{ fontSize: '1.02rem', color: 'var(--champagne-gold)' }}>
                    {active.id}
                  </span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {active.description}
                  </span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {active.items.map((item) => (
                    <span
                      key={item}
                      className={`imperial-tag ${active.accent === 'emerald' ? 'is-emerald' : 'is-gold'}`}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
