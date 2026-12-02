import { GoldDivider } from '../ui/GoldDivider';

export function Footer() {
  return (
    <footer
      style={{
        padding: '1.75rem 2.25rem 2.5rem',
        maxWidth: '1220px',
        margin: '0 auto',
        position: 'relative',
        zIndex: 2,
      }}
    >
      <GoldDivider glyph="❦" />
      <div
        className="font-label"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: '0.75rem',
          marginTop: '1rem',
          fontSize: '0.66rem',
          color: 'var(--text-secondary)',
        }}
      >
        <span>AKSHAT JAIN · B.TECH IT · DELHI TECHNOLOGICAL UNIVERSITY</span>
        <span>BUILT FROM PARTICLES · DARK ROYALTY</span>
      </div>
    </footer>
  );
}
