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

/* ---------- hero name: out of focus as it scrolls up past the middle of the screen ---------- */
const hname = $('.hname');
if (hname) {
  const letters = $('.hname__letters', hname) || hname;
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    if (reduced.matches) return;
    const r = letters.getBoundingClientRect(), from = innerHeight * 0.5;
    const p = Math.min(1, Math.max(0, (from - r.top) / (from + r.height * 0.5)));
    hname.style.setProperty('--defocus', (p * p).toFixed(3));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
}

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
  // the hero squares say which letter the cursor is over
  story.addEventListener('senvais:part', (e) => { const k = (e as CustomEvent<string | null>).detail; if (k) { stop(); set(k); } else if (userTook) set(null); });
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
   Motion layer: opening, rotating headline word, hero grid, cursor, tilt card,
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

/* ---------- hero grid: big squares, lined up with the seven letters of the name.
   The square under the cursor lights up with a slowly moving orange gradient
   (dark behind the orange serif word, so it stays readable). The squares stop
   above the name, whose letters carry the same waves; pointing at a column
   highlights that idea in the name. ---------- */
const field = $<HTMLCanvasElement>('[data-field]');
if (field) {
  const ctx = field.getContext('2d')!;
  const hero = field.parentElement!;
  const anchor = $('.hname__letters', hero);
  const storyEl = $('[data-story]', hero);
  const keys: string[] = JSON.parse(field.dataset.keys || '[]');
  // Behind the orange serif word (and the small line under it, which inverts its colour,
  // see .hero__eyebrow) squares turn dark instead of orange, or pale where they would
  // also sit under other black text.
  const pick = (sel: string) => Array.from(hero.querySelectorAll<HTMLElement>(sel));
  const darkOn = pick('.hero__title .serif, .hero__eyebrow');
  const keepClear = pick('.hero__title .w:not(:has(.serif)), .hero__aside > *');
  const wave = document.createElement('canvas');
  const wctx = wave.getContext('2d')!;
  const WS = 6; // the gradient is drawn small and scaled up: it is soft anyway
  let w = 0, h = 0, dpr = 1, cell = 100, span = 1, left = 0, top = 0, jmin = 0, imin = 0, cols = 0, rows = 0;
  let stopRow = -1, stopY = 0; // the grid fades out just above the name: no lines behind the letters
  let pinned = -1; // one square near the top right stays lit
  const allText = pick('.hero__title .w, .hero__eyebrow, .hero__aside > *');
  let heat = new Float32Array(0), want = new Float32Array(0);
  let line = 'rgba(15,15,14,0.09)', ink = '#0d0d0c', pale = '#e4e1d9';
  let dark = new Uint8Array(0);
  let raf = 0, running = false, last = 0, visible = false;
  let px = -1, py = -1, hot = -1, lastMove = 0, lastCol = -2, nextBlink = 0;

  const readColors = () => {
    const cs = getComputedStyle(root);
    line = root.dataset.theme === 'dark' ? 'rgba(237,236,232,0.1)' : 'rgba(15,15,14,0.09)';
    ink = cs.getPropertyValue('--ink').trim() || ink;
    pale = root.dataset.theme === 'dark' ? '#2c2b28' : '#e4e1d9';
  };
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = hero.clientWidth; h = hero.clientHeight;
    const hb = hero.getBoundingClientRect();
    const ab = anchor?.getBoundingClientRect();
    const width = ab ? ab.width : w;
    span = w < 600 ? 2 : 1; // phones: one square covers two letters, so squares stay big
    cell = (width / 7) * span;
    left = ab ? ab.left - hb.left : 0;
    top = ab ? ab.bottom - hb.top : h; // a line runs along the foot of the letters
    jmin = -Math.ceil(left / cell); imin = -Math.ceil(top / cell);
    stopRow = ab ? Math.floor((ab.top - hb.top + 2 - top) / cell) : -1; stopY = top + stopRow * cell;
    cols = Math.ceil((w - left) / cell) - jmin; rows = Math.ceil((h - top) / cell) - imin;
    heat = new Float32Array(cols * rows); want = new Float32Array(cols * rows); dark = new Uint8Array(cols * rows);
    const rects = (els: HTMLElement[]) => els.map((el) => el.getBoundingClientRect());
    const on = rects(darkOn), clear = rects(keepClear);
    for (let n = 0; n < dark.length; n++) {
      const x = left + ((n % cols) + jmin) * cell + hb.left, y = top + (((n / cols) | 0) + imin) * cell + hb.top; // in viewport coordinates, like the rects
      const hits = (r: DOMRect) => Math.min(x + cell, r.right) - Math.max(x, r.left) > 2 && Math.min(y + cell, r.bottom) - Math.max(y, r.top) > 2;
      if (on.some(hits)) dark[n] = clear.some(hits) ? 2 : 1;
    }
    // the lit square: in the next-to-last column of the name, on the highest row clear of the header and of all text
    pinned = -1;
    const texts = rects(allText), pc = Math.floor(5 / span) + 1 - jmin;
    for (let r = 0; r < rows && r + imin < stopRow - 1; r++) {
      const n = r * cols + pc, x = left + (pc + jmin) * cell + hb.left, y = top + (r + imin) * cell + hb.top;
      if (pc >= cols || y - hb.top < 56) continue;
      if (texts.some((q) => Math.min(x + cell, q.right) - Math.max(x, q.left) > 2 && Math.min(y + cell, q.bottom) - Math.max(y, q.top) > 2)) continue;
      pinned = n; dark[n] = 0; break;
    }
    field.width = Math.round(w * dpr); field.height = Math.round(h * dpr);
    wave.width = Math.ceil(w / WS); wave.height = Math.ceil(h / WS);
    hot = -1;
    draw(performance.now(), 0);
  };
  const cellAt = (x: number, y: number) => {
    const c = Math.floor((x - left) / cell) - jmin, r = Math.floor((y - top) / cell) - imin;
    // nothing lights from the row of letters down: the letters have their own waves
    return c >= 0 && c < cols && r >= 0 && r + imin < stopRow ? r * cols + c : -1;
  };
  const letterCol = (x: number) => { const j = Math.floor((x - left) / cell) * span; return x >= left && j >= 0 && j < 7 ? j : -1; };

  function drawWave(t: number) {
    const W = wave.width, H = wave.height;
    const g = wctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#ff4d00'); g.addColorStop(0.5, '#f66f00'); g.addColorStop(1, '#ffa21a');
    wctx.fillStyle = g; wctx.fillRect(0, 0, W, H);
    const s = reduced.matches ? 0 : t * 0.00035;
    for (let k = 0; k < 14; k++) {
      const base = ((k / 13) * 1.5 - 0.25) * H;
      wctx.beginPath(); wctx.moveTo(0, H);
      for (let x = 0; x <= W; x += W / 30) {
        const u = x / W;
        wctx.lineTo(x, base - u * H * 0.45 + Math.sin(u * 3.2 + s + k * 0.7) * H * 0.07);
      }
      wctx.lineTo(W, H); wctx.closePath();
      wctx.fillStyle = k % 2 ? 'rgba(255,72,0,0.16)' : 'rgba(255,170,40,0.14)';
      wctx.fill();
    }
  }

  function draw(t: number, dt: number) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    let any = false;
    for (let n = 0; n < heat.length; n++) {
      const target = n === hot || n === pinned ? 1 : want[n];
      if (target > heat[n]) heat[n] = Math.min(target, heat[n] + dt * 0.006); // quick to light
      else heat[n] = Math.max(0, heat[n] - dt * 0.0009); // slow to fade
      if (n !== hot) want[n] = Math.max(0, want[n] - dt * 0.0012);
      if (heat[n] > 0.001) any = true;
    }
    if (any) {
      drawWave(t);
      ctx.imageSmoothingEnabled = true;
      for (let n = 0; n < heat.length; n++) {
        const e = heat[n]; if (e <= 0.001) continue;
        const a = e * e * (3 - 2 * e);
        const c = n % cols, r = (n / cols) | 0;
        const x = left + (c + jmin) * cell, y = top + (r + imin) * cell;
        const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(w, x + cell), y1 = Math.min(h, y + cell);
        if (x1 <= x0 || y1 <= y0) continue;
        ctx.globalAlpha = a;
        if (dark[n]) { ctx.fillStyle = dark[n] === 1 ? ink : pale; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
        else ctx.drawImage(wave, x0 / WS, y0 / WS, (x1 - x0) / WS, (y1 - y0) / WS, x0, y0, x1 - x0, y1 - y0);
      }
      ctx.globalAlpha = 1;
    }
    // grid lines on top, fading out over the last row above the name
    const fade = ctx.createLinearGradient(0, stopY - cell * 1.1, 0, stopY);
    fade.addColorStop(0, line); fade.addColorStop(1, line.replace(/[\d.]+\)$/, '0)'));
    ctx.strokeStyle = fade; ctx.lineWidth = 1; ctx.beginPath();
    for (let c = 0; c <= cols; c++) { const x = Math.round(left + (c + jmin) * cell) + 0.5; if (x > 0 && x < w) { ctx.moveTo(x, 0); ctx.lineTo(x, stopY); } }
    for (let r = 0; r <= rows; r++) { const y = Math.round(top + (r + imin) * cell) + 0.5; if (y > 0 && y < h && y <= stopY + 1) { ctx.moveTo(0, y); ctx.lineTo(w, y); } }
    ctx.stroke();
    return any;
  }

  const loop = (t: number) => {
    const dt = last ? Math.min(64, t - last) : 16; last = t;
    // nobody pointing (phones, or a still mouse): a square lights up now and then
    if (!reduced.matches && t - lastMove > 2500 && t > nextBlink) {
      const n = (Math.random() * Math.max(0, stopRow - imin) * cols) | 0; if (n < want.length) want[n] = 0.85; nextBlink = t + 650 + Math.random() * 700;
    }
    const any = draw(t, dt);
    if (running && (any || !reduced.matches)) raf = requestAnimationFrame(loop); else { running = false; last = 0; }
  };
  const play = () => { if (running || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(loop); };
  const pause = () => { running = false; last = 0; cancelAnimationFrame(raf); };

  const tell = (key: string | null) => storyEl?.dispatchEvent(new CustomEvent('senvais:part', { detail: key }));
  const point = (x: number, y: number, onBars: boolean) => {
    // light every square between the last point and this one, so fast moves leave no gaps
    if (px >= 0) {
      const steps = Math.ceil(Math.hypot(x - px, y - py) / (cell / 3));
      for (let s = 1; s < steps; s++) { const n = cellAt(px + ((x - px) * s) / steps, py + ((y - py) * s) / steps); if (n >= 0) want[n] = 1; }
    }
    px = x; py = y; lastMove = performance.now();
    const n = cellAt(x, y);
    if (hot >= 0 && hot !== n) want[hot] = 1;
    hot = n;
    const lc = letterCol(x);
    if (!onBars && lc !== lastCol) { lastCol = lc; tell(lc >= 0 ? keys[lc] : null); }
    play();
  };
  const leave = () => { if (hot >= 0) want[hot] = 1; hot = -1; px = py = -1; if (lastCol !== -2) { lastCol = -2; tell(null); } };
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const b = hero.getBoundingClientRect();
    point(e.clientX - b.left, e.clientY - b.top, !!(e.target as Element).closest?.('.hname__bars'));
  }, { passive: true });
  hero.addEventListener('pointerleave', leave);
  const touch = (e: TouchEvent) => {
    const b = hero.getBoundingClientRect(), p = e.touches[0]; if (!p) return;
    const n = cellAt(p.clientX - b.left, p.clientY - b.top); if (n >= 0) { want[n] = 1; lastMove = performance.now(); play(); }
  };
  hero.addEventListener('touchstart', touch, { passive: true });
  hero.addEventListener('touchmove', touch, { passive: true });

  readColors(); size();
  new ResizeObserver(size).observe(hero);
  document.fonts?.ready.then(size);
  new MutationObserver(() => { readColors(); if (!running) draw(performance.now(), 0); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  window.setTimeout(() => {
    field.classList.add('is-on'); size(); // the hero text has settled by now
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : pause(); }).observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  }, introMs + 300);
}

