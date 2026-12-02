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
  const [tilt, setTilt] = useState<{ rx: number; ry: number; hovering: boolean }>({
    rx: 0,
    ry: 0,
    hovering: false,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
    setTilt({
      rx: -ny * 12,
      ry: nx * 12,
      hovering: true,
    });
  };

  const handleMouseEnter = () => {
    setTilt((prev) => ({ ...prev, hovering: true }));
    onCardHoverChange?.(true);
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, hovering: false });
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
        transition: enableTilt
          ? `border-color 220ms ease, box-shadow 220ms ease, transform ${
              tilt.hovering ? '75ms linear' : '260ms cubic-bezier(0.22, 1, 0.36, 1)'
            }`
          : undefined,
        transform: enableTilt
          ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
          : undefined,
      }}
    >
      {children}
    </div>
  );
}
