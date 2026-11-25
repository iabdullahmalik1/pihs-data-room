import { ICONS } from './icons.js';
import { renderBlock, wire, setCtx } from './blocks.js';

/* ------------------------------------------------------------------ helpers */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_L = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const d8 = iso => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d }; };
const fmtDate = iso => { const { y, m, d } = d8(iso); return `${d} ${MONTHS[m - 1]} ${y}`; };
const longDate = iso => { const { y, m, d } = d8(iso); const wd = new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'long' }); return `${wd} ${d} ${MONTHS_L[m - 1]} ${y}`; };
const nf = new Intl.NumberFormat('en-US');
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOPIC_ICON = { revenue: 'trending-up', budget: 'calculator', rent: 'building-2', owner: 'wallet', cash: 'banknote', books: 'book-open', people: 'users', students: 'graduation-cap', governance: 'scale', grievances: 'message-square-warning', corporate: 'shield-check' };
const KIND_ICON = d => d.kind === 'Meeting notes' ? 'presentation' : d.files[0]?.view?.type === 'sheet' ? 'file-spreadsheet' : 'file-text';
const SIDE_NAME = { pihs: 'PIHS', ft: 'Management side', dao: 'Board papers' };
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
const visible = () => true;

/* ------------------------------------------------------------------ state */
const S = { m: null, docs: [], src: [], byId: {}, search: null, searchP: null, side: '', topic: '', q: '', meet: null, vis: {}, papers: [], pById: {}, links: [] };
const PRINT = new URLSearchParams(location.search).get('print');

const HZ = [
  { id: 'agenda', nav: 'Agenda', icon: 'clipboard-list', papers: ['agenda'], h: 'Two sittings: the facts first, then the decisions.' },
  { id: 'meetings', nav: 'Meetings', icon: 'presentation', papers: ['notes-23nov', 'notes-24nov'], h: 'What each side said, recorded by subject.' },
  { id: 'grievances', nav: 'Grievances', icon: 'message-square-warning', papers: ['grievances'], h: 'Every grievance, by subject and by the side that raised it.' },
  { id: 'review', nav: 'Review', icon: 'thumbs-up', papers: ['wellwrong'], h: 'What went well, and what went wrong.' },
  { id: 'organisation', nav: 'Organisation', icon: 'network', papers: ['org'], h: 'Who does what, what is missing, and what the payroll carries.' },
  { id: 'finance', nav: 'Finance', icon: 'line-chart', papers: ['financial'], h: 'The numbers against industry standards, and what the institution is worth.' },
  { id: 'forecasts', nav: 'Forecasts', icon: 'trending-up', papers: ['forecasts'], h: 'FY 2026-27 with increased rent. FY 2027-28 with full rent.' },
  { id: 'keypoints', nav: 'Key points', icon: 'target', papers: ['keypoints'], h: 'Ten findings, each with the proposal that answers it.' },
  { id: 'options', nav: 'Options', icon: 'git-fork', papers: ['options'], h: 'The way forward: options, and the gates between them.' },
  { id: 'documents', nav: 'Documents', icon: 'folder', papers: [], h: 'The source documents and the institution\'s systems.' },
];

const ctx = {
  docTitle: id => S.pById[id]?.short ? (S.pById[id].title) : S.byId[id]?.title || null,
  paperTitle: id => S.pById[id]?.short || null,
  get meetings() { return S.meet.meetings; }, get sides() { return S.meet.sides; }, get themes() { return S.meet.themes; }, print: !!PRINT,
};

/* ------------------------------------------------------------------ boot */
async function boot() {
  const bar = $('#loader .bar i'); const t0 = performance.now();
  if (bar) bar.style.width = '35%';
  try {
    const get = u => fetch(u, { cache: 'no-cache' }).then(r => r.json());
    const [m, mt, vs, pp, ln] = await Promise.all(['data/manifest.json', 'data/meetings.json', 'data/visuals.json', 'data/papers.json', 'data/links.json'].map(get));
    S.m = m; S.meet = mt; S.vis = vs; S.papers = pp.papers; S.links = ln.links;
  } catch (e) { $('#loader .t').textContent = 'The room could not load. Check the connection and reload the page.'; return; }
  S.papers.forEach(p => (S.pById[p.id] = p));
  S.docs = S.m.docs.slice().sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  S.docs.forEach(d => (S.byId[d.id] = d));
  S.src = S.docs.filter(d => d.party !== 'dao');
  setCtx(ctx);
  if (PRINT) return printPaper(PRINT);
  if (bar) bar.style.width = '80%';
  chrome(); renderHero(); renderHorizons(); renderDocuments(); route();
  const wait = Math.max(0, (reduced ? 0 : 1000) - (performance.now() - t0));
  setTimeout(() => { if (bar) bar.style.width = '100%'; setTimeout(() => $('#loader').classList.add('done'), 180); }, wait);
  setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(() => loadSearch()) : loadSearch()), 1500);
}

function loadSearch() {
  if (!S.searchP) S.searchP = fetch('data/search.json').then(r => r.json()).then(rows => (S.search = rows.map(r => ({ ...r, lx: r.x.toLowerCase() }))));
  return S.searchP;
}

/* ------------------------------------------------------------------ print route: one paper, laid out for A4 */
function printPaper(id) {
  const p = S.pById[id]; document.documentElement.classList.add('printing');
  ['#loader', '#nav', '.skip', '#toc', '#dp', '#vw', '#pal', '#scrim'].forEach(q => $(q)?.remove());
  const el = document.createElement('div'); el.id = 'print'; el.className = 'paper-print';
  el.innerHTML = paperHTML(p, true); document.body.prepend(el); $('#main')?.remove();
  wire(el, ctx);
  requestAnimationFrame(() => requestAnimationFrame(() => (window.__ready = true)));
}

function paperHTML(p, print) {
  const pdf = paperPdf(p.id);
  return `<header class="pp-head">
      <div class="pp-band"><img src="assets/brand/pihs-seal-96.png" alt="" width="34" height="34"><div><b>Prime Institute of Health Sciences</b><span>Board papers, November 2026</span></div>
      <div class="pp-by">Prepared by<img src="assets/brand/dao-logo-dark.png" alt="DAO PropTech Consultants" width="120" height="40"></div></div>
      <p class="pp-kind">${esc(p.kind)}, ${esc(fmtDate(p.date))}</p><h1>${esc(p.title)}</h1><p class="lede">${esc(p.lede)}</p>
      ${!print ? `<div class="cta">${pdf ? `<a class="btn sm" href="${pdf}" download>${ic('download')}Download PDF</a>` : ''}<button class="btn sm g" data-copy>${ic('link')}Copy link</button></div>` : ''}
    </header>
    ${p.sections.map((s, i) => `<section class="pp-sec"><h2><span>${i + 1}</span>${esc(s.h)}</h2>${s.blocks.map(b => renderBlock(b, ctx)).join('')}</section>`).join('')}
    ${print ? `<footer class="pp-foot">Points are recorded by subject and attributed by side; no statement is attributed to an individual. Figures are taken from the documents named in each section.</footer>` : ''}`;
}
function paperPdf(id) { const d = S.byId[id]; return d?.files?.[0]?.url ? encodeURI(d.files[0].url) : null; }

