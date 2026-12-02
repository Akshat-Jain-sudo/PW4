import { useEffect, useState } from 'react';

export type DeviceTier = 'desktop' | 'tablet' | 'mobile';

export function detectDeviceTier(): DeviceTier {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export function useIsMobile(): { isMobile: boolean; tier: DeviceTier } {
  const [tier, setTier] = useState<DeviceTier>(() => detectDeviceTier());

  useEffect(() => {
    const onResize = () => {
      const next = detectDeviceTier();
      setTier((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return { isMobile: tier === 'mobile', tier };
}
