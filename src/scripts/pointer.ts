/**
 * Shared interaction details, loaded on every page.
 * - [data-loop]: gets data-playing while on screen; global.css pauses looping animations otherwise.
 * - [data-spotlight]: exposes the cursor position as --x / --y for a CSS spotlight.
 * - [data-magnetic]: nudges the element toward the cursor.
 * Pointer effects run for fine pointers only and are off under reduced motion.
 * Styles are written through the CSSOM, which the Content-Security-Policy allows.
 */
const loops = document.querySelectorAll<HTMLElement>('[data-loop]');
if (loops.length > 0) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      (entry.target as HTMLElement).toggleAttribute('data-playing', entry.isIntersecting);
    }
  });
  for (const el of loops) observer.observe(el);
}

const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (finePointer.matches && !reducedMotion.matches) {
  for (const el of document.querySelectorAll<HTMLElement>('[data-spotlight]')) {
    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--x', `${event.clientX - rect.left}px`);
      el.style.setProperty('--y', `${event.clientY - rect.top}px`);
    });
  }

  for (const el of document.querySelectorAll<HTMLElement>('[data-magnetic]')) {
    const strength = Number(el.dataset.magnetic || 0.25);
    // Measure the resting centre on entry: measuring while translated would chase the cursor and jitter.
    let centre = { x: 0, y: 0 };
    el.addEventListener('pointerenter', () => {
      const rect = el.getBoundingClientRect();
      centre = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    });
    el.addEventListener('pointermove', (event) => {
      el.style.translate = `${(event.clientX - centre.x) * strength}px ${(event.clientY - centre.y) * strength}px`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.translate = '';
    });
  }
}
