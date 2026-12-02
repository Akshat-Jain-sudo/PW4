import { useRef, useState } from 'react';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import { PORTFOLIO_ROUTES } from '../../app/routes';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import { GoldDivider } from '../ui/GoldDivider';

interface NavigationProps {
  visible: boolean;
  onNavigate: (id: string) => void;
  onLogoShieldTrigger: () => void;
}

export function Navigation({
  visible,
  onNavigate,
  onLogoShieldTrigger,
}: NavigationProps) {
  const activeSection = usePortfolioStore((s) => s.activeSection);
  const audioEnabled = usePortfolioStore((s) => s.audioEnabled);
  const toggleAudio = usePortfolioStore((s) => s.toggleAudio);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const hoverTimerRef = useRef<number | null>(null);

  const handleLogoEnter = () => {
    hoverTimerRef.current = window.setTimeout(() => {
      onLogoShieldTrigger();
    }, 3000);
  };

  const handleLogoLeave = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const handleSelect = (id: string) => {
    setDrawerOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header
        className="imperial-topbar"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(-10px)',
          transition: 'opacity 420ms ease, transform 420ms ease',
        }}
      >
        <button
          type="button"
          onClick={() => handleSelect('hero')}
          onMouseEnter={handleLogoEnter}
          onMouseLeave={handleLogoLeave}
          aria-label="Akshat Jain — Return to Index"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.65rem',
            background: 'none',
            border: 'none',
            padding: '0.2rem 0',
            cursor: 'pointer',
            color: 'var(--text-primary)',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '9px',
              height: '9px',
              transform: 'rotate(45deg)',
              border: '1px solid var(--gold-champagne)',
              background: 'var(--emerald-royal)',
            }}
          />
          <span className="font-display engraved-text" style={{ fontSize: '0.92rem' }}>
            AKSHAT JAIN
          </span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <nav className="topbar-links" aria-label="Primary Sections">
            {PORTFOLIO_ROUTES.map((route) => (
              <button
                key={route.id}
                type="button"
                className={`topbar-link ${activeSection === route.id ? 'is-active' : ''}`}
                onClick={() => handleSelect(route.id)}
              >
                {route.navLabel}
              </button>
            ))}
          </nav>

          <button
            type="button"
            className="royal-button"
            onClick={toggleAudio}
            aria-label={audioEnabled ? 'Mute chamber audio' : 'Enable chamber audio'}
            title={audioEnabled ? 'Sound On' : 'Sound Off (Muted by default)'}
            style={{ padding: '0.38rem 0.62rem' }}
          >
            {audioEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
          </button>

          <button
            type="button"
            className="royal-button mobile-menu-trigger"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            style={{ padding: '0.38rem 0.68rem' }}
          >
            <Menu size={14} />
          </button>
        </div>
      </header>

      {drawerOpen && (
        <div
          className="mobile-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="mobile-drawer-sheet"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.85rem',
              }}
            >
              <span className="font-label" style={{ fontSize: '0.72rem', color: 'var(--gold-antique)' }}>
                ✦ IMPERIAL INDEX
              </span>
              <button
                type="button"
                className="royal-button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                style={{ padding: '0.35rem 0.55rem' }}
              >
                <X size={14} />
              </button>
            </div>

            <GoldDivider glyph="⚜" />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '0.6rem',
                marginTop: '1rem',
              }}
            >
              {PORTFOLIO_ROUTES.map((route) => (
                <button
                  key={route.id}
                  type="button"
                  className={`royal-button ${activeSection === route.id ? 'is-gold' : ''}`}
                  onClick={() => handleSelect(route.id)}
                >
                  {route.navLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
