/* PIHS Data Room. Home: categories, the board meeting, the timeline of events and systems.
   Board meeting: one section at a time, with the agenda as a table that also opens as a pop-up.
   Every document opens in a page with its files, sections and pages, and in the original viewer. */
import { ICONS } from './icons.js?v=202612231318';
import * as P from './papers.js?v=202612231318';
import { renderBlocks, wire, setCtx, agendaTable } from './viz.js?v=202612231318';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_L = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fmtDate = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const longDate = iso => { const [y, m, d] = iso.split('-').map(Number); return `${new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'long' })} ${d} ${MONTHS_L[m - 1]} ${y}`; };
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const visible = () => true;
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

const S = { m: null, docs: [], byId: {}, board: null, meet: null, links: [], search: null, searchP: null, view: null };
const PRINT = new URLSearchParams(location.search).get('print');
const CTX = { docTitle: id => S.byId[id]?.title, docShort: id => S.board?.short?.[id] || S.byId[id]?.title, print: !!PRINT,
  docHref: id => (S.curSec && S.secById?.[S.curSec]?.docs.includes(id) ? `#/board/${S.curSec}?doc=${id}` : `#/d/${id}`) };
const nf = new Intl.NumberFormat('en-US');
const KIND_ICON = d => d.files[0]?.view?.type === 'sheet' ? 'file-spreadsheet' : d.cat === 'board' ? 'presentation' : 'file-text';

/* ------------------------------------------------------------------ boot */
async function boot() {
  try {
    const get = u => fetch(u, { cache: 'no-cache' }).then(r => r.json());
    const [m, b, mt, ln, tl] = await Promise.all(['data/manifest.json', 'data/board.json', 'data/meetings.json', 'data/links.json', 'data/outcomes.json'].map(get));
    S.tl = tl; S.m = m; S.board = b; S.meet = mt; S.links = ln.links;
  } catch (e) { $('#app').innerHTML = `<div class="wrap"><p class="err">The data room could not load. Check the connection and reload the page.</p></div>`; return; }
  S.docs = S.m.docs.slice().sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  S.docs.forEach(d => (S.byId[d.id] = d));
  S.secById = Object.fromEntries(S.board.sections.map(s => [s.id, s]));
  setCtx(CTX); P.setHelp({ ic, esc, store, toast, footer, reduced, hasNotes: id => S.meet.meetings.some(m => m.id === id), dates: () => S.board.events.map(e => ({ ...e, href: evHref(e) })), meeting: () => ({ date: curSit().date, title: curSit().title, x: curSit().x, href: `#/board/${curSit().home}` }) });
  if (PRINT) return printView(PRINT);
  await P.resume();
  chrome(); route();
  document.body.classList.add('ready');
  setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(() => loadSearch()) : loadSearch()), 1500);
}
function loadSearch() {
  if (!S.searchP) S.searchP = fetch('data/search.json').then(r => r.json()).then(rows => (S.search = rows.map(r => ({ ...r, lx: r.x.toLowerCase() }))));
  return S.searchP;
}

/* ------------------------------------------------------------------ chrome: theme, search, agenda dialog */
function chrome() {
  const th = $('#theme');
  const paintTheme = () => { const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); th.innerHTML = ic(dark ? 'sun' : 'moon'); th.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme'); };
  th.onclick = () => { const dark = document.documentElement.dataset.theme === 'dark' || (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.dataset.theme = dark ? 'light' : 'dark'; store.set('pihs-theme', document.documentElement.dataset.theme); paintTheme(); };
  paintTheme();
  $('#searchbtn').onclick = () => openPalette();
  menu();
  const dlg = $('#agd');
  $('#agd-body').innerHTML = agendaTable(S.board);
  $('#agd-x').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $$('#agd-body a', dlg).forEach(a => a.addEventListener('click', () => dlg.close()));
  document.addEventListener('click', e => { const t = e.target.closest('[data-note]'); if (!t) return; const box = t.closest('.accb').querySelector('.tmn'), on = box.hidden; box.hidden = !on; t.setAttribute('aria-expanded', on); t.lastElementChild.textContent = on ? 'Close the notes' : 'Read the notes';
    if (on && !box.dataset.ready) { box.dataset.ready = '1'; box.innerHTML = `<div class="sgrid">${renderBlocks([{ t: 'meeting', id: t.dataset.note }], { ...S.board, meetings: S.meet.meetings, sides: S.meet.sides })}</div>`; wire(box); } });
  document.addEventListener('click', e => { const t = e.target.closest('.nlink[href^="#/s/"]'); if (t && t.getAttribute('href') === location.hash) { e.preventDefault(); openSec(location.hash.split('/')[2]); } });
  document.addEventListener('click', e => { const t = e.target.closest('[data-go]'); if (t) { e.preventDefault(); go(t.dataset.go); } });
  document.addEventListener('click', e => { const t = e.target.closest('[data-agenda]'); if (t) { e.preventDefault(); const st = sitOf(S.secById[S.curSec]?.sit) || curSit(), on = location.hash.startsWith('#/board') ? st : curSit(); $('#agd-body').innerHTML = agendaTable(S.board, on.id); $('#agd .ppk').textContent = `${on.title || 'Board meeting'}, ${longDate(on.date)}`; $$('#agd-body a', dlg).forEach(a => a.addEventListener('click', () => dlg.close())); wire($('#agd-body')); dlg.showModal(); } });
  addEventListener('scroll', () => $('#nav').classList.toggle('s', scrollY > 4), { passive: true });
  live();
}
/* full-screen menu for phones and tablets: large links that drop in one after another */
function menu() {
  const d = $('#mn'), b = $('#menub'), L = [['Latest meeting', `#/board/${curSit().home}`], S.tl.items.length && ['Calendar', '#/s/meetings'], S.tl.items.length && ['Achievements', '#/s/achievements'], S.tl.items.length && ['Research', '#/s/research'], ['Valuation', '#/s/papers'], ['Papers awaited', '#/s/awaited'], ['Documents', '#/s/documents'], ['Key dates', '#/s/dates'], S.links.length && ['Systems', '#/s/systems']].filter(Boolean);
  $('#mn-n').innerHTML = [['Home', '#/'], ...L].map(([t, h], i) => `<a href="${h}" style="--i:${i}">${esc(t)}</a>`).join('');
  const shut = () => { if (d.open) d.close(); };
  b.onclick = () => { $$('#mn-n a').forEach(a => { const h = a.getAttribute('href'), on = h === (location.hash || '#/') || h.startsWith('#/board') && location.hash.startsWith('#/board'); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); d.showModal(); b.setAttribute('aria-expanded', 'true'); document.documentElement.style.overflow = 'hidden'; };
  d.addEventListener('close', () => { b.setAttribute('aria-expanded', 'false'); document.documentElement.style.overflow = ''; });
  d.addEventListener('click', e => { const a = e.target.closest('a'); if (a) { shut(); if (a.getAttribute('href') === location.hash) { e.preventDefault(); const k = location.hash.split('/')[2]; if (location.hash.startsWith('#/s/')) openSec(k); else scrollTo(0, 0); } } if (e.target.closest('[data-mx]')) shut(); if (e.target.closest('[data-ms]')) { shut(); openPalette(); } if (e.target.closest('[data-mt]')) $('#theme').click(); });
  matchMedia('(min-width:861px)').addEventListener('change', e => { if (e.matches) shut(); });
}
function live() {
  const cv = $('#live'); if (!cv || reduced) return;
  const g = cv.getContext('2d'); let W, H, pts = [], on = true;
  const size = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    pts = Array.from({ length: Math.round(Math.min(70, W / 16)) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18, a: .15 + Math.random() * .45 })); };
  new ResizeObserver(size).observe(cv); size();
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) requestAnimationFrame(step); }).observe(cv);
  function step() {
    if (!on || !cv.isConnected) return;
    g.clearRect(0, 0, W, H);
    const c = getComputedStyle(document.documentElement).getPropertyValue('--dotc').trim() || '120,90,200';
    for (const p of pts) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; g.fillStyle = `rgba(${c},${p.a})`; g.beginPath(); g.arc(p.x, p.y, 1.6, 0, 7); g.fill(); }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 110) { g.strokeStyle = `rgba(${c},${.12 * (1 - d / 110)})`; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } }
    requestAnimationFrame(step);
  }
}