/* ------------------------------------------------------------------ chrome: nav, theme, living background, 3D marks */
function chrome() {
  const nav = $('#nav');
  $('#nl').innerHTML = HZ.map(h => `<a href="#${h.id}" data-sec="${h.id}">${esc(h.nav)}</a>`).join('');
  const onScroll = () => nav.classList.toggle('s', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const tb = $('#theme');
  const cur = () => document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const paint = () => { const dark = cur() === 'dark'; tb.innerHTML = ic(dark ? 'sun' : 'moon'); tb.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme'); };
  tb.onclick = () => { const n = cur() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = n; store.set('pihs-theme', n); paint(); };
  paint();
  [$('#searchbtn'), $('#herosearch'), $('#footsearch')].forEach(b => b && (b.onclick = () => openPalette()));
  // contents sheet for small screens
  const menu = $('#menubtn'), sheet = $('#toc');
  sheet.innerHTML = `<div class="toc-in"><div class="toc-h"><b>Contents</b><button class="tb" data-close aria-label="Close contents">${ic('x')}</button></div><ol>${HZ.map((h, i) => `<li><a href="#${h.id}"><span>${i + 1}</span>${ic(h.icon)}${esc(h.nav)}</a></li>`).join('')}</ol></div>`;
  const close = () => { sheet.hidden = true; menu.setAttribute('aria-expanded', 'false'); };
  menu.onclick = () => { sheet.hidden = !sheet.hidden; menu.setAttribute('aria-expanded', String(!sheet.hidden)); };
  sheet.onclick = e => { if (e.target === sheet || e.target.closest('[data-close]') || e.target.closest('a')) close(); };
  $('#built').textContent = `Room updated ${fmtDate(S.m.built.slice(0, 10))}. ${S.papers.length} board papers and ${S.src.length} source documents.`;
  const ci = $('.coin-in');
  for (let z = -6; z <= 6; z += 1) { const r = document.createElement('div'); r.className = 'rim'; r.style.transform = `translateZ(${z}px)`; ci.insertBefore(r, ci.firstChild); }
  const cube = $('.cube-in');
  if (!reduced) $('#top').addEventListener('pointermove', e => {
    const r = e.currentTarget.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    cube.style.transform = `rotateY(${-24 + x * 30}deg) rotateX(${14 - y * 20}deg)`;
  });
  live();
}

function live() {
  const cv = $('#live'), cx2 = cv.getContext('2d');
  let W, H, P = [], on = true, raf;
  const col = () => { const cs = getComputedStyle(document.documentElement); return [cs.getPropertyValue('--pihs').trim(), cs.getPropertyValue('--mt').trim()]; };
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, W * H / 16000));
    P = Array.from({ length: n }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18, a: .12 + Math.random() * .4, k: i % 2 }));
  };
  const draw = () => {
    const [c0, c1] = col(); cx2.clearRect(0, 0, W, H);
    for (const p of P) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
      if (d < 14400) { cx2.globalAlpha = (1 - Math.sqrt(d) / 120) * .12; cx2.strokeStyle = a.k ? c1 : c0; cx2.beginPath(); cx2.moveTo(a.x, a.y); cx2.lineTo(b.x, b.y); cx2.stroke(); }
    }
    for (const p of P) { cx2.globalAlpha = p.a; cx2.fillStyle = p.k ? c1 : c0; cx2.beginPath(); cx2.arc(p.x, p.y, 1.6, 0, 7); cx2.fill(); }
    cx2.globalAlpha = 1; if (on && !reduced) raf = requestAnimationFrame(draw);
  };
  size(); draw();
  new ResizeObserver(() => { size(); if (reduced) draw(); }).observe(cv);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on && !reduced) draw(); }).observe(cv);
}

/* ------------------------------------------------------------------ hero index */
function renderHero() {
  const lead = { agenda: '6 + 6 items over two sittings', meetings: '23 Nov with the PIHS side; 24 Nov management side', grievances: `${S.meet.meetings.reduce((a, m) => a + m.grievances.length, 0)} grievances from three sides`, review: (w => `${w.a.items.length} things that worked, ${w.b.items.length} that did not`)(S.pById.wellwrong.sections[0].blocks[0]), organisation: '98 staff; 7 roles missing', finance: 'Rs 92.6M surplus, Rs 1.39M cash', forecasts: 'Three outcomes, two rent steps', keypoints: '10 findings with proposals', options: '7 options, 6 decision gates', documents: `${S.src.length} source documents and system links` };
  $('#hzindex').innerHTML = HZ.map((h, i) => `<a class="hzc" href="#${h.id}"><span class="hn">${i + 1}</span>${ic(h.icon)}<b>${esc(h.nav)}</b><span>${esc(lead[h.id] || '')}</span></a>`).join('');
}

