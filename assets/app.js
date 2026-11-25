import { ICONS } from './icons.js';

/* ------------------------------------------------------------------ helpers */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const d8 = iso => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d }; };
const fmtDate = iso => { const { y, m, d } = d8(iso); return `${d} ${MONTHS[m - 1]} ${y}`; };
const fmtMonth = iso => { const { y, m } = d8(iso); return `${MONTHS[m - 1]} ${y}`; };
const nf = new Intl.NumberFormat('en-US');
const rsM = v => `Rs ${(v / 1e6).toFixed(1)}M`;
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOPIC_ICON = { revenue: 'trending-up', budget: 'calculator', rent: 'building-2', owner: 'wallet', cash: 'banknote', books: 'book-open', people: 'users', students: 'graduation-cap', governance: 'scale', grievances: 'message-square-warning', corporate: 'shield-check' };
const TOPIC_EMPTY = {
  budget: ['No budget has been filed yet', 'The two-year budget asked of the Finance Office has not been submitted. It will appear here once added to the room.'],
  grievances: ['Grievance lists are due before the board meeting', 'Each side lists its grievances in writing before Thursday. The positions recorded so far are below.'],
};
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/* ------------------------------------------------------------------ state */
const S = {
  m: null, docs: [], byId: {}, search: null, searchP: null,
  view: 'timeline', party: null, topic: null,
  meeting: store.get('pihs-meeting', true),
};
const visible = d => !(S.meeting && d.access === 'internal');
const docsFor = () => S.docs.filter(d => visible(d) && (!S.party || d.party === S.party));

/* ------------------------------------------------------------------ boot */
async function boot() {
  const bar = $('#loader .bar i');
  const t0 = performance.now();
  bar.style.width = '35%';
  try {
    const r = await fetch('data/manifest.json', { cache: 'no-cache' });
    S.m = await r.json();
  } catch (e) {
    $('#loader .t').textContent = 'The room could not load. Check the connection and reload the page.';
    return;
  }
  bar.style.width = '80%';
  S.docs = S.m.docs.slice().sort((a, b) => b.date.localeCompare(a.date));
  S.docs.forEach(d => (S.byId[d.id] = d));
  renderChrome();
  route();
  const wait = Math.max(0, (reduced ? 0 : 1250) - (performance.now() - t0));
  setTimeout(() => { bar.style.width = '100%'; setTimeout(() => $('#loader').classList.add('done'), 180); }, wait);
  // warm the search index once the page is idle
  setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(() => loadSearch()) : loadSearch()), 1500);
}

function loadSearch() {
  if (!S.searchP) S.searchP = fetch('data/search.json').then(r => r.json()).then(rows => {
    S.search = rows.map(r => ({ ...r, lx: r.x.toLowerCase() }));
    return S.search;
  });
  return S.searchP;
}

/* ------------------------------------------------------------------ chrome */
function renderChrome() {
  const mm = $('#mm');
  const paint = () => { $('#searchbtn span').textContent = `Search ${S.docs.filter(visible).length} documents`; mm.setAttribute('aria-checked', String(S.meeting)); mm.title = S.meeting ? 'Meeting mode is on: internal documents are hidden' : 'Meeting mode is off: internal documents are shown'; };
  paint();
  mm.onclick = () => { S.meeting = !S.meeting; store.set('pihs-meeting', S.meeting); paint(); renderMain(); toast(S.meeting ? 'Meeting mode on. Internal documents are hidden.' : 'Meeting mode off. Internal documents are shown.'); };
  $('#searchbtn').onclick = openPalette;
  $('#searchbtn span').textContent = `Search ${S.docs.filter(visible).length} documents`;
}

/* ------------------------------------------------------------------ routing */
function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  const q = Object.fromEntries(new URLSearchParams(qs || ''));
  const parts = path.split('/').filter(Boolean);
  return { parts, q };
}
function go(hash, replace = false) {
  if (replace) history.replaceState(null, '', hash); else history.pushState(null, '', hash);
  route();
}
window.addEventListener('popstate', route);

