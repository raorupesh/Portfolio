import type { KeyboardEvent } from 'react';
import { useEffect, useRef } from 'react';
import { pipelineStages } from '../../../assets/projects/tollgate/data';
import { prefersReducedMotion, useAutoAdvance } from '../../../hooks/autoplay';
import AutoplayButton from '../AutoplayButton';
import styles from './Pipeline.module.css';

const TAB_PREFIX = 'pipeline-tab-';
const PANEL_ID = 'pipeline-panel';
const STAGE_MS = 4000;

export default function Pipeline() {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const { active, playing, select, toggle } = useAutoAdvance(root, pipelineStages.length, STAGE_MS);
  const stage = pipelineStages[active] ?? pipelineStages[0];

  useEffect(() => {
    // Keep the active stage visible on narrow screens. Scrolls the strip only, never the page.
    const tab = tabRefs.current[active];
    if (!tab || !scroller.current) return;
    scroller.current.scrollTo({
      left: tab.offsetLeft - (scroller.current.clientWidth - tab.offsetWidth) / 2,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [active]);

  if (!stage) return null;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const count = pipelineStages.length;
    let next = active;
    if (event.key === 'ArrowRight') next = (active + 1) % count;
    else if (event.key === 'ArrowLeft') next = (active - 1 + count) % count;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else return;
    event.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div ref={root} className={styles.root} data-stage={active}>
      <div ref={scroller} className={styles.scroller}>
        <div className={styles.track}>
          <div role="tablist" aria-label="Pipeline stages" className={styles.tabs} onKeyDown={onKeyDown}>
            {pipelineStages.map((item, index) => (
              <button
                key={item.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`${TAB_PREFIX}${item.id}`}
                aria-selected={index === active}
                aria-controls={PANEL_ID}
                tabIndex={index === active ? 0 : -1}
                onClick={() => select(index)}
                className={styles.tab}
              >
                <span className={styles.num}>{String(index + 1).padStart(2, '0')}</span>
                <span className={styles.name}>{item.name}</span>
              </button>
            ))}
          </div>
          <div className={styles.rail} aria-hidden="true">
            <span className={styles.line} />
            <div className={styles.nodes}>
              {pipelineStages.map((item) => (
                <span key={item.id} className={styles.node} />
              ))}
            </div>
            <span className={styles.packet} />
          </div>
        </div>
      </div>

      <div
        id={PANEL_ID}
        role="tabpanel"
        aria-labelledby={`${TAB_PREFIX}${stage.id}`}
        aria-live={playing ? 'off' : 'polite'}
        className={styles.panel}
      >
        <h3 className={styles.title}>{stage.title}</h3>
        {/* Every text shares one grid cell, so the panel keeps its height as stages change. */}
        <div className={styles.texts}>
          {pipelineStages.map((item, index) => (
            <p key={item.id} className={styles.text} data-current={index === active}>
              {item.text}
            </p>
          ))}
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <AutoplayButton playing={playing} onToggle={toggle} />
      </div>
    </div>
  );
}
