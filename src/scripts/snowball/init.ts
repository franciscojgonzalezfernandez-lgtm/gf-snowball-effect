import type { Tier } from './scene';

/** Progress of the sphere while the hero is on screen; the story section takes it to 1. */
const HERO_PROGRESS = 0.62;

function supportsWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') ?? c.getContext('webgl'));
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

  // Story steps: highlight the one in view. Works without WebGL too.
  if (!reducedMotion) {
    stage.dataset.motion = 'on';
    const stepObserver = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute('data-active', e.isIntersecting)),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    steps.forEach((s) => stepObserver.observe(s));
  }

  if (!supportsWebGL()) return;

  whenIdle(async () => {
    const [{ createSnowball }, { gsap }, { ScrollTrigger }] = await Promise.all([
      import('./scene'),
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]);
    gsap.registerPlugin(ScrollTrigger);

    const snowball = createSnowball({ canvas, tier: detectTier(), reducedMotion });
    snowball.setProgress(HERO_PROGRESS);
    canvas.dataset.ready = '';
    if (import.meta.env.DEV) (window as unknown as { __snowball: unknown }).__snowball = snowball;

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
