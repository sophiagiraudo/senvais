// All client-side behaviour. Every feature degrades gracefully without JavaScript.
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => el.querySelector<T>(s as string) as T | null;
const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document) => Array.from(el.querySelectorAll<T>(s));
const live = $('[data-live]');
const announce = (msg: string) => { if (live) { live.textContent = ''; requestAnimationFrame(() => (live.textContent = msg)); } };
const lang = root.lang === 'es' ? 'es' : 'en';
const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string | null) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* private mode */ } },
};

/* ---------- theme ---------- */
$$('[data-theme-toggle]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    store.set('senvais-theme', next);
    announce(lang === 'es' ? (next === 'dark' ? 'Modo oscuro' : 'Modo claro') : next === 'dark' ? 'Dark mode' : 'Light mode');
    if (root.hasAttribute('data-blueprint')) measureSpecs();
  }),
);

/* ---------- header state ---------- */
const header = $('[data-header]');
const onScrollHeader = () => header?.classList.toggle('is-scrolled', scrollY > 8);
onScrollHeader();
addEventListener('scroll', onScrollHeader, { passive: true });

/* ---------- mobile menu ---------- */
const menu = $('[data-menu]');
const openBtn = $<HTMLButtonElement>('[data-menu-open]');
const closeBtn = $<HTMLButtonElement>('[data-menu-close]');
function setMenu(open: boolean) {
  if (!menu || !openBtn) return;
  menu.classList.toggle('is-open', open);
  openBtn.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) closeBtn?.focus(); else openBtn.focus();
}
openBtn?.addEventListener('click', () => setMenu(true));
closeBtn?.addEventListener('click', () => setMenu(false));
$$('[data-menu-link]').forEach((a) => a.addEventListener('click', () => { menu?.classList.remove('is-open'); document.body.style.overflow = ''; openBtn?.setAttribute('aria-expanded', 'false'); }));
menu?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
  if (e.key === 'Tab') {
    const f = $$<HTMLElement>('a:not([tabindex="-1"]), button', menu).filter((el) => el.offsetParent !== null);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
matchMedia('(min-width: 1000px)').addEventListener('change', (m) => { if (m.matches && menu?.classList.contains('is-open')) setMenu(false); });

/* ---------- local time in Córdoba ---------- */
const clocks = $$('[data-clock]');
if (clocks.length) {
  const fmt = new Intl.DateTimeFormat(lang === 'es' ? 'es-AR' : 'en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Argentina/Cordoba' });
  const tick = () => clocks.forEach((c) => (c.textContent = fmt.format(new Date())));
  tick();
  setInterval(tick, 20_000);
}

/* ---------- wordmark: fit to width, defocus on scroll ---------- */
const wm = $('[data-wm]');
function fitWordmark() {
  if (!wm) return;
  const box = wm.parentElement!;
  wm.style.fontSize = '100px';
  const cs = getComputedStyle(box);
  const inner = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const ratio = inner / wm.getBoundingClientRect().width;
  wm.style.fontSize = `${Math.floor(100 * ratio * 0.995 * 100) / 100}px`;
}
if (wm) {
  fitWordmark();
  document.fonts?.ready.then(fitWordmark);
  new ResizeObserver(fitWordmark).observe(wm.parentElement!);
  const hero = wm.closest<HTMLElement>('.hero');
  const onScroll = () => {
    if (reduced.matches || !hero) return;
    const p = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.85)));
    hero.style.setProperty('--defocus', (p * p).toFixed(3));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- reveal on scroll (focus-in) ---------- */
const reveals = $$('[data-reveal]');
if ('IntersectionObserver' in window && !reduced.matches) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  reveals.forEach((el) => io.observe(el));
} else reveals.forEach((el) => el.classList.add('is-in'));

/* ---------- name story: SEN · V · AI · IS ---------- */
const story = $('[data-story]');
if (story) {
  const keys = ['sen', 'v', 'ai', 'is'];
  const letters = $$('[data-letter]', story);
  const parts = $$('[data-part]', story);
  let timer: number | undefined;
  let userTook = false;
  const set = (key: string | null) => {
    if (key) story.dataset.active = key; else delete story.dataset.active;
    letters.forEach((l) => l.classList.toggle('is-on', !!key && (l.dataset.letter ?? '').split(' ').includes(key)));
    parts.forEach((p) => p.classList.toggle('is-on', p.dataset.part === key));
  };
  const stop = () => { userTook = true; window.clearInterval(timer); };
  parts.forEach((p) => {
    const k = p.dataset.part!;
    p.addEventListener('mouseenter', () => { stop(); set(k); });
    p.addEventListener('focus', () => { stop(); set(k); });
    p.addEventListener('click', () => { stop(); set(story.dataset.active === k && p.tagName === 'BUTTON' ? null : k); });
  });
  story.addEventListener('mouseleave', () => userTook && set(null));
  story.addEventListener('focusout', (e) => { if (!story.contains(e.relatedTarget as Node)) set(null); });
  if (!reduced.matches && 'IntersectionObserver' in window) {
    let i = 0;
    const io = new IntersectionObserver(([e]) => {
      if (userTook) return;
      window.clearInterval(timer);
      if (e.isIntersecting) { set(keys[i]); timer = window.setInterval(() => { i = (i + 1) % (keys.length + 1); set(keys[i] ?? null); }, 1800); }
      else set(null);
    }, { threshold: 0.45 });
    io.observe(story);
  }
}

