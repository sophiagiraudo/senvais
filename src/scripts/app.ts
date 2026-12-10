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
  // A wiped frame is clipped to nothing until it is revealed, and Chrome then never
  // reports it as visible. Watch its parent instead and reveal the frame itself.
  const owner = new Map<Element, Element>();
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    (owner.get(e.target) ?? e.target).classList.add('is-in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  reveals.forEach((el) => {
    const watch = el.matches('[data-reveal="wipe"].frame') && el.parentElement ? el.parentElement : el;
    if (watch !== el) owner.set(watch, el);
    io.observe(watch);
  });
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
    // they found it: the tip has done its job
    store.set('senvais-dock', 'off');
    const tip = $('[data-dock]'); if (tip) tip.hidden = true;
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

/* ==========================================================================
   Motion layer: opening, rotating headline word, dot field, tilt card,
   scrolling page previews and the blueprint tip.
   ========================================================================== */
const introOn = root.classList.contains('intro');
const introMs = introOn ? 1750 : 50;

/* ---------- opening curtain: click or any key skips it ---------- */
if (introOn) {
  const curtain = $('[data-intro]');
  const done = () => root.classList.add('intro-done');
  curtain?.addEventListener('click', done);
  addEventListener('keydown', done, { once: true });
  window.setTimeout(done, 2700);
}

/* ---------- rotating word in the headline ---------- */
const rot = $('[data-rotator]');
if (rot && !reduced.matches) {
  const items = $$('.rot__item', rot);
  const every = 3000;
  rot.style.setProperty('--rot-ms', `${every}ms`);
  let i = 0, timer: number | undefined;
  const step = () => {
    const cur = items[i];
    i = (i + 1) % items.length;
    cur.classList.remove('is-on'); cur.classList.add('is-out');
    window.setTimeout(() => cur.classList.remove('is-out'), 1000);
    items[i].classList.add('is-on');
  };
  const start = () => { if (timer) return; rot.classList.add('is-running'); timer = window.setInterval(step, every); };
  const stop = () => { window.clearInterval(timer); timer = undefined; rot.classList.remove('is-running'); };
  window.setTimeout(() => {
    start();
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(rot);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  }, introMs + 1200);
}

/* ---------- dot field behind the hero: reacts to the pointer, a slow wave passes ---------- */
const field = $<HTMLCanvasElement>('[data-field]');
if (field) {
  const ctx = field.getContext('2d')!;
  const hero = field.parentElement!;
  let w = 0, h = 0, dpr = 1, gap = 26, cols = 0, rows = 0;
  let running = false, raf = 0;
  const target = { x: -9999, y: -9999 }, ptr = { x: -9999, y: -9999 };
  let ink = '#0f0f0e';
  const readColors = () => { ink = getComputedStyle(root).getPropertyValue('--ink').trim(); };
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = hero.clientWidth; h = hero.clientHeight;
    gap = w < 768 ? 22 : 26;
    field.width = Math.round(w * dpr); field.height = Math.round(h * dpr);
    cols = Math.ceil(w / gap) + 1; rows = Math.ceil(h / gap) + 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!running) draw(0);
  };
  const R = 180;
  function draw(t: number) {
    ctx.clearRect(0, 0, w, h);
    ptr.x += (target.x - ptr.x) * 0.12; ptr.y += (target.y - ptr.y) * 0.12;
    const hot: [number, number, number, number][] = [];
    ctx.beginPath();
    ctx.fillStyle = ink; ctx.globalAlpha = 0.16;
    const off = (gap / 2);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let x = c * gap + off - gap / 2, y = r * gap + off - gap / 2;
        let rad = 1.05;
        const wave = reduced.matches ? 0 : Math.sin(x * 0.0045 + y * 0.007 - t * 0.0011);
        if (wave > 0.9) rad += ((wave - 0.9) / 0.1) * 0.9;
        const dx = x - ptr.x, dy = y - ptr.y, d = Math.hypot(dx, dy);
        if (d < R) {
          const f = (1 - d / R) ** 2;
          x += (dx / (d || 1)) * f * 12; y += (dy / (d || 1)) * f * 12;
          hot.push([x, y, rad + f * 2.6, f]);
          continue;
        }
        ctx.moveTo(x + rad, y); ctx.arc(x, y, rad, 0, Math.PI * 2);
      }
    }
    ctx.fill();
    // dots near the pointer only move aside and darken slightly: no colour
    ctx.fillStyle = ink;
    for (const [x, y, , f] of hot) { ctx.globalAlpha = 0.16 + f * 0.22; ctx.beginPath(); ctx.arc(x, y, 1.05 + f * 0.6, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  const loop = (t: number) => { draw(t); raf = requestAnimationFrame(loop); };
  const play = () => { if (running || reduced.matches) return; running = true; raf = requestAnimationFrame(loop); };
  const pause = () => { running = false; cancelAnimationFrame(raf); };
  readColors(); size();
  new ResizeObserver(size).observe(hero);
  new MutationObserver(() => { readColors(); if (!running) draw(0); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  hero.addEventListener('pointermove', (e) => { const b = hero.getBoundingClientRect(); target.x = e.clientX - b.left; target.y = e.clientY - b.top; if (ptr.x < -999) { ptr.x = target.x; ptr.y = target.y; } }, { passive: true });
  hero.addEventListener('pointerleave', () => { target.x = -9999; target.y = -9999; });
  window.setTimeout(() => {
    field.classList.add('is-on');
    new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? play() : pause())).observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  }, introMs + 300);
}

/* ---------- featured card: gentle tilt and light that follow the pointer ---------- */
if (matchMedia('(hover: hover)').matches && !reduced.matches) {
  $$('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const b = card.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
      card.style.setProperty('--ry', `${((px - 0.5) * 7).toFixed(2)}deg`);
      card.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
      card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  });
}

