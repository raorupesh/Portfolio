import { type KeyboardEvent, type ReactNode, useRef } from 'react';
import { useAutoAdvance } from '../../../hooks/autoplay';
import AutoplayButton from '../AutoplayButton';
import styles from './CheckoutSteps.module.css';
import { checkoutSteps } from './checkout-steps';

const STEP_MS = 4000;

export default function CheckoutSteps({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const {
    active: activeIndex,
    playing,
    select,
    toggle,
  } = useAutoAdvance(rootRef, checkoutSteps.length, STEP_MS);
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const step = checkoutSteps[activeIndex];
  if (!step) throw new Error(`Unknown checkout step at index ${activeIndex}`);

  function onKeyDown(event: KeyboardEvent<HTMLFieldSetElement>) {
    let delta = 0;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') delta = 1;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') delta = -1;
    if (delta === 0) return;
    event.preventDefault();
    const next = (activeIndex + delta + checkoutSteps.length) % checkoutSteps.length;
    select(next);
    buttonsRef.current[next]?.focus();
  }

  return (
    <div ref={rootRef} className={styles.flow} data-active={step.id} data-checkout-flow>
      <div className={styles.screens}>{children}</div>
      <div className={styles.panel}>
        <fieldset className={styles.steps} aria-label="Checkout steps" onKeyDown={onKeyDown}>
          {checkoutSteps.map((item, index) => (
            <button
              key={item.id}
              ref={(element) => {
                buttonsRef.current[index] = element;
              }}
              type="button"
              aria-pressed={item.id === step.id}
              onClick={() => select(index)}
              className={styles.stepButton}
            >
              {item.label}
            </button>
          ))}
        </fieldset>
        {/* Every text shares one grid cell, so the panel keeps its height as steps change. */}
        <div className={styles.texts} aria-live={playing ? 'off' : 'polite'}>
          {checkoutSteps.map((item, index) => (
            <p key={item.id} className={styles.text} data-current={index === activeIndex}>
              {item.text}
            </p>
          ))}
        </div>
        <div className="mt-5">
          <AutoplayButton playing={playing} onToggle={toggle} />
        </div>
      </div>
    </div>
  );
}
