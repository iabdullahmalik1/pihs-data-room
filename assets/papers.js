/* Papers of the room as web pages: collapsible sections, a live model, and private papers that open with a code.
   Private papers are kept encrypted (AES-GCM, key from the code by PBKDF2), so the files in the repository cannot be read without it. */
let H; export const setHelp = h => (H = h);
const V = { idx: null, key: null, meta: null };
const u8 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0)), b64 = a => btoa(String.fromCharCode(...new Uint8Array(a)));
const bin = async n => { const r = await fetch(`vault/${n}.bin`, { cache: 'no-cache' }); if (!r.ok) throw new Error('net'); return new Uint8Array(await r.arrayBuffer()); };
const dec = async (d, key = V.key) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, key, d.slice(12)));
export const unlocked = () => !!V.idx;
export const papers = () => V.idx?.papers || [];
async function load(raw) { V.key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']); V.idx = JSON.parse(new TextDecoder().decode(await dec(await bin('index')))); }
export async function resume() { const k = H.store.get('pihs-vault', '') || sessionStorage.getItem('pihs-vault') || ''; if (!k || !globalThis.crypto?.subtle) return false; try { await load(u8(k)); return true; } catch (e) { if (e.message !== 'net' && e.name === 'OperationError') lock(); V.idx = null; return false; } }
export async function seal(t) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, V.key, new TextEncoder().encode(t))), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return b64(o); }
export const unseal = async t => new TextDecoder().decode(await dec(u8(t)));
export function lock() { V.idx = V.key = null; H.store.set('pihs-vault', ''); try { sessionStorage.removeItem('pihs-vault'); } catch {} }
async function unlock(code, keep) {
  if (!globalThis.crypto?.subtle) throw new Error('https');
  V.meta ||= await fetch('vault/meta.json', { cache: 'no-cache' }).then(r => r.json());
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(code.toUpperCase().replace(/[^A-Z0-9]/g, '')), 'PBKDF2', false, ['deriveBits']);
  const raw = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: u8(V.meta.salt), iterations: V.meta.iter }, base, 256);
  await load(raw); if (keep) H.store.set('pihs-vault', b64(raw)); else try { sessionStorage.setItem('pihs-vault', b64(raw)); } catch {}
}
export function ask(done) {
  const { ic } = H; let d = document.getElementById('vlt'); if (!d) { d = document.createElement('dialog'); d.id = 'vlt'; d.className = 'sheet rsd vlt'; document.body.append(d); }
  d.innerHTML = `<form method="dialog" class="rsf"><p class="rsq">${ic('key-round')} Private papers</p><p class="vlh">These papers open with a code. Ask Abdullah if you do not have it.</p>
    <label class="rsk">${ic('key-round', 's')}<input name="c" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" aria-label="Code" required></label>
    <label class="vlc"><input type="checkbox" name="k" checked><span>Keep open on this device</span></label><p class="rse" role="alert" hidden></p>
    <div class="rsb"><button type="button" class="btn sm ghost" data-close>Cancel</button><button type="submit" class="btn sm">${ic('arrow-right', 's')}<span>Open</span></button></div></form>`;
  const f = d.querySelector('form'), er = d.querySelector('.rse'), b = f.querySelector('[type=submit]'); d.querySelector('[data-close]').onclick = () => d.close();
  f.onsubmit = async e => { e.preventDefault(); er.hidden = true; b.disabled = true; b.lastElementChild.textContent = 'Opening…';
    try { await unlock(f.c.value, f.k.checked); d.close(); done?.(); } catch (x) { V.idx = null; er.hidden = false; er.textContent = x.message === 'https' ? 'This page has to be opened with https for private papers to work.' : x.message === 'net' ? 'The papers could not load. Check the connection.' : 'That code does not open the papers. Check it and try again.'; }
    b.disabled = false; b.lastElementChild.textContent = 'Open'; };
  d.showModal(); setTimeout(() => f.c.focus(), 30);
}
const MIME = { pdf: 'application/pdf', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
export async function file(ref, name, view) {
  const w = view ? open('', '_blank') : null;
  try { const u = URL.createObjectURL(new Blob([await dec(await bin(ref))], { type: MIME[name.split('.').pop()] })); if (w) { w.location = u; return; } const a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  catch { w?.close(); H.toast('The file could not open'); }
}

/* ------------------------------------------------------------------ one printed page shown as a web section */
const FIX = `:host{display:block;color:#15111F;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:15px;line-height:1.45;-webkit-text-size-adjust:100%}
*{box-sizing:border-box}svg.ic,.ic{flex:none}.zzz{overflow-wrap:break-word}.gap{height:14px}.tw{overflow-x:auto;-webkit-overflow-scrolling:touch}.xt{width:100%}.xt td,.xt th{font-size:14px!important;line-height:1.42!important}.ex,.s,.src{font-size:13.5px!important;line-height:1.45!important}.c li,.c{font-size:14px;line-height:1.45}h2{font-size:17px!important}h3{font-size:15.5px!important}.c{height:auto!important}
.zzz{min-width:0;max-width:100%}.zzz :is(div,section)>*{min-width:0}.ovf,.tw{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}
@media (max-width:900px){[style*="grid-template-columns"]:not(.keep){grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:12px!important}[style*="grid-template-columns"].two:not(.keep){grid-template-columns:minmax(0,1fr)!important}}
@media (max-width:640px){[style*="grid-template-columns"]:not(.keep){grid-template-columns:minmax(0,1fr)!important}.xt.stk,.xt.stk tbody{display:block}.xt.stk tr{display:block;border:1px solid #E6E2EC;border-radius:12px;padding:10px 12px;margin-bottom:10px;background:#fff}.xt.stk tr:has(th){display:none}.xt.stk td{display:block;border:0!important;padding:5px 0!important;text-align:left!important}.xt.stk td[data-l]:not(:first-child):before{content:attr(data-l);display:block;font-size:12px;font-weight:650;color:#716B7E;margin-bottom:2px}.xt.stk colgroup{display:none}.lead,.q{font-size:17px!important}}`;
export function paint(box, html, css) {
  const root = box.shadowRoot || box.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${css}</style><style>${FIX}</style><div class="zzz">${html}</div>`;
  root.querySelectorAll('[style*="grid-template-columns"]').forEach(g => { const n = g.children.length; if (n > 12) { g.classList.add('keep'); g.style.minWidth = '860px'; const w = document.createElement('div'); w.className = 'ovf'; g.replaceWith(w); w.append(g); } else if (n < 3) g.classList.add('two'); });
  root.querySelectorAll('table').forEach(t => { const hd = [...t.querySelectorAll('th')].map(x => x.textContent.trim()), cells = [...t.querySelectorAll('td')], avg = cells.reduce((a, c) => a + c.textContent.length, 0) / (cells.length || 1), cols = hd.length;
    if (cols > 2 && avg > 15 || cols > 3 && avg > 11) { t.classList.add('stk'); t.querySelectorAll('tr').forEach(r => r.querySelectorAll('td').forEach((d, i) => { if (hd[i]) d.dataset.l = hd[i]; })); } else { const w = document.createElement('div'); w.className = 'tw'; t.replaceWith(w); w.append(t); } });
  root.querySelectorAll('svg.ch').forEach(s => { const vb = (s.getAttribute('viewBox') || '').split(' '), w = Math.min(+vb[2] || 500, 1100); const d = document.createElement('div'); d.className = 'ovf'; if (vb.length === 4) s.setAttribute('viewBox', `${vb[0]} ${vb[1]} ${Math.round(vb[2] * 1.03)} ${vb[3]}`); s.style.minWidth = Math.round(w * (w > 700 ? .72 : .82)) + 'px'; s.replaceWith(d); d.append(s); });
}
const acc = (i, s, open) => H && `<details class="acc big pap" id="s${i + 1}" data-i="${i}" ${open ? 'open' : ''}><summary><span class="an num">${i + 1}</span><span><b>${H.esc(s[0])}</b><small>${H.esc(s[1])}</small></span>${H.ic('chevron-right', 's')}</summary><div class="accb"><div class="cap"></div></div></details>`;
const fill = (d, s, css) => { const c = d.querySelector('.cap'); if (!c.shadowRoot) paint(c, s[2], css); };

export function reader(app, id, at) {
  const { ic, esc } = H, p = papers().find(x => x.id === id); if (!p) return false;
  const act = `${p.pdf ? `<button class="btn sm" data-dl>${ic('download', 's')}<span>Download PDF</span></button><button class="btn sm ghost" data-vw>${ic('external-link', 's')}<span>Open PDF</span></button>` : ''}`;
  app.innerHTML = `<div class="wrap page prd"><a class="back" href="#/p">${ic('arrow-left', 's')}Papers</a>
    <header class="phead"><span class="cic big">${ic(p.i)}</span><div><h1>${esc(p.t)}</h1><p>${esc(p.x)}</p></div></header>
    <div class="pact">${act}${p.s ? `<button class="btn sm ghost" data-all>${ic('maximize-2', 's')}<span>Open all</span></button>` : ''}</div>
    ${p.model ? '<div id="mdl"></div>' : `<div class="prl"><nav class="pnv" aria-label="Sections">${p.s.map((s, i) => `<a href="#/p/${id}?s=${i + 1}" data-j="${i}"><span class="num">${i + 1}</span>${esc(s[0])}</a>`).join('')}</nav><div class="prb">${p.s.map((s, i) => acc(i, s, at ? at === i + 1 : i === 0)).join('')}</div></div>`}</div>${H.footer()}`;
  const $$ = s => [...app.querySelectorAll(s)];
  app.querySelector('[data-dl]')?.addEventListener('click', () => file(p.pdf, p.n + '.pdf')); app.querySelector('[data-vw]')?.addEventListener('click', () => file(p.pdf, p.n + '.pdf', true));
  if (p.model) { const box = app.querySelector('#mdl'); dec0().then(m => m.mount(box, { ic, esc, store: H.store, download: () => file(p.xl, p.n + '.xlsx') })).catch(() => { box.innerHTML = '<p class="err">The model could not load. Reload the page.</p>'; }); scrollTo(0, 0); return true; }
  const ds = $$('.pap'); ds.forEach(d => { const s = p.s[+d.dataset.i]; if (d.open) fill(d, s, p.css); d.addEventListener('toggle', () => { if (d.open) fill(d, s, p.css); }); });
  const go = i => { const d = ds[i]; d.open = true; fill(d, p.s[i], p.css); d.scrollIntoView({ block: 'start' }); };
  $$('[data-j]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(+a.dataset.j); history.replaceState(null, '', a.getAttribute('href')); }));
  const all = app.querySelector('[data-all]'); all?.addEventListener('click', () => { const o = !ds.every(d => d.open); ds.forEach(d => { d.open = o; }); all.lastElementChild.textContent = o ? 'Close all' : 'Open all'; });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('[data-j]').forEach(a => a.toggleAttribute('data-on', a.dataset.j === e.target.dataset.i)); }), { rootMargin: '-15% 0px -70% 0px' }); ds.forEach(d => io.observe(d));
  if (at) go(at - 1); else scrollTo(0, 0); return true;
}
/* a paper opened inside another page: its sections, or the live model */
export function embed(box, id, again) {
  const { ic, esc } = H;
  if (!unlocked()) { box.innerHTML = `<div class="vlock sm">${ic('key-round')}<b>This paper is private</b><p>It opens with the code, once for all papers on this device.</p><button class="btn sm" data-un>${ic('arrow-right', 's')}<span>Enter the code</span></button></div>`; box.querySelector('[data-un]').onclick = () => ask(again); return; }
  const p = papers().find(x => x.id === id); if (!p) { box.innerHTML = '<p class="empty">This paper is not available.</p>'; return; }
  if (p.model) { box.innerHTML = '<div class="iload"><div class="spin"></div>Loading the model…</div>'; dec0().then(m => { box.innerHTML = '<div></div>'; m.mount(box.firstChild, { ic, esc, store: H.store, download: () => file(p.xl, p.n + '.xlsx') }); }).catch(() => { box.innerHTML = '<p class="err">The model could not load. Reload the page.</p>'; }); return; }
  box.innerHTML = `<div class="pact"><button class="btn sm" data-dl>${ic('download', 's')}<span>Download PDF</span></button><button class="btn sm ghost" data-vw>${ic('external-link', 's')}<span>Open PDF</span></button></div><div class="prb">${p.s.map((s, i) => acc(i, s, false).replace(/ id="s\d+"/, '')).join('')}</div>`;
  box.querySelector('[data-dl]').onclick = () => file(p.pdf, p.n + '.pdf'); box.querySelector('[data-vw]').onclick = () => file(p.pdf, p.n + '.pdf', true);
  box.querySelectorAll('.pap').forEach(d => d.addEventListener('toggle', () => { if (d.open) fill(d, p.s[+d.dataset.i], p.css); }));
}
let mod; const dec0 = async () => (mod ||= await import(URL.createObjectURL(new Blob([await dec(await bin('model'))], { type: 'text/javascript' }))));

export function library(app, repaint) {
  const { ic, esc } = H;
  if (!unlocked()) {
    app.innerHTML = `<div class="wrap page"><a class="back" href="#/">${ic('arrow-left', 's')}Data room</a><header class="phead"><span class="cic big">${ic('folder')}</span><div><h1>Papers and valuation model</h1><p>The valuation, the live model, the position paper and the workstream papers.</p></div></header>
      <div class="vlock">${ic('key-round')}<b>These papers are private</b><p>They open with a code, on this device only.</p><button class="btn" data-un>${ic('arrow-right', 's')}Enter the code</button></div></div>${H.footer()}`;
    app.querySelector('[data-un]').onclick = () => ask(repaint); scrollTo(0, 0); return;
  }
  const row = p => `<a class="drow" href="#/p/${p.id}"><span class="dic ${p.model ? 'sheet' : ''}">${ic(p.i)}</span><span class="dm"><b>${esc(p.t)}</b><span class="dsum">${esc(p.x)}</span></span><span class="dx num">${p.model ? 'Live' : p.s.length + ' sections'}${ic('chevron-right', 's')}</span></a>`;
  app.innerHTML = `<div class="wrap page"><a class="back" href="#/">${ic('arrow-left', 's')}Data room</a><header class="phead"><span class="cic big">${ic('folder')}</span><div><h1>Papers and valuation model</h1><p>Open a paper to read it in sections, or download it as a PDF.</p></div></header>
    ${V.idx.groups.map(([k, t, x]) => { const ps = papers().filter(p => p.g === k); return `<details class="acc big lib" open><summary><span><b>${esc(t)}</b><small>${esc(x)}</small></span><i class="cnt">${ps.length}</i>${ic('chevron-right', 's')}</summary><div class="accb"><div class="dlist">${ps.map(row).join('')}</div></div></details>`; }).join('')}
    <p class="vlk"><button class="btn sm ghost" data-lk>${ic('key-round', 's')}<span>Close the private papers on this device</span></button></p></div>${H.footer()}`;
  app.querySelector('[data-lk]').onclick = () => { lock(); repaint(); }; scrollTo(0, 0);
}
/* the meetings timeline: one dated entry for each meeting, with its summary, notes, documents and research */
const lnk = l => `<a class="tll ${l[0]}" href="${l[1]}"><span class="dic">${H.ic(l[2], 's')}</span><span><b>${H.esc(l[3])}</b>${l[4] ? `<small>${H.esc(l[4])}</small>` : ''}</span>${l[0] === 'p' && !unlocked() ? H.ic('key-round', 's') : H.ic('chevron-right', 's')}</a>`;
const box3 = m => { const { ic, esc } = H, L = (h, i, k, xs) => xs?.length ? `<div class="oco ${k}"><h4>${ic(i, 's')}${h}</h4><ul>${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''; return `<div class="ocos">${L('Achieved', 'circle-check', 'g', m.a)}${L('Options opened', 'route', 't', m.o)}${L('Still to do then', 'hourglass', 'y', m.n)}</div>`; };
const entry = (m, fold) => { const { ic } = H, sub = (i, t, n, b, o) => `<details class="acc sbd" ${o ? 'open' : ''}><summary>${ic(i)}<span><b>${t}</b></span><i class="cnt num">${n}</i>${ic('chevron-right', 's')}</summary><div class="accb">${b}</div></details>`; return `<div class="tmb">${H.hasNotes(m.note) ? `<button class="btn sm" type="button" data-note="${m.note}" aria-expanded="false">${ic('notebook-pen', 's')}<span>Read the notes</span></button><a class="btn sm ghost" href="#/d/${m.note}">${ic('file-text', 's')}<span>PDF</span></a>` : `<a class="btn sm" href="#/d/${m.note}">${ic('notebook-pen', 's')}<span>Read the signed notes</span></a>`}</div><div class="tmn" hidden></div>${fold ? sub('circle-check', 'What came out of it', m.a.length + m.o.length + m.n.length, box3(m), true) + sub('folder', 'Documents and research', m.docs.length, `<div class="tls">${m.docs.map(lnk).join('')}</div>`) : `${box3(m)}<h4 class="tmh">Documents and research</h4><div class="tls">${m.docs.map(lnk).join('')}</div>`}`; };
const dt = (d, o) => new Date(d + 'T00:00').toLocaleDateString('en-GB', o);
export function timeline(D, open = -1) {
  const { ic, esc } = H, day = d => `<b class="num">${+d.slice(8)}</b><span>${dt(d, { month: 'short' })}</span><small>${dt(d, { weekday: 'short' })}</small>`;
  return `<ol class="tml">${D.items.map((m, n) => `<li><time class="tmd" datetime="${m.d}">${day(m.d)}</time><details class="acc tmc" name="tml" ${n === open ? 'open' : ''}><summary><span class="tms"><small class="tmk">${esc(m.k)}</small><b>${esc(m.t)}</b><span class="tmx">${esc(m.s)}</span><span class="tmg"><i>${ic('notebook-pen', 's')}Notes</i><i>${ic('folder', 's')}${m.docs.length} documents</i></span></span>${ic('chevron-right', 's')}</summary><div class="accb">${entry(m)}</div></details></li>`).join('')}</ol>`;
}

/* the calendar of meetings: a month at a time, and the chosen day beside it */
const KIND = { meet: 'Meeting', now: 'Latest meeting', plan: 'Planned', date: 'Key date' };
function dayList(D) {
  const M = H.meeting(), E = D.items.map(m => ({ d: m.d, k: 'meet', t: m.t, m }));
  E.push({ d: M.date, k: 'now', t: M.title, x: M.x, l: M.href, a: 'Open the meeting' });
  D.plan.forEach(([d, t, x, l]) => E.push({ d, k: 'plan', t, x, l, a: 'Open the plan' }));
  H.dates().forEach(e => { if (e.d >= '2026-10-01' && e.d < '2027-07-01' && !E.some(y => y.d === e.d)) E.push({ d: e.d, k: 'date', t: e.t, x: e.s, l: e.href, a: 'Open' }); });
  return E.sort((a, b) => a.d.localeCompare(b.d));
}
export function calendar(D) {
  const { ic } = H;
  if (!D.items.length) return '';
  return `<div class="cal" data-cal><div class="cvs" role="group" aria-label="View"><button type="button" data-cv="cal">${ic('calendar-days', 's')}Calendar</button><button type="button" data-cv="list">${ic('list', 's')}List</button></div>
    <div class="cgr" data-cp="cal"><div class="cbx"></div><div class="cdy" aria-live="polite" tabindex="-1"></div></div><div data-cp="list" hidden>${timeline(D)}</div></div>`;
}
export function wireCal(root, D) {
  const el = root.querySelector('[data-cal]'); if (!el || !D.items.length) return; const { ic, esc } = H, E = dayList(D), by = Object.fromEntries(E.map(e => [e.d, e])), months = [...new Set(E.map(e => e.d.slice(0, 7)))];
  let sel = D.items[0].d, mon = sel.slice(0, 7); const box = el.querySelector('.cbx'), pan = el.querySelector('.cdy'), pad = n => String(n).padStart(2, '0'), n0 = new Date(), today = `${n0.getFullYear()}-${pad(n0.getMonth() + 1)}-${pad(n0.getDate())}`;
  const grid = () => {
    const [y, m] = mon.split('-').map(Number), first = (new Date(y, m - 1, 1).getDay() + 6) % 7, len = new Date(y, m, 0).getDate(), i = months.indexOf(mon);
    const cells = Array.from({ length: len }, (_, k) => { const d = `${mon}-${pad(k + 1)}`, e = by[d], c = `${d === today ? ' tdy' : ''}`; return e ? `<button type="button" class="cd ${e.k}${c}" data-d="${d}" aria-pressed="${d === sel}" aria-label="${esc(dt(d, { day: 'numeric', month: 'long' }))}: ${esc(e.t)}, ${KIND[e.k]}"><b class="num">${k + 1}</b><span>${esc(e.t)}</span></button>` : `<span class="cd${c}"><b class="num">${k + 1}</b></span>`; }).join('');
    box.innerHTML = `<header class="chd"><button type="button" class="ib" data-mv="-1" ${i ? '' : 'disabled'} aria-label="Earlier month">${ic('chevron-left', 's')}</button><h3>${dt(mon + '-01', { month: 'long', year: 'numeric' })}</h3><button type="button" class="ib" data-mv="1" ${i < months.length - 1 ? '' : 'disabled'} aria-label="Later month">${ic('chevron-right', 's')}</button></header>
      <div class="cwk" aria-hidden="true">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(x => `<span>${x}</span>`).join('')}</div><div class="cds" style="--f:${first + 1}">${cells}</div>
      <p class="clg">${Object.entries(KIND).filter(([k]) => E.some(e => e.k === k && e.d.startsWith(mon))).map(([k, t]) => `<span class="${k}"><i></i>${t}</span>`).join('')}</p>`;
  };
  const panel = () => {
    const e = by[sel], i = E.indexOf(e), p = E[i - 1], n = E[i + 1], sm = d => dt(d, { day: 'numeric', month: 'short' });
    pan.innerHTML = `<header class="cph ${e.k}"><div><small>${esc(dt(sel, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</small><h3>${esc(e.t)}</h3></div><span class="ckd">${KIND[e.k]}</span></header>
      <p class="cpx">${esc(e.m ? e.m.s : e.x)}</p>${e.m ? `<div class="accb cpb">${entry(e.m, true)}</div>` : e.l ? `<p><a class="btn sm" href="${e.l}">${ic('arrow-right', 's')}<span>${e.a}</span></a></p>` : ''}
      <nav class="cpn" aria-label="Other dates">${p ? `<button type="button" data-d="${p.d}">${ic('chevron-left', 's')}<span><small>${sm(p.d)}</small>${esc(p.t)}</span></button>` : '<span></span>'}${n ? `<button type="button" data-d="${n.d}" class="n"><span><small>${sm(n.d)}</small>${esc(n.t)}</span>${ic('chevron-right', 's')}</button>` : '<span></span>'}</nav>`;
  };
  const view = v => { el.querySelectorAll('[data-cv]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cv === v)); el.querySelectorAll('[data-cp]').forEach(x => { x.hidden = x.dataset.cp !== v; }); };
  grid(); panel(); view(H.store.get('pihs-cal', 'cal'));
  el.addEventListener('click', ev => {
    const v = ev.target.closest('[data-cv]'), m = ev.target.closest('[data-mv]'), d = ev.target.closest('[data-d]');
    if (v) { view(v.dataset.cv); H.store.set('pihs-cal', v.dataset.cv); }
    if (m) { const to = +m.dataset.mv; mon = months[months.indexOf(mon) + to]; grid(); (box.querySelector(`[data-mv="${to}"]:not(:disabled)`) || box.querySelector('[data-mv]:not(:disabled)'))?.focus({ preventScroll: true }); }
    if (d) { const inCal = box.contains(d); sel = d.dataset.d; mon = sel.slice(0, 7); grid(); panel(); if (inCal) box.querySelector(`[data-d="${sel}"]`)?.focus({ preventScroll: true }); if (matchMedia('(max-width:900px)').matches || !inCal && pan.getBoundingClientRect().top < 0) pan.scrollIntoView({ block: 'start', behavior: H.reduced ? 'auto' : 'smooth' }); }
  });
}
export const paperRows = () => papers().map(p => ['p', `#/p/${p.id}`, p.i, p.t, p.model ? 'Live sheet' : `${p.s.length} sections`]).map(lnk).join('');
export const achieved = D => `<ul class="kach">${D.key.map(([i, t, x]) => `<li>${H.ic(i)}<span><b>${H.esc(t)}</b><small>${H.esc(x)}</small></span></li>`).join('')}</ul>`;
export const research = D => `<div class="tls">${D.research.map(lnk).join('')}</div>`;
export function outcomes(app, D) {
  const { ic } = H;
  app.innerHTML = `<div class="wrap page"><a class="back" href="#/">${ic('arrow-left', 's')}Data room</a><header class="phead"><span class="cic big">${ic('calendar-check')}</span><div><h1>Meetings and achievements</h1><p>Every meeting from 23 November to 21 December, with its summary, notes, documents and research.</p></div></header>
    ${calendar(D)}<h2 class="sh">Key achievements</h2>${achieved(D)}<h2 class="sh">Research completed</h2>${research(D)}</div>${H.footer()}`; wireCal(app, D); scrollTo(0, 0);
}
