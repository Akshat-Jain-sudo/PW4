interface AwakeningOverlayProps {
  visible: boolean;
  progress: number;
  message: string;
}

export function AwakeningOverlay({ visible, progress, message }: AwakeningOverlayProps) {
  if (!visible) return null;

  const pct = Math.round(progress * 100);
  const status =
    progress < 0.14
      ? message
      : progress < 0.85
        ? 'CONVERGING METALLIC FRAGMENTS // FORMING SOVEREIGN IDENTITY'
        : 'IDENTITY CONVERGED';

  return (
    <div
      className="awakening-overlay"
      style={{
        opacity: Math.max(0, 1 - Math.max(0, (progress - 0.82) / 0.18)),
      }}
      aria-live="polite"
    >
      <span
        className="font-tech"
        style={{ fontSize: '0.78rem', color: 'var(--champagne-gold)' }}
      >
        {status}
      </span>
      <div className="awakening-track">
        <div className="awakening-fill" style={{ width: `${pct}%` }} />
      </div>
      <span
        className="font-tech"
        style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}
      >
        {String(pct).padStart(3, '0')}%
      </span>
    </div>
  );
}
