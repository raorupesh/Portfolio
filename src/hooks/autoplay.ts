import { type RefObject, useCallback, useEffect, useState } from 'react';

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** True while the element crosses the middle half of the viewport, i.e. while the reader is looking at it. */
export function useInView(ref: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: '-25% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

/**
 * Cycles through `count` steps while the element is in view. Choosing a step stops the cycle until the
 * reader presses play again. Starts stopped under reduced motion.
 */
export function useAutoAdvance(ref: RefObject<Element | null>, count: number, intervalMs: number) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const inView = useInView(ref);

  useEffect(() => {
    if (prefersReducedMotion()) setPlaying(false);
  }, []);

  const running = playing && inView;
  // biome-ignore lint/correctness/useExhaustiveDependencies: `active` restarts the timer so every step gets its full time.
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setActive((current) => (current + 1) % count), intervalMs);
    return () => window.clearTimeout(timer);
  }, [running, active, count, intervalMs]);

  const select = useCallback((index: number) => {
    setPlaying(false);
    setActive(index);
  }, []);
  const toggle = useCallback(() => setPlaying((current) => !current), []);

  return { active, playing, select, toggle };
}
