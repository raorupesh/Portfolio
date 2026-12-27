import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, useInView } from '../../../hooks/autoplay';
import styles from './IncidentReplay.module.css';
import {
  at,
  bucketAt,
  formatMinute,
  type Health,
  incident,
  MAX_MINUTE,
  MIN_MINUTE,
  services,
} from './incident';

const STEP_MS = 850;
const DEFAULT_MINUTE = 4;
const ANALYSIS_MINUTE = 8;
const LAST_BUCKET = 19;
const VIEW_W = 300;
const VIEW_H = 42;
const X_PAD = 4;
const X_SPAN = 292;
const Y_BASE = 38;
const Y_SPAN = 34;

const badgeTone: Record<Health, string> = {
  healthy: 'bg-ok text-bg',
  degraded: 'bg-warn text-bg',
  critical: 'bg-critical text-bg',
};

const lineTone: Record<Health, string> = {
  healthy: 'text-ok',
  degraded: 'text-warn',
  critical: 'text-critical',
};

const nodeTone: Record<Health, string> = {
  healthy: 'border-line bg-surface',
  degraded: 'border-warn/60 bg-warn/10',
  critical: 'border-critical/60 bg-critical/10',
};

const dotTone: Record<Health, string> = {
  healthy: 'bg-ok',
  degraded: 'bg-warn',
  critical: 'bg-critical',
};

/** Points for the p99 line up to the selected minute, scaled to the service's own peak. */
function sparklinePoints(values: readonly number[], minute: number): string {
  const upto = minute + 3;
  const max = Math.max(...values);
  const points: [number, number][] = [];
  for (let j = 0; j <= upto; j += 1) {
    points.push([X_PAD + (X_SPAN * j) / LAST_BUCKET, Y_BASE - (Y_SPAN * at(values, j)) / max]);
  }
  if (points.length === 1) {
    // A polyline needs two points; draw the first bucket as a short dash.
    const [x, y] = at(points, 0);
    points.push([x + 6, y]);
  }
  return points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
}

function PlayStateIcon({ playing }: { playing: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {playing ? (
        <>
          <rect x="6.5" y="5.5" width="4" height="13" rx="1" />
          <rect x="13.5" y="5.5" width="4" height="13" rx="1" />
        </>
      ) : (
        <path d="M8 5.5v13l10.5-6.5z" />
      )}
    </svg>
  );
}

function Arrow() {
  return (
    <svg
      width="14"
      height="10"
      viewBox="0 0 14 10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 text-faint"
      aria-hidden="true"
    >
      <path d="M1 5h11M9 2l3 3-3 3" />
    </svg>
  );
}

