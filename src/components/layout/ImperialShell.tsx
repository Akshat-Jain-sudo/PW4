import type { ReactNode } from 'react';

interface ImperialShellProps {
  webglAvailable: boolean;
  children: ReactNode;
}

export function ImperialShell({ webglAvailable, children }: ImperialShellProps) {
  return (
    <main className="royal-scroll-layer">
      {!webglAvailable && (
        <div
          className="royal-panel"
          style={{
            margin: '5rem auto 0',
            maxWidth: '760px',
            padding: '1rem 1.25rem',
            textAlign: 'center',
          }}
        >
          <span className="font-tech" style={{ color: 'var(--champagne-gold)', fontSize: '0.8rem' }}>
            WEBGL UNAVAILABLE // PRESENTING ARCHITECTURAL EDITORIAL MODE FOR AKSHAT JAIN
          </span>
        </div>
      )}
      {children}
    </main>
  );
}