/* ---------- scrolling page previews ---------- */
if ('IntersectionObserver' in window && !reduced.matches) {
  // auto: play while at least a third is on screen, unless paused by hand
  const autos = $$('[data-scroller="auto"]');
  const ioAuto = new IntersectionObserver((entries) => entries.forEach((e) => {
    const el = e.target as HTMLElement;
    if (el.dataset.paused) return;
    el.classList.toggle('is-playing', e.isIntersecting);
  }), { threshold: 0.35 });
  autos.forEach((el) => {
    ioAuto.observe(el);
    const btn = $<HTMLButtonElement>('[data-scroller-toggle]', el);
    const label = btn && $('[data-scroller-label]', btn);
    btn?.addEventListener('click', (ev) => {
      ev.preventDefault();
      const paused = !el.dataset.paused;
      if (paused) { el.dataset.paused = '1'; el.classList.remove('is-playing'); btn.setAttribute('data-paused', ''); }
      else { delete el.dataset.paused; el.classList.add('is-playing'); btn.removeAttribute('data-paused'); }
      if (label) label.textContent = (paused ? btn.dataset.lPlay : btn.dataset.lPause) ?? '';
    });
  });
  // hover previews on touch screens: play while the card crosses the middle of the screen
  if (matchMedia('(hover: none)').matches) {
    const ioMid = new IntersectionObserver((entries) => entries.forEach((e) => (e.target as HTMLElement).classList.toggle('is-playing', e.isIntersecting)), { rootMargin: '-30% 0px -30% 0px' });
    $$('[data-scroller="hover"]').forEach((el) => ioMid.observe(el));
  }
}

/* ---------- blueprint tip ---------- */
const dock = $('[data-dock]');
if (dock && store.get('senvais-dock') !== 'off' && !root.hasAttribute('data-blueprint')) {
  const away = (forever: boolean) => {
    if (forever) store.set('senvais-dock', 'off');
    dock.classList.add('is-away');
    if (forever) window.setTimeout(() => (dock.hidden = true), 700);
  };
  window.setTimeout(() => { dock.hidden = false; dock.classList.add('is-shown'); }, introMs + 1700);
  $('[data-dock-close]', dock)?.addEventListener('click', () => away(true));
  const nearEnd = () => {
    if (store.get('senvais-dock') === 'off') return;
    dock.classList.toggle('is-away', scrollY + innerHeight > document.documentElement.scrollHeight - 220);
  };
  addEventListener('scroll', nearEnd, { passive: true });
}

/* ---------- ISOTHERM frame grows to full screen while scrolling ---------- */
// The frame eases toward the scroll position instead of snapping to it, so it glides.
const zoom = $('[data-zoom]');
if (zoom && !reduced.matches) {
  let raf = 0, cur = -1, target = 0;
  const measure = () => {
    const r = zoom.getBoundingClientRect();
    const span = r.height - innerHeight;
    const p = span > 0 ? Math.min(1, Math.max(0, -r.top / (span * 0.75))) : 1;
    target = p * p * (3 - 2 * p); // smoothstep: slow start, slow finish
  };
  const step = () => {
    raf = 0;
    measure();
    cur = cur < 0 ? target : cur + (target - cur) * 0.09;
    if (Math.abs(target - cur) < 0.0005) cur = target;
    zoom.style.setProperty('--p', cur.toFixed(4));
    if (cur !== target) raf = requestAnimationFrame(step);
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(step); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  step();
}

/* ---------- words light up one by one as the reader scrolls ---------- */
$$('[data-lightup]').forEach((el) => {
  const ws = $$('.lw', el);
  if (reduced.matches) { ws.forEach((w) => w.classList.add('is-lit')); return; }
  let raf = 0, lit = -1;
  const update = () => {
    raf = 0;
    const r = el.getBoundingClientRect();
    const start = innerHeight * 0.85, end = innerHeight * 0.35;
    const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height * 0.6)));
    const n = Math.round(p * ws.length);
    if (n === lit) return;
    lit = n;
    ws.forEach((w, i) => w.classList.toggle('is-lit', i < n));
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
});
