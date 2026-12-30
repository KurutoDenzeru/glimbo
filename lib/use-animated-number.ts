import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/lib/app-context';

export function useAnimatedNumber(target: number, duration = 420): number {
  const { settings } = useApp();
  const [value, setValue] = useState(target);
  const valueRef = useRef(target);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (settings.reduceMotion) {
      valueRef.current = target;
      setValue(target);
      return undefined;
    }
    const from = valueRef.current;
    if (from === target) return;
    const start = Date.now();

    const step = () => {
      const progress = Math.min(1, (Date.now() - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(from + (target - from) * eased);
      valueRef.current = next;
      setValue(next);
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
      }
    };

    frameRef.current = requestAnimationFrame(step);
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, [target, duration, settings.reduceMotion]);

  return value;
}
