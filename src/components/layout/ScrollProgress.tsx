interface ScrollProgressProps {
  barRef: React.RefObject<HTMLDivElement | null>;
}

export function ScrollProgress({ barRef }: ScrollProgressProps) {
  return <div ref={barRef} className="scroll-progress-hairline" aria-hidden="true" />;
}