function route() {
  const { parts, q } = parseHash();
  if (parts[0] === 'd' && parts[1] && S.byId[parts[1]]) {
    if (!$('#main').childElementCount) renderMain();
    openViewer(parts[1], { f: +q.f || 0, p: +q.p || 0, s: q.s || '', q: q.q || '' });
    return;
  }
  closeViewer(true);
  if (parts[0] === 'topic' && parts[1]) { S.view = 'topics'; S.topic = parts[1]; }
  else if (['timeline', 'parties', 'topics'].includes(parts[0])) { S.view = parts[0]; S.topic = null; }
  else { S.view = 'timeline'; S.topic = null; }
  renderMain();
}

/* ------------------------------------------------------------------ main views */
function renderMain() {
  const docs = docsFor();
  const all = S.docs.filter(visible);
  const pages = all.reduce((a, d) => a + (d.pages || 0), 0);
  const sheets = all.reduce((a, d) => a + (d.sheets || 0), 0);
  const files = all.reduce((a, d) => a + d.files.length, 0);
  const dates = all.map(d => d.date).sort();
  $('#hero').innerHTML = `
    <div class="live" aria-hidden="true"><i></i><i></i></div>
    <div class="wrap">
      <h1>PIHS data room</h1>
      <p class="lede">Accounts, statements, records and proposals from both parties, in date order. Open any document to read, search, zoom or download it.</p>
      <div class="stats num">
        <span><b>${all.length}</b>documents</span>
        <span><b>${files}</b>files</span>
        <span><b>${nf.format(pages)}</b>pages</span>
        <span><b>${nf.format(sheets)}</b>sheets</span>
        <span><b>${fmtMonth(dates[0])}</b>to ${fmtMonth(dates[dates.length - 1])}</span>
      </div>
      <div class="controls">
        <div class="seg" role="tablist" aria-label="View">
          ${[['timeline', 'Timeline', 'calendar-days'], ['parties', 'Parties', 'users'], ['topics', 'Topics', 'layout-grid']].map(([k, l, i]) =>
            `<button role="tab" data-view="${k}" aria-selected="${S.view === k}">${ic(i, 's')}${l}</button>`).join('')}
        </div>
        ${S.view !== 'topics' ? `<div class="chips" role="group" aria-label="Party">
          <button class="chip" data-party="" aria-pressed="${!S.party}">All</button>
          <button class="chip" data-party="pihs" aria-pressed="${S.party === 'pihs'}"><i class="dot pihs"></i>PIHS</button>
          <button class="chip" data-party="ft" aria-pressed="${S.party === 'ft'}"><i class="dot ft"></i>Fawad &amp; Talha</button>
        </div>` : ''}
      </div>
    </div>`;
  $$('#hero [data-view]').forEach(b => b.onclick = () => go('#/' + b.dataset.view));
  $$('#hero [data-party]').forEach(b => b.onclick = () => { S.party = b.dataset.party || null; renderMain(); });
  // keyboard for the segmented control
  $('#hero .seg').addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const bs = $$('#hero .seg button'); const i = bs.findIndex(b => b.getAttribute('aria-selected') === 'true');
    const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.click(); setTimeout(() => $(`#hero [data-view="${n.dataset.view}"]`)?.focus());
  });

  const main = $('#main');
  if (S.view === 'parties') main.innerHTML = viewParties(docs);
  else if (S.view === 'topics') main.innerHTML = S.topic ? viewTopic(S.topic) : viewTopics();
  else main.innerHTML = viewRevenue() + viewTimeline(docs);
  main.insertAdjacentHTML('beforeend', `<div class="wrap foot"><span>Built ${esc(S.m.built.replace('T', ' at '))}</span><span>Personal identifiers in spreadsheets are masked</span><span>Scanned documents carry recognised text for search</span></div>`);
  bindCards(main);
  $$('[data-topic]', main).forEach(b => b.onclick = () => go('#/topic/' + b.dataset.topic));
  $$('[data-back]', main).forEach(b => b.onclick = () => go('#/topics'));
  $$('[data-open]', main).forEach(b => b.onclick = () => go(b.dataset.open));
}

