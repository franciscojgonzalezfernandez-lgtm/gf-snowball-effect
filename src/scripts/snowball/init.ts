import type { Tier } from './scene';

/** Progress of the sphere while the hero is on screen; the story section takes it to 1. */
const HERO_PROGRESS = 0.62;

/**
 * True only with a hardware GPU. Software rendering (no GPU: old devices, VMs, Lighthouse and
 * PageSpeed Insights) blocks the main thread for seconds compiling the shaders, so the sphere is
 * skipped there and the static glow stays. Automated browsers (navigator.webdriver, i.e. the E2E
 * suite) keep it so the scene stays covered by tests.
 */
function supportsWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const opts: WebGLContextAttributes = navigator.webdriver ? {} : { failIfMajorPerformanceCaveat: true };
    return !!(c.getContext('webgl2', opts) ?? c.getContext('webgl', opts));
  } catch {
    return false;
  }
}

function detectTier(): Tier {
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const small = window.matchMedia('(max-width: 767px)').matches;
  return saveData || cores <= 4 || memory <= 2 || small ? 'low' : 'high';
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * Scroll choreography for one sphere card, from its step entering the viewport (0)
 * to leaving it (1): it emerges from the core, holds while the step is centred,
 * then dissolves outwards as the next card emerges.
 */
function scrubCard(card: HTMLElement, p: number) {
  const enter = smooth(0.16, 0.42, p);
  const exit = smooth(0.58, 0.84, p);
  const opacity = enter * (1 - exit);
  const blur = (1 - enter) * 12 + exit * 10;
  card.style.opacity = opacity.toFixed(3);
  card.style.visibility = opacity < 0.005 ? 'hidden' : 'visible';
  card.style.transform = `translate3d(0, ${((1 - enter) * 14 - exit * 14).toFixed(1)}px, 0) scale(${(0.45 + 0.55 * enter + 0.14 * exit).toFixed(3)})`;
  card.style.filter = blur < 0.2 ? 'none' : `blur(${blur.toFixed(1)}px)`;
  // Replays the card's own micro-animation every time it comes into focus.
  if (opacity > 0.6) card.dataset.on = '';
  else if (opacity < 0.05) delete card.dataset.on;
}

/** Gap (px) between the card stack and story text at which the stack starts to fade out. */
const TEXT_CLEARANCE = 32;

/**
 * The card layer sits above the text (so it covers receded steps), which means it must
 * never sit over text that is being read. Wherever the layout puts them (phones stack the
 * card above the text, tablets can be tight), the whole stack fades out as any heading or
 * paragraph comes within TEXT_CLEARANCE of it, and back in once the text has passed.
 */
function guardText(stage: HTMLElement, visuals: HTMLElement, cards: HTMLElement[]) {
  const texts = [...stage.querySelectorAll<HTMLElement>('section :is(h1, h2, h3, p:not(.sr-only), a)')];
  let queued = false;
  const update = () => {
    queued = false;
    // Measure the cards as drawn: they scale past the stack box while dissolving.
    const shown = cards.filter((c) => c.style.visibility !== 'hidden' && getComputedStyle(c).opacity !== '0');
    if (!shown.length) return;
    const rects = shown.map((c) => c.getBoundingClientRect());
    const band = {
      top: Math.min(...rects.map((r) => r.top)),
      bottom: Math.max(...rects.map((r) => r.bottom)),
      left: Math.min(...rects.map((r) => r.left)),
      right: Math.max(...rects.map((r) => r.right)),
    };
    let gap = Infinity;
    for (const el of texts) {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) continue;
      if (r.right <= band.left || r.left >= band.right) continue;
      // Negative when the text overlaps the stack vertically.
      gap = Math.min(gap, Math.max(band.top - r.bottom, r.top - band.bottom));
    }
    const o = smooth(0, TEXT_CLEARANCE, gap);
    visuals.style.opacity = o >= 1 ? '' : o.toFixed(3);
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
  return update;
}

function whenIdle(cb: () => void) {
  const run = () => ('requestIdleCallback' in window ? requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 200));
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run, { once: true });
}

