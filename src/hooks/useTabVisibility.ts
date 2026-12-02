import { useEffect, useRef } from 'react';

export function useTabVisibility(): React.MutableRefObject<boolean> {
  const isHiddenRef = useRef(false);

  useEffect(() => {
    const onVisibility = () => {
      isHiddenRef.current = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return isHiddenRef;
}