function bindCards(root) {
  $$('.card[data-id]', root).forEach(c => c.onclick = () => go(`#/d/${c.dataset.id}`));
}

function tags(d) {
  const t = [`<span class="tag ${d.party}">${esc(S.m.parties[d.party].name)}</span>`];
  if (d.access === 'restricted') t.push(`<span class="tag restricted">${ic('lock')}Restricted</span>`);
  if (d.access === 'internal') t.push(`<span class="tag internal">${ic('eye-off')}Internal</span>`);
  if (d.files.some(f => f.view?.ocr)) t.push(`<span class="tag">${ic('scan-text')}Text recognised</span>`);
  if (d.collection) t.push(`<span class="tag">${d.files.length} files</span>`);
  return t.join('');
}
function extOf(d) { const e = d.files[0]?.ext || ''; return e === 'xlsx' ? 'XLSX' : e === 'docx' ? 'DOCX' : 'PDF'; }
function extent(d) { const a = []; if (d.pages) a.push(`${d.pages} pages`); if (d.sheets) a.push(`${d.sheets} sheet${d.sheets > 1 ? 's' : ''}`); return a.join(', '); }
function card(d) {
  const sheet = d.files[0]?.view?.type === 'sheet';
  return `<button class="card" data-id="${d.id}" aria-label="Open ${esc(d.title)}">
    <span class="th ${sheet ? 'sheet' : ''}" style="background-image:url('${d.thumb || ''}')">${d.collection ? '<span class="stack"></span>' : ''}<span class="ft">${extOf(d)}</span></span>
    <span class="bd">
      <h3>${esc(d.title)}</h3>
      <span class="meta"><span>${esc(d.kind)}</span><i class="sep"></i><span class="num">${fmtDate(d.date)}</span>${extent(d) ? `<i class="sep"></i><span class="num">${extent(d)}</span>` : ''}</span>
      <p>${esc(d.summary)}</p>
      <span class="tags">${tags(d)}</span>
    </span>
  </button>`;
}

function viewRevenue() {
  if (S.party === 'ft' && !S.m.revenue.some(r => S.byId[r.source]?.party === 'ft')) return '';
  const rows = S.m.revenue.filter(r => S.byId[r.source] && visible(S.byId[r.source]));
  if (!rows.length) return '';
  const max = Math.max(...rows.map(r => r.value));
  return `<section class="wrap sec" aria-labelledby="rev-h">
    <div class="sec-h"><h2 id="rev-h">Revenue by year, as reported</h2><p>Select a bar to open the page it comes from</p></div>
    <div class="rev">
      <div class="rev-grid">${rows.map((r, i) => {
        const mg = S.byId[r.source].party === 'ft';
        return `<button class="rev-col ${mg ? 'mgmt' : ''}" data-open="#/d/${r.source}?p=${r.page}" aria-label="${r.fy}, ${r.basis}, ${rsM(r.value)}. Open source page ${r.page}">
          <span class="barw"><span class="v num">${rsM(r.value)}</span><span class="b" style="--h:${Math.max(2, r.value / max * 100).toFixed(1)}%;animation-delay:${i * 70}ms"></span></span>
          <span class="l">${r.fy}<small>${r.basis}</small></span></button>`;
      }).join('')}</div>
      <div class="rev-note"><span><i class="sw" style="background:var(--pihs)"></i>Audited statements filed by PIHS</span><span><i class="sw" style="background:var(--ft)"></i>Management accounts prepared by the Finance Office</span></div>
    </div>
  </section>`;
}