export default function IncidentReplay() {
  const [minute, setMinute] = useState(DEFAULT_MINUTE);
  const [playing, setPlaying] = useState(false);
  // Plays while in view until the reader uses a control.
  const [autoplay, setAutoplay] = useState(true);
  const begun = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef);

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    if (inView && !begun.current) {
      begun.current = true;
      setMinute(MIN_MINUTE);
    }
    setPlaying(inView);
  }, [autoplay, inView]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setMinute((current) => Math.min(current + 1, MAX_MINUTE));
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (playing && minute >= MAX_MINUTE) setPlaying(false);
  }, [playing, minute]);

  const affected = services.filter((service) => bucketAt(service.health, minute) !== 'healthy').length;

  let summary = 'Baseline: all five services are healthy.';
  if (affected > 0) {
    summary =
      `${affected} of 5 services affected. ` +
      (minute >= ANALYSIS_MINUTE
        ? `Full incident analysis: ${incident.root} ranks first with a score of ${incident.score}.`
        : 'Investigate the first service to change. Move to minute 8 to see the full incident analysis.');
  }

  function handleScrub(event: ChangeEvent<HTMLInputElement>) {
    setAutoplay(false);
    setPlaying(false);
    setMinute(Number(event.target.value));
  }

  function togglePlay() {
    setAutoplay(false);
    if (playing) {
      setPlaying(false);
      return;
    }
    if (minute >= MAX_MINUTE) setMinute(MIN_MINUTE);
    setPlaying(true);
  }

  function reset() {
    setAutoplay(false);
    setPlaying(false);
    setMinute(MIN_MINUTE);
  }

  return (
    <div ref={rootRef} className="grid gap-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="incident-minute" className="label">
              Incident clock
            </label>
            <output htmlFor="incident-minute" className="font-mono text-xl font-medium tabular-nums text-fg">
              {formatMinute(minute)}
            </output>
          </div>
          <input
            id="incident-minute"
            type="range"
            min={MIN_MINUTE}
            max={MAX_MINUTE}
            step={1}
            value={minute}
            onChange={handleScrub}
            aria-valuetext={formatMinute(minute)}
            className="mt-1 h-10 w-full cursor-pointer accent-accent"
          />
          <div
            aria-hidden="true"
            className="grid grid-cols-[3fr_8fr_8fr] px-2 font-mono text-xs tabular-nums text-faint"
          >
            <span className="col-start-1 row-start-1 justify-self-start">{MIN_MINUTE}</span>
            <span className="col-start-1 row-start-1 justify-self-end">0</span>
            <span className="col-start-2 row-start-1 justify-self-end">+8</span>
            <span className="col-start-3 row-start-1 justify-self-end">+{MAX_MINUTE}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-pressed={playing}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-ink transition-colors duration-200 ease-out hover:bg-primary/90 active:bg-primary/80"
          >
            <PlayStateIcon playing={playing} />
            {playing ? 'Pause' : 'Play replay'}
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-10 items-center rounded-full border border-line px-4 text-sm font-medium text-fg transition-colors duration-200 ease-out hover:border-line-strong hover:bg-raised"
          >
            Reset
          </button>
        </div>
      </div>

      <div className={styles.board}>
        <div className="rounded-lg border border-line bg-bg px-4 py-4 md:px-5">
          <div aria-hidden="true" className="flex flex-wrap items-center gap-x-1.5 gap-y-2.5">
            {services.map((service, index) => {
              const health = bucketAt(service.health, minute);
              return (
                <span key={service.name} className="inline-flex items-center gap-1.5">
                  {index > 0 && <Arrow />}
                  <span
                    data-service={service.name}
                    className={`${styles.pill} inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-xs text-fg ${nodeTone[health]}`}
                  >
                    <span className={`size-1.5 rounded-full ${dotTone[health]}`} />
                    {service.name}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        <ul className="mt-5 list-none pl-0 divide-y divide-line border-y border-line">
          {services.map((service) => {
            const health = bucketAt(service.health, minute);
            const latency = bucketAt(service.latency_p99, minute);
            return (
              <li
                key={service.name}
                data-service={service.name}
                className={`${styles.row} mt-0 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 py-3.5 md:grid-cols-[10rem_minmax(0,1fr)_7rem_6rem] md:gap-x-6`}
              >
                <span
                  className={`${styles.rowName} col-start-1 row-start-1 font-mono text-sm font-medium text-fg md:order-1 md:col-start-auto md:row-start-auto`}
                >
                  {service.name}
                </span>
                <span
                  className={`col-start-2 row-start-1 inline-flex items-center gap-1.5 justify-self-end rounded-full px-2.5 py-1 font-mono text-xs font-medium transition-colors duration-300 ease-out motion-reduce:transition-none md:order-4 md:col-start-auto md:row-start-auto ${badgeTone[health]}`}
                >
                  <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
                  {health}
                </span>
                <svg
                  viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  focusable="false"
                  className={`col-start-1 row-start-2 h-11 w-full overflow-visible transition-colors duration-300 ease-out motion-reduce:transition-none md:order-2 md:col-start-auto md:row-start-auto ${lineTone[health]}`}
                >
                  <polyline
                    points={sparklinePoints(service.latency_p99, minute)}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <span className="col-start-2 row-start-2 justify-self-end font-mono text-sm tabular-nums whitespace-nowrap text-fg md:order-3 md:col-start-auto md:row-start-auto md:text-right">
                  {latency.toFixed(1)} ms
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="rounded-lg border border-line bg-raised/60 px-4 py-3.5 md:px-5">
        <p
          role="status"
          aria-live={playing ? 'off' : 'polite'}
          aria-atomic="true"
          className="text-sm text-fg md:text-base"
        >
          {summary}
        </p>
      </div>

      {minute >= ANALYSIS_MINUTE && (
        <section
          aria-label="Root-cause ranking"
          className="rounded-xl border border-accent/40 bg-accent-soft p-5 motion-safe:animate-rise md:p-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div>
              <p className="label text-accent">Root-cause ranking</p>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-fg">{incident.root}</p>
            </div>
            <div className="text-right">
              <p className="label">Score</p>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-fg">{incident.score}</p>
            </div>
          </div>
        </section>
      )}

      <p className="border-t border-line pt-4 text-xs text-faint">
        Recorded synthetic run · Each line shows p99 latency to the selected minute, scaled per service.
        Colors reflect the recorded health classification.
      </p>
    </div>
  );
}
