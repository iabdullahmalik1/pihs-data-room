/* Marketing directory: renders data/mktdir.json into the hero, the directory (cards and comparison), events, the year,
   tactics, student life, steps for PIHS and sources, with a profile sheet for every institution. */
import { ICONS } from '../assets/icons.js?v=202611281450';
import { BRANDS } from '../assets/brands.js?v=202611281450';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.circle || ''}</svg>`;
const br = k => BRANDS[k] ? `<svg class="bi" viewBox="0 0 24 24" aria-hidden="true"><path d="${BRANDS[k].p}"/></svg>` : '';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const STEP = { now: 'This intake', next: 'Next', later: 'Later' };
const COST = ['', 'Low cost', 'Medium cost', 'High cost'];

/* theme: follow the data room when embedded, otherwise the saved choice */
const EMBED = /[?&]embed=1/.test(location.search) || window.self !== window.top;
if (EMBED) root.classList.add('embed');
const setTheme = t => { root.dataset.theme = t; $('#theme').innerHTML = ic(t === 'dark' ? 'sun' : 'moon'); $('meta[name=theme-color]').content = t === 'dark' ? '#0B0812' : '#FFFFFF'; };
let pr = null; try { pr = window.parent !== window ? window.parent.document.documentElement : null; } catch (e) { pr = null; }
const fromParent = () => { const t = pr && pr.dataset.theme; return t === 'dark' || t === 'light' ? t : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); };
let saved = null; try { saved = localStorage.getItem('pihs-theme'); } catch (e) { }
if (pr) { setTheme(fromParent()); new MutationObserver(() => setTheme(fromParent())).observe(pr, { attributes: true, attributeFilter: ['data-theme'] }); }
else setTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('#theme').addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; setTheme(t); try { localStorage.setItem('pihs-theme', t); } catch (e) { } });

let D, BY = {};
const logo = (x, cls = '') => `<span class="logo ${x.id === 'pihs' ? 'me' : ''} ${cls}">${x.logo ? `<img src="../${esc(x.logo)}" alt="">` : `<span class="mono">${esc(x.mono)}</span>`}</span>`;
const whoBtn = id => { const x = BY[id]; return x ? `<button type="button" data-open="${id}" title="${esc(x.n)}" aria-label="${esc(x.n)}">${logo(x)}</button>` : ''; };
const chIcon = ([k, , t]) => t === 'b' ? br(k) : ic(t);
const KC = k => D.kind[k][2];

/* ------------------------------------------------------------------ sections */
function hero() {
  const n = D.inst.length, socs = D.soc.reduce((a, s) => a + s[2].length, 0);
  const tiles = [[n, 'Institutions profiled', 'building-2', '#directory'], [D.events.length, 'Events and activities', 'calendar-days', '#events'],
    [D.tactics.length, 'Admissions tactics', 'target', '#tactics'], [D.fact.length, 'Factors compared', 'list-checks', '#directory']];
  const band = D.inst.filter(x => x.id !== 'pihs').map(x => `<button type="button" data-open="${x.id}">${logo(x)}${esc(x.short)}</button>`).join('');
  return `<section class="hero" id="top"><canvas id="net" aria-hidden="true"></canvas><div class="glow"></div><div class="wrap">
    <span class="kick"><i class="dot"></i>Sitting II · Marketing research</span>
    <h1>How institutions in Pakistan <em>win students</em></h1>
    <p class="lede">Health sciences colleges near PIHS, the regional and national leaders, the universities that market best, and the college networks and test academies where PIHS's future students sit today. For each: positioning, hospital, admissions, scholarships, channels, events, student life, what works and the lesson for PIHS.</p>
    <div class="hstats">${tiles.map(([v, l, i, h]) => `<a class="hs" href="${h}"><b class="num">${v}</b><span>${ic(i)}${l}</span></a>`).join('')}</div></div>
    <div class="band" aria-label="Institutions in the directory"><div class="tr">${band}${band}</div></div></section>`;
}

function directory() {
  const segs = [['all', 'All', 'layers'], ...D.seg];
  const cnt = k => k === 'all' ? D.inst.length : D.inst.filter(x => x.seg === k).length;
  return `<section class="sec" id="directory"><div class="wrap">
    <div class="sh"><span class="no">${ic('compass')}Directory</span><h2>Who they are and how they market</h2>
      <p>Open any card for the full profile. The comparison view sets twelve factors side by side.</p></div>
    <div class="ctl"><div class="chips" role="group" aria-label="Group">${segs.map(([k, t, i], j) => `<button class="chip" type="button" data-seg="${k}" aria-pressed="${j === 0}">${ic(i)}${esc(t)} <em>${cnt(k)}</em></button>`).join('')}</div></div>
    <div class="ctl"><label class="srch">${ic('search')}<input id="dq" type="search" placeholder="Search a name, city, event or programme" autocomplete="off" aria-label="Search the directory"></label>
      <span class="cnt" id="dcnt"></span>
      <div class="vt" role="group" aria-label="View"><button type="button" data-v="cards" aria-pressed="true">${ic('layout-grid')}Cards</button><button type="button" data-v="cmp" aria-pressed="false">${ic('table')}Compare</button></div></div>
    <div id="dview"></div></div></section>`;
}
const card = (x, k) => {
  const ev = x.ev.slice(0, 2);
  return `<article class="card ic2" data-open="${x.id}" tabindex="0" role="button" aria-label="Open the profile of ${esc(x.n)}" style="animation-delay:${Math.min(k, 12) * 30}ms">
    
    <div class="ih">${logo(x)}<div><b>${esc(x.n)}</b><span>${esc(x.city)} · ${esc(x.kind)}${x.id === 'pihs' ? ' · <em class="bl">Baseline</em>' : ''}</span></div></div>
    <p>${esc(x.pos)}</p>
    <div class="chl" aria-label="Channels">${D.ch.map(c => `<span data-l="${x.ch[c[0]]}" title="${esc(c[1])}: ${['not seen', 'present', 'active', 'strong'][x.ch[c[0]]]}" ${c[2] === 'b' && BRANDS[c[0]] ? `style="--bc:${BRANDS[c[0]].c}"` : ''}>${chIcon(c)}</span>`).join('')}</div>
    ${ev.length ? `<div class="evl">${ev.map(e => `<div style="--c:${KC(e[2])}">${ic(D.kind[e[2]][1])}<span><b>${esc(e[0])}</b></span></div>`).join('')}</div>` : ''}
    <div class="les">${ic('lightbulb')}<span>${esc(x.lesson)}</span></div></article>`;
};
const compare = list => `<div class="cmp"><table><thead><tr><th scope="col">Institution</th>${D.fact.map(([k, t, i]) => `<th scope="col" title="${esc(t)}">${ic(i)}<small>${esc(t)}</small></th>`).join('')}</tr></thead>
  <tbody>${list.map(x => `<tr><th scope="row"><button type="button" data-open="${x.id}">${logo(x)}<span>${esc(x.short)}</span></button></th>${D.fact.map(([k]) => `<td>${x.f.includes(k) ? `<span class="ok" aria-label="Yes">${ic('check')}</span>` : '<span class="no0" aria-label="Not seen">·</span>'}</td>`).join('')}</tr>`).join('')}</tbody>
  <tfoot><tr><th scope="row">Seen at</th>${D.fact.map(([k]) => `<td class="num">${list.filter(x => x.f.includes(k)).length} of ${list.length}</td>`).join('')}</tr></tfoot></table></div>`;

function events() {
  const kinds = Object.keys(D.kind);
  return `<section class="sec alt" id="events"><div class="wrap">
    <div class="sh"><span class="no">${ic('calendar-days')}Events and activities</span><h2>What they run, and what PIHS can start with</h2>
      <p>Thirty kinds of event seen across the directory, with who runs them, the effort involved and where each fits for PIHS.</p></div>
    <div class="ctl"><div class="chips" role="group" aria-label="Kind">${[['all', 'All', 'layers', '#452974'], ...kinds.map(k => [k, ...D.kind[k]])].map(([k, t, i, c], j) => `<button class="chip" type="button" data-ek="${k}" aria-pressed="${j === 0}" style="--c:${c}">${k === 'all' ? ic(i) : '<i></i>'}${esc(t)} <em>${k === 'all' ? D.events.length : D.events.filter(e => e[0] === k).length}</em></button>`).join('')}</div>
      <div class="chips" role="group" aria-label="When">${[['', 'Any time'], ...Object.entries(STEP)].map(([k, t], j) => `<button class="chip" type="button" data-es="${k}" aria-pressed="${j === 0}">${esc(t)}</button>`).join('')}</div></div>
    <div class="eg">${D.events.map(([k, t, x, who, cost, when, step]) => `<article class="card ev" data-k="${k}" data-s="${step}" style="--c:${KC(k)}">
      <h4>${ic(D.kind[k][1])}${esc(t)}</h4><p>${esc(x)}</p>
      <div class="meta"><span class="pill ${step}">${ic('flag', '')}PIHS: ${STEP[step]}</span><span class="pill" title="${COST[cost]}"><span class="cost">${'●'.repeat(cost)}${'○'.repeat(3 - cost)}</span>${COST[cost]}</span><span class="pill">${ic('clock')}${esc(when)}</span></div>
      <div class="who">${who.map(whoBtn).join('')}</div></article>`).join('')}</div></div></section>`;
}

function year() {
  const m = new Date().getMonth() + 1, peak = [5, 6, 7, 8, 10, 11];
  const kinds = [...new Set(D.year.flatMap(([, it]) => it.map(i => i[1])))];
  return `<section class="sec" id="year"><div class="wrap">
    <div class="sh"><span class="no">${ic('calendar-range')}The year</span><h2>When families decide, and the days worth marking</h2>
      <p>Two admission seasons, the entry-test and results months, and the health and national days that give a reason to post, hold a camp or open the doors.</p></div>
    <div class="yr">${D.year.map(([mo, items]) => `<article class="card mo ${peak.includes(mo) ? 'peak' : ''} ${mo === m ? 'now' : ''}"><h4>${MON[mo - 1].slice(0, 3)}${peak.includes(mo) ? `<span class="tg">${mo >= 10 ? 'Spring intake' : 'Fall intake'}</span>` : ''}</h4>
      <ul>${items.map(([t, k]) => `<li style="--c:${KC(k)}"><i></i><span>${esc(t)}</span></li>`).join('')}</ul></article>`).join('')}</div>
    <div class="legend">${kinds.map(k => `<span style="--c:${KC(k)}"><i></i>${esc(D.kind[k][0])}</span>`).join('')}<span>${ic('circle')}The current month has a teal ring</span></div></div></section>`;
}

function tactics() {
  return `<section class="sec alt" id="tactics"><div class="wrap">
    <div class="sh"><span class="no">${ic('target')}Admissions tactics</span><h2>How the best turn interest into applications</h2>
      <p>Seen in the market, with the institutions that use them and when PIHS can adopt each.</p></div>
    <div class="tg3">${D.tactics.map(([i, t, x, who, step]) => `<article class="card ta"><div class="hd"><span class="ib">${ic(i)}</span><h4>${esc(t)}</h4></div><p>${esc(x)}</p>
      <div class="meta"><span class="pill ${step}">PIHS: ${STEP[step]}</span></div><div class="who">${who.map(whoBtn).join('')}</div></article>`).join('')}</div></div></section>`;
}

function societies() {
  return `<section class="sec" id="life"><div class="wrap">
    <div class="sh"><span class="no">${ic('users')}Student life</span><h2>Societies and clubs that keep a campus visible</h2>
      <p>Students who run societies produce the photos, videos and stories that marketing needs, and they stay longer.</p></div>
    <div class="tg3">${D.soc.map(([i, t, items, who]) => `<article class="card ta so"><div class="hd"><span class="ib">${ic(i)}</span><h4>${esc(t)}</h4></div>
      <div class="tags">${items.map(s => `<span>${esc(s)}</span>`).join('')}</div><div class="who">${who.map(whoBtn).join('')}</div></article>`).join('')}</div></div></section>`;
}

function plan() {
  return `<section class="sec alt" id="pihs"><div class="wrap">
    <div class="sh"><span class="no">${ic('route')}For PIHS</span><h2>What to take from the market, in order</h2>
      <p>Trust comes first. The low-cost steps start this intake; the rest build on them once complaints are closed and fees are written down.</p></div>
    <div class="plan">${Object.entries(D.steps).map(([k, [t, s, items]]) => `<article class="card pc ${k}"><h3>${ic(k === 'now' ? 'zap' : k === 'next' ? 'trending-up' : 'flag')}${esc(t)}</h3><p class="sub">${esc(s)}</p>
      <ul>${items.map(([i, x]) => `<li><span class="ib">${ic(i)}</span><span>${esc(x)}</span></li>`).join('')}</ul></article>`).join('')}</div></div></section>`;
}

function sources() {
  const rows = D.inst.filter(x => x.src.length).map(x => `<div><b>${esc(x.n)}</b>${x.src.map(u => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//, ''))}</a>`).join('')}</div>`).join('');
  return `<section class="sec" id="sources"><div class="wrap"><div class="sh"><span class="no">${ic('book-open')}Sources</span><h2>Where this comes from</h2></div>
    <div class="src">${rows}<div><b>Market studies</b>${D.extra.map(([t, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</div></div>
    <p class="fine">Read from public websites and social pages in November 2026. Channel strength is our reading of public pages on a scale from not seen to strong. Follower counts, admission and student numbers are left out on purpose.</p></div></section>
    <footer class="ft"><div class="wrap">Prime Institute of Health Sciences · Board, Sitting II · Marketing directory</div></footer>`;
}

/* ------------------------------------------------------------------ profile sheet */
const sheet = $('#sheet'), scrim = $('#scrim'); let last = null, curId = null, order = [];
function openP(id) {
  const x = BY[id]; if (!x) return; curId = id; if (!sheet.classList.contains('on')) last = document.activeElement;
  const blk = (k, i, body) => body ? `<div class="blk"><div class="k">${ic(i)}${k}</div>${body}</div>` : '';
  const ul = (arr, i = 'check', c = '') => arr.length ? `<ul>${arr.map(t => `<li ${c ? `style="--c:${c}"` : ''}>${ic(i)}<span>${esc(t)}</span></li>`).join('')}</ul>` : '';
  const idx = order.indexOf(id), prev = order[idx - 1], next = order[idx + 1];
  sheet.innerHTML = `<div class="shd">${logo(x)}<div><h3 id="sheetTitle">${esc(x.n)}</h3><span>${esc(x.city)} · ${esc(x.kind)} · ${esc(x.sector)}</span></div>
      <button class="iconbtn x" type="button" data-close aria-label="Close">${ic('x')}</button></div>
    <div class="sbody">
      <p class="blk lead">${esc(x.pos)}</p>
      ${x.note ? `<div class="note">${esc(x.note)}</div>` : ''}
      <div class="lessonb">${ic('lightbulb')}<span>${esc(x.lesson)}</span></div>
      ${blk('What works', 'sparkles', ul(x.works, 'check', 'var(--good)'))}
      ${blk('Teaching hospital', 'hospital', x.hosp ? `<p>${esc(x.hosp)}</p>` : '')}
      ${blk('Programmes', 'graduation-cap', x.prog.length ? `<div class="tags">${x.prog.map(p => `<span>${esc(p)}</span>`).join('')}</div>` : '')}
      ${blk('Admissions', 'user-plus', x.adm ? `<p>${esc(x.adm)}</p>` : '')}
      ${blk('Scholarships and fees', 'badge-percent', ul(x.aid, 'badge-percent'))}
      ${blk('Signature events', 'calendar-days', x.ev.length ? `<ul>${x.ev.map(e => `<li style="--c:${KC(e[2])}">${ic(D.kind[e[2]][1])}<span><b>${esc(e[0])}.</b> ${esc(e[1])}</span></li>`).join('')}</ul>` : '')}
      ${blk('Societies and student life', 'users', x.soc.length ? `<div class="tags">${x.soc.map(p => `<span>${esc(p)}</span>`).join('')}</div>` : '')}
      ${blk('Outreach and content', 'megaphone', ul(x.out, 'arrow-right'))}
      ${blk('Channels', 'smartphone', `<div class="cbars">${D.ch.map(c => `<div class="cbar" ${c[2] === 'b' && BRANDS[c[0]] ? `style="--bc:${BRANDS[c[0]].c}"` : ''}>${chIcon(c)}<span class="t">${esc(c[1])}</span><span class="dots" aria-label="${['not seen', 'present', 'active', 'strong'][x.ch[c[0]]]}">${[1, 2, 3].map(n => `<i class="${x.ch[c[0]] >= n ? 'on' : ''}"></i>`).join('')}</span></div>`).join('')}</div>`)}
      ${blk('Factors', 'list-checks', `<div class="facts">${D.fact.map(([k, t]) => `<div class="${x.f.includes(k) ? 'y' : ''}">${x.f.includes(k) ? `<span class="ok">${ic('check')}</span>` : `<span class="nx">${ic('minus')}</span>`}${esc(t)}</div>`).join('')}</div>`)}
      ${blk('Sources', 'book-open', x.src.length ? `<ul>${x.src.map(u => `<li>${ic('external-link')}<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//, '').slice(0, 70))}</a></li>`).join('')}</ul>` : '')}
    </div>
    <div class="sfoot"><button class="btn" type="button" ${prev ? `data-open="${prev}"` : 'disabled'}>${ic('chevron-left')}Previous</button>
      <a class="btn" href="https://${esc(x.web)}" target="_blank" rel="noopener">${ic('globe')}Website</a><span class="sp"></span>
      <button class="btn" type="button" ${next ? `data-open="${next}"` : 'disabled'}>Next${ic('chevron-right')}</button></div>`;
  sheet.classList.add('on'); scrim.classList.add('on'); document.body.style.overflow = 'hidden'; sheet.focus();
  $('.sbody', sheet).scrollTop = 0;
  history.replaceState(null, '', `#p=${id}`);
}
function closeP() { sheet.classList.remove('on'); scrim.classList.remove('on'); document.body.style.overflow = ''; curId = null; history.replaceState(null, '', location.pathname + location.search); last?.focus?.(); }
scrim.onclick = closeP;
document.addEventListener('keydown', e => { if (!curId) return; if (e.key === 'Escape') closeP();
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const i = order.indexOf(curId) + (e.key === 'ArrowRight' ? 1 : -1); if (order[i]) openP(order[i]); } });
document.addEventListener('click', e => { if (e.target.closest('[data-close]')) return closeP(); const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openP(o.dataset.open); } });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('article[data-open]')) { e.preventDefault(); openP(e.target.dataset.open); } });