/* ---------- work filters ---------- */
const filters = $$<HTMLButtonElement>('[data-filter]');
if (filters.length) {
  const groupsEls = $$('[data-group]');
  const apply = (g: string, push = true) => {
    filters.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === g)));
    groupsEls.forEach((el) => (el.hidden = g !== 'all' && el.dataset.group !== g));
    const visible = $$('[data-group]:not([hidden]) .tile').length;
    announce(`${visible} ${lang === 'es' ? 'proyectos' : 'projects'}`);
    if (push) history.replaceState(null, '', g === 'all' ? location.pathname : `${location.pathname}?show=${g}`);
  };
  filters.forEach((b) => b.addEventListener('click', () => apply(b.dataset.filter!)));
  const initial = new URLSearchParams(location.search).get('show');
  if (initial && filters.some((b) => b.dataset.filter === initial)) apply(initial, false);
}

/* ---------- copy email ---------- */
$$<HTMLButtonElement>('[data-copy]').forEach((b) =>
  b.addEventListener('click', async () => {
    const label = $('[data-copy-label]', b);
    try {
      await navigator.clipboard.writeText(b.dataset.copy!);
      const prev = label?.textContent;
      if (label) label.textContent = b.dataset.copiedLabel ?? 'Copied';
      announce(b.dataset.copiedLabel ?? 'Copied');
      setTimeout(() => label && prev && (label.textContent = prev), 1800);
    } catch { location.href = `mailto:${b.dataset.copy}`; }
  }),
);

/* ---------- case study: active section in table of contents ---------- */
const tocLinks = $$<HTMLAnchorElement>('[data-toc] a');
if (tocLinks.length && 'IntersectionObserver' in window) {
  const map = new Map(tocLinks.map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { tocLinks.forEach((a) => a.classList.remove('is-active')); map.get(e.target.id)?.classList.add('is-active'); }
  }), { rootMargin: '-30% 0px -60% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

/* ==========================================================================
   Blueprint view
   Labels show real computed values (font size, weight, box size), measured live.
   ========================================================================== */
const bpButtons = $$<HTMLButtonElement>('[data-blueprint-toggle]');
const bpX = $('[data-bp-x]'), bpY = $('[data-bp-y]');
const bpVp = $('[data-bp-vp]'), bpLayout = $('[data-bp-layout]'), bpCols = $('[data-bp-cols]'), bpScroll = $('[data-bp-scroll]'), bpPointer = $('[data-bp-pointer]');

function measureSpecs() {
  $$('[data-bp]').forEach((el) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();
    const isText = /^(h1|h2|h3|p|a|span|strong)$/.test(tag) || el.classList.contains('wm');
    const font = `${Math.round(parseFloat(cs.fontSize))}px/${cs.fontWeight}`;
    el.dataset.bpSpec = isText ? `${tag} · ${font} · ${Math.round(r.width)}w` : `${tag} · ${Math.round(r.width)}×${Math.round(r.height)}`;
  });
}
function readout() {
  if (!root.hasAttribute('data-blueprint')) return;
  const w = innerWidth;
  if (bpVp) bpVp.textContent = `${w} × ${innerHeight}`;
  if (bpLayout) bpLayout.textContent = (w < 768 ? bpLayout.dataset.lMobile : w < 1100 ? bpLayout.dataset.lTablet : bpLayout.dataset.lDesktop) ?? '';
  if (bpCols) bpCols.textContent = w < 768 ? '4' : '12';
  const max = document.documentElement.scrollHeight - innerHeight;
  if (bpScroll) bpScroll.textContent = `${max > 0 ? Math.round((scrollY / max) * 100) : 0}%`;
}
function onPointer(e: PointerEvent) {
  if (bpX) bpX.style.setProperty('--py', `${e.clientY}px`);
  if (bpY) bpY.style.setProperty('--px', `${e.clientX}px`);
  if (bpPointer) bpPointer.textContent = `${Math.round(e.clientX)}, ${Math.round(e.clientY + scrollY)}`;
}
let resizeT: number | undefined;
const onResize = () => { window.clearTimeout(resizeT); resizeT = window.setTimeout(() => { measureSpecs(); readout(); }, 120); };
function setBlueprint(on: boolean, say = true) {
  root.toggleAttribute('data-blueprint', on);
  bpButtons.forEach((b) => b.setAttribute('aria-pressed', String(on)));
  store.set('senvais-blueprint', on ? '1' : null);
  if (on) {
    measureSpecs(); readout();
    addEventListener('pointermove', onPointer, { passive: true });
    addEventListener('scroll', readout, { passive: true });
    addEventListener('resize', onResize);
  } else {
    removeEventListener('pointermove', onPointer);
    removeEventListener('scroll', readout);
    removeEventListener('resize', onResize);
  }
  if (say) announce(lang === 'es' ? (on ? 'Vista de planos activada' : 'Vista de planos desactivada') : on ? 'Blueprint view on' : 'Blueprint view off');
}
bpButtons.forEach((b) => b.addEventListener('click', () => setBlueprint(!root.hasAttribute('data-blueprint'))));
$('[data-blueprint-off]')?.addEventListener('click', () => { setBlueprint(false); bpButtons[0]?.focus(); });
addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if (e.key.toLowerCase() !== 'b' || e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(t.tagName) || t.isContentEditable) return;
  setBlueprint(!root.hasAttribute('data-blueprint'));
});
if (root.hasAttribute('data-blueprint')) {
  setBlueprint(true, false);
  document.fonts?.ready.then(measureSpecs);
}