/**
 * Boots the hero after the page has loaded (keeps LCP on the HTML headline):
 * lazy-loads Three.js + GSAP, wires scroll progress and pointer parallax.
 */
export function initSnowball() {
  const stage = document.querySelector<HTMLElement>('[data-snowball]');
  const canvas = stage?.querySelector<HTMLCanvasElement>('[data-snowball-canvas]');
  if (!stage || !canvas) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const steps = [...stage.querySelectorAll<HTMLElement>('[data-story-step]')];
  const visuals = stage.querySelector<HTMLElement>('[data-story-visuals]');
  const cards = [...stage.querySelectorAll<HTMLElement>('[data-story-visual]')];

  // Story steps: highlight the one in view. Works without WebGL too.
  // With reduced motion the matching sphere card is simply swapped in, no scrub.
  if (!reducedMotion) stage.dataset.motion = 'on';
  const guard = visuals ? guardText(stage, visuals, cards) : () => {};
  const stepObserver = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        e.target.toggleAttribute('data-active', e.isIntersecting);
        if (!reducedMotion) return;
        const card = cards[steps.indexOf(e.target as HTMLElement)];
        card?.toggleAttribute('data-current', e.isIntersecting);
        card?.toggleAttribute('data-on', e.isIntersecting);
      }),
    { rootMargin: '-45% 0px -45% 0px' },
  );
  steps.forEach((s) => stepObserver.observe(s));

  const webgl = supportsWebGL();
  if (reducedMotion && !webgl) return;

  whenIdle(async () => {
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
    gsap.registerPlugin(ScrollTrigger);

    if (!reducedMotion) {
      steps.forEach((step, i) => {
        const card = cards[i];
        if (!card) return;
        ScrollTrigger.create({
          trigger: step,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => (scrubCard(card, self.progress), guard()),
          onRefresh: (self) => (scrubCard(card, self.progress), guard()),
        });
      });
      if (visuals) visuals.dataset.ready = '';
    }

    if (!webgl) return;
    const { createSnowball } = await import('./scene');

    const snowball = createSnowball({ canvas, tier: detectTier(), reducedMotion });
    snowball.setProgress(HERO_PROGRESS);
    canvas.dataset.ready = '';
    if (import.meta.env.DEV) (window as unknown as { __snowball: unknown }).__snowball = snowball;

    // Keep the card stack centred on the sphere as it moves and scales.
    if (visuals) {
      let last = { x: -1, y: -1, r: -1 };
      // The static position moves with the viewport: recompute the offsets on the next tick.
      window.addEventListener('resize', () => (last = { x: -1, y: -1, r: -1 }), { passive: true });
      gsap.ticker.add(() => {
        const a = snowball.anchor();
        if (Math.abs(a.x - last.x) + Math.abs(a.y - last.y) + Math.abs(a.r - last.r) < 0.5) return;
        last = a;
        // Offsets from the stack's static CSS position (offsetLeft/Top ignore the transform).
        visuals.style.setProperty('--orb-dx', `${(a.x - visuals.offsetLeft).toFixed(1)}px`);
        visuals.style.setProperty('--orb-dy', `${(a.y - visuals.offsetTop).toFixed(1)}px`);
        visuals.style.setProperty('--orb-r', `${a.r.toFixed(1)}px`);
        guard();
      });
    }

    const story = stage.querySelector<HTMLElement>('[data-story]');
    if (story) {
      ScrollTrigger.create({
        trigger: story,
        start: 'top 80%',
        end: 'bottom 60%',
        onUpdate: (self) => snowball.setProgress(HERO_PROGRESS + (1 - HERO_PROGRESS) * self.progress),
      });
    }

    if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener(
        'pointermove',
        (e) => snowball.setPointer(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5),
        { passive: true },
      );
    }
  });
}