/* ------------------------------------------------------------------ wiring */
const st = { seg: 'all', q: '', v: 'cards', ek: 'all', es: '' };
function drawDir() {
  const q = st.q.toLowerCase();
  const list = D.inst.filter(x => (st.seg === 'all' || x.seg === st.seg) && (!q || [x.n, x.short, x.city, x.kind, x.pos, ...x.prog, ...x.ev.map(e => e[0]), ...x.soc].join(' ').toLowerCase().includes(q)));
  order = list.map(x => x.id);
  $('#dcnt').textContent = `${list.length} shown`;
  $('#dview').innerHTML = !list.length ? '<p class="fine">Nothing matches. Clear the search or pick another group.</p>'
    : st.v === 'cards' ? (st.seg === 'all' && !q ? D.seg.map(([k, t, i]) => { const g = list.filter(x => x.seg === k); return g.length ? `<h3 style="display:flex;gap:8px;align-items:center;font-size:17px;margin:22px 0 12px;color:var(--ink2)">${ic(i)}${esc(t)} <span class="cnt">${g.length}</span></h3><div class="dgrid">${g.map(card).join('')}</div>` : ''; }).join('') : `<div class="dgrid">${list.map(card).join('')}</div>`)
      : compare(list);
}
function drawEv() { $$('#events .ev').forEach(a => { a.hidden = (st.ek !== 'all' && a.dataset.k !== st.ek) || (st.es && a.dataset.s !== st.es); }); }
function press(sel, attr, v) { $$(sel).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[attr] === v))); }

