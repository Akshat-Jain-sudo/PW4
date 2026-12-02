interface GoldDividerProps {
  glyph?: '❦' | '✦' | '⚜';
}

export function GoldDivider({ glyph = '✦' }: GoldDividerProps) {
  return (
    <div className="gold-divider" aria-hidden="true">
      <span className="gold-divider-rule" />
      <span className="gold-divider-glyph">{glyph}</span>
      <span className="gold-divider-rule" />
    </div>
  );
}
