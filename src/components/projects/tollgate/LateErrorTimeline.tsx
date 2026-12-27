import { useEffect, useRef, useState } from 'react';
import { lateErrorSteps } from '../../../assets/projects/tollgate/data';
import styles from './LateErrorTimeline.module.css';

const AUTO_MS = 3200;

export default function LateErrorTimeline() {
  const [active, setActive] = useState(0);
  const [manual, setManual] = useState(false);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // Auto-advance only while the timeline is on screen.
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (manual || !visible) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % lateErrorSteps.length);
    }, AUTO_MS);
    return () => window.clearInterval(timer);
  }, [manual, visible]);

  return (
    <div ref={root} className={styles.root} data-step={active}>
      <div className={styles.track} aria-hidden="true">
        <span className={styles.progress} />
      </div>

      <ol className={styles.steps} onFocus={() => setManual(true)}>
        {lateErrorSteps.map((step, index) => (
          <li key={step.title} className={styles.item}>
            <button
              type="button"
              aria-pressed={index === active}
              onClick={() => {
                setManual(true);
                setActive(index);
              }}
              className={styles.step}
            >
              <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
              <span className={styles.title}>{step.title}</span>
              <span className={styles.detail}>{step.detail}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
