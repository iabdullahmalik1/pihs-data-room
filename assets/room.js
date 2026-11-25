/* PIHS Data Room. Home: categories, the board meeting, the timeline of events and systems.
   Board meeting: one section at a time, with the agenda as a table that also opens as a pop-up.
   Every document opens in a page with its files, sections and pages, and in the original viewer. */
import { ICONS } from './icons.js';
import { renderBlocks, wire, setCtx, agendaTable } from './viz.js';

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
const CTX = { docTitle: id => S.byId[id]?.title, print: !!PRINT };
const KIND_ICON = d => d.files[0]?.view?.type === 'sheet' ? 'file-spreadsheet' : d.cat === 'board' ? 'presentation' : 'file-text';

/* ------------------------------------------------------------------ boot */
async function boot() {
  try {
    const get = u => fetch(u, { cache: 'no-cache' }).then(r => r.json());
    const [m, b, mt, ln] = await Promise.all(['data/manifest.json', 'data/board.json', 'data/meetings.json', 'data/links.json'].map(get));
    S.m = m; S.board = b; S.meet = mt; S.links = ln.links;
  } catch (e) { $('#app').innerHTML = `<div class="wrap"><p class="err">The data room could not load. Check the connection and reload the page.</p></div>`; return; }
  S.docs = S.m.docs.slice().sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
  S.docs.forEach(d => (S.byId[d.id] = d));
  S.secById = Object.fromEntries(S.board.sections.map(s => [s.id, s]));
  setCtx(CTX);
  if (PRINT) return printView(PRINT);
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
  const dlg = $('#agd');
  $('#agd-body').innerHTML = agendaTable(S.board);
  $('#agd-x').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $$('#agd-body a', dlg).forEach(a => a.addEventListener('click', () => dlg.close()));
  document.addEventListener('click', e => { const t = e.target.closest('[data-agenda]'); if (t) { e.preventDefault(); dlg.showModal(); } });
  addEventListener('scroll', () => $('#nav').classList.toggle('s', scrollY > 4), { passive: true });
  live();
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
function route() {
  const { parts, q } = parseHash();
  const top = parts[0] || '';
  if (top === 'd' && S.byId[parts[1]]) {
    if (S.view === null) renderMain('');
    if (!$('#dp').classList.contains('on') || S.dpId !== parts[1]) openDoc(parts[1], true);
    openViewer(parts[1], { f: +q.f || 0, p: +q.p || 0, s: q.s || '', q: q.q || '' });
    return;
  }
  closeViewer(true);
  if (top === 'v' && S.byId[parts[1]]) { if (S.view === null) renderMain(''); openDoc(parts[1], false, q.tab); return; }
  closeDoc(true);
  const key = top === 'board' ? `board/${parts[1] || 'agenda'}` : top === 'c' && parts[1] ? `c/${parts[1]}` : '';
  renderMain(key);
}
function renderMain(key) {
  if (S.view === key) return;
  const prevBoard = (S.view || '').startsWith('board/');
  S.view = key;
  document.body.dataset.view = key.split('/')[0] || 'home';
  if (key.startsWith('board/')) return renderBoard(key.slice(6), prevBoard);
  if (key.startsWith('c/')) return renderCat(key.slice(2));
  renderHome();
}

/* ------------------------------------------------------------------ home */
const catDocs = k => S.docs.filter(d => d.cat === k);
function renderHome() {
  const B = S.board, M = B.meeting;
  const cats = B.cats.map(c => { const ds = catDocs(c.k); return `<a class="cat ${c.k}" href="${c.k === 'board' ? '#/board' : '#/c/' + c.k}"><span class="cic">${ic(c.i)}</span><span class="cn">${esc(c.n)}</span><span class="cd">${esc(c.d)}</span><span class="cc num">${ds.length} document${ds.length === 1 ? '' : 's'}${ic('chevron-right', 's')}</span></a>`; }).join('');
  const ev = B.events.map(e => `<a class="ev ${e.now ? 'now' : ''} ${e.d > M.date ? 'fut' : ''}" href="${e.now ? '#/board' : e.doc ? '#/v/' + e.doc : '#/board/timeline'}"><span class="evd num">${esc(fmtDate(e.d))}</span><b>${esc(e.t)}</b><span>${esc(e.s)}</span></a>`).join('');
  const links = S.links.map(l => l.u ? `<a class="sys" href="${esc(l.u)}" target="_blank" rel="noopener">${ic(l.i)}<span><b>${esc(l.t)}</b><small>${esc(l.d)}</small></span>${ic('external-link', 's')}</a>` : `<span class="sys off">${ic(l.i)}<span><b>${esc(l.t)}</b><small>Link to be added</small></span></span>`).join('');
  const nowIdx = B.events.findIndex(e => e.now);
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
    <a class="feature" href="#/board">
      <div class="fl"><span class="fe">${ic('presentation', 's')}${esc(longDate(M.date))}</span><h2>Board meeting</h2>
        <p>${B.agenda.length} agenda items, ${esc(M.limit.toLowerCase())}. Grievances, work delivered, accounts, budget and rent, each with its documents.</p></div>
      <div class="fr"><span class="btn light">${ic('arrow-right')}Open the meeting</span><button class="btn ghost" data-agenda>${ic('clipboard-list')}Agenda</button></div>
    </a>
    <h2 class="sh">Documents by category</h2>
    <div class="cats">${cats}</div>
    <h2 class="sh">Timeline of events</h2>
    <div class="evs" id="evs" tabindex="0" aria-label="Timeline of events">${ev}</div>
    <h2 class="sh">Systems</h2>
    <div class="syss">${links}</div>
  </div>
  ${footer()}`;
  $('#hsearch').onclick = () => openPalette();
  const evs = $('#evs'), nowEl = evs.children[nowIdx];
  if (nowEl) requestAnimationFrame(() => { evs.scrollLeft = Math.max(0, nowEl.offsetLeft - evs.clientWidth / 2 + nowEl.clientWidth / 2); });
  live(); scrollTo(0, 0);
}
const footer = () => `<footer class="foot"><div class="wrap"><div class="fm"><img src="assets/brand/pihs-seal-96.png" alt="" width="28" height="28"><span>PIHS Data Room</span></div><p>Prepared by DAO PropTech Consultants. Original files stay downloadable. Identity and account numbers are masked.</p><p class="built">Updated ${esc(fmtDate(S.m.built.slice(0, 10)))}</p></div></footer>`;

/* ------------------------------------------------------------------ category */
function docRow(d) {
  const ext = (d.files[0]?.ext || '').toUpperCase();
  return `<a class="drow" href="#/v/${d.id}"><span class="dic ${d.files[0]?.view?.type === 'sheet' ? 'sheet' : ''}">${ic(KIND_ICON(d))}</span>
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
  const B = S.board, s = S.secById[id] || S.secById.agenda, i = B.sections.indexOf(s);
  const side = B.sections.map((x, k) => `<a href="#/board/${x.id}" class="${x.id === s.id ? 'on' : ''}" ${x.id === s.id ? 'aria-current="page"' : ''}>${ic(x.i)}<span>${esc(x.nav)}</span></a>`).join('');
  const docs = s.docs.filter(d => S.byId[d]).map(d => `<a class="dcard" href="#/v/${d}">${ic(KIND_ICON(S.byId[d]))}<span><b>${esc(S.byId[d].title)}</b><small>${esc(S.byId[d].kind)}, ${esc(fmtDate(S.byId[d].date))}</small></span></a>`).join('');
  const pdf = S.byId[s.pdf]?.files[0];
  const prev = B.sections[i - 1], next = B.sections[i + 1];
  const body = s.id === 'agenda' ? `<section class="card flush">${agendaTable(B)}</section>` : renderBlocks(s.blocks, { ...B, meetings: S.meet.meetings, sides: S.meet.sides });
  const shell = $('#board');
  const html = `<div class="bhead"><div class="bt"><a class="back" href="#/">${ic('arrow-left', 's')}Data room</a><h1>Board meeting<span>${esc(fmtDate(B.meeting.date))}</span></h1></div>
      <div class="bact"><button class="btn sm" data-agenda>${ic('clipboard-list', 's')}Agenda</button></div></div>
    <div class="blay"><nav class="bside" aria-label="Sections">${side}</nav>
      <main class="bmain" id="bmain" tabindex="-1">
        <header class="shead"><span class="sn num">${i + 1}</span><div><h2>${esc(s.title)}</h2><p>${esc(s.lede)}</p></div>${pdf ? `<a class="pdfb" href="${encodeURI(pdf.url)}" download="${esc(pdf.name)}" aria-label="Download this section as PDF">${ic('download', 's')}<span>PDF</span></a>` : ''}</header>
        <div class="sgrid">${body}</div>
        ${docs ? `<h3 class="dh">Documents for this section</h3><div class="dcards">${docs}</div>` : ''}
        <nav class="pn">${prev ? `<a href="#/board/${prev.id}" class="p">${ic('arrow-left', 's')}<span><small>Previous</small>${esc(prev.nav)}</span></a>` : '<span></span>'}${next ? `<a href="#/board/${next.id}" class="n"><span><small>Next</small>${esc(next.nav)}</span>${ic('arrow-right', 's')}</a>` : '<span></span>'}</nav>
      </main></div>`;
  if (!shell) { $('#app').innerHTML = `<div class="board" id="board">${html}</div>`; }
  else shell.innerHTML = html;
  wire($('#bmain'));
  $$('.agenda a[data-sec]', $('#bmain')).forEach(a => a.addEventListener('click', () => {}));
  const on = $('.bside a.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (keepScroll) { const top = $('#board').offsetTop; if (scrollY > top) scrollTo(0, 0); } else scrollTo(0, 0);
  $('#bmain').focus({ preventScroll: true });
}

/* ------------------------------------------------------------------ document page */
function showDp() {
  const dp = $('#dp');
  if (!dp.classList.contains('on')) { dp.hidden = false; requestAnimationFrame(() => dp.classList.add('on')); S.dpReturn = document.activeElement; }
  document.body.style.overflow = 'hidden'; return dp;
}
function extent(d) { const a = []; if (d.pages) a.push(`${d.pages} page${d.pages > 1 ? 's' : ''}`); if (d.sheets) a.push(`${d.sheets} sheet${d.sheets > 1 ? 's' : ''}`); return a.join(', '); }
function locLabel(d, s) { if (!s) return extent(d); if (s.sheet) return `Sheet: ${s.sheet}`; return `Page ${s.page}`; }
function sectionHref(d, s) { if (!s) return `#/d/${d.id}`; const f = s.file || 0; return s.sheet ? `#/d/${d.id}?f=${f}&s=${encodeURIComponent(s.sheet)}` : `#/d/${d.id}?f=${f}&p=${s.page}`; }
function openDoc(id, under = false, tab) {
  const d = S.byId[id]; S.dpId = id; const dp = showDp();
  const c = S.board.cats.find(x => x.k === d.cat);
  const t = tab === 'search' ? 'search' : 'contents';
  dp.innerHTML = `<div class="dpbar"><button class="ib" id="dpback" aria-label="Close">${ic('arrow-left')}</button><span class="t">${esc(d.title)}</span><a class="btn sm" href="#/d/${d.id}">${ic('file-search', 's')}<span>Open</span></a></div>
    <div class="dpin"><header class="dph"><span class="cic ${d.cat}">${ic(c?.i || 'file-text')}</span><div><p class="dpk">${esc(c?.n || '')}</p><h1>${esc(d.title)}</h1>
      <p class="dpmeta">${esc(d.kind)}<i></i>${esc(fmtDate(d.date))}${d.period ? `<i></i>${esc(d.period)}` : ''}<i></i>${esc(d.by)}<i></i>${esc(extent(d))}</p><p class="dps">${esc(d.summary)}</p><div class="dpa"><a class="btn sm" href="#/d/${d.id}">${ic('file-search', 's')}Open the document</a>${d.files[0] ? `<a class="btn sm ghost" href="${encodeURI(d.files[0].url)}" download="${esc(d.files[0].name)}">${ic('download', 's')}Download</a>` : ''}</div></div></header>
    <div class="seg" role="tablist" aria-label="View"><button role="tab" data-tab="contents" aria-pressed="${t === 'contents'}">${ic('layers', 's')}Contents</button><button role="tab" data-tab="search" aria-pressed="${t === 'search'}">${ic('search', 's')}Search inside</button></div>
    <div id="dpbody"></div></div>`;
  $('#dpback').onclick = () => closeDoc();
  $$('[data-tab]', dp).forEach(b => b.onclick = () => { $$('[data-tab]', dp).forEach(x => x.setAttribute('aria-pressed', String(x === b))); paintTab(d, b.dataset.tab); });
  paintTab(d, t, parseHash().q.q);
  if (!under) { dp.scrollTop = 0; dp.tabIndex = -1; dp.focus({ preventScroll: true }); }
}
function paintTab(d, tab, q) { const body = $('#dpbody'); if (tab === 'search') return paintSearch(d, body, q); paintStructure(d, body); }
function closeDoc(instant) {
  const dp = $('#dp'); if (!dp.classList.contains('on')) return;
  dp.classList.remove('on'); S.dpId = null; document.body.style.overflow = '';
  setTimeout(() => { if (!dp.classList.contains('on')) { dp.hidden = true; dp.innerHTML = ''; } }, instant ? 0 : 260);
  if (/^#\/(v|d)\//.test(location.hash)) history.pushState(null, '', S.view ? `#/${S.view}` : '#/');
  S.dpReturn?.focus?.({ preventScroll: true });
}
function paintStructure(d, body) {
  const files = `<h3 class="dh">Files</h3><div class="files2">${d.files.map(f => `<a href="${encodeURI(f.url)}" download="${esc(f.name)}">${ic(f.ext === 'xlsx' ? 'file-spreadsheet' : 'file-text')}<span><b>${esc(f.label)}</b><small>${esc(f.name)}</small></span><em>${esc(f.ext.toUpperCase())}, ${esc(f.size)}${ic('download', 's')}</em></a>`).join('')}</div>`;
  const secs = d.sections.length ? `<h3 class="dh">Sections</h3><div class="slist">${d.sections.map(s => `<button data-h="${sectionHref(d, s)}">${ic(s.sheet ? 'sheet' : 'list', 's')}<span>${esc(s.label)}</span><em>${s.sheet ? 'Sheet' : 'Page ' + s.page}</em></button>`).join('')}</div>` : '';
  const sheets = d.files.flatMap((f, fi) => f.view?.type === 'sheet' ? f.view.sheets.map(s => ({ fi, s, lab: f.label })) : []);
  const sh = sheets.length ? `<h3 class="dh">Sheets</h3><div class="slist">${sheets.map(({ fi, s, lab }) => `<button data-h="#/d/${d.id}?f=${fi}&s=${encodeURIComponent(s.name)}">${ic('sheet', 's')}<span>${esc(s.name)}</span><em>${d.files.length > 1 ? esc(lab) + ', ' : ''}${s.rows} rows</em></button>`).join('')}</div>` : '';
  const pdfF = d.files.findIndex(f => f.view?.type === 'pdf' && !(d.files.some(x => x.ext === 'pdf') && f.view.converted));
  const pages = pdfF >= 0 ? `<h3 class="dh">Pages</h3><div class="struct" id="pgs">${Array.from({ length: d.files[pdfF].view.pages }, (_, i) => `<button class="pg" data-h="#/d/${d.id}?f=${pdfF}&p=${i + 1}"><span class="pv" data-p="${i + 1}"></span><span>Page ${i + 1}</span></button>`).join('')}</div>` : '';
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
    const v2 = pg.getViewport({ scale: 300 / vp.width });
    const cv = document.createElement('canvas'); cv.width = v2.width; cv.height = v2.height;
    await pg.render({ canvasContext: cv.getContext('2d'), viewport: v2 }).promise;
    e.target.appendChild(cv);
  }), { root: $('#dp'), rootMargin: '300px' });
  $$('#pgs .pv').forEach(x => io.observe(x));
}
function paintSearch(d, body, q0) {
  body.innerHTML = `<label class="dsr">${ic('search', 's')}<input type="search" id="dsq" placeholder="Search inside this document" value="${esc(q0 || '')}" aria-label="Search inside this document" enterkeyhint="search"></label><div class="dsres" id="dsres"></div>`;
  const inp = $('#dsq'); let t;
  const run = async () => {
    const q = inp.value.trim(), terms = q.toLowerCase().split(/\s+/).filter(Boolean), res = $('#dsres');
    if (!terms.length) { res.innerHTML = `<p class="empty">Type a word or figure to find every page and sheet that holds it.</p>`; return; }
    const idx = await loadSearch();
    const hits = idx.filter(r => r.d === d.id && terms.every(x => r.lx.includes(x)));
    res.innerHTML = hits.length ? hits.slice(0, 60).map(r => {
      const href = `#/d/${d.id}?f=${r.f}` + (r.p ? `&p=${r.p}` : `&s=${encodeURIComponent(r.s)}`) + `&q=${encodeURIComponent(q)}`;
      return `<button data-h="${esc(href)}"><span class="w">${r.p ? `Page ${r.p}` : esc(r.s)}</span><span class="x">${snippet(r.x, terms)}</span></button>`;
    }).join('') : `<p class="empty">No page or sheet in this document contains “${esc(q)}”.</p>`;
    $$('[data-h]', res).forEach(b => b.onclick = () => go(b.dataset.h));
  };
  inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 140); });
  run(); setTimeout(() => inp.focus({ preventScroll: true }), 50);
}

/* ------------------------------------------------------------------ print route: one section or meeting notes on A4 */
function printView(id) {
  document.body.classList.add('print');
  ['#nav', '#dp', '#vw', '#pal', '#scrim', '#agd'].forEach(s => $(s)?.remove());
  const B = S.board, data = { ...B, meetings: S.meet.meetings, sides: S.meet.sides };
  let title, lede, body, kicker;
  if (id.startsWith('board-')) {
    const s = S.secById[id.slice(6)]; const i = B.sections.indexOf(s);
    kicker = `Board meeting, ${fmtDate(B.meeting.date)} · Section ${i + 1}`; title = s.title; lede = s.lede;
    body = s.id === 'agenda' ? `<section class="card flush">${agendaTable(B)}</section>` : renderBlocks(s.blocks, data);
    const docs = s.docs.filter(d => S.byId[d]).map(d => `<li>${esc(S.byId[d].title)}<span>${esc(S.byId[d].kind)}, ${esc(fmtDate(S.byId[d].date))}</span></li>`).join('');
    if (docs) body += `<section class="card full"><header class="ch"><h3>Documents for this section</h3></header><ul class="plist">${docs}</ul></section>`;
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