/* ------------------------------------------------------------------ routes */
function parseHash() {
  const h = location.hash.replace(/^#\/?/, ''); const [path, qs] = h.split('?');
  return { parts: path.split('/').filter(Boolean), q: Object.fromEntries(new URLSearchParams(qs || '')) };
}
function go(hash, replace = false) { if (replace) history.replaceState(null, '', hash); else history.pushState(null, '', hash); route(); }
window.addEventListener('popstate', route);
window.addEventListener('hashchange', route);
const ALIAS = { 'st-aim': 'st-agenda', 'st-sides': 'st-agenda', 'st-map': 'st-agenda', 'st-gates': 'st-agenda', 'st-run': 'st-agenda', 'st-days': 'st-agenda', timeline: 'background', worked: 'review', notworked: 'business', grievances: 'matters' };
function route() {
  const { parts, q } = parseHash();
  const top = parts[0] || '';
  if (top === 'v' && S.byId[parts[1]]) return go(`#/d/${parts[1]}`, true);
  if (top === 'd' && S.byId[parts[1]]) {
    if (S.view === null) renderMain('');
    openViewer(parts[1], { f: +q.f || 0, p: +q.p || 0, s: q.s || '', q: q.q || '' });
    return;
  }
  closeViewer(true);
  S.back = location.hash || '#/';
  if (top === 'board' && ALIAS[parts[1]]) return go(`#/board/${ALIAS[parts[1]]}`, true);
  const key = top === 'p' ? `p/${parts[1] || ''}` : top === 'm' ? 'm/' : top === 'board' ? `board/${S.secById[parts[1]] ? parts[1] : curSit().home}` : top === 'c' && parts[1] ? `c/${parts[1]}` : '';
  if (key.startsWith('p/') && S.view === key && q.s) return;
  S.at = +q.s || 0; renderMain(key); if (top === 's' && parts[1]) openSec(parts[1]);
  if (key.startsWith('board/')) showTab(q.doc || '');
}
function renderMain(key) {
  if (S.view === key) return;
  const prevBoard = (S.view || '').startsWith('board/');
  S.view = key;
  document.body.dataset.view = key.split('/')[0] || 'home'; $$('.nlink').forEach(a => a.toggleAttribute('data-on', key !== '' && a.dataset.n === key.split('/')[0]));
  if (key.startsWith('board/')) return renderBoard(key.slice(6), prevBoard);
  if (key.startsWith('c/')) return renderCat(key.slice(2));
  if (key === 'm/') return P.outcomes($('#app'), S.tl);
  if (key.startsWith('p/')) { const id = key.slice(2), again = () => { S.view = null; route(); }; if (id && P.unlocked() && P.reader($('#app'), id, S.at)) return; P.library($('#app'), again); return; }
  renderHome();
}

const sitOf = id => (S.board.sittings || []).find(x => x.id === id);
const curSit = () => sitOf(S.board.meeting.sit) || { id: 's1', n: 'Sitting I', date: S.board.meeting.date, home: 'agenda' };
/* ------------------------------------------------------------------ home */
const catDocs = k => S.docs.filter(d => d.cat === k);
const evHref = e => e.now ? '#/board' : e.link && !e.doc ? e.link : e.doc ? '#/d/' + e.doc : '#/board/background';
function openSec(k) { const d = $(`.hs[data-s="${CSS.escape(k)}"]`); if (!d) return; d.open = true; requestAnimationFrame(() => d.scrollIntoView({ block: 'start' })); }
function renderHome() {
  const B = S.board, M = B.meeting;
  const cats = B.cats.map(c => { const ds = catDocs(c.k); return `<a class="cat ${c.k}" href="${c.k === 'board' ? '#/board' : '#/c/' + c.k}"><span class="cic">${ic(c.i)}</span><span class="cn">${esc(c.n)}</span><span class="cd">${esc(c.d)}</span><span class="cc num">${ds.length} document${ds.length === 1 ? '' : 's'}${ic('chevron-right', 's')}</span></a>`; }).join('');
  const now = new Date().toISOString().slice(0, 10), past = B.events.filter(e => e.d <= now || e.now), kd = (h, xs, full) => xs.length ? `<section><h4 class="num">${h}</h4><ul>${xs.map(e => `<li><a href="${evHref(e)}" class="${e.now ? 'now' : ''}"><time class="num" datetime="${e.d}">${esc(full ? fmtDate(e.d) : fmtDate(e.d).replace(/ \d{4}$/, ''))}</time><span><b>${esc(e.t)}</b><small>${esc(e.s)}</small></span>${ic('chevron-right', 's')}</a></li>`).join('')}</ul></section>` : '';
  const ev = `<div class="kds">${[...new Set(past.map(e => e.d.slice(0, 4)))].reverse().map(y => kd(y, past.filter(e => e.d.startsWith(y)).reverse())).join('')}${kd('Ahead', B.events.filter(e => !past.includes(e)), true)}</div>`;
  const links = S.links.map(l => l.u ? `<a class="sys" href="${esc(l.u)}" target="_blank" rel="noopener">${ic(l.i)}<span><b>${esc(l.t)}</b><small>${esc(l.d)}</small></span>${ic('external-link', 's')}</a>` : `<span class="sys off">${ic(l.i)}<span><b>${esc(l.t)}</b><small>Link to be added</small></span></span>`).join('');
  const aw = B.sections.map(x => [x, (x.blocks || []).filter(b => b.t === 'await').flatMap(b => b.items).filter(a => a.st !== 'in')]).filter(x => x[1].length);
  const awN = aw.reduce((n, x) => n + x[1].length, 0);
  const awaited = `<div class="tls">${aw.map(([x, a]) => `<a class="tll" href="#/board/${x.id}"><span class="dic">${ic(x.i || 'inbox', 's')}</span><span><b>${esc(x.nav === 'Agenda' ? sitOf(x.sit).n : x.nav)}</b><small>${esc([...new Set(a.map(y => y.from))].join(', '))}</small></span><i class="cnt num">${a.length}</i></a>`).join('')}</div>`;
  const lockd = `<div class="vlock sm">${ic('key-round')}<b>These papers are private</b><p>They open with the code, once for all papers on this device.</p><button class="btn sm" type="button" data-un>${ic('arrow-right', 's')}<span>Enter the code</span></button></div>`;
  const op = store.get('pihs-home', ['meetings']), T = S.tl;
  const secs = [
    T.items.length && ['meetings', 'calendar-days', 'Calendar of meetings', 'Choose a day to see its notes, achievements and documents', T.items.length, P.calendar(T)],
    T.items.length && ['achievements', 'award', 'Key achievements', 'What the meetings have brought so far', T.key.length, P.achieved(T)],
    T.items.length && ['research', 'book-open', 'Research completed', 'Universities, education, structure, marketing and premises', T.research.length, P.research(T)],
    ['papers', 'folder', 'Valuation and workstreams', 'The valuation, the live model and each workstream', P.unlocked() ? P.papers().length : '', P.unlocked() ? `<div class="tls">${P.paperRows()}</div>` : lockd],
    awN && ['awaited', 'hourglass', 'Papers awaited', 'Open one to see the list, or to add a paper', awN, awaited],
    ['documents', 'folder', 'Documents by category', 'Every paper in the room, in its own group', S.docs.length, `<div class="cats">${cats}</div>`],
    ['dates', 'calendar-range', 'Key dates of the institute', 'From the first lease to the years ahead', B.events.length, ev],
    S.links.length && ['systems', 'monitor', 'Systems', 'Website, portals and tools', S.links.length, `<div class="syss">${links}</div>`],
  ].filter(Boolean).map(x => [...x, op.includes(x[0])]);
  $('#app').innerHTML = `
  <section class="hero" id="top"><canvas id="live" aria-hidden="true"></canvas>
    <div class="hin">
      <div class="marks" aria-hidden="true"><img src="assets/brand/pihs-seal.webp" alt="" width="120" height="120"><span class="mx"></span><img src="assets/brand/dao-mark.png" alt="" width="104" height="108"></div>
      <h1>PIHS Data Room</h1>
      <p class="lede">Documents and board material for the Prime Institute of Health Sciences, kept by DAO PropTech Consultants.</p>
      <div class="cta"><button class="btn" id="hsearch">${ic('search')}Search all documents</button></div>
    </div>
  </section>
  <div class="wrap">
    <a class="feature" href="#/board/${curSit().home}">
      <div class="fl"><span class="fe">${ic('presentation', 's')}${esc(longDate(M.date))}<i class="fsit">${esc(curSit().n)}</i></span><h2>${esc(curSit().title || 'Board meeting')}</h2>
        <p>${esc(curSit().limit || 'Nine items, under three hours')}. ${esc(curSit().x)}</p></div>
      <div class="fr"><span class="btn light">${ic('arrow-right')}Open the meeting</span>${curSit().hub ? `<button class="btn ghost" data-go="#/d/${curSit().hub.agenda}">${ic('clipboard-list')}Agenda</button>` : `<button class="btn ghost" data-agenda>${ic('clipboard-list')}Agenda</button>`}</div>
    </a>
    <div class="hss">${secs.map(([k, i, t, x, n, body, op]) => `<details class="acc big hs" data-s="${k}" ${op ? 'open' : ''}><summary><span class="dic">${ic(i)}</span><span><b>${t}</b><small>${x}</small></span>${n ? `<i class="cnt num">${n}</i>` : ''}${ic('chevron-right', 's')}</summary><div class="accb">${body}</div></details>`).join('')}</div>
  </div>
  ${footer()}`;
  $('#hsearch').onclick = () => openPalette();
  P.wireCal($('#app'), T);
  $$('.hs').forEach(d => d.addEventListener('toggle', () => store.set('pihs-home', $$('.hs[open]').map(x => x.dataset.s))));
  const un = $('.hs [data-un]'); if (un) un.onclick = () => P.ask(() => { S.view = null; renderMain(''); openSec('papers'); });
  live(); scrollTo(0, 0);
}
const footer = () => `<footer class="foot"><div class="wrap"><div class="fm"><img src="assets/brand/pihs-seal-96.png" alt="" width="28" height="28"><span>PIHS Data Room</span></div><p>Prepared by DAO PropTech Consultants. Original files stay downloadable. Identity and account numbers are masked.</p><p class="built">Updated ${esc(fmtDate(S.m.built.slice(0, 10)))}</p></div></footer>`;

/* ------------------------------------------------------------------ category */
function docRow(d) {
  const ext = (d.files[0]?.ext || '').toUpperCase();
  return `<a class="drow" href="#/d/${d.id}"><span class="dic ${d.files[0]?.view?.type === 'sheet' ? 'sheet' : ''}">${ic(KIND_ICON(d))}</span>
    <span class="dm"><b>${esc(d.title)}</b><span class="dmeta">${esc(d.kind)}<i></i>${esc(fmtDate(d.date))}<i></i>${esc(d.by)}</span><span class="dsum">${esc(d.summary)}</span></span>
    <span class="dx num">${esc(ext)}${ic('chevron-right', 's')}</span></a>`;
}
function renderCat(k) {
  const c = S.board.cats.find(x => x.k === k); if (!c) return go('#/', true);
  const ds = catDocs(k).slice().sort((a, b) => k === 'board' ? (a.order ?? 0) - (b.order ?? 0) : 0);
  $('#app').innerHTML = `<div class="wrap page">
    <a class="back" href="#/">${ic('arrow-left', 's')}Data room</a>
    <header class="phead"><span class="cic big ${k}">${ic(c.i)}</span><div><h1>${esc(c.n)}</h1><p>${esc(c.d)}</p></div></header>
    <div class="dlist">${ds.map(docRow).join('') || '<p class="empty">No documents yet.</p>'}</div></div>${footer()}`;
  scrollTo(0, 0);
}

/* ------------------------------------------------------------------ board meeting */
function renderBoard(id, keepScroll) {
  const B = S.board, s = S.secById[id] || S.secById[curSit().home], st = sitOf(s.sit) || curSit(), secs = B.sections.filter(x => (x.sit || 's1') === st.id && (!st.tracks || x.trk === s.trk)), i = secs.indexOf(s);
  S.curSec = s.id;
  if (st.hub && s.id === st.home) return renderHub(st, s);
  const num = x => x.n ? `<span class="sbn num">${x.n}</span>` : `<span class="sbn">${ic(x.i, 's')}</span>`;
  const sw = !st.tracks && (B.sittings || []).length > 1 ? `<nav class="sitsw" aria-label="Sittings">${B.sittings.filter(x => !x.tracks).map(x => `<a href="#/board/${x.home}" class="${x.id === st.id ? 'on' : ''}" ${x.id === st.id ? 'aria-current="page"' : ''}><b>${esc(x.n)}</b><span>${esc(fmtDate(x.date))}</span></a>`).join('')}</nav>` : '';
  const side = secs.map(x => `<a href="#/board/${x.id}" class="${x.id === s.id ? 'on' : ''}" ${x.id === s.id ? 'aria-current="page"' : ''}>${num(x)}<span>${esc(x.nav)}</span></a>`).join('');
  const trk = st.tracks ? `<div class="trw"><nav class="trs" aria-label="Choose a set of topics">${st.tracks.map(t => `<a href="#/board/${t.home}" ${t.k === s.trk ? 'aria-current="true"' : ''}>${ic(t.i)}<span><b>${esc(t.n)}</b><small>${esc(t.x)}</small></span></a>`).join('')}</nav></div>` : '';
  const docs = s.docs.filter(d => S.byId[d]);
  const pdf = S.byId[s.pdf]?.files[0];
  const prev = secs[i - 1], next = secs[i + 1];
  const body = renderBlocks(s.blocks, { ...B, meetings: S.meet.meetings, sides: S.meet.sides });
  const pages = s.pages || [];
  const tabs = docs.length || pages.length ? `<nav class="stabs" aria-label="Views of this item"><a href="#/board/${s.id}" data-tab="">${ic('chart-column', 's')}<span>Overview</span></a>${pages.map(p => `<a href="#/board/${s.id}?doc=${p.id}" data-tab="${p.id}" class="pg">${ic(p.i || 'globe', 's')}<span>${esc(p.t)}</span></a>`).join('')}${docs.map(d => `<a href="#/board/${s.id}?doc=${d}" data-tab="${d}">${ic(KIND_ICON(S.byId[d]), 's')}<span>${esc(CTX.docShort(d))}</span></a>`).join('')}</nav>` : '';
  const html = `<div class="bhead"><div class="bt"><a class="back" href="${st.hub ? `#/board/${st.home}` : '#/'}">${ic('arrow-left', 's')}${st.hub ? 'Agenda and documents' : 'Data room'}</a><h1>${esc(st.title || 'Board meeting')}<span>${esc(st.n)}, ${esc(fmtDate(st.date))}</span></h1></div>
      <div class="bact">${sw}${st.tracks ? '' : `<button class="btn sm" data-agenda>${ic('clipboard-list', 's')}Agenda</button>`}</div></div>
    ${trk}
    <div class="blay"><nav class="bside" aria-label="Agenda items">${side}</nav>
      <main class="bmain" id="bmain" tabindex="-1">
        <header class="shead">${s.n ? `<span class="sn num">${s.n}</span>` : `<span class="sn">${ic(s.i)}</span>`}<div><h2>${esc(s.title)}</h2><p>${esc(s.lede)}</p></div>${pdf ? `<a class="pdfb" href="${encodeURI(pdf.url)}" download="${esc(pdf.name)}" aria-label="Download this item as PDF">${ic('download', 's')}<span>PDF</span></a>` : ''}</header>
        ${tabs}
        <div class="spanel" data-panel=""><div class="sgrid">${body}</div></div>
        ${pages.map(p => `<div class="spanel" data-panel="${p.id}" hidden></div>`).join('')}${docs.map(d => `<div class="spanel" data-panel="${d}" hidden></div>`).join('')}
        <nav class="pn">${prev ? `<a href="#/board/${prev.id}" class="p">${ic('arrow-left', 's')}<span><small>${prev.n ? `Item ${prev.n}` : 'Back to'}</small>${esc(prev.nav)}</span></a>` : '<span></span>'}${next ? `<a href="#/board/${next.id}" class="n"><span><small>Item ${next.n}</small>${esc(next.nav)}</span>${ic('arrow-right', 's')}</a>` : '<span></span>'}</nav>
      </main></div>`;
  const shell = $('#board');
  if (!shell) { $('#app').innerHTML = `<div class="board" id="board">${html}</div>`; }
  else shell.innerHTML = html;
  wire($('#bmain')); resPaint($('#bmain'));
  $$('[data-cap]', $('#bmain')).forEach(async el => { const o = await (S.open ||= fetch('data/open.json').then(r => r.json())); P.paint(el, o[el.dataset.cap].h, o[el.dataset.cap].css); });
  const on = $('.bside a.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (keepScroll) { const top = $('#board').offsetTop; if (scrollY > top) scrollTo(0, 0); } else scrollTo(0, 0);
  S.tabOf = null;
  $('#bmain').focus({ preventScroll: true });
}
/* the page of the meeting: the agenda as a PDF with comments, then each document in a section that opens in place */
function renderHub(st, s) {
  const h = st.hub, B = S.board, row = ([k, id, i, t, x]) => `<details class="acc big hbd" data-h="${id}" data-k="${k}"><summary><span class="dic ${id === 'model' ? 'sheet' : ''}">${ic(i)}</span><span><b>${esc(t)}</b><small>${esc(x)}</small></span>${k === 'p' && !P.unlocked() ? `<i class="hlk" title="Opens with the code">${ic('key-round', 's')}</i>` : ''}${ic('chevron-right', 's')}</summary><div class="accb"><div class="hbx"></div></div></details>`;
  const seen = new Set(), need = B.sections.filter(x => x.sit === st.id).flatMap(x => (x.blocks || []).filter(b => b.t === 'await').flatMap(b => b.items)).filter(a => !seen.has(a.k) && seen.add(a.k));
  $('#app').innerHTML = `<div class="wrap page hub" id="hub"><a class="back" href="#/">${ic('arrow-left', 's')}Data room</a>
    <header class="phead"><span class="cic big">${ic('presentation')}</span><div><h1>${esc(st.title)}</h1><p>${esc(s.lede)}</p></div></header>
    <h2 class="sh">Agenda</h2>${row(['d', h.agenda, 'clipboard-list', 'Agenda', 'PDF, with space for comments']).replace('class="acc big hbd"', 'class="acc big hbd ag" open')}
    ${h.groups.map(g => `<h2 class="sh">${esc(g.h)}</h2><p class="hsub">${esc(g.x)}</p><div class="hgr">${g.items.filter(x => x[0] === 'p' || S.byId[x[1]]).map(row).join('')}</div>`).join('')}
    ${need.length ? `<h2 class="sh">Still needed</h2><details class="acc big hbd"><summary><span class="dic">${ic('hourglass')}</span><span><b>Papers still to come</b><small>Who brings each one. Add it here when it is received</small></span><i class="cnt num">${need.length}</i>${ic('chevron-right', 's')}</summary><div class="accb" id="hneed">${renderBlocks([{ t: 'await', h: 'Papers still to come', items: need }], B)}</div></details>` : ''}
    <h2 class="sh">More</h2><div class="hmore">${S.tl.items.length ? `<a class="drow" href="#/m"><span class="dic">${ic('calendar-check')}</span><span class="dm"><b>Previous meetings</b><span class="dsum">Timeline, notes, achievements and research</span></span><span class="dx">${ic('chevron-right', 's')}</span></a>` : ''}<a class="drow" href="#/p"><span class="dic">${ic('folder')}</span><span class="dm"><b>Workstream papers</b><span class="dsum">Partnership, property, licences, accounts and agreements, each on its own</span></span><span class="dx">${ic('chevron-right', 's')}</span></a>
      ${st.tracks.map(t => `<a class="drow" href="#/board/${t.home}"><span class="dic">${ic(t.i)}</span><span class="dm"><b>${esc(t.n)}</b><span class="dsum">${esc(t.x)}</span></span><span class="dx">${ic('chevron-right', 's')}</span></a>`).join('')}</div></div>${footer()}`;
  const fillRow = d => { if (!d.open || !d.dataset.h || d.dataset.ready) return; d.dataset.ready = '1'; const box = $('.hbx', d), id = d.dataset.h;
    if (d.dataset.k === 'p') return P.embed(box, id, () => { $$('.hlk').forEach(x => x.remove()); $$('.hbd[data-k=p]').forEach(x => { delete x.dataset.ready; fillRow(x); }); cmtPaint(); });
    if (d.classList.contains('ag')) { box.innerHTML = '<div></div><section class="cmt" id="cmt"></section>'; inlineDoc(box.firstChild, S.byId[id]); cmtPaint(); } else inlineDoc(box, S.byId[id]); };
  $$('.hbd').forEach(d => { d.addEventListener('toggle', () => fillRow(d)); fillRow(d); });
  const nd = $('#hneed'); if (nd) { wire(nd); resPaint(nd); }
  scrollTo(0, 0);
}
function hubOpen(doc) { const d = doc && $(`.hbd[data-h="${CSS.escape(doc)}"]`); if (!d) return; d.open = true; d.scrollIntoView({ block: 'start' }); }

/* comments on the agenda: kept on the device, and shared with everyone in the room once published. Published comments are encrypted with the code. */
const CM = { path: 'data/comments.json', mine: () => store.get('pihs-cmt', []), all: null };
async function cmtLoad() {
  let pub = { rev: 0, items: [] }; try { pub = await fetch(CM.path, { cache: 'no-cache' }).then(r => r.ok ? r.json() : pub); } catch {}
  const loc = store.get('pihs-cmt-cache', null); const all = CM.all && CM.all.rev > pub.rev ? CM.all : loc && loc.rev > pub.rev ? loc : pub; CM.all = all;
  if (!P.unlocked()) return { hidden: all.items.length, items: [] };
  const items = await Promise.all(all.items.map(async x => { try { return { ...JSON.parse(await P.unseal(x.e)), id: x.id, at: x.at, pub: true }; } catch { return null; } }));
  return { hidden: 0, items: items.filter(Boolean) };
}
const cmtText = xs => `Comments on the agenda, 23 December 2026\n\n${xs.map(x => `${x.n}: ${x.t}`).join('\n\n')}`;
async function cmtPaint(note = '') {
  const el = $('#cmt'); if (!el) return; const { hidden, items } = await cmtLoad(), ids = new Set(items.map(x => x.id));
  const mine = CM.mine().filter(x => !ids.has(x.id)), all = [...items, ...mine].sort((a, b) => a.at.localeCompare(b.at)), keep = { n: $('[name=n]', el)?.value ?? store.get('pihs-cmt-name', ''), t: $('[name=t]', el)?.value || '' };
  el.innerHTML = `<h3>${ic('message-square', 's')}Comments${all.length ? `<i class="cnt num">${all.length}</i>` : ''}</h3>
    ${hidden ? `<p class="cmh">${ic('key-round', 's')}<span>${hidden} shared comment${hidden > 1 ? 's' : ''}. <button type="button" class="lnk" data-cu>Enter the code to read</button></span></p>` : ''}
    ${all.length ? `<ul class="cml">${all.map(x => `<li><p><b>${esc(x.n)}</b><small>${esc(fmtDate(x.at.slice(0, 10)))}, ${x.pub ? 'shared' : 'on this device'}</small></p><p class="cmx">${esc(x.t)}</p>${x.pub ? '' : `<span class="cma"><button type="button" class="lnk" data-cp="${x.id}">Publish to the room</button><button type="button" class="lnk" data-cx="${x.id}">Remove</button></span>`}</li>`).join('')}</ul>` : ''}
    <form class="cmf"><input name="n" maxlength="60" placeholder="Your name" aria-label="Your name" autocomplete="name" required value="${esc(keep.n)}"><textarea name="t" rows="2" maxlength="1500" placeholder="Write a comment" aria-label="Comment" required>${esc(keep.t)}</textarea>
      <div class="cmb"><button class="btn sm" type="submit">${ic('message-square', 's')}<span>Add comment</span></button>${all.length ? `<button class="btn sm ghost" type="button" data-cs>${ic('external-link', 's')}<span>Send comments</span></button>` : ''}</div></form><p class="cmn" role="status">${esc(note)}</p>`;
  const f = $('form', el);
  f.onsubmit = e => { e.preventDefault(); const n = f.n.value.trim(), t = f.t.value.trim(); if (!n || !t) return; const x = { id: Math.random().toString(36).slice(2, 10), n, t, at: new Date().toISOString() };
    store.set('pihs-cmt-name', n); store.set('pihs-cmt', [...CM.mine(), x]); if (!CM.mine().some(y => y.id === x.id)) { $('.cmn', el).textContent = 'This browser does not allow saving. Copy your comment before you leave.'; return; }
    f.t.value = ''; if (RES.key() && P.unlocked()) cmtPublish(x.id); else cmtPaint('Saved on this device. Use Send comments to share it.'); };
  $$('[data-cx]', el).forEach(b => b.onclick = () => { if (!confirm('Remove this comment?')) return; store.set('pihs-cmt', CM.mine().filter(x => x.id !== b.dataset.cx)); cmtPaint(); });
  $$('[data-cp]', el).forEach(b => b.onclick = () => cmtPublish(b.dataset.cp));
  const un = $('[data-cu]', el); if (un) un.onclick = () => P.ask(() => { $$('.hlk').forEach(x => x.remove()); $$('.hbd[data-k=p]').forEach(x => { delete x.dataset.ready; x.dispatchEvent(new Event('toggle')); }); cmtPaint(); });
  const sd = $('[data-cs]', el); if (sd) sd.onclick = async () => { const text = cmtText(all); if (navigator.share) { try { await navigator.share({ text }); } catch {} } else open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); };
}
async function cmtPublish(id) {
  if (!P.unlocked()) return P.ask(() => { cmtPublish(id); });
  if (!RES.key()) return cmtKey(id);
  const x = CM.mine().find(y => y.id === id); if (!x) return;
  try { const e = await P.seal(JSON.stringify({ n: x.n, t: x.t })); CM.all = await putJson(CM.path, cur => ({ ...cur, items: [...(cur.items || []).filter(y => y.id !== id), { id, at: x.at, e }] }), 'Add comment'); store.set('pihs-cmt-cache', CM.all); store.set('pihs-cmt', CM.mine().filter(y => y.id !== id)); cmtPaint('Shared with everyone who has the code. It can take a minute to appear for others.'); }
  catch (er) { cmtPaint(er.message === 'key' ? 'The access key was not accepted. The comment is still saved on this device.' : 'It could not be published. The comment is still saved on this device.'); }
}
function cmtKey(id) {
  let d = $('#rsd'); if (!d) { d = document.createElement('dialog'); d.id = 'rsd'; d.className = 'sheet rsd'; document.body.append(d); }
  d.innerHTML = `<form method="dialog" class="rsf"><p class="rsq">Publish to the room</p><label class="rsk">${ic('key-round', 's')}<input type="password" name="k" placeholder="GitHub access key" autocomplete="off" aria-label="GitHub access key" required></label><p class="rsh">Needed once on this device. Without it, use Send comments.</p><div class="rsb"><button type="button" class="btn sm ghost" data-close>Cancel</button><button type="submit" class="btn sm">${ic('check', 's')}<span>Publish</span></button></div></form>`;
  $('[data-close]', d).onclick = () => d.close(); $('form', d).onsubmit = e => { e.preventDefault(); store.set('pihs-gh-key', $('[name=k]', d).value.trim()); d.close(); cmtPublish(id); }; d.showModal();
}
/* a section can carry an interactive page of its own, shown in a frame inside the section */
function inlinePage(p, pg) {
  if (pg.blocks) {   // a view built from the section's own blocks, with a full-screen page of its own
    const B = S.board;
    p.innerHTML = `<div class="xpage xin"><div class="xbar"><span class="xt">${ic(pg.i || 'globe', 's')}<span><b>${esc(pg.t)}</b><small>${esc(pg.x || '')}</small></span></span>
      <span class="xact">${pg.edit ? `<a class="btn sm" href="${esc(pg.edit)}">${ic('pencil', 's')}<span>Edit a copy</span></a>` : ''}${pg.full ? `<a class="btn sm" href="${esc(pg.full)}" target="_blank" rel="noopener">${ic('maximize-2', 's')}<span>Full screen</span></a>` : ''}</span></div>
      <div class="sgrid">${renderBlocks(pg.blocks, { ...B, meetings: S.meet.meetings, sides: S.meet.sides })}</div></div>`;
    wire(p); return;
  }
  const full = pg.src.replace(/[?&]embed=1/, '');
  p.innerHTML = `<div class="xpage"><div class="xbar"><span class="xt">${ic(pg.i || 'globe', 's')}<span><b>${esc(pg.t)}</b><small>${esc(pg.x || '')}</small></span></span><a class="btn sm" href="${esc(full)}" target="_blank" rel="noopener">${ic('external-link', 's')}<span>Full screen</span></a></div>
    <iframe src="${esc(pg.src)}" title="${esc(pg.t)}" loading="lazy"></iframe></div>`;
}
function showTab(doc) {
  if ($('#hub')) return hubOpen(doc);
  const m = $('#bmain'), s = S.secById[S.curSec]; if (!m || !s) return;
  const page = (s.pages || []).find(p => p.id === doc);
  if (doc && !page && !s.docs.includes(doc)) doc = '';
  const changed = S.tabOf !== null && S.tabOf !== doc; S.tabOf = doc;
  $$('.stabs a', m).forEach(a => { if (a.dataset.tab === doc) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  $$('.spanel', m).forEach(p => { p.hidden = p.dataset.panel !== doc; });
  if (doc) { const p = $(`.spanel[data-panel="${doc}"]`, m); if (!p.dataset.ready) { p.dataset.ready = '1'; if (page) inlinePage(p, page); else inlineDoc(p, S.byId[doc]); } if (page && changed) $('.stabs', m)?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  const t = $('.stabs', m);
  if (t) { t.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (changed && t.getBoundingClientRect().top < 60) t.scrollIntoView({ block: 'start' }); }
}


/* ------------------------------------------------------------------ notes added against each point, kept in the repository */
const GH = { repo: 'iabdullahmalik1/pihs-data-room', branch: 'main', path: 'data/resolutions.json' };
const RES = { data: null, key: () => store.get('pihs-gh-key') || '' };
const b64 = str => btoa(unescape(encodeURIComponent(str)));
const unb64 = str => decodeURIComponent(escape(atob(str.replace(/\n/g, ''))));
async function resLoad() {
  if (RES.data) return RES.data;
  let pub = { rev: 0, items: [] };
  try { pub = await fetch(GH.path, { cache: 'no-cache' }).then(r => r.ok ? r.json() : pub); } catch {}
  let loc = null; try { loc = JSON.parse(store.get('pihs-res-cache') || 'null'); } catch {}
  RES.data = loc && loc.rev > pub.rev ? loc : pub;
  return RES.data;
}
async function gh(path, opt = {}) {
  const r = await fetch(`https://api.github.com/repos/${GH.repo}/contents/${path}`, { ...opt, headers: { Authorization: `Bearer ${RES.key()}`, Accept: 'application/vnd.github+json', ...(opt.headers || {}) } });
  if (r.status === 401 || r.status === 403) { store.set('pihs-gh-key', ''); throw new Error('key'); }
  return r;
}
const resCommit = async (change, msg) => { const n = await putJson(GH.path, change, msg); RES.data = n; store.set('pihs-res-cache', JSON.stringify(n)); return n; };
async function putJson(path, change, msg) {   // read the latest file, apply the change, write it back; retry once on a clash
  for (let n = 0; n < 2; n++) {
    const r = await gh(`${path}?ref=${GH.branch}`);
    let cur = { rev: 0, items: [] }, sha;
    if (r.ok) { const j = await r.json(); sha = j.sha; cur = JSON.parse(unb64(j.content)); }
    const next = change(cur); next.rev = (cur.rev || 0) + 1;
    const w = await gh(path, { method: 'PUT', body: JSON.stringify({ message: msg, content: b64(JSON.stringify(next, null, 1) + '\n'), branch: GH.branch, ...(sha ? { sha } : {}) }) });
    if (w.ok) return next;
    if (w.status !== 409 && w.status !== 422) throw new Error('save');
  }
  throw new Error('save');
}
async function resUpload(file) {
  const data = await new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1]); fr.onerror = no; fr.readAsDataURL(file); });
  const safe = file.name.replace(/[^\w.\- ]+/g, '').replace(/\s+/g, ' ').trim() || 'document';
  const path = `files/notes/${Date.now()}-${safe}`;
  const w = await gh(encodeURI(path), { method: 'PUT', body: JSON.stringify({ message: `Add document: ${safe}`, content: data, branch: GH.branch }) });
  if (!w.ok) throw new Error('upload');
  return { name: file.name, path };
}
function resPaint(root) {
  const slots = $$('[data-gres]', root); if (!slots.length) return;
  resLoad().then(d => slots.forEach(el => {
    const list = d.items.filter(x => x.g === el.dataset.gres);
    el.innerHTML = list.map(x => `<div class="gr"><span class="gri">${ic('check', 's')}</span><div class="grt"><p>${esc(x.t)}</p>
      ${x.doc ? `<a class="grd" href="${encodeURI(x.doc.path)}" target="_blank" rel="noopener">${ic('paperclip', 's')}<span>${esc(x.doc.name)}</span></a>` : ''}
      <small>${esc(fmtDate(x.at.slice(0, 10)))}</small></div><button class="grx" type="button" data-grx="${x.id}" aria-label="Remove">${ic('x', 's')}</button></div>`).join('');
    el.closest('li')?.classList.toggle('has', list.length > 0);
  }));
}
function resDialog(key) {
  const li = $(`[data-g="${key}"]`), text = li ? $('.gt', li).textContent : '';
  let dlg = $('#rsd');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'rsd'; dlg.className = 'sheet rsd'; document.body.append(dlg); }
  const needKey = !RES.key();
  dlg.innerHTML = `<form method="dialog" class="rsf"><p class="rsq">${esc(text)}</p>
    <textarea name="t" rows="4" required placeholder="Write here" aria-label="Text"></textarea>
    <label class="rsa">${ic('paperclip', 's')}<span data-fn>Attach a document</span><input type="file" name="f" hidden></label>
    ${needKey ? `<label class="rsk">${ic('key-round', 's')}<input type="password" name="k" placeholder="GitHub access key" autocomplete="off" aria-label="GitHub access key" required></label><p class="rsh">Needed once on this device to save to the repository.</p>` : ''}
    <p class="rse" role="alert" hidden></p>
    <div class="rsb"><button type="button" class="btn sm ghost" data-close>Cancel</button><button type="submit" class="btn sm">${ic('check', 's')}<span>Save</span></button></div></form>`;
  const f = $('form', dlg), err = $('.rse', dlg);
  $('[name=f]', dlg).onchange = e => { $('[data-fn]', dlg).textContent = e.target.files[0]?.name || 'Attach a document'; };
  $('[data-close]', dlg).onclick = () => dlg.close();
  f.onsubmit = async e => {
    e.preventDefault(); err.hidden = true;
    const t = f.t.value.trim(); if (!t) return;
    if (needKey) store.set('pihs-gh-key', f.k.value.trim());
    const btn = $('[type=submit]', f); btn.disabled = true; btn.lastElementChild.textContent = 'Saving…';
    try {
      const file = f.f.files[0];
      if (file && file.size > 20e6) throw new Error('size');
      const doc = file ? await resUpload(file) : null;
      const item = { id: Math.random().toString(36).slice(2, 10), g: key, t, doc, at: new Date().toISOString() };
      await resCommit(cur => ({ ...cur, items: [...(cur.items || []), item] }), `Add note to ${key}`);
      dlg.close(); resPaint($('#bmain') || $('#hneed')); toast('Saved');
    } catch (x) {
      err.hidden = false;
      err.textContent = x.message === 'key' ? 'The access key was not accepted. Check it and try again.' : x.message === 'size' ? 'The document is over 20 MB.' : 'Could not save. Check the connection and try again.';
      btn.disabled = false; btn.lastElementChild.textContent = 'Save';
    }
  };
  dlg.showModal(); setTimeout(() => f.t.focus(), 30);
}
async function resRemove(id) {
  if (!RES.key()) { const k = prompt('GitHub access key'); if (!k) return; store.set('pihs-gh-key', k.trim()); }
  if (!confirm('Remove this?')) return;
  try {
    const item = (await resLoad()).items.find(x => x.id === id);
    await resCommit(cur => ({ ...cur, items: (cur.items || []).filter(x => x.id !== id) }), 'Remove note');
    if (item?.doc) { try { const r = await gh(`${encodeURI(item.doc.path)}?ref=${GH.branch}`); if (r.ok) { const j = await r.json(); await gh(encodeURI(item.doc.path), { method: 'DELETE', body: JSON.stringify({ message: 'Remove document', sha: j.sha, branch: GH.branch }) }); } } catch {} }
    resPaint($('#bmain') || $('#hneed')); toast('Removed');
  } catch (x) { toast(x.message === 'key' ? 'The access key was not accepted' : 'Could not remove'); }
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-gadd]'); if (a) { e.preventDefault(); resDialog(a.dataset.gadd); return; }
  const x = e.target.closest('[data-grx]'); if (x) { e.preventDefault(); resRemove(x.dataset.grx); }
});