/* ------------------------------------------------------------------ horizons */
function renderHorizons() {
  const host = $('#horizons');
  host.innerHTML = HZ.filter(h => h.id !== 'documents').map((h, i) => {
    const ps = h.papers.map(id => S.pById[id]);
    const p0 = ps[0];
    return `<section class="hz ${i % 2 ? 'alt' : ''}" id="${h.id}" aria-labelledby="${h.id}-h">
      <div class="in wide"><header class="hzh"><p class="hzk"><span class="hzn">${i + 1}</span><span class="hzl">${ic(h.icon)}${esc(h.nav)}</span></p><h2 class="h" id="${h.id}-h">${esc(h.h)}</h2><p class="lede">${esc(ps.length > 1 ? 'Two formal records. The meeting with the PIHS side on 23 November, and the management-side working session on 24 November, at which the PIHS side was not present.' : p0.lede)}</p>
      ${ps.length > 1 ? `<div class="seg" data-pick role="tablist" aria-label="Meeting">${ps.map((p, k) => `<button data-p="${p.id}" aria-pressed="${k === 0}">${esc(p.short)}</button>`).join('')}</div>` : ''}
      <div class="hza" data-acts></div></header><div class="hzb" data-body></div></div></section>`;
  }).join('');
  HZ.filter(h => h.id !== 'documents').forEach(h => {
    const sec = document.getElementById(h.id);
    const show = pid => {
      const p = S.pById[pid]; const pdf = paperPdf(pid);
      $('[data-acts]', sec).innerHTML = `<a class="btn sm" href="#/p/${pid}">${ic('file-text')}Open as a document</a>${pdf ? `<a class="btn sm g" href="${pdf}" download>${ic('download')}PDF</a>` : ''}`;
      const body = $('[data-body]', sec);
      const tabs = p.sections.length > 3;
      body.innerHTML = tabs
        ? `<div class="stabs" role="tablist" aria-label="Sections">${p.sections.map((s, k) => `<button role="tab" data-s="${k}" aria-selected="${k === 0}">${esc(s.h)}</button>`).join('')}</div><div data-sec-body></div>`
        : p.sections.map(s => `<div class="hzs"><h3>${esc(s.h)}</h3>${s.blocks.map(b => renderBlock(b, ctx)).join('')}</div>`).join('');
      if (tabs) {
        const paintS = k => { $('[data-sec-body]', body).innerHTML = `<div class="hzs">${p.sections[k].blocks.map(b => renderBlock(b, ctx)).join('')}</div>`; wire(body, ctx); $$('.stabs button', body).forEach(b => b.setAttribute('aria-selected', String(+b.dataset.s === k))); };
        $$('.stabs button', body).forEach(b => b.onclick = () => paintS(+b.dataset.s)); paintS(0);
      } else wire(body, ctx);
    };
    const pick = $('[data-pick]', sec);
    if (pick) $$('button', pick).forEach(b => b.onclick = () => { $$('button', pick).forEach(x => x.setAttribute('aria-pressed', String(x === b))); show(b.dataset.p); });
    show(h.papers[0]);
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('#nl a').forEach(a => a.classList.toggle('on', a.dataset.sec === e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
  HZ.forEach(h => { const el = document.getElementById(h.id); el && io.observe(el); });
}

/* ------------------------------------------------------------------ documents horizon */
const sideOk = d => !S.side || d.party === S.side;
function renderDocuments() {
  $$('.sidepick button').forEach(b => b.onclick = () => { S.side = b.dataset.side; $$('.sidepick button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.side === S.side))); renderTimeline(); renderDocs(); });
  renderTimeline(); renderChips(); renderDocs(); renderLinks();
  let t; $('#dq').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { S.q = e.target.value.trim(); renderDocs(); }, 140); });
}
const EVENTS = [
  { date: '2026-11-26', t: 'Board sitting 1', s: 'The facts: work delivered, accounts, budget, rent, grievances.' },
  { date: '2026-11-28', t: 'Board sitting 2', s: 'The decisions: organisation, forecasts, options and gates.' },
];
function renderTimeline() {
  const docs = S.src.filter(sideOk);
  const items = [...docs.map(d => ({ d, date: d.date })), ...EVENTS.map(e => ({ e, date: e.date }))].sort((a, b) => a.date.localeCompare(b.date) || (a.e ? 1 : -1));
  let lastMo = ''; const tl = $('#tl');
  tl.innerHTML = items.map((it, i) => {
    const { y, m, d } = d8(it.date); const mo = `${y}-${m}`; const newMo = mo !== lastMo; lastMo = mo;
    const label = `<span class="mo">${newMo ? `<b>${MONTHS[m - 1]} ${y}</b> ` : ''}${d} ${MONTHS[m - 1]}</span>`;
    if (it.e) return `<div class="tcol ev${i === 0 ? ' start' : ''}" style="--c:var(--gold)"><div class="slot up"></div><div class="axis d"><span class="stk"></span><span class="dot"></span>${label}</div><div class="slot dn"><div class="tcard"><span class="k">${ic('gavel')}Scheduled</span><b>${esc(it.e.t)}</b><span class="s">${esc(it.e.s)}</span></div></div></div>`;
    const dd = it.d, up = dd.party === 'pihs';
    const card = `<a class="tcard" href="#/v/${dd.id}"><span class="k">${ic(KIND_ICON(dd))}${esc(dd.kind)}</span><b>${esc(dd.title)}</b><span class="s">${esc(dd.summary)}</span><span class="w">${esc(SIDE_NAME[dd.party])}</span></a>`;
    return `<div class="tcol${i === 0 ? ' start' : ''}" style="--c:var(--${up ? 'pihs' : 'mt'})"><div class="slot up">${up ? card : ''}</div><div class="axis ${up ? 'u' : 'd'}"><span class="stk"></span><span class="dot"></span>${label}</div><div class="slot dn">${up ? '' : card}</div></div>`;
  }).join('');
  const prev = $('#tlprev'), next = $('#tlnext'); prev.innerHTML = ic('chevron-left'); next.innerHTML = ic('chevron-right');
  const upd = () => { prev.disabled = tl.scrollLeft < 8; next.disabled = tl.scrollLeft + tl.clientWidth > tl.scrollWidth - 8; };
  prev.onclick = () => tl.scrollBy({ left: -tl.clientWidth * .8, behavior: 'smooth' });
  next.onclick = () => tl.scrollBy({ left: tl.clientWidth * .8, behavior: 'smooth' });
  tl.onscroll = upd;
  tl.onkeydown = e => { if (e.key === 'ArrowRight') tl.scrollBy({ left: 260, behavior: 'smooth' }); if (e.key === 'ArrowLeft') tl.scrollBy({ left: -260, behavior: 'smooth' }); };
  let sx = 0, sl = 0, down = false, moved = false;
  tl.onpointerdown = e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = tl.scrollLeft; };
  tl.onpointermove = e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; tl.classList.add('drag'); } tl.scrollLeft = sl - dx; };
  const end = () => { down = false; tl.classList.remove('drag'); }; tl.onpointerup = end; tl.onpointerleave = end;
  tl.onclick = e => { if (moved) { e.preventDefault(); moved = false; } };
  requestAnimationFrame(() => { tl.scrollLeft = 0; upd(); });
}
function renderChips() {
  const used = new Set(S.src.flatMap(d => d.topics));
  const tops = S.m.topics.filter(t => used.has(t.key) && !['corporate', 'books'].includes(t.key));
  $('#chips').innerHTML = `<button class="chip" data-t="" aria-pressed="true">All topics</button>` + tops.map(t => `<button class="chip" data-t="${t.key}" aria-pressed="false">${ic(TOPIC_ICON[t.key])}${esc(t.label)}</button>`).join('');
  $$('#chips .chip').forEach(b => b.onclick = () => { S.topic = b.dataset.t; $$('#chips .chip').forEach(x => x.setAttribute('aria-pressed', String(x === b))); renderDocs(); });
}
async function renderDocs() {
  const q = S.q.toLowerCase(), terms = q.split(/\s+/).filter(Boolean);
  let docs = S.src.filter(sideOk).filter(d => !S.topic || d.topics.includes(S.topic)).slice().reverse();
  const hits = {};
  if (terms.length) {
    const idx = await loadSearch(); if (S.q.toLowerCase() !== q) return;
    idx.forEach(r => { if (terms.every(t => r.lx.includes(t))) hits[r.d] = (hits[r.d] || 0) + 1; });
    docs = docs.filter(d => terms.every(t => `${d.title} ${d.kind} ${d.summary} ${d.by}`.toLowerCase().includes(t)) || hits[d.id]);
  }
  $('#dgrid').innerHTML = docs.map(d => {
    const c = d.party === 'pihs' ? 'pihs' : 'mt', h = hits[d.id];
    return `<a class="dcard" href="#/v/${d.id}${terms.length ? `?tab=search&q=${encodeURIComponent(S.q)}` : ''}" style="--c:var(--${c})">
      <div class="th">${d.thumb ? `<img src="${d.thumb}" alt="" loading="lazy">` : ''}<span class="pill ${d.party} sdp">${esc(SIDE_NAME[d.party])}</span></div>
      <div class="bd"><span class="k">${esc(d.kind)}, ${fmtDate(d.date)}</span><b>${esc(d.title)}</b><p>${esc(d.summary)}</p>${h ? `<span class="hits">Found on ${h} page${h === 1 ? '' : 's'} or sheet${h === 1 ? '' : 's'}</span>` : ''}</div></a>`;
  }).join('');
  $('#dnote').textContent = docs.length ? `${docs.length} of ${S.src.length} source documents shown.` : `No document matches “${S.q}”. Clear the filter or try another word.`;
}
function renderLinks() {
  $('#links').innerHTML = S.links.map(l => l.u
    ? `<a class="lk" href="${esc(l.u)}" target="_blank" rel="noopener">${ic(l.i || 'globe')}<span><b>${esc(l.t)}</b><em>${esc(l.d)}</em></span>${ic('external-link', 's')}</a>`
    : `<div class="lk off" aria-disabled="true">${ic(l.i || 'globe')}<span><b>${esc(l.t)}</b><em>${esc(l.d)}. Link to be added.</em></span></div>`).join('');
}

/* ------------------------------------------------------------------ routing */
function parseHash() {
  const h = location.hash.replace(/^#\/?/, ''); const [path, qs] = h.split('?');
  return { parts: path.split('/').filter(Boolean), q: Object.fromEntries(new URLSearchParams(qs || '')) };
}
function go(hash, replace = false) { if (replace) history.replaceState(null, '', hash); else history.pushState(null, '', hash); route(); }
window.addEventListener('popstate', route);
window.addEventListener('hashchange', () => { if (!/^#\//.test(location.hash) && location.hash.length > 1) { closeViewer(true); closeDoc(true); } });

function route() {
  const { parts, q } = parseHash();
  if (parts[0] === 'd' && parts[1] && S.byId[parts[1]]) {
    if (!S.pById[parts[1]] && (!$('#dp').classList.contains('on') || S.dpId !== parts[1])) openDoc(parts[1], true);
    openViewer(parts[1], { f: +q.f || 0, p: +q.p || 0, s: q.s || '', q: q.q || '' });
    return;
  }
  closeViewer(true);
  if ((parts[0] === 'p' || parts[0] === 'v') && parts[1] && S.pById[parts[1]]) { openPaper(parts[1]); return; }
  if (parts[0] === 'v' && parts[1] && S.byId[parts[1]]) { openDoc(parts[1], false, q.tab); return; }
  closeDoc(true);
  const sec = location.hash.length > 1 && !location.hash.startsWith('#/') && document.getElementById(location.hash.slice(1));
  if (sec) requestAnimationFrame(() => sec.scrollIntoView({ behavior: 'instant' }));
}

/* ------------------------------------------------------------------ overlay pages */
function showDp(cls) {
  const dp = $('#dp');
  if (!dp.classList.contains('on')) { dp.hidden = false; requestAnimationFrame(() => dp.classList.add('on')); S.dpReturn = document.activeElement; }
  document.body.style.overflow = 'hidden'; dp.className = `dp on ${cls}`; return dp;
}
function openPaper(id) {
  const p = S.pById[id]; const dp = showDp('paper'); S.dpId = id;
  dp.style.setProperty('--c', 'var(--pihs)');
  dp.innerHTML = `<div class="dpbar"><button class="tb" id="dpback" aria-label="Back to the room">${ic('arrow-left')}</button><span class="t">${esc(p.title)}</span>${paperPdf(id) ? `<a class="btn" href="${paperPdf(id)}" download>${ic('download')}<span class="lbl">Download PDF</span></a>` : ''}</div><div class="pp">${paperHTML(p, false)}</div>`;
  $('#dpback').onclick = () => closeDoc();
  const cp = $('[data-copy]', dp); if (cp) cp.onclick = () => navigator.clipboard?.writeText(location.href).then(() => toast('Link copied'));
  dp.onscroll = () => dp.classList.toggle('scrolled', dp.scrollTop > 160);
  wire(dp, ctx); dp.scrollTop = 0; dp.tabIndex = -1; dp.focus({ preventScroll: true });
}
function openDoc(id, under = false, tab) {
  const d = S.byId[id]; S.dpId = id;
  const side = d.party === 'pihs' ? 'pihs' : 'ft'; const dp = showDp(side);
  dp.style.setProperty('--c', `var(--${side === 'pihs' ? 'pihs' : 'mt'})`);
  const { q } = parseHash(); const t = tab || (q.q ? 'search' : 'visual');
  dp.innerHTML = `<div class="dpbar"><button class="tb" id="dpback" aria-label="Back to the room">${ic('arrow-left')}</button><span class="t">${esc(d.title)}</span>
      <a class="btn" href="#/d/${d.id}" style="background:var(--c)">${ic('file-search')}<span class="lbl">Open the original</span></a></div>
    <header class="dphead"><div class="meta"><span class="pill ${d.party}">${esc(SIDE_NAME[d.party])}</span><span>${esc(d.kind)}</span><span aria-hidden="true">·</span><span>${fmtDate(d.date)}</span>${d.period ? `<span aria-hidden="true">·</span><span>${esc(d.period)}</span>` : ''}</div>
      <h1>${esc(d.title)}</h1><p class="lede">${esc(d.summary)}</p><p class="lede sm">From ${esc(d.by)}. ${esc(extent(d))}.</p>
      <div class="seg dptabs" role="tablist" aria-label="View">
        <button role="tab" data-tab="visual" aria-pressed="${t === 'visual'}">${ic('bar-chart')}Visual</button>
        <button role="tab" data-tab="structure" aria-pressed="${t === 'structure'}">${ic('layers')}Structure</button>
        <button role="tab" data-tab="search" aria-pressed="${t === 'search'}">${ic('search')}Search</button></div></header>
    <div class="dpbody" id="dpbody"></div>`;
  $('#dpback').onclick = () => closeDoc();
  dp.onscroll = () => dp.classList.toggle('scrolled', dp.scrollTop > 160);
  $$('.dptabs button', dp).forEach(b => b.onclick = () => { $$('.dptabs button', dp).forEach(x => x.setAttribute('aria-pressed', String(x === b))); paintTab(d, b.dataset.tab); history.replaceState(null, '', `#/v/${d.id}${b.dataset.tab === 'visual' ? '' : '?tab=' + b.dataset.tab}`); });
  paintTab(d, t, q.q);
  if (!under) { dp.scrollTop = 0; dp.tabIndex = -1; dp.focus({ preventScroll: true }); }
}
function closeDoc(instant) {
  const dp = $('#dp'); if (!dp.classList.contains('on')) return;
  dp.classList.remove('on'); S.dpId = null; document.body.style.overflow = '';
  setTimeout(() => { if (!dp.classList.contains('on')) { dp.hidden = true; dp.innerHTML = ''; } }, instant ? 0 : 260);
  if (location.hash.startsWith('#/v/') || location.hash.startsWith('#/d/') || location.hash.startsWith('#/p/')) history.pushState(null, '', '#/');
  S.dpReturn?.focus?.({ preventScroll: true });
}
function paintTab(d, tab, q) {
  const body = $('#dpbody');
  if (tab === 'structure') return paintStructure(d, body);
  if (tab === 'search') return paintSearch(d, body, q);
  const blocks = S.vis[d.id] || [];
  body.innerHTML = blocks.map(b => withGo(b, renderBlock(b, ctx))).join('') || `<div class="blk"><p>This document has no visual summary. Open the original to read it.</p></div>`;
  $$('[data-go]', body).forEach(a => a.onclick = () => goRef(d, JSON.parse(a.dataset.go)));
  wire(body, ctx);
}
function withGo(b, html) {
  if (!b.find && !b.ref) return html;
  const link = `<div class="kfoot"><button class="go" data-go='${esc(JSON.stringify(b.ref || { find: b.find }))}'>Open in the document${ic('chevron-right', 's')}</button></div>`;
  return html.replace(/<\/section>\s*$/, link + '</section>');
}
async function goRef(d, ref) {
  if (ref.p) return go(`#/d/${d.id}?f=0&p=${ref.p}`);
  if (ref.s) { const f = d.sections.find(s => s.sheet === ref.s)?.file || 0; return go(`#/d/${d.id}?f=${f}&s=${encodeURIComponent(ref.s)}`); }
  if (ref.find) {
    const idx = await loadSearch(); const t = ref.find.toLowerCase();
    const r = idx.find(x => x.d === d.id && x.f === 0 && x.lx.includes(t)) || idx.find(x => x.d === d.id && x.lx.includes(t));
    if (r) return go(`#/d/${d.id}?f=${r.f}` + (r.p ? `&p=${r.p}` : `&s=${encodeURIComponent(r.s)}`) + `&q=${encodeURIComponent(ref.find.split(/\s+/).slice(0, 3).join(' '))}`);
  }
  go(`#/d/${d.id}`);
}

function paintStructure(d, body) {
  const files = `<section class="blk"><div class="bh"><h3>Files</h3></div><div class="files2">${d.files.map((f, i) => `<a href="${encodeURI(f.url)}" download="${esc(f.name)}">${ic(f.ext === 'xlsx' ? 'file-spreadsheet' : 'file-text')}<span>${esc(f.label)}<br><em>${esc(f.name)}</em></span><em>${esc(f.ext.toUpperCase())}, ${esc(f.size)} ${ic('download')}</em></a>`).join('')}</div></section>`;
  const secs = d.sections.length ? `<section class="blk"><div class="bh"><h3>Sections</h3></div><div class="slist">${d.sections.map(s => `<button data-h="${sectionHref(d, s)}">${ic(s.sheet ? 'sheet' : 'list')}<span>${esc(s.label)}</span><em>${s.sheet ? 'Sheet' : 'Page ' + s.page}</em></button>`).join('')}</div></section>` : '';
  const sheets = d.files.flatMap((f, fi) => f.view?.type === 'sheet' ? f.view.sheets.map(s => ({ fi, s, lab: f.label })) : []);
  const sh = sheets.length ? `<section class="blk"><div class="bh"><h3>Sheets</h3></div><div class="slist">${sheets.map(({ fi, s, lab }) => `<button data-h="#/d/${d.id}?f=${fi}&s=${encodeURIComponent(s.name)}">${ic('sheet')}<span>${esc(s.name)}</span><em>${d.files.length > 1 ? esc(lab) + ', ' : ''}${s.rows} rows</em></button>`).join('')}</div></section>` : '';
  const pdfF = d.files.findIndex(f => f.view?.type === 'pdf' && !(d.files.some(x => x.ext === 'pdf') && f.view.converted));
  const pages = pdfF >= 0 ? `<section class="blk"><div class="bh"><h3>Pages</h3></div><div class="struct" id="pgs">${Array.from({ length: d.files[pdfF].view.pages }, (_, i) => `<button class="pg" data-h="#/d/${d.id}?f=${pdfF}&p=${i + 1}"><span class="pv" data-p="${i + 1}"></span><span>Page ${i + 1}</span></button>`).join('')}</div></section>` : '';
  body.innerHTML = files + secs + sh + pages;
  $$('[data-h]', body).forEach(b => b.onclick = () => go(b.dataset.h));
  if (pdfF >= 0) renderPageThumbs(d.files[pdfF].view.url);
}
async function renderPageThumbs(url) {
  const { lib } = await pdfjs();
  const doc = await lib.getDocument({ url, cMapUrl: 'vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: 'vendor/pdfjs/standard_fonts/' }).promise;
  const io = new IntersectionObserver(es => es.forEach(async e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const pg = await doc.getPage(+e.target.dataset.p); const vp = pg.getViewport({ scale: 1 });
    const sc = 300 / vp.width, v2 = pg.getViewport({ scale: sc });
    const cv = document.createElement('canvas'); cv.width = v2.width; cv.height = v2.height;
    await pg.render({ canvasContext: cv.getContext('2d'), viewport: v2 }).promise;
    e.target.appendChild(cv);
  }), { root: $('#dp'), rootMargin: '300px' });
  $$('#pgs .pv').forEach(x => io.observe(x));
}

function paintSearch(d, body, q0) {
  body.innerHTML = `<label class="dsr">${ic('search')}<input type="search" id="dsq" placeholder="Search inside ${esc(d.title)}" value="${esc(q0 || '')}" aria-label="Search inside this document" enterkeyhint="search"></label><div class="blk"><div class="dsres" id="dsres"></div></div>`;
  const inp = $('#dsq'); let t;
  const run = async () => {
    const q = inp.value.trim(), terms = q.toLowerCase().split(/\s+/).filter(Boolean), res = $('#dsres');
    if (!terms.length) { res.innerHTML = `<div class="empty">Type a word or figure to find every page and sheet that holds it.</div>`; return; }
    const idx = await loadSearch();
    const hits = idx.filter(r => r.d === d.id && terms.every(x => r.lx.includes(x)));
    res.innerHTML = hits.length ? hits.slice(0, 60).map(r => {
      const href = `#/d/${d.id}?f=${r.f}` + (r.p ? `&p=${r.p}` : `&s=${encodeURIComponent(r.s)}`) + `&q=${encodeURIComponent(q)}`;
      return `<button data-h="${esc(href)}"><span class="w">${r.p ? `Page ${r.p}` : esc(r.s)}${d.files.length > 1 ? `<br><small style="color:var(--ink3);font-weight:500">${esc(d.files[r.f]?.label || '')}</small>` : ''}</span><span class="x">${snippet(r.x, terms)}</span></button>`;
    }).join('') : `<div class="empty">No page or sheet in this document contains “${esc(q)}”.</div>`;
    $$('[data-h]', res).forEach(b => b.onclick = () => go(b.dataset.h));
  };
  inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 140); });
  run(); setTimeout(() => inp.focus({ preventScroll: true }), 50);
}

function extOf(d) { const e = d.files[0]?.ext || ''; return e === 'xlsx' ? 'XLSX' : e === 'docx' ? 'DOCX' : 'PDF'; }
function extent(d) { const a = []; if (d.pages) a.push(`${d.pages} pages`); if (d.sheets) a.push(`${d.sheets} sheet${d.sheets > 1 ? 's' : ''}`); return a.join(', '); }
function locLabel(d, s) { if (!s) return extent(d); if (s.sheet) return `Sheet: ${s.sheet}`; return `Page ${s.page}`; }
function sectionHref(d, s) {
  if (!s) return `#/d/${d.id}`;
  const f = s.file || 0;
  return s.sheet ? `#/d/${d.id}?f=${f}&s=${encodeURIComponent(s.sheet)}` : `#/d/${d.id}?f=${f}&p=${s.page}`;
}

/* ------------------------------------------------------------------ search palette */
let palSel = 0, palHits = [];
function openPalette(prefill = '') {
  loadSearch();
  const scrim = $('#scrim'), pal = $('#pal'), inp = $('#pal-q');
  scrim.hidden = pal.hidden = false;
  requestAnimationFrame(() => { scrim.classList.add('on'); pal.classList.add('on'); });
  inp.value = typeof prefill === 'string' ? prefill : '';
  inp.focus(); runSearch();
  document.body.style.overflow = 'hidden';
}
function closePalette() {
  const scrim = $('#scrim'), pal = $('#pal');
  scrim.classList.remove('on'); pal.classList.remove('on');
  setTimeout(() => { scrim.hidden = pal.hidden = true; }, 200);
  if (!$('#vw').classList.contains('on') && !$('#dp').classList.contains('on')) document.body.style.overflow = '';
}
function snippet(text, terms) {
  const lx = text.toLowerCase();
  let i = -1; for (const t of terms) { i = lx.indexOf(t); if (i >= 0) break; }
  const start = Math.max(0, i - 70), end = Math.min(text.length, (i < 0 ? 0 : i) + 150);
  let s = (start > 0 ? '…' : '') + text.slice(start, end).replace(/\s+/g, ' ') + (end < text.length ? '…' : '');
  s = esc(s);
  terms.forEach(t => { if (t.length > 1) s = s.replace(new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark>${m}</mark>`); });
  return s;
}
async function runSearch() {
  const q = $('#pal-q').value.trim();
  const res = $('#pal-res');
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  palHits = []; palSel = 0;
  if (!terms.length) {
    const recent = S.docs.filter(visible).slice(0, 6);
    palHits = recent.map(d => ({ href: `#/v/${d.id}` }));
    res.innerHTML = `<div class="pal-g">Recent documents</div>` + recent.map((d, i) => hitDoc(d, [], i)).join('');
    paintSel(); return;
  }
  const docHits = S.docs.filter(visible).filter(d => { const hay = `${d.title} ${d.kind} ${d.summary} ${d.by} ${d.period} ${fmtDate(d.date)}`.toLowerCase(); return terms.every(t => hay.includes(t)); });
  let html = '';
  docHits.slice(0, 6).forEach(d => { palHits.push({ href: `#/v/${d.id}` }); html += (palHits.length === 1 ? '<div class="pal-g">Documents</div>' : '') + hitDoc(d, terms, palHits.length - 1); });
  // section titles
  const secHits = [];
  S.docs.filter(visible).forEach(d => d.sections.forEach(s => { if (terms.every(t => s.label.toLowerCase().includes(t))) secHits.push({ d, s }); }));
  if (secHits.length) {
    html += '<div class="pal-g">Sections</div>';
    secHits.slice(0, 6).forEach(({ d, s }) => { palHits.push({ href: sectionHref(d, s) + `&q=${encodeURIComponent(q)}` }); html += `<button class="hit" data-i="${palHits.length - 1}"><span class="hi ${d.party}">${ic(s.sheet ? 'sheet' : 'list')}</span><span><span class="t">${snippet(s.label, terms)}</span><span class="s">${esc(d.title)}</span></span><span class="w">${esc(locLabel(d, s))}</span></button>`; });
  }
  res.innerHTML = html + `<div class="pal-g" id="pal-inside">Inside documents</div><div class="pal-empty" id="pal-wait"><div class="spin"></div>Searching every page and sheet…</div>`;
  paintSel();
  const idx = await loadSearch();
  if ($('#pal-q').value.trim() !== q) return;
  const inside = [];
  for (const r of idx) {
    const d = S.byId[r.d]; if (!d || !visible(d)) continue;
    if (terms.every(t => r.lx.includes(t))) {
      let n = 0, p = -1; const t0 = terms[0]; while ((p = r.lx.indexOf(t0, p + 1)) >= 0 && n < 99) n++;
      inside.push({ r, d, n });
    }
  }
  inside.sort((a, b) => b.n - a.n);
  $('#pal-wait')?.remove();
  let ih = '';
  inside.slice(0, 40).forEach(({ r, d, n }) => {
    const href = `#/d/${d.id}?f=${r.f}` + (r.p ? `&p=${r.p}` : `&s=${encodeURIComponent(r.s)}`) + `&q=${encodeURIComponent(q)}`;
    palHits.push({ href });
    const ocr = d.files[r.f]?.view?.ocr;
    ih += `<button class="hit" data-i="${palHits.length - 1}"><span class="hi ${d.party}">${ic(r.p ? 'file-text' : 'sheet')}</span><span><span class="t">${esc(d.title)}${d.files.length > 1 ? ` · ${esc(d.files[r.f]?.label || '')}` : ''}</span><span class="s">${snippet(r.x, terms)}</span></span><span class="w">${r.p ? `Page ${r.p}` : esc(r.s)}${ocr ? ' · OCR' : ''}<br><span class="num">${n > 98 ? '99+' : n} match${n === 1 ? '' : 'es'}</span></span></button>`;
  });
  const inEl = $('#pal-inside');
  if (inEl) inEl.insertAdjacentHTML('afterend', ih || `<div class="pal-empty">No page or sheet contains “${esc(q)}”.</div>`);
  if (inside.length > 40) res.insertAdjacentHTML('beforeend', `<div class="pal-empty">Showing the 40 strongest of ${inside.length} matches. Add a word to narrow the search.</div>`);
  paintSel();
}
function hitDoc(d, terms, i) {
  return `<button class="hit" data-i="${i}"><span class="hi ${d.party}">${ic(d.files[0]?.view?.type === 'sheet' ? 'file-spreadsheet' : 'file-text')}</span><span><span class="t">${terms.length ? snippet(d.title, terms) : esc(d.title)}</span><span class="s">${esc(d.kind)} · ${fmtDate(d.date)} · ${esc(S.m.parties[d.party].name)}</span></span><span class="w">${esc(extent(d))}</span></button>`;
}
function paintSel() {
  $$('#pal-res .hit').forEach(b => { b.setAttribute('aria-selected', String(+b.dataset.i === palSel)); b.onclick = () => pick(+b.dataset.i); b.onmousemove = () => { if (palSel !== +b.dataset.i) { palSel = +b.dataset.i; paintSel(); } }; });
}
function pick(i) { const h = palHits[i]; if (!h) return; closePalette(); go(h.href); }
let st;
$('#pal-q').addEventListener('input', () => { clearTimeout(st); st = setTimeout(runSearch, 120); });
$('#pal-q').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown') { e.preventDefault(); palSel = Math.min(palHits.length - 1, palSel + 1); paintSel(); $(`#pal-res .hit[data-i="${palSel}"]`)?.scrollIntoView({ block: 'nearest' }); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); palSel = Math.max(0, palSel - 1); paintSel(); $(`#pal-res .hit[data-i="${palSel}"]`)?.scrollIntoView({ block: 'nearest' }); }
  else if (e.key === 'Enter') { e.preventDefault(); pick(palSel); }
  else if (e.key === 'Escape') closePalette();
});
$('#scrim').onclick = closePalette;
document.addEventListener('keydown', e => {
  const typing = /input|textarea|select/i.test(document.activeElement?.tagName);
  if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
    e.preventDefault();
    if ($('#vw').classList.contains('on') && e.key === '/') { V.focusFind(); return; }
    openPalette();
  }
  if (e.key === 'Escape' && !$('#pal').hidden) closePalette();
  else if (e.key === 'Escape' && $('#vw').classList.contains('on') && !typing) go(`#/v/${V.doc?.id || ''}`);
  else if (e.key === 'Escape' && $('#dp').classList.contains('on') && !typing) closeDoc();
});

/* ------------------------------------------------------------------ viewer shell */
const V = { doc: null, f: 0, kind: null, pdf: null, sheet: null, focusFind() { const i = $('#vfind input'); if (i) { $('#vw').classList.add('findopen'); i.focus(); i.select(); } } };

function openViewer(id, opt) {
  const d = S.byId[id];
  const vw = $('#vw');
  if (!visible(d)) {
    vw.hidden = false; vw.className = 'vw on noside'; document.body.style.overflow = 'hidden';
    vw.innerHTML = `<div class="vw-bar"><button class="ib" id="vclose" aria-label="Close">${ic('chevron-left', 'l')}</button><div class="vw-title"><b>Internal document</b><span>Hidden while meeting mode is on</span></div></div>
      <div class="vw-body"><aside class="side"></aside><div class="stage"><div class="vload" style="pointer-events:auto;color:var(--ink)"><div class="empty-state" style="max-width:420px"><span class="ico">${ic('eye-off', 'l')}</span><h3 style="color:var(--ink)">${esc(d.title)} is internal</h3><p>Meeting mode hides internal documents so they do not appear on a shared screen.</p><p style="margin-top:16px"><button class="btn" id="vunlock">Turn off meeting mode and open</button></p></div></div></div></div>`;
    $('#vclose').onclick = () => go('#/');
    
    V.doc = null; return;
  }
  const same = V.doc === d && V.f === opt.f && vw.classList.contains('on');
  if (!vw.classList.contains('on')) {
    vw.hidden = false; vw.classList.remove('out');
    requestAnimationFrame(() => vw.classList.add('on'));
    document.body.style.overflow = 'hidden';
    V.returnFocus = document.activeElement;
  }
  if (same) {
    if (V.kind === 'pdf' && opt.p) V.pdf?.goto(opt.p);
    if (V.kind === 'sheet' && opt.s) V.sheet?.show(opt.s);
    if (opt.q) V.setFind(opt.q);
    return;
  }
  V.doc = d; V.f = Math.min(opt.f, d.files.length - 1);
  const file = d.files[V.f];
  const wide = matchMedia('(min-width: 1024px)').matches;
  vw.className = 'vw on' + (wide ? '' : ' noside');
  vw.innerHTML = `
    <div class="vw-bar" style="position:relative">
      <button class="ib" id="vclose" aria-label="Close document" title="Close (Esc)">${ic('chevron-left', 'l')}</button>
      <button class="ib" id="vside" aria-label="Show contents" title="Contents">${ic('panel-left')}</button>
      <div class="vw-title"><b>${esc(d.title)}</b><span><i class="dot ${d.party}"></i>${esc(S.m.parties[d.party].name)} · ${esc(d.kind)} · <span class="num">${fmtDate(d.date)}</span>${d.access !== 'board' ? ` · <span style="color:var(--${d.access === 'internal' ? 'amber' : 'red'})">${d.access === 'internal' ? 'Internal' : 'Restricted'}</span>` : ''}</span></div>
      <div class="vw-tools">
        <button class="ib mobile-only" id="vfindbtn" aria-label="Find in document">${ic('search')}</button>
        <label class="vfind" id="vfind">${ic('search', 's')}<input type="search" placeholder="Find in ${file.view?.type === 'sheet' ? 'sheet' : 'document'}" aria-label="Find in document" enterkeyhint="search"><span class="c num" aria-live="polite"></span><button class="ib" data-fd="-1" aria-label="Previous match">${ic('chevron-up', 's')}</button><button class="ib" data-fd="1" aria-label="Next match">${ic('chevron-down', 's')}</button></label>
        <button class="ib zo" id="vzo" aria-label="Zoom out">${ic('zoom-out')}</button>
        <button class="zoomv num" id="vzv" aria-label="Fit to width" title="Fit to width">100%</button>
        <button class="ib zo" id="vzi" aria-label="Zoom in">${ic('zoom-in')}</button>
        <button class="ib" id="vfs" aria-label="Full screen" title="Full screen">${ic('maximize-2')}</button>
        <button class="btn" id="vdl" aria-haspopup="menu" aria-expanded="false">${ic('download')}<span class="lbl">Download</span></button>
      </div>
      <div class="menu" id="vmenu" role="menu"></div>
    </div>
    <div class="vw-body">
      <aside class="side" id="vside-panel" aria-label="Contents"></aside>
      <div class="stage" id="stage"></div>
    </div>`;
  $('#vclose').onclick = () => go(`#/v/${d.id}`);
  $('#vside').onclick = () => { if (matchMedia('(min-width: 1024px)').matches) vw.classList.toggle('noside'); else { vw.classList.remove('noside'); vw.classList.toggle('sideopen'); } };
  $('#vfindbtn').onclick = () => { vw.classList.toggle('findopen'); if (vw.classList.contains('findopen')) $('#vfind input').focus(); };
  $('#vfs').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else vw.requestFullscreen?.().catch(() => toast('Full screen is not available in this browser.')); };
  document.onfullscreenchange = () => { const b = $('#vfs'); if (b) b.innerHTML = ic(document.fullscreenElement ? 'minimize-2' : 'maximize-2'); };
  buildMenu(d);
  buildSide(d);
  const fi = $('#vfind input'); let ft;
  fi.addEventListener('input', () => { clearTimeout(ft); ft = setTimeout(() => V.find?.(fi.value, 0), 220); });
  fi.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); V.find?.(fi.value, e.shiftKey ? -1 : 1); } if (e.key === 'Escape') { fi.blur(); vw.classList.remove('findopen'); } });
  $$('#vfind [data-fd]').forEach(b => b.onclick = e => { e.preventDefault(); V.find?.(fi.value, +b.dataset.fd); });
  V.setFind = q => { fi.value = q; V.find?.(q, 0); };
  loadFile(file, opt);
}