function viewTimeline(docs) {
  if (!docs.length) return `<div class="wrap sec"><div class="empty-state"><h3>No documents match</h3><p>Choose All to see every document in the room.</p></div></div>`;
  const byYear = {};
  docs.forEach(d => { const y = d.date.slice(0, 4); (byYear[y] ||= {}); (byYear[y][d.date] ||= []).push(d); });
  const cnt = p => docs.filter(d => d.party === p).length;
  let h = `<section class="wrap sec" aria-labelledby="tl-h"><div class="sec-h"><h2 id="tl-h">Timeline</h2><p>Newest first. PIHS in violet, Fawad &amp; Talha in teal</p></div>
    <div class="tl"><div class="tl-spine"></div>
    <div class="tl-head"><div><i class="dot pihs"></i>PIHS <span class="n">${cnt('pihs')}</span></div><div></div><div><i class="dot ft"></i>Fawad &amp; Talha <span class="n">${cnt('ft')}</span></div></div>`;
  Object.keys(byYear).sort().reverse().forEach(y => {
    h += `<div class="tl-year"><span>${y}</span></div>`;
    Object.keys(byYear[y]).sort().reverse().forEach(date => {
      const ds = byYear[y][date];
      const L = ds.filter(d => d.party === 'pihs'), R = ds.filter(d => d.party === 'ft');
      const cls = L.length && R.length ? 'both' : L.length ? 'pihs' : 'ft';
      const { d, m } = d8(date);
      h += `<div class="tl-row ${cls}">
        <div class="lane">${L.map(card).join('')}</div>
        <div class="tl-when"><b class="num">${d} ${MONTHS[m - 1]}</b><i></i></div>
        <div class="lane">${R.map(card).join('')}</div></div>`;
    });
  });
  return h + '</div></section>';
}

function viewParties(docs) {
  const col = p => {
    const ds = docs.filter(d => d.party === p);
    const groups = {};
    ds.forEach(d => (groups[groupOf(d)] ||= []).push(d));
    const order = ['Accounts and statements', 'Records and registers', 'Proposals and meetings', 'Policies and notices', 'Corporate and statutory', 'Premises'];
    const P = S.m.parties[p];
    return `<div><div class="party-h" style="--c:var(--${p})"><span class="av">${p === 'pihs' ? 'PI' : 'FT'}</span><div><h2>${esc(P.name)}</h2><p>${esc(P.long)} · ${ds.length} documents</p></div></div>
      ${order.filter(g => groups[g]).map(g => `<div class="grp">${g}</div><div class="list">${groups[g].map(card).join('')}</div>`).join('')}
      ${!ds.length ? `<div class="empty-state"><p>No documents for this party in the current view.</p></div>` : ''}</div>`;
  };
  const ps = S.party ? [S.party] : ['pihs', 'ft'];
  return `<section class="wrap sec"><div class="parties" style="${ps.length === 1 ? 'grid-template-columns:1fr' : ''}">${ps.map(col).join('')}</div></section>`;
}
function groupOf(d) {
  const k = d.kind.toLowerCase(); const t = d.topics;
  if (/statement|accounts|working file/.test(k)) return 'Accounts and statements';
  if (/register|journal|ledger|schedule|payroll/.test(k)) return 'Records and registers';
  if (/proposal|paper|meeting/.test(k)) return 'Proposals and meetings';
  if (/policy|notice/.test(k)) return 'Policies and notices';
  if (/premises/.test(k)) return 'Premises';
  if (t.includes('corporate')) return 'Corporate and statutory';
  return 'Records and registers';
}