/* ------------------------------------------------------------------ a document shown inside its agenda item */
function pickFile(d) { const i = d.files.findIndex(f => f.ext === 'pdf'); if (i >= 0) return i; const j = d.files.findIndex(f => f.view?.type === 'pdf'); return j >= 0 ? j : 0; }
function extent(d) { const a = []; if (d.pages) a.push(`${d.pages} page${d.pages > 1 ? 's' : ''}`); if (d.sheets) a.push(`${d.sheets} sheet${d.sheets > 1 ? 's' : ''}`); return a.join(', '); }
function locLabel(d, s) { if (!s) return extent(d); if (s.sheet) return `Sheet: ${s.sheet}`; return `Page ${s.page}`; }
function sectionHref(d, s) { if (!s) return `#/d/${d.id}`; const f = s.file || 0; return s.sheet ? `#/d/${d.id}?f=${f}&s=${encodeURIComponent(s.sheet)}` : `#/d/${d.id}?f=${f}&p=${s.page}`; }
function inlineDoc(box, d) {
  const fi = pickFile(d), f = d.files[fi], sheet = f.view?.type === 'sheet';
  box.innerHTML = `<section class="idoc"><header class="idh"><span class="dic ${sheet ? 'sheet' : ''}">${ic(KIND_ICON(d))}</span><div class="idt"><b>${esc(d.title)}</b><span>${esc(d.kind)}<i></i>${esc(fmtDate(d.date))}<i></i>${esc(extent(d))}</span></div>
    <div class="ida">${sheet || S.meet?.meetings.some(m => m.id === d.id) ? '' : `<span class="izm" role="group" aria-label="Zoom"><button class="ib" type="button" data-iz="-" aria-label="Zoom out" title="Zoom out">${ic('zoom-out', 's')}</button><button class="izv num" type="button" data-iz="0" aria-label="Fit to width" title="Fit to width">Fit</button><button class="ib" type="button" data-iz="+" aria-label="Zoom in" title="Zoom in">${ic('zoom-in', 's')}</button></span>`}<a class="btn sm ghost" href="#/d/${d.id}?f=${fi}">${ic('maximize-2', 's')}<span>${S.meet?.meetings.some(m => m.id === d.id) ? 'Open the PDF' : 'Full screen'}</span></a><a class="btn sm ghost" href="${encodeURI(f.url)}" download="${esc(f.name)}">${ic('download', 's')}<span>Download</span></a></div></header>
    ${d.summary && !S.meet?.meetings.some(m => m.id === d.id) ? `<p class="ids">${esc(d.summary)}</p>` : ''}<div class="idb"></div></section>`;
  const body = $('.idb', box);
  if (S.meet?.meetings.some(m => m.id === d.id)) {   // meeting notes read as a designed page; the PDF stays one click away
    body.classList.add('inote');
    body.innerHTML = `<div class="sgrid">${renderBlocks([{ t: 'meeting', id: d.id }], { ...S.board, meetings: S.meet.meetings, sides: S.meet.sides })}</div>`;
    wire(body); return;
  }
  return sheet ? inlineSheet(body, f) : inlinePdf(body, f);
}
async function inlinePdf(body, f) {
  body.innerHTML = `<div class="iload"><div class="spin"></div>Loading pages…</div>`;
  const { lib } = await pdfjs();
  let doc;
  try { doc = await lib.getDocument({ url: f.view.url, cMapUrl: 'vendor/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: 'vendor/pdfjs/standard_fonts/' }).promise; }
  catch { body.innerHTML = `<p class="empty">This file cannot be shown here. Use Download to open it.</p>`; return; }
  const v1 = (await doc.getPage(1)).getViewport({ scale: 1 }), n = doc.numPages;
  body.innerHTML = `<div class="ipgs">${Array.from({ length: n }, (_, k) => `<figure class="ipg" data-p="${k + 1}" style="aspect-ratio:${v1.width}/${v1.height}"><figcaption class="num">Page ${k + 1} of ${n}</figcaption></figure>`).join('')}</div>`;
  let z = 1; const wrap = $('.ipgs', body), box = body.closest('.idoc'), lab = $('.izv', box);
  const zoom = v => { z = Math.max(.5, Math.min(3, v)); const mid = (body.scrollLeft + body.clientWidth / 2) / Math.max(1, body.scrollWidth);
    wrap.style.setProperty('--iz', z); wrap.style.setProperty('--ibw', body.clientWidth - 2 + 'px'); body.classList.toggle('izd', z > 1); if (lab) lab.textContent = z === 1 ? 'Fit' : Math.round(z * 100) + '%';
    body.scrollLeft = mid * body.scrollWidth - body.clientWidth / 2;
    clearTimeout(body._t); body._t = setTimeout(() => $$('.ipg', body).forEach(x => { x.dataset.old = '1'; io.unobserve(x); io.observe(x); }), 180); };
  $$('[data-iz]', box).forEach(b => b.onclick = () => zoom(b.dataset.iz === '0' ? 1 : b.dataset.iz === '+' ? z * 1.25 : z / 1.25));
  const io = new IntersectionObserver(es => es.forEach(async e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const pg = await doc.getPage(+e.target.dataset.p), vp0 = pg.getViewport({ scale: 1 });
    e.target.style.aspectRatio = `${vp0.width}/${vp0.height}`;
    const dpr = Math.min(devicePixelRatio || 1, 2), vp = pg.getViewport({ scale: (e.target.clientWidth || 800) * dpr / vp0.width });
    const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
    await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
    if (e.target.dataset.old) { delete e.target.dataset.old; e.target.querySelectorAll('canvas').forEach(c => c.remove()); }
    e.target.prepend(cv);
  }), { rootMargin: '900px 0px' });
  $$('.ipg', body).forEach(x => io.observe(x));
}
async function inlineSheet(body, f) {
  const sheets = f.view.sheets, cache = {}, LIM = 300;
  body.innerHTML = `<div class="ish"><div class="ishtabs" role="tablist" aria-label="Sheets">${sheets.map((x, k) => `<button role="tab" data-si="${k}" aria-selected="${k === 0}">${esc(x.name)}</button>`).join('')}</div><div class="ishg"></div></div>`;
  const g = $('.ishg', body);
  async function show(k) {
    $$('[data-si]', body).forEach(b => b.setAttribute('aria-selected', String(+b.dataset.si === k)));
    g.innerHTML = `<div class="iload"><div class="spin"></div>Loading ${esc(sheets[k].name)}…</div>`;
    const data = cache[k] ||= await fetch(sheets[k].url).then(r => r.json());
    const rows = data.data.slice(0, LIM);
    let cols = 0; rows.forEach(r => { for (let c = r.length - 1; c >= cols; c--) if (r[c]) { cols = c + 1; break; } });
    const w = data.widths.slice(0, cols);
    const tr = (r, k2) => { let h = ''; for (let c = 0; c < cols; c++) { const v = r[c] || '', num = isNum(v); let span = 1;
        if (v && !num && v.length * 7 > w[c]) { while (c + span < cols && !r[c + span] && span < 12) span++; }
        h += `<td${span > 1 ? ` colspan="${span}"` : ''}${num ? ' class="n"' : ''}>${esc(v)}</td>`; c += span - 1; }
      return `<tr><th>${k2 + 1}</th>${h}</tr>`; };
    g.innerHTML = `<div class="ishs"><table style="width:${44 + w.reduce((a, b) => a + b, 0)}px"><colgroup><col style="width:44px">${w.map(x => `<col style="width:${x}px">`).join('')}</colgroup>
      <thead><tr><th></th>${w.map((_, j) => `<th>${colName(j)}</th>`).join('')}</tr></thead><tbody>${rows.map(tr).join('')}</tbody></table></div>
      ${data.rows > LIM ? `<p class="fine">The first ${LIM} of ${nf.format(data.rows)} rows. Open full screen for the rest.</p>` : ''}`;
  }
  $$('[data-si]', body).forEach(b => b.onclick = () => show(+b.dataset.si));
  show(0);
}

/* ------------------------------------------------------------------ print route: one section or meeting notes on A4 */
function printView(id) {
  document.body.classList.add('print');
  ['#nav', '#vw', '#pal', '#scrim', '#agd'].forEach(s => $(s)?.remove());
  const B = S.board, data = { ...B, meetings: S.meet.meetings, sides: S.meet.sides };
  let title, lede, body, kicker;
  if (id.startsWith('board-')) {
    const s = S.secById[id.slice(6)]; const st = sitOf(s.sit) || curSit();
    kicker = `${st.title || 'Board meeting'}, ${st.n}, ${fmtDate(st.date)}${s.n ? ` · Agenda item ${s.n}` : ''}`; title = s.title; lede = s.lede;
    body = renderBlocks(s.blocks, data);
    const docs = s.docs.filter(d => S.byId[d]).map(d => `<li>${esc(S.byId[d].title)}<span>${esc(S.byId[d].kind)}, ${esc(fmtDate(S.byId[d].date))}</span></li>`).join('');
    if (docs) body += `<section class="card full"><header class="ch"><h3>Documents for this item</h3></header><ul class="plist">${docs}</ul></section>`;
  } else {
    const m = S.meet.meetings.find(x => x.id === id);
    kicker = 'Meeting notes'; title = m.title || `Meeting notes, ${fmtDate(m.date)}`; lede = m.short || '';
    body = renderBlocks([{ t: 'meeting', id }], data);
  }
  $('#app').innerHTML = `<div class="ppage"><header class="pph"><div class="ppm"><img src="assets/brand/pihs-seal-96.png" alt="" width="34" height="34"><span>Prime Institute of Health Sciences</span><img class="dao" src="assets/brand/dao-logo-light.png" alt="" height="22"></div>
    <p class="ppk">${esc(kicker)}</p><h1>${esc(title)}</h1>${lede ? `<p class="ppl">${esc(lede)}</p>` : ''}</header><div class="sgrid">${body}</div></div>`;
  const imgs = $$('img'); Promise.all(imgs.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }))).then(() => document.fonts.ready).then(() => { window.__ready = true; });
}