function buildMenu(d) {
  const m = $('#vmenu'), b = $('#vdl');
  const cur = d.files[V.f];
  m.innerHTML = `${d.files.map((f, i) => `<a role="menuitem" href="${encodeURI(f.url)}" download="${esc(f.name)}">${ic(f.ext === 'xlsx' ? 'file-spreadsheet' : 'file-text')}<span>${esc(f.label)}<br><small>${esc(f.ext.toUpperCase())} · ${esc(f.size)}${i === V.f ? ' · open now' : ''}</small></span><span></span></a>`).join('')}
    <hr>${cur.view?.type === 'pdf' ? `<a role="menuitem" href="${encodeURI(cur.view.url)}" target="_blank" rel="noopener">${ic('printer')}<span>Open PDF to print</span><span></span></a>` : ''}
    <button role="menuitem" id="vcopy">${ic('link')}<span>Copy link to this ${V.kind === 'sheet' ? 'sheet' : 'page'}</span><span></span></button>`;
  b.onclick = e => { e.stopPropagation(); const on = !m.classList.contains('on'); m.classList.toggle('on', on); b.setAttribute('aria-expanded', String(on)); if (on) m.querySelector('a,button')?.focus(); };
  document.addEventListener('click', e => { if (!m.contains(e.target)) { m.classList.remove('on'); b.setAttribute('aria-expanded', 'false'); } });
  m.addEventListener('keydown', e => { const items = $$('a,button', m); const i = items.indexOf(document.activeElement); if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); } if (e.key === 'Escape') { m.classList.remove('on'); b.focus(); } });
  $('#vcopy').onclick = async () => {
    const u = new URL(location.href);
    try { await navigator.clipboard.writeText(u.toString()); toast('Link copied'); } catch { toast(u.toString()); }
    m.classList.remove('on');
  };
}