/* ---------- cursor: a small dot that grows over links (mouse and trackpad only) ---------- */
const cursor = $('[data-cursor]');
if (cursor && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  root.classList.add('has-cursor');
  const linkSel = 'a, button, [role="button"], label, summary, [data-cursor-link]';
  const textSel = 'input, textarea, select, [contenteditable]';
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    cursor.style.setProperty('--cx', `${e.clientX}px`); cursor.style.setProperty('--cy', `${e.clientY}px`);
    cursor.classList.add('is-on');
    const el = e.target as Element;
    cursor.classList.toggle('is-text', !!el.closest?.(textSel));
    cursor.classList.toggle('is-link', !el.closest?.(textSel) && !!el.closest?.(linkSel));
  }, { passive: true });
  addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
  addEventListener('blur', () => cursor.classList.remove('is-on'));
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
  // the name starts above the frame and lands where the caption's (hidden) name sits
  const head = $<HTMLElement>('.zoom__head', zoom), title = $<HTMLElement>('.zoom__cap strong', zoom);
  const sticky = $<HTMLElement>('.zoom__sticky', zoom), frame = $<HTMLElement>('.zoom__frame', zoom);
  const headName = head?.lastElementChild as HTMLElement | null;
  if (head && title) zoom.classList.add('has-head');
  const placeHead = () => {
    if (!head || !title || !sticky || !frame || !headName) return;
    head.style.fontSize = getComputedStyle(title).fontSize;
    const sb = sticky.getBoundingClientRect(), fb = frame.getBoundingClientRect(), tb = title.getBoundingClientRect();
    const nb = headName.getBoundingClientRect(), hb = head.getBoundingClientRect();
    const k = Math.max(0, cur);
    const e = k * k * (3 - 2 * k);
    const sx = fb.left - sb.left, sy = fb.top - sb.top - (hb.height) - 18; // above the frame's top-left corner
    const ex = tb.left - sb.left, ey = tb.top - sb.top - (nb.top - hb.top); // name on the caption's name
    head.style.transform = `translate3d(${(sx + (ex - sx) * e).toFixed(1)}px, ${(sy + (ey - sy) * e).toFixed(1)}px, 0)`;
    head.style.setProperty('--t', Math.min(1, Math.max(0, (e - 0.72) / 0.16)).toFixed(3)); // turns light once it reaches the dark foot of the frame
  };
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
    placeHead();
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

/* ---------- screen recordings: still for reduced motion, paused when off screen ---------- */
const vids = $$<HTMLVideoElement>('video[data-autoplay]');
if (reduced.matches) vids.forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });
else if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target as HTMLVideoElement; if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }));
  vids.forEach((v) => io.observe(v));
}