/* ------------------------------------------------------------------ search palette and viewer (unchanged) */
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
  if (!$('#vw').classList.contains('on')) document.body.style.overflow = '';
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
    palHits = recent.map(d => ({ href: `#/d/${d.id}` }));
    res.innerHTML = `<div class="pal-g">Recent documents</div>` + recent.map((d, i) => hitDoc(d, [], i)).join('');
    paintSel(); return;
  }
  const docHits = S.docs.filter(visible).filter(d => { const hay = `${d.title} ${d.kind} ${d.summary} ${d.by} ${d.period} ${fmtDate(d.date)}`.toLowerCase(); return terms.every(t => hay.includes(t)); });
  let html = '';
  docHits.slice(0, 6).forEach(d => { palHits.push({ href: `#/d/${d.id}` }); html += (palHits.length === 1 ? '<div class="pal-g">Documents</div>' : '') + hitDoc(d, terms, palHits.length - 1); });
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
  else if (e.key === 'Escape' && $('#vw').classList.contains('on') && !typing) go(S.back || '#/');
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
  $('#vclose').onclick = () => go(S.back || '#/');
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
  if (d.files.length > 1) h += `<h4>${d.collection ? 'Months' : d.files.length > 3 ? 'Documents' : 'Formats'}</h4><div class="files">${d.files.map((f, i) => `<button data-f="${i}" aria-current="${i === V.f}">${esc(f.label)}</button>`).join('')}</div>`;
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
    $('#pload')?.remove(); pnum.value = viewer.currentPageNumber || 1;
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
    if (!data || !grid.isConnected) return;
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
    const sb = $('#sbody'); if (!sb) return; sb.innerHTML = h;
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