function buildSide(d) {
  const side = $('#vside-panel');
  const file = d.files[V.f];
  let h = '';
  if (d.files.length > 1) h += `<h4>${d.collection ? 'Months' : 'Formats'}</h4><div class="files">${d.files.map((f, i) => `<button data-f="${i}" aria-current="${i === V.f}">${esc(f.label)}</button>`).join('')}</div>`;
  const secs = d.sections.filter(s => (s.file || 0) === V.f);
  if (secs.length) h += `<h4>Sections</h4><div class="outline">${secs.map(s => `<button data-sec='${esc(JSON.stringify(s.sheet ? { s: s.sheet } : { p: s.page }))}'><span>${esc(s.label)}</span><span>${s.sheet ? '' : 'p. ' + s.page}</span></button>`).join('')}</div>`;
  if (file.view?.type === 'pdf') h += `<h4>Pages</h4><div class="thumbs" id="thumbs"></div>`;
  side.innerHTML = h || `<h4>Contents</h4><p style="padding:0 16px;color:var(--mute);font-size:13px">This document has no sections.</p>`;
  $$('[data-f]', side).forEach(b => b.onclick = () => go(`#/d/${d.id}?f=${b.dataset.f}`, true));
  $$('[data-sec]', side).forEach(b => b.onclick = () => {
    const s = JSON.parse(b.dataset.sec);
    if (s.p) V.pdf?.goto(s.p); else V.sheet?.show(s.s);
    if (!matchMedia('(min-width: 1024px)').matches) $('#vw').classList.remove('sideopen');
  });
}

