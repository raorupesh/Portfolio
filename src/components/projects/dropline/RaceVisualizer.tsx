import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { prefersReducedMotion, useInView } from '../../../hooks/autoplay';
import styles from './RaceVisualizer.module.css';

const REQUESTS = 1000;
const UNITS = 10;
const TAU = Math.PI * 2;
const IDLE_ELAPSED = -1;
const FINAL_COUNTS: Counts = { accepted: UNITS, rejected: REQUESTS - UNITS, oversold: 0 };

type Phase = 'idle' | 'running' | 'done';

interface Palette {
  accent: string;
  critical: string;
  line: string;
  lineStrong: string;
  surface: string;
}

interface Slot {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

interface Layout {
  w: number;
  h: number;
  boxX: number;
  boxY: number;
  boxW: number;
  boxH: number;
  slots: Slot[];
}

interface Particle {
  accepted: boolean;
  sx: number;
  sy: number;
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  delay: number;
  dur: number;
  vx: number;
  vy: number;
  bounce: number;
  radius: number;
}

interface Counts {
  accepted: number;
  rejected: number;
  oversold: number;
}

interface Arrivals {
  accepted: number;
  rejected: number;
}

interface Dot {
  x: number;
  y: number;
  r: number;
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function easeInQuad(u: number) {
  return u * u;
}

function easeOutQuart(u: number) {
  const inv = 1 - u;
  return 1 - inv * inv * inv * inv;
}

function mulberry32(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function readPalette(host: HTMLElement): Palette {
  const probe = document.createElement('span');
  host.appendChild(probe);
  const resolve = (token: string) => {
    probe.style.color = `var(--${token})`;
    const value = getComputedStyle(probe).color;
    if (!value) throw new Error(`Could not resolve --${token}`);
    return value;
  };
  const palette: Palette = {
    accent: resolve('accent'),
    critical: resolve('critical'),
    line: resolve('line'),
    lineStrong: resolve('line-strong'),
    surface: resolve('surface'),
  };
  probe.remove();
  return palette;
}

function makeLayout(w: number, h: number): Layout {
  const margin = 14;
  const boxW = Math.max(100, Math.min(w * 0.36, 176));
  const boxH = Math.min(h - margin * 2, 240);
  const boxX = w - margin - boxW;
  const boxY = (h - boxH) / 2;
  const inset = 9;
  const gap = 6;
  const cols = 2;
  const rows = 5;
  const slotW = (boxW - inset * 2 - gap * (cols - 1)) / cols;
  const slotH = (boxH - inset * 2 - gap * (rows - 1)) / rows;
  const slots: Slot[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = boxX + inset + col * (slotW + gap);
      const y = boxY + inset + row * (slotH + gap);
      slots.push({ x, y, w: slotW, h: slotH, cx: x + slotW / 2, cy: y + slotH / 2 });
    }
  }
  return { w, h, boxX, boxY, boxW, boxH, slots };
}

function buildParticles(layout: Layout): Particle[] {
  const rng = mulberry32(20261227);
  const { w, h, boxX, boxY, boxH, slots } = layout;
  const centerY = h * 0.5;
  const particles: Particle[] = [];

  for (let index = 0; index < REQUESTS; index++) {
    const accepted = index < UNITS;
    const sx = 16 + rng() * Math.max(boxX - 36, 40);
    const sy = Math.min(h - 12, Math.max(12, centerY + (rng() + rng() + rng() - 1.5) * h * 0.3));
    let tx: number;
    let ty: number;
    let delay: number;
    let dur: number;
    let bounce = 0;
    let vx = 0;
    let vy = 0;
    let radius: number;

    if (accepted) {
      const slot = slots[index];
      if (!slot) throw new Error(`Missing inventory slot ${index}`);
      tx = slot.cx;
      ty = slot.cy;
      delay = index * 22;
      dur = 520 + rng() * 140;
      radius = 2;
    } else {
      tx = boxX - 2;
      ty = boxY + 20 + rng() * Math.max(boxH - 40, 10);
      delay = 120 + rng() * 1900;
      dur = 470 + rng() * 230;
      bounce = 420 + rng() * 260;
      vx = -(0.06 + rng() * 0.15) * w;
      vy = (rng() - 0.5) * h * 0.36;
      radius = 1.4 + rng() * 0.9;
    }

    const curve = (rng() - 0.5) * h * 0.42;
    const cx = sx + (tx - sx) * (0.45 + rng() * 0.15);
    const cy = Math.min(h - 8, Math.max(8, sy + (ty - sy) * 0.2 + curve));

    particles.push({ accepted, sx, sy, cx, cy, tx, ty, delay, dur, vx, vy, bounce, radius });
  }

  return particles;
}

function computeEnd(particles: Particle[]) {
  let end = 0;
  for (const particle of particles) {
    const finish = particle.delay + particle.dur + (particle.accepted ? 0 : particle.bounce);
    if (finish > end) end = finish;
  }
  return end;
}

function countArrivals(particles: Particle[], elapsed: number): Arrivals {
  let accepted = 0;
  let rejected = 0;
  for (const particle of particles) {
    if (elapsed < particle.delay + particle.dur) continue;
    if (particle.accepted) accepted += 1;
    else rejected += 1;
  }
  return { accepted, rejected };
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function bezierPoint(
  sx: number,
  sy: number,
  cx: number,
  cy: number,
  tx: number,
  ty: number,
  u: number,
): { x: number; y: number } {
  const inv = 1 - u;
  return {
    x: inv * inv * sx + 2 * inv * u * cx + u * u * tx,
    y: inv * inv * sy + 2 * inv * u * cy + u * u * ty,
  };
}

function fillDots(ctx: CanvasRenderingContext2D, dots: Dot[], color: string, alpha: number) {
  if (dots.length === 0) return;
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  for (const dot of dots) {
    ctx.moveTo(dot.x + dot.r, dot.y);
    ctx.arc(dot.x, dot.y, dot.r, 0, TAU);
  }
  ctx.fill();
}

function drawScene(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  particles: Particle[],
  elapsed: number,
  palette: Palette,
) {
  ctx.clearRect(0, 0, layout.w, layout.h);

  // Inventory box with ten slots (2 columns x 5 rows).
  roundedRect(ctx, layout.boxX, layout.boxY, layout.boxW, layout.boxH, 14);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = palette.lineStrong;
  ctx.stroke();

  for (let index = 0; index < UNITS; index++) {
    const particle = particles[index];
    const slot = layout.slots[index];
    if (!particle || !slot) continue;
    const arrive = particle.delay + particle.dur;
    const fill = clamp01((elapsed - arrive) / 220);

    roundedRect(ctx, slot.x, slot.y, slot.w, slot.h, 6);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = palette.line;
    ctx.stroke();

    if (fill > 0) {
      const scale = 0.8 + 0.2 * easeOutQuart(fill);
      const w = slot.w * scale;
      const h = slot.h * scale;
      roundedRect(ctx, slot.cx - w / 2, slot.cy - h / 2, w, h, 6);
      ctx.globalAlpha = fill;
      ctx.fillStyle = palette.accent;
      ctx.fill();
      ctx.strokeStyle = palette.accent;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  const waiting: Dot[] = [];
  const flying: Dot[] = [];
  const buckets: Dot[][] = [[], [], [], [], []];

  for (const particle of particles) {
    const local = elapsed - particle.delay;
    if (local <= 0) {
      waiting.push({ x: particle.sx, y: particle.sy, r: 1.5 });
      continue;
    }
    if (local < particle.dur) {
      const point = bezierPoint(
        particle.sx,
        particle.sy,
        particle.cx,
        particle.cy,
        particle.tx,
        particle.ty,
        easeInQuad(local / particle.dur),
      );
      flying.push({ x: point.x, y: point.y, r: particle.radius });
      continue;
    }
    if (particle.accepted) continue;

    const u = Math.min(1, (local - particle.dur) / particle.bounce);
    const eased = easeOutQuart(u);
    const x = Math.min(layout.w - 4, Math.max(4, particle.tx + particle.vx * eased));
    const y = Math.min(layout.h - 4, Math.max(4, particle.ty + particle.vy * eased));
    const alpha = 1 - 0.82 * u;
    const bucket = Math.min(4, Math.max(0, Math.floor(((alpha - 0.18) / 0.82) * 5)));
    const dots = buckets[bucket];
    if (dots) dots.push({ x, y, r: particle.radius * (1 - 0.35 * u) });
  }

  fillDots(ctx, waiting, palette.accent, 0.24);
  fillDots(ctx, flying, palette.accent, 1);
  for (let bucket = 0; bucket < buckets.length; bucket++) {
    const dots = buckets[bucket];
    if (dots) fillDots(ctx, dots, palette.critical, 0.2 + bucket * 0.2);
  }
  ctx.globalAlpha = 1;
}

export default function RaceVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inView = useInView(canvasRef);
  const startedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const layoutRef = useRef<Layout | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const paletteRef = useRef<Palette | null>(null);
  const elapsedRef = useRef(IDLE_ELAPSED);
  const endRef = useRef(0);
  const lastCountsRef = useRef<Counts>({ accepted: 0, rejected: 0, oversold: 0 });
  const [phase, setPhase] = useState<Phase>('idle');
  const [counts, setCounts] = useState<Counts>({ accepted: 0, rejected: 0, oversold: 0 });
  const [announcement, setAnnouncement] = useState('');

  const drawAt = useCallback((elapsed: number) => {
    const canvas = canvasRef.current;
    const layout = layoutRef.current;
    if (!canvas || !layout) return;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D canvas is not available');
    const host = canvas.parentElement;
    if (!host) throw new Error('Canvas has no host element');
    const palette = paletteRef.current ?? readPalette(host);
    paletteRef.current = palette;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScene(context, layout, particlesRef.current, elapsed, palette);
  }, []);

  const measure = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const host = canvas.parentElement;
    if (!host) throw new Error('Canvas has no host element');
    paletteRef.current = readPalette(host);
    const layout = makeLayout(w, h);
    layoutRef.current = layout;
    const particles = buildParticles(layout);
    particlesRef.current = particles;
    endRef.current = computeEnd(particles);
    drawAt(elapsedRef.current);
  }, [drawAt]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    elapsedRef.current = IDLE_ELAPSED;
    measure();
    const resizeObserver = new ResizeObserver(() => {
      measure();
    });
    resizeObserver.observe(canvas);
    const themeObserver = new MutationObserver(() => {
      const host = canvas.parentElement;
      if (!host) return;
      paletteRef.current = readPalette(host);
      drawAt(elapsedRef.current);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => {
      resizeObserver.disconnect();
      themeObserver.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [drawAt, measure]);

  function play() {
    if (phase === 'running') return;
    startedRef.current = true;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;

    if (prefersReducedMotion()) {
      elapsedRef.current = endRef.current;
      lastCountsRef.current = FINAL_COUNTS;
      setCounts(FINAL_COUNTS);
      setPhase('done');
      setAnnouncement('Motion reduced. Final state: 10 accepted, 990 rejected, 0 oversold.');
      drawAt(endRef.current);
      return;
    }

    elapsedRef.current = 0;
    lastCountsRef.current = { accepted: 0, rejected: 0, oversold: 0 };
    setCounts({ accepted: 0, rejected: 0, oversold: 0 });
    setPhase('running');
    setAnnouncement('Running 1,000 requests for 10 units.');

    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const end = endRef.current;
      if (elapsed >= end) {
        elapsedRef.current = end;
        lastCountsRef.current = FINAL_COUNTS;
        setCounts(FINAL_COUNTS);
        setPhase('done');
        setAnnouncement('Finished: 10 accepted, 990 rejected, 0 oversold.');
        drawAt(end);
        rafRef.current = null;
        return;
      }
      elapsedRef.current = elapsed;
      drawAt(elapsed);
      const next = countArrivals(particlesRef.current, elapsed);
      const last = lastCountsRef.current;
      if (next.accepted !== last.accepted || next.rejected !== last.rejected) {
        const updated: Counts = { ...next, oversold: 0 };
        lastCountsRef.current = updated;
        setCounts(updated);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  // Run once when the reader reaches the demo; the button replays it.
  const autoplay = useEffectEvent(() => {
    if (!startedRef.current && !prefersReducedMotion()) play();
  });
  useEffect(() => {
    if (inView) autoplay();
  }, [inView]);

  const buttonLabel =
    phase === 'idle' ? 'Play the drop' : phase === 'running' ? 'Racing requests…' : 'Replay the drop';

  return (
    <div className={styles.wrap}>
      <div className={styles.stage}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          role="img"
          aria-label="1,000 request dots rush a box of 10 inventory slots. Ten slots fill; the other 990 bounce off as rejected."
        />
      </div>
      <div className={styles.footer}>
        <dl className={styles.counters} aria-label="Race result">
          <div className={styles.counter}>
            <dt>Accepted</dt>
            <dd className={styles.accepted}>{counts.accepted}</dd>
          </div>
          <div className={styles.counter}>
            <dt>Rejected</dt>
            <dd className={styles.rejected}>{counts.rejected}</dd>
          </div>
          <div className={styles.counter}>
            <dt>Oversold</dt>
            <dd className={styles.oversold}>{counts.oversold}</dd>
          </div>
        </dl>
        <button type="button" className={styles.play} onClick={play} disabled={phase === 'running'}>
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
            <path d="M3 1.5 10 6l-7 4.5z" fill="currentColor" />
          </svg>
          {buttonLabel}
        </button>
      </div>
      <p className={styles.note}>
        Illustrates the SQL race test (20/20 rounds passed with 1,000 requests for 10 units each). This is not
        a live run.
      </p>
      <p className={styles.srOnly} role="status" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
