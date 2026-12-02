import { Magnet, RotateCcw, Shield, Sparkles } from 'lucide-react';
import type { InteractionMode } from '../../particles/types';

const ROYAL_NAV_ITEMS = [
  { id: 'hero', label: 'Identity' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Archive' },
  { id: 'achievements', label: 'Records' },
  { id: 'contact', label: 'Contact' },
];

interface ImperialNavProps {
  visible: boolean;
  activeSectionIndex: number;
  interactionMode: InteractionMode;
  particleCount: number;
  onToggleMode: () => void;
  onTriggerWave: () => void;
  onReplayAwakening: () => void;
  onNavigate: (sectionId: string) => void;
}

export function ImperialNav({
  visible,
  activeSectionIndex,
  interactionMode,
  particleCount,
  onToggleMode,
  onTriggerWave,
  onReplayAwakening,
  onNavigate,
}: ImperialNavProps) {
  return (
    <>
      <header
        className="royal-nav"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(-10px)',
          transition: 'opacity 480ms ease, transform 480ms ease',
        }}
      >
        <button
          type="button"
          className="royal-brand"
          onClick={() => onNavigate('hero')}
        >
          <span className="royal-brand-crest" />
          <span className="font-royal" style={{ fontSize: '0.84rem' }}>
            AKSHAT JAIN
          </span>
          <span
            className="font-tech"
            style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}
          >
            // {particleCount.toLocaleString()} FRAGMENTS
          </span>
        </button>

        <nav className="royal-nav-pillbox" aria-label="Imperial Navigation">
          {ROYAL_NAV_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`royal-nav-link ${activeSectionIndex === idx ? 'is-active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="royal-nav-actions">
          <button
            type="button"
            className={`royal-btn ${interactionMode === 'attract' ? 'is-gold' : ''}`}
            onClick={onToggleMode}
            title="Toggle particle cursor physics between Repel and Attract"
          >
            {interactionMode === 'repel' ? <Shield size={13} /> : <Magnet size={13} />}
            <span>{interactionMode === 'repel' ? 'Repel' : 'Attract'}</span>
          </button>

          <button
            type="button"
            className="royal-btn is-emerald"
            onClick={onTriggerWave}
            title="Send a golden energy pulse across the chamber"
          >
            <Sparkles size={13} />
            <span>Pulse</span>
          </button>

          <button
            type="button"
            className="royal-btn"
            onClick={onReplayAwakening}
            title="Replay the Royal Awakening"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </header>

      {visible && (
        <aside className="royal-rail" aria-label="Scroll Progress">
          {ROYAL_NAV_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`royal-rail-btn ${activeSectionIndex === idx ? 'is-active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <span className="royal-rail-label">{item.label}</span>
              <span className="royal-rail-bar" />
            </button>
          ))}
        </aside>
      )}
    </>
  );
}