function closeViewer(instant) {
  const vw = $('#vw');
  if (!vw.classList.contains('on')) return;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  vw.classList.remove('on'); vw.classList.add('out');
  document.body.style.overflow = '';
  V.pdf?.destroy(); V.pdf = null; V.sheet = null; V.doc = null; V.find = null;
  setTimeout(() => { if (!vw.classList.contains('on')) { vw.hidden = true; vw.innerHTML = ''; } }, instant ? 200 : 220);
  V.returnFocus?.focus?.();
}

function syncUrl(extra) {
  const d = V.doc; if (!d) return;
  const q = new URLSearchParams({ f: V.f, ...extra });
  history.replaceState(null, '', `#/d/${d.id}?${q}`);
}

async function loadFile(file, opt) {
  const stage = $('#stage');
  stage.innerHTML = `<div class="vload"><div><div class="spin"></div>Opening ${esc(file.label.toLowerCase())}…</div></div>`;
  if (file.view?.type === 'sheet') { V.kind = 'sheet'; V.sheet = await sheetViewer(stage, file, opt); }
  else { V.kind = 'pdf'; V.pdf = await pdfViewer(stage, file, opt); }
}

/* ------------------------------------------------------------------ PDF viewer */
let PDFJS = null;
async function pdfjs() {
  if (PDFJS) return PDFJS;
  const lib = await import('../vendor/pdfjs/pdf.min.mjs');
  globalThis.pdfjsLib = lib;
  lib.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
  const v = await import('../vendor/pdfjs/pdf_viewer.mjs');
  return (PDFJS = { lib, v });
}

