/* PIHS data room: renderers for the board sections and the meeting notes. Plain functions that return HTML. */
import { ICONS } from './icons.js?v=202611281330';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS['circle'] || ''}</svg>`;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtDate = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MON[m - 1]} ${y}`; };
const n2 = v => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const n1 = v => (Math.round(v * 10) / 10).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nf = v => v.toLocaleString('en-US');
const rsM = v => `Rs ${n1(v)}M`;
const neg = v => v < 0 ? `(${n1(-v)})` : n1(v);

let C = null;   // context: docTitle(id), print, go(hash)
export function setCtx(c) { C = c; }
export const docHref = id => (C?.docHref ? C.docHref(id) : `#/d/${id}`);
const docLink = id => C && C.docTitle(id) ? `<a class="src" href="${docHref(id)}">${ic('file-text', 's')}${esc(C.docTitle(id))}</a>` : '';
const card = (h, body, { cls = '', doc = '', sub = '' } = {}) => _card(h, body, { cls: cls + (_W ? ' ' + _W : ''), doc, sub });
let _W = '';
const _card = (h, body, { cls = '', doc = '', sub = '' } = {}) =>
  `<section class="card ${cls}">${h ? `<header class="ch"><h3>${esc(h)}</h3>${sub ? `<span class="chs">${esc(sub)}</span>` : ''}</header>` : ''}${body}${doc ? `<footer class="cf">${docLink(doc)}</footer>` : ''}</section>`;

