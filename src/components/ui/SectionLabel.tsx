interface SectionLabelProps {
  indexLabel: string;
  title: string;
}

export function SectionLabel({ indexLabel, title }: SectionLabelProps) {
  return (
    <div
      className="font-label"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.55rem',
        fontSize: '0.7rem',
        color: 'var(--gold-antique)',
      }}
    >
      <span aria-hidden="true">✦</span>
      <span>
        {indexLabel} · {title}
      </span>
    </div>
  );
}