function nav() {
  const S = [['directory', 'Directory', 'compass'], ['events', 'Events', 'calendar-days'], ['year', 'The year', 'calendar-range'], ['tactics', 'Tactics', 'target'],
    ['life', 'Student life', 'users'], ['pihs', 'For PIHS', 'route'], ['sources', 'Sources', 'book-open']];
  $('#snav').innerHTML = S.map(([id, t, i]) => `<a href="#${id}" data-s="${id}">${ic(i)}${t}</a>`).join('');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { $$('#snav a').forEach(a => a.classList.toggle('on', a.dataset.s === e.target.id)); $(`#snav a[data-s="${e.target.id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } }), { rootMargin: '-45% 0px -50% 0px' });
  S.forEach(([id]) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

function particles() {
  const cv = $('#net'); if (!cv) return; const cx = cv.getContext('2d'); let w, h, pts = [], run = false, mx = -999, my = -999; const dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, w * h / 14000)); pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, a: .15 + Math.random() * .5, c: Math.random() < .3 ? '36,211,198' : '200,180,246' })); };
  const draw = () => { cx.clearRect(0, 0, w, h);
    for (const p of pts) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; const dx = mx - p.x, dy = my - p.y, d = Math.hypot(dx, dy); if (d < 160) { p.x += dx * .002; p.y += dy * .002; } }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 120) { cx.strokeStyle = `rgba(200,180,246,${(1 - d / 120) * .16})`; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); } }
    for (const p of pts) { cx.fillStyle = `rgba(${p.c},${p.a})`; cx.beginPath(); cx.arc(p.x, p.y, 1.6, 0, 7); cx.fill(); }
    if (run && !RM) requestAnimationFrame(draw); };
  size(); new ResizeObserver(() => { size(); if (!run) draw(); }).observe(cv);
  cv.parentNode.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting; if (run && !was) draw(); }).observe(cv); draw();
}

async function main() {
  try { D = await fetch('../data/mktdir.json', { cache: 'no-cache' }).then(r => r.json()); }
  catch (e) { $('#main').innerHTML = '<p style="padding:60px 20px;text-align:center">The directory could not load. Check the connection and reload.</p>'; return; }
  D.inst.forEach(x => (BY[x.id] = x)); order = D.inst.map(x => x.id);
  $('#main').innerHTML = hero() + directory() + events() + year() + tactics() + societies() + plan() + sources();
  drawDir(); nav(); particles();
  $$('[data-seg]').forEach(b => b.onclick = () => { st.seg = b.dataset.seg; press('[data-seg]', 'seg', st.seg); drawDir(); });
  $$('[data-v]').forEach(b => b.onclick = () => { st.v = b.dataset.v; press('[data-v]', 'v', st.v); drawDir(); });
  let t; $('#dq').oninput = e => { clearTimeout(t); t = setTimeout(() => { st.q = e.target.value.trim(); drawDir(); }, 120); };
  $$('[data-ek]').forEach(b => b.onclick = () => { st.ek = b.dataset.ek; press('[data-ek]', 'ek', st.ek); drawEv(); });
  $$('[data-es]').forEach(b => b.onclick = () => { st.es = b.dataset.es; press('[data-es]', 'es', st.es); drawEv(); });
  const h = location.hash.match(/^#p=([\w-]+)/); if (h && BY[h[1]]) openP(h[1]);
  window.__ready = true;
}
main();