/* ------------------------------------------------------------------ blocks */
const R = {
  kpis(b) {
    return `<section class="kpis">${b.items.map(k => `<div class="kpi ${k.tone || ''}"><b class="num">${esc(k.v)}</b><span>${esc(k.l)}</span></div>`).join('')}</section>${b.note ? `<p class="fine">${esc(b.note)}</p>` : ''}`;
  },
  note(b) { return `<div class="callout ${b.tone || ''}">${ic(b.tone === 'warn' ? 'triangle-alert' : 'info')}<p>${esc(b.x)}</p></div>`; },

  ilist(b) {
    return card(b.h || null, `<ul class="ilist ${_W === 'half' ? '' : 'two'} ${b.tone}">${b.items.map(([i, t]) => `<li><span class="ii">${ic(i)}</span><span>${esc(t)}</span></li>`).join('')}</ul>`, { cls: b.h ? 'full ilcard' : 'flush' });
  },
  glist(b) {
    return card(null, `<header class="gh s-${b.side}"><i class="dot"></i><h3>${esc(b.h)}</h3><span class="cnt">${b.items.length}</span></header><ul class="ilist">${b.items.map(([i, t, k]) => `<li${k ? ` data-g="${k}"` : ''}><span class="ii">${ic(i)}</span><span class="gt">${esc(t)}</span>${k && !C?.print ? `<button class="gadd" type="button" data-gadd="${k}" aria-label="Add">${ic('plus', 's')}</button><div class="gres" data-gres="${k}"></div>` : ''}</li>`).join('')}</ul>`, { cls: 'flush half' });
  },

  /* agenda flow and business review */
  flow(b) {
    return `<section class="flow">${b.items.map((f, k) => `<div class="flw"><span class="flwi">${ic(f.i)}</span><div><b>${esc(f.t)}</b><span>${esc(f.x)}</span><em class="num">${f.items[0] === f.items[1] ? `Item ${f.items[0]}` : `Items ${f.items[0]} to ${f.items[1]}`}</em></div></div>`).join('')}</section>`;
  },
  lead(b) { return `<section class="lead"><p>${esc(b.x)}</p></section>`; },
  launch(b) {
    return `<a class="card full launch" href="${esc(b.href)}"><div class="lt"><span class="lk">${ic('map', 's')}${esc(b.k)}</span><h3>${esc(b.h)}</h3><p>${esc(b.x)}</p><span class="lgo">Open the interactive research ${ic('arrow-right', 's')}</span></div>
      <div class="ls">${b.stats.map(([v, l]) => `<div><b class="num">${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div></a>`;
  },
  review(b) {
    return card(null, `<div class="rv"><div class="rvh"><span></span><span class="g">${ic('circle-check', 's')}What worked</span><span class="r">${ic('circle-x', 's')}What did not work</span></div>
      ${b.items.map(r => `<div class="rvr"><div class="rva">${ic(r.i)}<b>${esc(r.a)}</b></div><p class="g"><i>${ic('circle-check', 's')}What worked</i>${esc(r.w)}</p><p class="r"><i>${ic('circle-x', 's')}What did not work</i>${esc(r.n)}</p></div>`).join('')}</div>`, { cls: 'full flush' });
  },
  fill(b) {
    return card(b.h, `<div class="fillc">${b.items.map(([l, v, cap]) => `<div class="sfr"><div class="sfl"><span>${esc(l)}</span><em class="num"><b>${v}</b> of ${cap}</em></div><span class="sft"><i style="width:${(v / cap * 100).toFixed(1)}%"></i></span></div>`).join('')}</div>`, { sub: 'Students against seats', doc: b.doc });
  },
  rc(b) {
    const W = 460, H = 230, T = 30, B = 44, mx = Math.max(...b.items.flatMap(x => [x[1], x[2]])) * 1.1, gw = W / b.items.length, bw = Math.min(34, gw * .3);
    const y = v => T + (H - T - B) * (1 - v / mx);
    const g = b.items.map(([l, rv, cs, k, r0], i) => { const cx = (i + .5) * gw, res = r0 ?? rv - cs;
      return `<rect x="${cx - bw - 2}" y="${y(rv)}" width="${bw}" height="${H - B - y(rv)}" rx="6" class="brev ${k !== 'Actual' ? 'est' : ''}"/><rect x="${cx + 2}" y="${y(cs)}" width="${bw}" height="${H - B - y(cs)}" rx="6" class="bcost ${k !== 'Actual' ? 'est' : ''}"/>
        <text x="${cx}" y="${Math.min(y(rv), y(cs)) - 9}" class="vl ${res < 0 ? 'neg' : 'pos'}" text-anchor="middle">${res < 0 ? '(' + n1(-res) + ')' : '+' + n1(res)}</text>
        <text x="${cx}" y="${H - 24}" class="ax" text-anchor="middle">${esc(l)}</text><text x="${cx}" y="${H - 8}" class="ax s" text-anchor="middle">${esc(k)}</text>`; }).join('');
    return card(b.h, `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.h)}"><line x1="0" x2="${W}" y1="${H - B}" y2="${H - B}" class="zl"/>${g}</svg></div>
      <ul class="leg row"><li><i style="background:var(--pihs)"></i>Revenue</li><li><i style="background:var(--mt)"></i>Costs</li><li><b class="num">+ / ( )</b>Result</li></ul>`, { sub: b.unit, doc: b.doc });
  },

  /* charts */
  line(b) {
    const half = b.w === 'half', W = half ? 500 : 980, H = half ? 250 : 230, L = 34, Rr = 10, T = 22, B = 26, v = b.v, mx = Math.ceil(Math.max(...v) / 10) * 10;
    const x = i => L + i * (W - L - Rr) / (v.length - 1), y = val => T + (H - T - B) * (1 - val / mx);
    const pts = v.map((val, i) => `${x(i).toFixed(1)},${y(val).toFixed(1)}`).join(' ');
    const area = `${L},${H - B} ${pts} ${x(v.length - 1)},${H - B}`;
    const grid = [0, mx / 2, mx].map(g => `<line x1="${L}" x2="${W - Rr}" y1="${y(g)}" y2="${y(g)}" class="gl"/><text x="${L - 6}" y="${y(g) + 4}" class="ax" text-anchor="end">${g}</text>`).join('');
    const ix = [0, v.indexOf(Math.max(...v)), v.length - 1];
    const lab = [...new Set(ix)].map(i => `<circle cx="${x(i)}" cy="${y(v[i])}" r="4.5" class="pt"/><text x="${x(i)}" y="${y(v[i]) - 10}" class="vl" text-anchor="${i === 0 ? 'start' : i === v.length - 1 ? 'end' : 'middle'}">${n1(v[i])}</text>`).join('');
    const cats = b.cats.map((c, i) => `<text x="${x(i)}" y="${H - 6}" class="ax" text-anchor="middle">${c}</text>`).join('');
    return card(b.h, `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.h)}"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--pihs)" stop-opacity=".22"/><stop offset="1" stop-color="var(--pihs)" stop-opacity="0"/></linearGradient></defs>${grid}<polygon points="${area}" fill="url(#ag)"/><polyline points="${pts}" class="ln"/>${lab}${cats}</svg></div>`, { sub: b.unit, doc: b.doc });
  },
  cols(b) {
    const W = 440, H = 210, T = 26, B = 30, v = b.v, pos = Math.max(0, ...v), ng = Math.max(0, ...v.map(x => -x)), span = pos + ng || 1;
    const z = T + (H - T - B) * pos / span, sc = (H - T - B) / span, bw = Math.min(110, W / v.length * .5);
    const bars = v.map((x, i) => { const cx = (i + .5) * W / v.length, h = Math.abs(x) * sc, y = x >= 0 ? z - h : z;
      return `<rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${Math.max(h, 2)}" rx="8" class="${x < 0 ? 'bneg' : 'bpos'}"/><text x="${cx}" y="${x >= 0 ? y - 8 : h > 30 ? y + h - 10 : y + h + 16}" class="vl ${x < 0 && h > 30 ? 'inv' : ''}" text-anchor="middle">${neg(x)}</text><text x="${cx}" y="${H - 6}" class="ax" text-anchor="middle">${esc(b.cats[i])}</text>`; }).join('');
    return card(b.h, `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.h)}"><line x1="0" x2="${W}" y1="${z}" y2="${z}" class="zl"/>${bars}</svg></div>`, { sub: b.unit });
  },
  hbars(b) {
    const mx = Math.max(...b.items.map(x => x[1]));
    const f = b.dp === 0 ? nf : b.dp === 2 || mx < 25 ? n2 : n1;
    return card(b.h, `<div class="hb">${b.items.map(([l, v]) => `<div class="hr"><span class="hl">${esc(l)}</span><span class="ht"><i style="width:${(v / mx * 100).toFixed(1)}%"></i></span><em class="num">${f(v)}</em></div>`).join('')}</div>`, { sub: b.unit, doc: b.doc });
  },
  split(b) {
    const tot = b.items.reduce((a, x) => a + x[1], 0), pal = ['var(--pihs)', 'var(--pmc)', 'var(--gold)', 'var(--c4)', 'var(--c5)', 'var(--c6)'];
    return card(b.h, `<div class="stk">${b.items.map(([l, v], i) => `<i style="flex:${v};background:${pal[i]}" title="${esc(l)}"></i>`).join('')}</div>
      <ul class="leg">${b.items.map(([l, v], i) => `<li><i style="background:${pal[i]}"></i><span>${esc(l)}${b.sub ? `<small>${esc(b.sub[i])}</small>` : ''}</span><em class="num">${n1(v)}</em><small class="num">${Math.round(v / tot * 100)}%</small></li>`).join('')}</ul>`, { sub: `${b.unit}, total ${n1(tot)}` });
  },
  pairs(b) {
    const mx = Math.max(...b.items.flatMap(x => [x.b, x.a]));
    return card(b.h, `<div class="pairs">${b.items.map(x => `<div class="pr"><span class="pl">${esc(x.l)}</span>
        <span class="pb"><i class="b" style="width:${(x.b / mx * 100).toFixed(1)}%"></i><em class="num">${n1(x.b)}</em></span>
        <span class="pb"><i class="a" style="width:${(x.a / mx * 100).toFixed(1)}%"></i><em class="num">${n1(x.a)}</em></span></div>`).join('')}</div>
      <ul class="leg row"><li><i class="b"></i>Budget</li><li><i class="a"></i>Actual</li></ul>${b.note ? `<p class="fine">${esc(b.note)}</p>` : ''}`, { sub: b.unit });
  },
  recon(b) {
    const rows = `<div class="recon">${b.rows.map(([l, v, k]) => `<div class="rcr ${k}"><span>${esc(l)}</span><em class="num">${v < 0 ? '(' + n2(-v) + ')' : n2(v)}</em></div>`).join('')}</div>`;
    if (!b.split) return card(b.h, rows + (b.note ? `<p class="fine">${esc(b.note)}</p>` : ''), { sub: b.unit, doc: b.doc, cls: _W ? '' : 'full' });
    const paid = b.split.reduce((a, x) => a + x[1], 0);
    return card(b.h, `${rows}
      <p class="rcs">Of the ${n2(paid)} paid</p><div class="rcb">${b.split.map(([l, v], i) => `<i class="s${i}" style="width:${(v / paid * 100).toFixed(1)}%"></i>`).join('')}</div>
      <ul class="leg row">${b.split.map(([l, v], i) => `<li><i class="s${i}"></i>${esc(l)}, <b class="num">${n2(v)}</b></li>`).join('')}</ul>${b.note ? `<p class="fine">${esc(b.note)}</p>` : ''}`, { sub: b.unit, doc: b.doc, cls: 'full' });
  },
  bench(b) {
    const MC = ['var(--pihs)', 'var(--gold)', 'var(--mt)'];
    const fv = (v, u) => u === '%' ? (v < 0 ? `(${Math.abs(v).toFixed(1)}%)` : `${v.toFixed(1)}%`) : u === ':1' ? `${v} : 1` : `Rs ${v}k`;
    const link = ([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${ic('external-link', 's')}<span>${esc(t)}</span></a></li>`;
    const rows = b.rows.map(r => { const p = v => Math.max(0, Math.min(100, v / r.max * 100));
      return `<details class="bnr"${C?.print ? ' open' : ''}><summary><div class="bnl"><span class="bni">${ic(r.i, 's')}</span><div><b>${esc(r.l)}</b><span>Benchmark: ${esc(r.bl)}</span></div></div>
        <div class="bnw"><div class="bnt"><span class="bnb" style="left:${p(r.band[0])}%;width:${Math.max(p(r.band[1]) - p(r.band[0]), 1)}%"></span>${r.marks.map((m, k) => `<span class="bnm" style="left:${p(m[1])}%;--mc:${MC[k]}"></span>`).join('')}</div>
        <div class="bnv">${r.marks.map((m, k) => `<span><i style="background:${MC[k]}"></i>${esc(m[0])} <b class="num">${fv(m[1], r.u)}</b></span>`).join('')}</div></div>${ic('chevron-down', 's')}</summary>
        <div class="bnd"><section><h5>${ic('calculator', 's')}How PIHS is worked out</h5><p class="bnf">${esc(r.f)}</p><ul class="bnc">${r.calc.map(([l, v]) => `<li><span>${esc(l)}</span><b class="num">${esc(v)}</b></li>`).join('')}</ul>
          ${r.docs?.length ? `<p class="bnx">${r.docs.filter(d => C?.docTitle(d)).map(d => `<a class="src" href="${docHref(d)}">${ic('file-text', 's')}${esc(C.docTitle(d))}</a>`).join('')}</p>` : ''}</section>
          <section><h5>${ic('target', 's')}The benchmark</h5><p>${esc(r.b)}</p>${r.src.length ? `<ul class="bns">${r.src.map(link).join('')}</ul>` : ''}</section>
          <section class="bnr2"><h5>${ic('info', 's')}What it tells us</h5><p>${esc(r.read)}</p></section></div></details>`; }).join('');
    return card(b.h, `<div class="bn">${rows}</div><ul class="leg row"><li><i class="bandk"></i>Benchmark range</li><li>Open a row to see how it is worked out and where the benchmark comes from</li></ul>`, { cls: 'full', sub: `${b.rows.length} measures` });
  },
  niches(b) {
    return card(b.h, `<div class="nch">${b.items.map((n, k) => `<details class="nc"${C?.print ? ' open' : ''}><summary><span class="nci">${ic(n.i, 's')}</span><div><b>${esc(n.t)}</b><span>${esc(n.fit)}</span></div>${ic('chevron-down', 's')}</summary>
      <div class="ncb"><p class="ncw"><b>What it is.</b> ${esc(n.what)}</p><h5>${ic('trending-up', 's')}Why now</h5><ul class="nce">${n.ev.map(([t, u]) => `<li><span>${esc(t)}</span><a href="${esc(u)}" target="_blank" rel="noopener" aria-label="Source">${ic('external-link', 's')}</a></li>`).join('')}</ul>
      <p class="ncs">${ic('arrow-right', 's')}<span><b>First step.</b> ${esc(n.step)}</span></p></div></details>`).join('')}</div>`, { cls: 'full', sub: 'Open each for the evidence' });
  },
  norms(b) {
    return card(b.h, `<div class="nrm">${b.norms.map(([v, l]) => `<div class="nrk"><b class="num">${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div><p class="nrx">${esc(b.x)}</p>
      <ul class="bns"><li><a href="${esc(b.src[1])}" target="_blank" rel="noopener">${ic('external-link', 's')}<span>${esc(b.src[0])}</span></a></li></ul>`, { cls: 'full', sub: 'Teacher to student' });
  },
  bands(b) {
    const mx = Math.max(...b.items.map(x => x[1]));
    return card(b.h, `<div class="hb">${b.items.map(([l, v]) => `<div class="hr"><span class="hl">${esc(l)}</span><span class="ht"><i style="width:${(v / mx * 100).toFixed(1)}%"></i></span><em class="num">${v}</em></div>`).join('')}</div>`, { sub: 'Staff', cls: 'half' });
  },
  induct(b) {
    const all = Object.values(b.groups).flat(), mx = Math.max(...all.map(x => x[1])), tot = all.reduce((a, x) => a + x[1], 0);
    return card(b.h, Object.entries(b.groups).map(([g, items]) => `<h4 class="gk">${esc(g)}<span class="num">${items.reduce((a, x) => a + x[1], 0)}</span></h4><div class="hb sm">${items.map(([l, v]) => `<div class="hr"><span class="hl">${esc(l)}</span><span class="ht"><i style="width:${(v / mx * 100).toFixed(1)}%"></i></span><em class="num">${v}</em></div>`).join('')}</div>`).join(''), { sub: `${tot} people`, cls: 'half' });
  },
  paybars(b) {
    const all = Object.values(b.groups).flat(), mx = Math.max(...all.map(x => x[2]));
    return card(b.h, Object.entries(b.groups).map(([g, items]) => `<h4 class="gk">${esc(g)}<span class="num">Rs ${n2(items.reduce((a, x) => a + x[2], 0) / 1e6)}M per month, ${items.reduce((a, x) => a + x[1], 0)} staff</span></h4><div class="hb sm pm">${items.map(([l, s, v]) => `<div class="hr"><span class="hl">${esc(l)}<small>${s} staff</small></span><span class="ht"><i style="width:${(v / mx * 100).toFixed(1)}%"></i></span><em class="num">Rs ${n2(v / 1e6)}M<small>per month</small></em></div>`).join('')}</div>`).join(''), { cls: 'half' });
  },
  vacancies(b) {
    return card(b.h, `<div class="vac">${Object.entries(b.groups).map(([g, depts]) => `<div class="vg"><h4 class="gk">${esc(g)}<span class="num">${depts.reduce((a, [, r]) => a + r.reduce((x, [, n]) => x + n, 0), 0)} open</span></h4>${depts.map(([d, roles]) => `<div class="vd"><b>${esc(d)}</b><div class="vr">${roles.map(([r, n]) => `<span class="chip">${esc(r)}${n > 1 ? `<em class="num">${n}</em>` : ''}</span>`).join('')}</div></div>`).join('')}</div>`).join('')}</div>${b.note ? `<p class="fine">${esc(b.note)}</p>` : ''}`, { cls: 'half' });
  },
  org(b) {
    const o = b.org, open = C?.print ? ' open' : '';
    const roles = (list, cls) => `<ul class="opl ${cls}">${list.map(([t, n]) => `<li><span>${esc(t)}</span><em class="num">${n}</em></li>`).join('')}</ul>`;
    const node = x => `<details class="od"${open}><summary>${`<span class="odi">${ic(x.i, 's')}</span>`}<span class="odn">${esc(x.n)}</span>
        <span class="ods"><em class="num">${x.s}</em>${x.o ? `<i class="open num">${x.o} open</i>` : ''}${ic('chevron-down', 's')}</span></summary>
      <div class="odb"><div class="odc"><h5>${ic('list-checks', 's')}Responsibilities</h5><ul class="odr">${x.r.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
        <div class="odc"><h5>${ic('users', 's')}Posts filled</h5>${roles(x.p, '')}${x.v.length ? `<h5 class="rd">${ic('user-plus', 's')}Open posts</h5>${roles(x.v, 'red')}` : ''}</div></div></details>`;
    const blk = bl => { const ns = b.nodes[bl.k]; const st = ns.reduce((a, x) => a + x.s, 0), op = ns.reduce((a, x) => a + x.o, 0);
      return `<div class="ob"><div class="obh"><span class="obi">${ic(bl.i)}</span><div><b>${esc(bl.t)}</b><span>${esc(bl.s)}</span></div><span class="obc num">${st} staff${op ? `<i class="open">${op} open</i>` : ''}</span></div><div class="ol">${ns.map(node).join('')}</div></div>`; };
    return card('Organisation', `<div class="org"><div class="otop"><span class="oti">${ic(o.top.i)}</span><div><b>${esc(o.top.t)}</b><span>${esc(o.top.s)}</span></div></div><div class="oline"></div>
      <div class="oexec">${o.exec.map(([t, i]) => `<div class="ox"><span class="oxi">${ic(i, 's')}</span><b>${esc(t)}</b></div>`).join('')}</div><div class="oline"></div>
      <div class="obs">${o.blocks.map(blk).join('')}</div></div><p class="fine">Open any department to see its responsibilities and posts. Staff numbers from the October 2026 payroll; open posts from the HR vacancy lists; responsibilities from the management team's delivery brief.</p>`, { cls: 'full', sub: 'Current structure' });
  },

  tabs(b, data) {
    if (C?.print) return b.items.map(t => renderBlocks(t.blocks, data)).join('');
    const id = 'tb' + Math.random().toString(36).slice(2, 7);
    return `<section class="card tabcard" data-tabs><div class="seg" role="tablist">${b.items.map((t, i) => `<button role="tab" aria-pressed="${i === 0}" data-t="${i}">${ic(t.i, 's')}${esc(t.l)}</button>`).join('')}</div>
      ${b.items.map((t, i) => `<div class="tpanel" data-p="${i}" ${i ? 'hidden' : ''}>${renderBlocks(t.blocks, data)}</div>`).join('')}</section>`;
  },

  /* premises and rent */
  space(b) {
    const k = v => `${nf(v)} sq ft`;
    return card('How the space is shared', `<div class="space">
      <div class="sp-row"><span class="sp-y">2022 to 2025</span><div class="sp-bar one"><div class="seg pihs" style="flex:1"><b>PIHS</b><span>${k(b.total)}, one lease</span><small>Medical college set up inside, rent-free to Dec 2025</small></div></div></div>
      <div class="sp-row"><span class="sp-y">From 2026</span><div class="sp-bar"><div class="seg pihs" style="flex:${b.pihs}"><b>PIHS</b><span>${k(b.pihs)}</span></div><div class="seg pmc" style="flex:${b.pmc}"><b>Medical college</b><span>${k(b.pmc)}</span></div></div></div>
      <ul class="sp-facts"><li>${ic('map')}<span><b>${esc(b.land)}</b> of land at Nayyer Complex, owned by the Nayyer Complex owners</span></li><li>${ic('layers')}<span><b>${k(b.total)}</b> of covered area; corridors, parking and lifts are shared</span></li><li>${ic('building-2')}<span>PIHS is the holding company; the medical college runs all academic activity</span></li></ul></div>`, { cls: 'full', doc: 'affidavit-feb2026' });
  },
  rentyears(b) {
    const mx = Math.max(...b.rows.map(r => r.tot)) * 1.12;
    const bars = b.rows.map(r => `<div class="ry"><div class="ryt"><em class="num">${n2(r.tot)}</em><div class="rys" style="--h:${(r.tot / mx * 100).toFixed(1)}%">
        ${r.pmc ? `<i class="pmc ${r.est_m ? 'est' : ''}" style="flex:${r.pmc}"></i>` : ''}<i class="pihs ${r.est_p ? 'est' : ''}" style="flex:${r.pihs}"></i></div></div><span class="num">${r.y}</span></div>`).join('');
    return card(b.h, `<div class="rys-wrap"><div class="disc" style="--a:0;--b:${3 / b.rows.length}"><span>Discount period to Dec 2027</span></div><div class="ryg">${bars}</div></div>
      <ul class="leg row"><li><i style="background:var(--pihs)"></i>PIHS</li><li><i style="background:var(--pmc)"></i>Medical college</li><li><i class="est"></i>Set by the 8% clause</li></ul>
      <p class="fine">Figures in Rs M per month. PIHS: Rs 4.0M to Dec 2025 and Rs 4.4M from Jan 2026, then 8% a year under the affidavit. Medical college: Rs 2.6M, 3.0M and 4.25M under the lease, then 8% a year. The budget assumes 10% a year for PIHS.</p>`, { cls: 'full' });
  },
  psf(b) {
    const mx = 50, rows = b.rows;
    const band = [Math.min(...b.market.filter(m => m.v < 60).map(m => m.v)), Math.max(...b.market.filter(m => m.v < 60).map(m => m.v))];
    return card(b.h, `<div class="psf"><div class="psg"><div class="psb" style="bottom:${26 + 160 * band[0] / mx}px;height:${160 * (band[1] - band[0]) / mx}px"></div>${rows.map(r => `<div class="pc"><div class="pct"><div class="pcb ${r.y >= 2027 ? 'est' : ''}" style="--h:${(r.psf / mx * 100).toFixed(1)}%"><em class="num">${Math.round(r.psf)}</em></div></div><span class="num">${r.y}</span></div>`).join('')}</div></div>
      <ul class="leg row"><li><i style="background:var(--pihs)"></i>Actual</li><li><i class="est"></i>Set by the leases</li><li><i style="background:color-mix(in srgb,var(--pmc) 25%,transparent);box-shadow:inset 0 0 0 1px var(--pmc)"></i>Large buildings nearby, Rs ${Math.round(band[0])} to ${Math.round(band[1])}</li></ul><ul class="mkt">${b.market.map(m => `<li><a href="${esc(m.u)}" target="_blank" rel="noopener"><span>${esc(m.l)}<small>${esc(m.a)}</small></span><em class="num">Rs ${Math.round(m.v)}</em></a></li>`).join('')}</ul>
      <p class="fine">Whole building, Rs per sq ft a month. Asking rents from listings on zameen.com, November 2026. In 2026 PIHS pays about Rs 35 and the medical college about Rs 21.</p>`, { cls: 'half' });
  },
  terms(b) { return card(b.h, `<div class="terms">${b.items.map(([i, v, l]) => `<div class="tm">${ic(i)}<b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>`, { cls: 'half', doc: 'lease-pmdc-2026' }); },
  paid(b) {
    const mx = Math.max(...b.items.map(x => x.due));
    return card(b.h, `<div class="paid">${b.items.map(x => `<div class="pd"><span class="pl">${esc(x.l)}</span><div class="pdt" style="--w:${(x.due / mx * 100).toFixed(1)}%"><i class="pdp" style="width:${(x.paid / x.due * 100).toFixed(1)}%"></i></div><span class="pdv num"><b>${n1(x.paid)}</b> paid of ${n1(x.due)}</span></div>`).join('')}</div>${b.note ? `<p class="fine">${esc(b.note)}</p>` : ''}`, { cls: 'half', sub: b.unit, doc: 'funds-report-jul-oct26' });
  },
  share(b) {
    const mx = 30;
    return card(b.h, `<div class="shr">${b.items.map(([l, v]) => `<div class="shrow"><span class="hl">${esc(l)}</span><span class="sht"><i class="shb" style="left:${b.band[0] / mx * 100}%;width:${(b.band[1] - b.band[0]) / mx * 100}%"></i><i class="shv ${v > b.band[1] ? 'over' : ''}" style="width:${v / mx * 100}%"></i></span><em class="num">${n1(v)}%</em></div>`).join('')}
      <div class="sha"><span>0%</span><span>10%</span><span>20%</span><span>30%</span></div></div><ul class="leg row"><li><i style="background:color-mix(in srgb,var(--good) 35%,transparent)"></i>10% to 20%, the range discussed on 23 Nov</li></ul>`, { cls: 'half' });
  },

  /* sitting II */
  table(b) {
    const isNum = v => /^\(?[\d.,%]+\)?( (Dr|Cr))?$|^Rs [\d.,]+$|^Nil$|^Settled$/.test(String(v));
    const numCol = b.cols.map((c, i) => i > 0 && b.rows.every(r => isNum(r[i]) || r[i] === ''));
    const row = (r, tag = 'td') => `<tr>${r.map((v, i) => `<${tag} class="${numCol[i] ? 'r num' : ''}${i === 0 && b.cls === 'dec' ? ' k' : ''}">${esc(v)}</${tag}>`).join('')}</tr>`;
    const head = b.cols.map((c, i) => `<th class="${numCol[i] ? 'r' : ''}">${esc(c)}</th>`).join('');
    return card(b.h, `<div class="tw"><table class="tbl ${b.cls || ''}"><thead><tr>${head}</tr></thead><tbody>${b.rows.map(r => row(r)).join('')}</tbody>${b.foot ? `<tfoot>${row(b.foot)}</tfoot>` : ''}</table></div>${b.note ? `<p class="fine">${esc(b.note)}</p>` : ''}`, { sub: b.sub, doc: b.doc, cls: _W ? '' : 'full' });
  },
  ba(b) {
    const mx = Math.max(...b.items.flatMap(x => [Math.abs(x[1]), Math.abs(x[2])])), w = v => (Math.abs(v) / mx * 100).toFixed(1);
    const f = v => v < 0 ? `(${n2(-v)})` : n2(v);
    return card(b.h, `<div class="ba">${b.items.map(([l, x, y]) => { const d = y - x;
      return `<div class="bar"><span class="bal">${esc(l)}</span><div class="bab"><span class="bat b"><i class="${x < 0 ? 'neg' : ''}" style="width:${w(x)}%"></i><em class="num">${f(x)}</em></span><span class="bat a"><i class="${y < 0 ? 'neg' : ''}" style="width:${w(y)}%"></i><em class="num">${f(y)}</em></span></div><span class="bdl num ${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : '−'}${n2(Math.abs(d))}</span></div>`; }).join('')}</div>
      <ul class="leg row"><li><i class="b"></i>Before</li><li><i class="a"></i>After the 28 November entries</li><li><i class="ng"></i>Below zero</li></ul>`, { sub: b.unit, doc: b.doc, cls: 'full' });
  },
  await(b) {
    return card(null, `<header class="gh s-aw"><span class="awi">${ic('hourglass', 's')}</span><h3>${esc(b.h || 'Awaited')}</h3><span class="cnt">${b.items.length}</span></header><ul class="ilist aw">${b.items.map(a => `<li data-g="${a.k}"><span class="ii">${ic('inbox')}</span><span class="gt"><b>${esc(a.t)}</b><small>From ${esc(a.from)}<i class="awt">Awaited</i></small></span>${!C?.print ? `<button class="gadd" type="button" data-gadd="${a.k}" aria-label="Add when received">${ic('upload', 's')}</button><div class="gres" data-gres="${a.k}"></div>` : ''}</li>`).join('')}</ul>`, { cls: 'flush full awcard' });
  },
  opts(b) {
    return card(b.h, `<div class="opts">${b.items.map((o, k) => `<div class="opt"><div class="oph"><span class="opi">${ic(o.i)}</span><div><small>Option ${String.fromCharCode(65 + k)}</small><b>${esc(o.t)}</b></div></div><p>${esc(o.x)}</p>
      <ul class="opg">${o.good.map(t => `<li>${ic('circle-check', 's')}<span>${esc(t)}</span></li>`).join('')}</ul><ul class="opb">${o.bad.map(t => `<li>${ic('triangle-alert', 's')}<span>${esc(t)}</span></li>`).join('')}</ul></div>`).join('')}</div>
      ${b.rec ? `<p class="oprec">${ic('arrow-right', 's')}<span><b>Our view.</b> ${esc(b.rec)}</span></p>` : ''}`, { cls: 'full', sub: `${b.items.length} options` });
  },
  chips(b) {
    return card(b.h, `<div class="chipr">${b.items.map((c, i) => `<span class="chip"><em class="num" style="color:var(--ink3)">${i + 1}</em>${esc(c)}</span>`).join('')}</div>${b.note ? `<p class="fine">${esc(b.note)}</p>` : ''}`, { cls: 'full' });
  },
  orgp(b) {
    const o = b.org, open = C?.print ? ' open' : '';
    const head = h => `<details class="oh"${open}><summary><span class="ohi">${ic(h.i, 's')}</span><span class="ohn"><b>${esc(h.t)}</b><small>${esc(h.h)}</small></span>${ic('chevron-down', 's')}</summary>
      <div class="ohb"><h5>${ic('list-checks', 's')}Owns</h5><ul>${h.r.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
        <h5>${ic('network', 's')}Teams</h5><ul class="ohu">${h.units.map(([u, x]) => `<li><b>${esc(u)}</b><span>${esc(x)}</span></li>`).join('')}</ul>
        <h5>${ic('target', 's')}Measured by</h5><ul>${h.kpi.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></details>`;
    return card('Proposed organogram', `<div class="orgp">
      <div class="otop"><span class="oti">${ic(o.board.i)}</span><div><b>${esc(o.board.t)}</b><span>${esc(o.board.s)}</span></div></div>
      <div class="ocom">${o.committees.map(([t, x, i]) => `<div class="oc"><span class="oci">${ic(i, 's')}</span><div><b>${esc(t)}</b><small>${esc(x)}</small></div></div>`).join('')}</div>
      <div class="oline"></div>
      <div class="ochair"><span class="oxi">${ic(o.chair.i, 's')}</span><div><b>${esc(o.chair.t)}</b><small>${esc(o.chair.h)}. ${esc(o.chair.s)}</small></div></div>
      <div class="oline"></div>
      <div class="omc"><span class="oxi">${ic(o.mc.i, 's')}</span><div><b>${esc(o.mc.t)}</b><small>${esc(o.mc.s)}</small></div></div>
      <div class="oline"></div>
      <div class="oheads">${o.heads.map(head).join('')}</div></div>
      <p class="fine">Open each head to see what it owns, its teams and how it is measured. Names are proposals to confirm.</p>`, { cls: 'full', sub: 'For approval' });
  },
  orgcur(b, data) {
    return R.org({ org: data.orgcur.org, nodes: data.orgcur.nodes }).replace('<h3>Organisation</h3>', '<h3>Current organogram</h3>').replace('>Current structure<', '>As presented on 26 November<');
  },
  levels(b) {
    return card(b.h, `<ol class="lvls">${b.items.map(([t, x, i], k) => `<li style="--k:${k}"><span class="lvi">${ic(i, 's')}</span><b>${esc(t)}</b><small>${esc(x)}</small></li>`).join('')}</ol>`, { cls: 'full', sub: 'Each level follows the one above' });
  },
  pmap(b) {
    const st = x => `<span class="pst ${x === 'For approval' ? 'ok' : x === 'Awaited' ? 'aw' : 'it'}">${esc(x)}</span>`;
    return card(b.h, `<div class="pmap">${b.items.map(g => `<div class="pmg"><h4>${ic(g.i, 's')}${esc(g.o)}</h4><ul>${g.docs.map(([t, d, x]) => `<li>${d && C?.docTitle(d) ? `<a href="${docHref(d)}">${esc(t)}</a>` : `<span>${esc(t)}</span>`}${st(x)}</li>`).join('')}</ul></div>`).join('')}</div>`, { cls: 'full' });
  },
  gbars(b) {
    const W = 460, H = 240, T = 24, B = 40, lo = 40, hi = 80, gw = W / b.cats.length, bw = Math.min(26, gw / (b.series.length + 1.2));
    const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
    const g = b.cats.map((c, i) => { const cx = (i + .5) * gw;
      return b.series.map(([n, vs], k) => { const x = cx + (k - (b.series.length - 1) / 2) * (bw + 4) - bw / 2;
        return `<rect x="${x}" y="${y(vs[i])}" width="${bw}" height="${H - B - y(vs[i])}" rx="5" class="gb g${k}"/><text x="${x + bw / 2}" y="${y(vs[i]) - 5}" class="vl gs" text-anchor="middle">${n1(vs[i])}</text>`; }).join('') +
        `<text x="${cx}" y="${H - 16}" class="ax" text-anchor="middle">${esc(c)}</text>`; }).join('');
    return card(b.h, `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.h)}"><line x1="0" x2="${W}" y1="${H - B}" y2="${H - B}" class="zl"/>${g}</svg></div>
      <ul class="leg row">${b.series.map(([n], k) => `<li><i class="g${k}"></i>${esc(n)}</li>`).join('')}</ul>${b.note ? `<p class="fine">${esc(b.note)}</p>` : ''}`, { sub: b.sub, doc: b.doc });
  },
  stress(b) {
    const mx = Math.max(b.base, ...b.items.map(x => x[1])) * 1.05;
    return card(b.h, `<div class="hb">${b.items.map(([l, v, loss]) => `<div class="hr st"><span class="hl">${esc(l)}<small>${loss > 0 ? `Rs ${n2(loss)}M tuition lost in year 1` : `Rs ${n2(-loss)}M gained in year 1`}</small></span><span class="ht"><i style="width:${(v / mx * 100).toFixed(1)}%"></i><b class="base" style="left:${(b.base / mx * 100).toFixed(1)}%"></b></span><em class="num">${v}</em></div>`).join('')}</div>
      <ul class="leg row"><li><i class="a"></i>New students a year</li><li><i class="bl"></i>Present intake, ${b.base}</li></ul>`, { sub: 'New intake under SZABMU', doc: b.doc });
  },
  miles(b) {
    return card(b.h, `<ol class="miles">${b.items.map(([d, t, w]) => `<li><span class="md num">${esc(d)}</span><div><b>${esc(t)}</b><small>${esc(w)}</small></div></li>`).join('')}</ol>`, { cls: 'full' });
  },
  mktplan(b, data) {
    const m = data.mkt;
    let out = R.table({ h: 'Who PIHS competes with for nursing students', ...m.comp, doc: 'marketing-plan' }) +
      R.ilist({ h: 'Where PIHS stands today', tone: 'bad', items: m.stage }) +
      R.ilist({ h: 'Rebuild trust before buying reach', tone: 'good', items: m.rebuild }) +
      card('Channels', `<div class="chg">${m.channels.map(([i, t, x]) => `<div class="chn"><span class="chi">${ic(i)}</span><b>${esc(t)}</b><small>${esc(x)}</small></div>`).join('')}</div>`, { cls: 'full', sub: `${m.channels.length} channels` });
    const prev = _W; _W = 'half';
    out += R.hbars({ h: 'New students in the budget, by programme', unit: 'Students', items: m.mix, doc: 'budget-fy27', dp: 0 }) + R.table({ h: 'Targets for FY 2026-27', ...m.targets });
    _W = prev;
    return out;
  },

  /* agenda and timeline */
  agenda(b, data) {
    return `<section class="card flush full">${agendaTable(data, b.sit)}</section>`;
  },
  timeline(b, data) {
    const groups = [['Lease and set-up, 2022 to 2025', e => e.d < '2026'], ['2026', e => e.d >= '2026' && e.d < '2027'], ['Ahead, 2027 to 2058', e => e.d >= '2027']];
    return groups.map(([h, f]) => { const ev = data.events.filter(f);
      return card(h, `<div class="tgrid">${ev.map(e => `<div class="tcard ${e.k} ${e.now ? 'now' : ''} ${e.d > data.meeting.date ? 'fut' : ''}"><span class="td num">${esc(fmtDate(e.d))}</span><b>${esc(e.t)}</b><span>${esc(e.s)}</span>${e.doc && C?.docTitle(e.doc) ? `<a class="src" href="${docHref(e.doc)}" title="${esc(C.docTitle(e.doc))}">${ic('file-text', 's')}Document</a>` : ''}</div>`).join('')}</div>`, { sub: `${ev.length} events` }); }).join('');
  },

  /* management brief, verbatim */
  delivery(b) {
    const ST = b.status, order = ['almost', 'impl', 'partial', 'prog', 'nv'], cnt = k => b.rows.filter(r => r.s === k).length;
    const chip = k => `<span class="dvs ${ST[k][1]}">${esc(ST[k][0])}</span>`;
    const col = (h, xs, cls) => `<div class="dvc ${cls}"><h5>${esc(h)}</h5>${xs.length > 1 ? `<ul>${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(xs[0])}</p>`}</div>`;
    const rows = b.rows.map((r, k) => `<details class="dvr ${ST[r.s][1]}" data-s="${r.s}"${C?.print ? ' open' : ''}><summary><span class="dvi">${ic(r.i)}</span><span class="dvw"><b>${esc(r.w)}</b>${chip(r.s)}</span>${ic('chevron-down', 'chev')}</summary>
      <div class="dvg">${col(b.head.cols[0], r.p, 'p')}${col(b.head.cols[1], r.d, 'd')}${col(b.head.cols[2], r.c, 'c')}${col(b.head.cols[3], r.r, 'r')}</div></details>`).join('');
    return card('Executive delivery and constraints', `<p class="dvm">${esc(b.head.foot)}</p>
      <div class="dvbar">${order.filter(cnt).map(k => `<i class="${ST[k][1]}" style="flex:${cnt(k)}"></i>`).join('')}</div>
      <div class="dvleg">${order.filter(cnt).map(k => `<button type="button" data-dvf="${k}" aria-pressed="false"><i class="${ST[k][1]}"></i><span>${esc(ST[k][0])}</span><b class="num">${cnt(k)}</b></button>`).join('')}</div>
      <div class="dvrows">${rows}</div><p class="fine">Management side paper, as written. Open a workstream to read it.</p>`, { cls: 'full dv', doc: b.doc, sub: `${b.rows.length} workstreams` });
  },

  /* meeting notes (print) */
  meeting(b, data) {
    const m = data.meetings.find(x => x.id === b.id), sides = data.sides;
    const head = `<section class="nhead full"><p class="nk">${ic('calendar', 's')}${esc(fmtDate(m.date))}<i></i>${ic('map-pin', 's')}${esc(m.venue)}</p>
      <h3>${esc(m.short || m.title)}</h3><p class="np">${esc(m.purpose)}</p>
      <p class="nw">${ic('users', 's')}<span>${esc(m.present)}</span></p></section>`;
    const kp = m.kpis ? `<section class="kpis nkpis full">${m.kpis.map(k => `<div class="kpi ${k.tone || ''}"><b class="num">${esc(k.v)}</b><span>${esc(k.l)}</span></div>`).join('')}</section>` : '';
    const mats = `<div class="nmats full">${m.matters.map((x, k) => `<section class="nm"><header><span class="nmi">${ic(x.i || 'file-text', 's')}</span><h4><small>${k + 1}</small>${esc(x.h)}</h4></header>
        ${x.k ? `<div class="nmk"><b class="num">${esc(x.k.v)}</b><span>${esc(x.k.l)}</span></div>` : ''}
        <ul>${x.p.map(p => `<li>${esc(p)}</li>`).join('')}</ul></section>`).join('')}</div>`;
    const bySide = (list, h) => list.length ? `<div class="nsides full">${['pihs', 'sh', 'mt'].filter(s => list.some(x => x.by === s)).map(s => `<section class="nsd s-${s}"><header><i class="dot"></i><h4>${esc(h)}: ${esc(sides[s])}</h4><span class="cnt num">${list.filter(x => x.by === s).length}</span></header><ul>${list.filter(x => x.by === s).map(x => `<li>${esc(x.t)}</li>`).join('')}</ul></section>`).join('')}</div>` : '';
    const agreed = `<section class="nag full"><h4>${ic('circle-check', 's')}Agreed</h4><ol>${m.agreed.map(a => `<li><span>${esc(a.t)}</span><em>${esc(a.own)}</em><em class="when">${esc(a.when)}</em></li>`).join('')}</ol></section>`;
    const conf = m.confirm.length ? `<section class="ncf full"><h4>${ic('info', 's')}To confirm</h4><ul>${m.confirm.map(c => `<li>${esc(c)}</li>`).join('')}</ul></section>` : '';
    return head + kp + mats + bySide(m.grievances, 'Grievances') + bySide(m.proposals, 'Proposals') + agreed + conf;
  },
};

export function agendaTable(data, sit) {
  const secs = Object.fromEntries(data.sections.map(s => [s.id, s]));
  const st = (data.sittings || []).find(x => x.id === (sit || data.meeting.sit)), agenda = st ? st.agenda : data.agenda;
  const rows = agenda.map((a, k) => {
    const s = a.s && secs[a.s];
    const docs = a.docs.filter(d => C?.docTitle(d)).map(d => `<a class="dchip" href="#/board/${s.id}?doc=${d}">${ic('file-text', 's')}<span>${esc(C.docShort ? C.docShort(d) : C.docTitle(d))}</span></a>`).join('');
    const title = s ? `<a class="atl" href="#/board/${s.id}">${esc(a.t)}${ic('chevron-right', 's')}</a>` : `<b>${esc(a.t)}</b>`;
    return `<tr class="${s ? 'go' : ''}"><td class="an num">${k + 1}</td><td class="at">${title}<span class="ab">${esc(a.by)}</span></td><td class="ad">${docs}</td></tr>`;
  }).join('');
  return `<div class="agenda"><table class="atbl"><thead><tr><th>#</th><th>Item</th><th>Documents</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="atot">${ic('clock', 's')}<span>${st ? `${esc(st.n)}, ${esc(fmtDate(st.date))}. ` : ''}${agenda.length} items, to finish in under three hours</span></p></div>`;
}

export function renderBlocks(blocks, data) {
  return blocks.map(b => { const prev = _W; _W = b.w || ''; const h = R[b.t] ? R[b.t](b, data) : ''; _W = prev; return h; }).join('');
}

export function wire(root) {
  root.querySelectorAll('[data-tabs]').forEach(tb => { const bs = [...tb.querySelectorAll('[data-t]')], ps = [...tb.querySelectorAll(':scope > .tpanel')];
    bs.forEach(btn => btn.onclick = () => { bs.forEach(x => x.setAttribute('aria-pressed', String(x === btn))); ps.forEach(p => p.hidden = p.dataset.p !== btn.dataset.t); }); });
  root.querySelectorAll('.dv').forEach(dv => {
    const rows = [...dv.querySelectorAll('.dvr')]; let f = '';
    dv.querySelectorAll('[data-dvf]').forEach(btn => btn.onclick = () => {
      f = f === btn.dataset.dvf ? '' : btn.dataset.dvf;
      dv.querySelectorAll('[data-dvf]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.dvf === f)));
      rows.forEach(r => { r.hidden = !!f && r.dataset.s !== f; if (f && !r.hidden) r.open = rows.filter(x => x.dataset.s === f).length === 1; });
    });
  });
}