function topicEntries(key) {
  const out = [];
  S.docs.filter(visible).forEach(d => {
    const secs = d.sections.filter(s => s.topics.includes(key));
    secs.forEach(s => out.push({ d, s }));
    if (!secs.length && d.topics.includes(key)) out.push({ d, s: null });
  });
  return out.sort((a, b) => b.d.date.localeCompare(a.d.date));
}
function viewTopics() {
  return `<section class="wrap sec"><div class="sec-h"><h2>Topics</h2><p>Jump straight to the pages and sheets on one subject</p></div><div class="topics">${S.m.topics.map(t => {
    const n = topicEntries(t.key).length;
    return `<button class="topic ${n ? '' : 'empty'}" data-topic="${t.key}"><span class="ico">${ic(TOPIC_ICON[t.key] || 'folder-archive')}</span><h3>${esc(t.label)}</h3><p>${esc(t.desc)}</p><span class="cnt num">${n ? `${n} section${n > 1 ? 's' : ''}` : 'Nothing filed yet'}</span></button>`;
  }).join('')}</div></section>`;
}
function locLabel(d, s) {
  if (!s) return extent(d);
  if (s.sheet) return `Sheet: ${s.sheet}`;
  return `Page ${s.page}`;
}
function sectionHref(d, s) {
  if (!s) return `#/d/${d.id}`;
  const f = s.file || 0;
  return s.sheet ? `#/d/${d.id}?f=${f}&s=${encodeURIComponent(s.sheet)}` : `#/d/${d.id}?f=${f}&p=${s.page}`;
}
function viewTopic(key) {
  const t = S.m.topics.find(x => x.key === key) || { label: key, desc: '' };
  const rows = topicEntries(key);
  const empty = TOPIC_EMPTY[key];
  return `<section class="wrap sec">
    <div class="tp-head"><button class="back" data-back>${ic('chevron-left')}Topics</button></div>
    <div class="sec-h"><h2>${esc(t.label)}</h2><p>${rows.length} section${rows.length === 1 ? '' : 's'}</p></div>
    ${empty && (!rows.length || key === 'grievances') ? `<div class="empty-state" style="margin-bottom:14px"><span class="ico">${ic(TOPIC_ICON[key], 'l')}</span><h3>${empty[0]}</h3><p>${empty[1]}</p></div>` : ''}
    ${rows.length ? `<div class="sections">${rows.map(({ d, s }) => `<button class="srow" data-open="${sectionHref(d, s)}">
      <span><span class="a">${esc(s ? s.label : d.title)}</span><span class="b">${s ? esc(d.title) + ' · ' : ''}<span class="num">${fmtDate(d.date)}</span> <span class="tag ${d.party}">${esc(S.m.parties[d.party].name)}</span>${d.access !== 'board' ? `<span class="tag ${d.access}">${d.access === 'internal' ? 'Internal' : 'Restricted'}</span>` : ''}</span></span>
      <span class="loc">${esc(locLabel(d, s))}${ic('chevron-right', 's')}</span></button>`).join('')}</div>` : ''}
  </section>`;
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
    ih += `<button class="hit" data-i="${palHits.length - 1}"><span class="hi ${d.party}">${ic(r.p ? 'file-text' : 'sheet')}</span><span><span class="t">${esc(d.title)}${d.collection ? ` · ${esc(d.files[r.f]?.label || '')}` : ''}</span><span class="s">${snippet(r.x, terms)}</span></span><span class="w">${r.p ? `Page ${r.p}` : esc(r.s)}${ocr ? ' · OCR' : ''}<br><span class="num">${n > 98 ? '99+' : n} match${n === 1 ? '' : 'es'}</span></span></button>`;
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
  else if (e.key === 'Escape' && $('#vw').classList.contains('on') && !typing) go('#/' + (S.view === 'timeline' ? '' : S.view));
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
    $('#vunlock').onclick = () => { S.meeting = false; store.set('pihs-meeting', false); renderChrome(); renderMain(); vw.className = 'vw'; route(); };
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
  $('#vclose').onclick = () => go('#/' + (S.topic ? 'topic/' + S.topic : S.view === 'timeline' ? '' : S.view));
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