async function pdfViewer(stage, file, opt) {
  const { lib, v } = await pdfjs();
  stage.innerHTML = `<div class="pdfwrap" id="pdfwrap" tabindex="0" aria-label="Document pages"><div class="pdfViewer" id="pdfv"></div></div>
    <div class="pager"><button class="ib" id="pprev" aria-label="Previous page">${ic('chevron-left')}</button><span class="pn"><input id="pnum" inputmode="numeric" aria-label="Page number" class="num"> <span class="num">of ${file.view.pages}</span></span><button class="ib" id="pnext" aria-label="Next page">${ic('chevron-right')}</button></div>
    ${file.view.converted ? `<div class="notice">${ic('info', 's')}Shown as PDF. The original Word file is in Download.</div>` : ''}
    <div class="vload" id="pload"><div><div class="spin"></div>Loading pages…</div></div>`;
  const container = $('#pdfwrap');
  const eventBus = new v.EventBus();
  const linkService = new v.PDFLinkService({ eventBus });
  const findController = new v.PDFFindController({ eventBus, linkService });
  const viewer = new v.PDFViewer({ container, viewer: $('#pdfv'), eventBus, linkService, findController, removePageBorders: true, textLayerMode: 1, annotationMode: lib.AnnotationMode.ENABLE });
  linkService.setViewer(viewer);
  let doc;
  try {
    doc = await lib.getDocument({ url: file.view.url, cMapUrl: 'vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: 'vendor/pdfjs/standard_fonts/' }).promise;
  } catch (e) {
    stage.innerHTML = `<div class="vload"><div style="text-align:center;max-width:40ch">This file could not be displayed. Use Download to open it on your device.</div></div>`;
    return null;
  }
  if (V.doc?.files[V.f] !== file) { doc.destroy(); return null; }
  viewer.setDocument(doc); linkService.setDocument(doc);
  const fitW = () => (container.clientWidth < 700 ? 'page-width' : 'auto');
  const pnum = $('#pnum'), zv = $('#vzv');
  eventBus.on('pagesinit', () => {
    viewer.currentScaleValue = fitW();
    $('#pload')?.remove();
    if (opt.p) viewer.currentPageNumber = Math.min(opt.p, doc.numPages);
    if (opt.q) { $('#vfind input').value = opt.q; find(opt.q, 0); }
    thumbs();
  });
  eventBus.on('pagechanging', e => { pnum.value = e.pageNumber; markThumb(e.pageNumber); syncUrl({ p: e.pageNumber }); });
  eventBus.on('scalechanging', e => { zv.textContent = Math.round(e.scale * 100) + '%'; });
  eventBus.on('updatefindmatchescount', e => paintCount(e.matchesCount));
  eventBus.on('updatefindcontrolstate', e => paintCount(e.matchesCount, e.state));
  function paintCount(mc, state) {
    const c = $('#vfind .c'); if (!c) return;
    if (state === 1) { c.textContent = 'No matches'; return; }
    if (mc && mc.total) c.textContent = `${mc.current} of ${mc.total}`; else if (!$('#vfind input').value) c.textContent = '';
  }
  pnum.onchange = () => { const n = parseInt(pnum.value, 10); if (n >= 1 && n <= doc.numPages) viewer.currentPageNumber = n; else pnum.value = viewer.currentPageNumber; };
  pnum.onfocus = () => pnum.select();
  $('#pprev').onclick = () => viewer.previousPage();
  $('#pnext').onclick = () => viewer.nextPage();
  const setScale = s => { viewer.currentScale = Math.max(.25, Math.min(5, s)); };
  $('#vzi').onclick = () => setScale(viewer.currentScale * 1.2);
  $('#vzo').onclick = () => setScale(viewer.currentScale / 1.2);
  zv.onclick = () => { viewer.currentScaleValue = viewer.currentScaleValue === 'page-width' ? 'page-fit' : 'page-width'; };
  container.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { if (e.key === 'ArrowRight') { e.preventDefault(); viewer.nextPage(); } }
    if (e.key === 'ArrowLeft') { e.preventDefault(); viewer.previousPage(); }
    if ((e.key === '+' || e.key === '=') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setScale(viewer.currentScale * 1.2); }
    if (e.key === '-' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setScale(viewer.currentScale / 1.2); }
  });
  // trackpad pinch and ctrl + wheel
  container.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); setScale(viewer.currentScale * Math.exp(-e.deltaY / 220)); }, { passive: false });
  // touch pinch: scale the pages with CSS while pinching, then re-render once at the new size
  let pinch = null; const pv = $('#pdfv');
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  container.addEventListener('touchstart', e => { if (e.touches.length === 2) { const r = container.getBoundingClientRect(); pinch = { d0: dist(e.touches), s0: viewer.currentScale, cx: (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left + container.scrollLeft, cy: (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top + container.scrollTop, k: 1 }; pv.style.transformOrigin = `${pinch.cx}px ${pinch.cy}px`; } }, { passive: true });
  container.addEventListener('touchmove', e => { if (pinch && e.touches.length === 2) { e.preventDefault(); pinch.k = Math.max(.4, Math.min(4, dist(e.touches) / pinch.d0)); pv.style.transform = `scale(${pinch.k})`; } }, { passive: false });
  container.addEventListener('touchend', () => {
    if (!pinch) return;
    const { k, s0, cx, cy } = pinch; pinch = null; pv.style.transform = '';
    const before = { x: cx - container.scrollLeft, y: cy - container.scrollTop };
    setScale(s0 * k);
    const real = viewer.currentScale / s0;
    container.scrollLeft = cx * real - before.x; container.scrollTop = cy * real - before.y;
  });
  // double tap toggles between fit width and 200%
  let lastTap = 0;
  container.addEventListener('touchend', e => { if (e.changedTouches.length !== 1 || e.touches.length) return; const t = Date.now(); if (t - lastTap < 280) { viewer.currentScaleValue === 'page-width' ? setScale(viewer.currentScale * 2) : (viewer.currentScaleValue = 'page-width'); lastTap = 0; } else lastTap = t; });
  const ro = new ResizeObserver(() => { if (['auto', 'page-width', 'page-fit'].includes(viewer.currentScaleValue)) viewer.currentScaleValue = viewer.currentScaleValue; });
  ro.observe(container);

  function find(q, dir) {
    if (!q) { eventBus.dispatch('find', { source: null, type: '', query: '', highlightAll: true }); $('#vfind .c').textContent = ''; return; }
    eventBus.dispatch('find', { source: null, type: dir === 0 ? '' : 'again', query: q, caseSensitive: false, entireWord: false, highlightAll: true, findPrevious: dir < 0, matchDiacritics: false, phraseSearch: true });
  }
  V.find = find;

  // page thumbnails, rendered as they scroll into view
  let tio;
  function thumbs() {
    const box = $('#thumbs'); if (!box) return;
    box.innerHTML = Array.from({ length: doc.numPages }, (_, i) => `<button data-pg="${i + 1}" aria-label="Page ${i + 1}"><span class="ph" data-ph="${i + 1}"></span>${i + 1}</button>`).join('');
    $$('button', box).forEach(b => b.onclick = () => { viewer.currentPageNumber = +b.dataset.pg; if (!matchMedia('(min-width: 1024px)').matches) $('#vw').classList.remove('sideopen'); });
    tio = new IntersectionObserver(es => es.forEach(async en => {
      if (!en.isIntersecting) return; const ph = en.target; tio.unobserve(ph);
      const page = await doc.getPage(+ph.dataset.ph); const vp0 = page.getViewport({ scale: 1 });
      const scale = 220 / vp0.width; const vp = page.getViewport({ scale });
      const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
      await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
      ph.replaceWith(c);
    }), { root: $('#vside-panel'), rootMargin: '300px' });
    $$('.ph', box).forEach(p => tio.observe(p));
    markThumb(viewer.currentPageNumber);
  }
  function markThumb(n) { $$('#thumbs button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.pg === n))); }
  return {
    goto(p) { viewer.currentPageNumber = Math.min(Math.max(1, p), doc.numPages); },
    destroy() { ro.disconnect(); tio?.disconnect(); try { viewer.setDocument(null); } catch {} doc.destroy(); },
  };
}

/* ------------------------------------------------------------------ sheet viewer */
const colName = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
const isNum = v => /^\(?-?[\d,]+(\.\d+)?\)?%?$/.test(v);

async function sheetViewer(stage, file, opt) {
  const sheets = file.view.sheets;
  stage.innerHTML = `<div class="sheetwrap">
    <div class="fbar"><span class="ref" id="sref">A1</span><span class="val" id="sval"></span><span class="dims num" id="sdims"></span></div>
    <div class="grid" id="sgrid" tabindex="0" aria-label="Sheet cells"></div>
    <div class="tabs" id="stabs" role="tablist" aria-label="Sheets">${sheets.length > 12 ? `<select id="ssel" aria-label="Choose sheet">${sheets.map((s, i) => `<option value="${i}">${esc(s.name)}</option>`).join('')}</select>` : ''}${sheets.map((s, i) => `<button role="tab" data-si="${i}">${esc(s.name)}</button>`).join('')}</div></div>`;
  const grid = $('#sgrid');
  const cache = {};
  let cur = null, data = null, z = matchMedia('(max-width: 640px)').matches ? .85 : 1, sel = null, matches = [], mi = -1, query = '';
  const RH = () => 28 * z;
  const RW = () => Math.max(46, String(data?.rows || 0).length * 8 + 22) * z;
  async function show(nameOrIdx) {
    let i = typeof nameOrIdx === 'number' ? nameOrIdx : sheets.findIndex(s => s.name === nameOrIdx);
    if (i < 0) i = 0;
    cur = i;
    $$('#stabs [data-si]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.si === i)));
    $(`#stabs [data-si="${i}"]`)?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
    if ($('#ssel')) $('#ssel').value = i;
    grid.innerHTML = `<div class="vload"><div><div class="spin"></div>Loading ${esc(sheets[i].name)}…</div></div>`;
    data = cache[i] ||= await fetch(sheets[i].url).then(r => r.json());
    if (cur !== i) return;
    $('#sdims').textContent = `${nf.format(data.rows)} rows × ${data.cols} columns`;
    grid.scrollTop = 0; grid.scrollLeft = 0; sel = null;
    layout(); syncUrl({ s: sheets[i].name });
    if (query) find(query, 0);
  }
  function layout() {
    const w = data.widths.map(x => Math.round(x * z));
    grid.style.setProperty('--z', z);
    grid.innerHTML = `<table style="width:${RW() + w.reduce((a, b) => a + b, 0)}px"><colgroup><col style="width:${RW()}px">${w.map(x => `<col style="width:${x}px">`).join('')}</colgroup>
      <thead><tr><th></th>${w.map((_, j) => `<th>${colName(j)}</th>`).join('')}</tr></thead><tbody id="sbody"></tbody></table>`;
    paint();
  }
  function paint() {
    if (!data) return;
    const rh = RH(), top = grid.scrollTop, hgt = grid.clientHeight || 600;
    const first = Math.max(0, Math.floor(top / rh) - 10), last = Math.min(data.rows, Math.ceil((top + hgt) / rh) + 10);
    const mset = new Set(matches.map(m => m[0] + ':' + m[1])); const curM = matches[mi];
    let h = `<tr class="pad"><td colspan="${data.cols + 1}" style="height:${first * rh}px"></td></tr>`;
    for (let r = first; r < last; r++) {
      const row = data.data[r];
      let cells = '';
      for (let c = 0; c < row.length; c++) {
        const v = row[c], k = r + ':' + c, num = isNum(v);
        let span = 1;
        // let a long text run into the empty cells to its right, as a spreadsheet does
        if (v && !num && v.length * 7.2 > data.widths[c]) { while (c + span < row.length && !row[c + span] && span < 12) span++; }
        const cls = [num ? 'n' : '', mset.has(k) ? (curM && curM[0] === r && curM[1] === c ? 'mc' : 'm') : '', sel && sel[0] === r && sel[1] === c ? 'sel' : ''].filter(Boolean).join(' ');
        cells += `<td${span > 1 ? ` colspan="${span}"` : ''}${cls ? ` class="${cls}"` : ''} data-c="${c}"${v.length > 30 ? ` title="${esc(v)}"` : ''}>${esc(v)}</td>`;
        c += span - 1;
      }
      h += `<tr><th>${r + 1}</th>${cells}</tr>`;
    }
    h += `<tr class="pad"><td colspan="${data.cols + 1}" style="height:${(data.rows - last) * rh}px"></td></tr>`;
    $('#sbody').innerHTML = h;
  }
  let raf;
  grid.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); }, { passive: true });
  grid.addEventListener('click', e => {
    const td = e.target.closest('td[data-c]'); if (!td) return;
    const r = +td.parentElement.firstElementChild.textContent - 1, c = +td.dataset.c;
    select(r, c);
  });
  function select(r, c) {
    sel = [r, c];
    $('#sref').textContent = colName(c) + (r + 1);
    $('#sval').textContent = data.data[r][c] || '';
    $('#sval').title = data.data[r][c] || '';
    paint();
  }
  grid.addEventListener('keydown', e => {
    if (!sel || !data) return;
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (!mv) return; e.preventDefault();
    const r = Math.max(0, Math.min(data.rows - 1, sel[0] + mv[0])), c = Math.max(0, Math.min(data.cols - 1, sel[1] + mv[1]));
    select(r, c); reveal(r, c);
  });
  function reveal(r, c) {
    const rh = RH(), y = r * rh;
    if (y < grid.scrollTop + rh || y > grid.scrollTop + grid.clientHeight - rh * 3) grid.scrollTop = Math.max(0, y - grid.clientHeight / 3);
    const xs = data.widths.slice(0, c).reduce((a, b) => a + b * z, RW());
    if (xs < grid.scrollLeft + RW() || xs > grid.scrollLeft + grid.clientWidth - 120) grid.scrollLeft = Math.max(0, xs - 120);
    paint();
  }
  async function find(q, dir) {
    query = q; const c = $('#vfind .c');
    if (!q) { matches = []; mi = -1; c.textContent = ''; paint(); return; }
    if (dir === 0 || !matches.length) {
      const t = q.toLowerCase(); matches = [];
      data.data.forEach((row, r) => row.forEach((v, cc) => { if (v && v.toLowerCase().includes(t)) matches.push([r, cc]); }));
      mi = matches.length ? 0 : -1;
    } else mi = (mi + dir + matches.length) % matches.length;
    if (mi < 0) {
      // offer other sheets in this file that contain the term
      c.textContent = 'No matches';
      paint();
      await loadSearch();
      if (query !== q) return;
      const other = sheets.findIndex((s, i) => i !== cur && (S.search || []).some(x => x.s === s.name && x.d === V.doc.id && x.f === V.f && x.lx.includes(q.toLowerCase())));
      if (other >= 0 && dir !== 0) show(other);
      else if (other >= 0) c.innerHTML = `<button style="color:var(--blue-ink);font-weight:600" id="sgo">In ${esc(sheets[other].name)}</button>`, $('#sgo').onclick = e => { e.preventDefault(); show(other); };
      return;
    }
    c.textContent = `${mi + 1} of ${matches.length}`;
    const [r, cc] = matches[mi]; sel = [r, cc]; $('#sref').textContent = colName(cc) + (r + 1); $('#sval').textContent = data.data[r][cc];
    reveal(r, cc);
  }
  V.find = (q, dir) => data && find(q, dir);
  const setZ = k => { z = Math.max(.6, Math.min(2.2, k)); $('#vzv').textContent = Math.round(z * 100) + '%'; const fr = grid.scrollTop / (data.rows * RH() / z * z || 1); layout(); grid.scrollTop = fr * data.rows * RH(); };
  $('#vzi').onclick = () => setZ(z * 1.15);
  $('#vzo').onclick = () => setZ(z / 1.15);
  $('#vzv').onclick = () => setZ(matchMedia('(max-width: 640px)').matches ? .85 : 1);
  $('#vzv').textContent = Math.round(z * 100) + '%';
  grid.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); setZ(z * Math.exp(-e.deltaY / 300)); }, { passive: false });
  let pz = null;
  grid.addEventListener('touchstart', e => { if (e.touches.length === 2) pz = { d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), z }; }, { passive: true });
  grid.addEventListener('touchmove', e => { if (pz && e.touches.length === 2) { e.preventDefault(); const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); grid.style.setProperty('--z', Math.max(.6, Math.min(2.2, pz.z * d / pz.d))); } }, { passive: false });
  grid.addEventListener('touchend', () => { if (!pz) return; const k = parseFloat(grid.style.getPropertyValue('--z')) || z; pz = null; setZ(k); });
  $$('#stabs [data-si]').forEach(b => b.onclick = () => show(+b.dataset.si));
  $('#ssel')?.addEventListener('change', e => show(+e.target.value));
  const ro = new ResizeObserver(() => paint()); ro.observe(grid);
  const startName = opt.s && sheets.some(s => s.name === opt.s) ? opt.s : 0;
  if (opt.q) { $('#vfind input').value = opt.q; query = opt.q; }
  await show(startName);
  return { show };
}


boot();
