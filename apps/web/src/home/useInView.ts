// Scroll reveals from Nour's design: a block is « on » while it sits between
// ~10 % and ~85 % of the viewport, and the animation replays on each entry.
// With reduced motion (or no IntersectionObserver) the block is always on,
// so nothing is ever left hidden.
import { useEffect, useRef, useState } from 'react';

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}

export function useInView<T extends Element>(rootMargin = '-10% 0px -15% 0px') {
  const ref = useRef<T>(null);
  const canObserve = typeof IntersectionObserver !== 'undefined' && !prefersReducedMotion();
  const [on, setOn] = useState(!canObserve);

  useEffect(() => {
    const node = ref.current;
    if (!node || !canObserve) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setOn(entry.isIntersecting);
      },
      { rootMargin, threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [canObserve, rootMargin]);

  return [ref, on] as const;
}

/** Scroll progress of the whole page, 0 → 1, updated once per frame. */
export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return progress;
}
