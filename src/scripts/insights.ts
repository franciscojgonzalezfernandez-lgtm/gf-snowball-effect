/**
 * Insights behaviour, all progressive enhancement: without JS every article, figure and card
 * is visible, the TOC is a plain list and every topic is listed.
 */
const motionOk = () => window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

/** Fade/slide sections and draw diagrams as they enter the viewport. */
function initReveals() {
  let pending = [...document.querySelectorAll<HTMLElement>('[data-reveal], .insight-diagram')];
  if (!pending.length) return;
  /**
   * Reveal everything whose top has passed 92 % of the viewport, including elements jumped over
   * (TOC links, fast flicks). An IntersectionObserver alone never fires for those.
   */
  const check = () => {
    const line = window.innerHeight * 0.92;
    pending = pending.filter((el) => {
      if (el.getBoundingClientRect().top >= line) return true;
      el.classList.add('is-visible');
      return false;
    });
    if (!pending.length) removeEventListener('scroll', onScroll);
  };
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => ((ticking = false), check()));
  };
  // Elements already on screen at load are shown at once, so the first paint never flashes.
  check();
  document.documentElement.classList.add('reveal-ready');
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
}

/** Thin bar at the top that fills as you read the article body. */
function initProgress() {
  const bar = document.querySelector<HTMLElement>('[data-progress]');
  const body = document.querySelector<HTMLElement>('[data-article-body]');
  if (!bar || !body) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const r = body.getBoundingClientRect();
    const total = r.height - window.innerHeight * 0.6;
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
    bar.style.transform = `scaleX(${p})`;
    bar.parentElement?.setAttribute('aria-valuenow', String(Math.round(p * 100)));
  };
  addEventListener('scroll', () => !ticking && (ticking = requestAnimationFrame(update) > 0), { passive: true });
  addEventListener('resize', update, { passive: true });
  update();
}

/** Highlight the section you are reading in the table of contents. */
function initToc() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc] a[href^="#"]')];
  if (!links.length) return;
  const byId = new Map(links.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const headings = [...byId.keys()].map((id) => document.getElementById(id)).filter((h): h is HTMLElement => !!h);
  const setActive = (id: string) =>
    links.forEach((a) => {
      const on = decodeURIComponent(a.hash.slice(1)) === id;
      a.toggleAttribute('data-active', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  const pick = () => {
    const line = window.innerHeight * 0.3;
    let current = headings[0]?.id;
    for (const h of headings) if (h.getBoundingClientRect().top <= line) current = h.id;
    if (current) setActive(current);
  };
  let ticking = false;
  addEventListener('scroll', () => !ticking && (ticking = requestAnimationFrame(() => ((ticking = false), pick())) > 0), {
    passive: true,
  });
  pick();
  // Close the mobile TOC after jumping to a section.
  links.forEach((a) => a.addEventListener('click', () => a.closest('details')?.removeAttribute('open')));
}

/** Topic chips on the index: filter cards, keep the choice in the URL (?topic=seo). */
function initFilters() {
  const root = document.querySelector<HTMLElement>('[data-insight-filters]');
  if (!root) return;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('button[data-category]')];
  const cards = [...document.querySelectorAll<HTMLElement>('[data-post][data-category]')];
  const empty = document.querySelector<HTMLElement>('[data-insight-empty]');
  root.hidden = false;

  const apply = (category: string) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.category === category)));
    let shown = 0;
    cards.forEach((c) => {
      const show = category === 'all' || c.dataset.category === category;
      c.hidden = !show;
      if (show) shown++;
    });
    if (empty) empty.hidden = shown > 0;
  };
  const select = (category: string) => {
    const url = new URL(location.href);
    if (category === 'all') url.searchParams.delete('topic');
    else url.searchParams.set('topic', category);
    history.replaceState(null, '', url);
    const vt = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition;
    if (vt && motionOk()) vt.call(document, () => apply(category));
    else apply(category);
  };
  buttons.forEach((b) => b.addEventListener('click', () => select(b.dataset.category!)));
  const initial = new URL(location.href).searchParams.get('topic');
  if (initial && buttons.some((b) => b.dataset.category === initial)) apply(initial);
}

/** Soft light that follows the pointer across cards. */
function initGlow() {
  if (!matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll<HTMLElement>('.insight-card').forEach((card) =>
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }),
  );
}

initReveals();
initProgress();
initToc();
initFilters();
initGlow();
