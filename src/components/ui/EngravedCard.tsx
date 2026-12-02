import { useRef, useState, type ReactNode } from 'react';

interface EngravedCardProps {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  enableTilt?: boolean;
  onCardHoverChange?: (hovering: boolean) => void;
}

export function EngravedCard({
  children,
  className = '',
  style,
  enableTilt = false,
  onCardHoverChange,
}: EngravedCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    // Max 6 degrees tilt per specification
    setTilt({
      rx: -ny * 12,
      ry: nx * 12,
    });
  };

  const handleMouseEnter = () => {
    onCardHoverChange?.(true);
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
    onCardHoverChange?.(false);
  };

  return (
    <div
      ref={cardRef}
      data-interactive="true"
      className={`engraved-card ${enableTilt ? 'archive-card-interactive' : ''} ${className}`.trim()}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        ...style,
        transform: enableTilt
          ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
          : undefined,
      }}
    >
      {children}
    </div>
  );
}
