/* PIHS data room: renderers for the board sections and the meeting notes. Plain functions that return HTML. */
import { ICONS } from './icons.js?v=202612231307';
import { BRANDS } from './brands.js?v=202612231307';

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
    const open = b.items.filter(a => a.st !== 'in').length;
    const li = a => a.st === 'in'
      ? `<li class="rcv"><span class="ii">${ic('circle-check')}</span><span class="gt"><b>${esc(a.t)}</b><small>From ${esc(a.from)}<i class="awt in">Received</i></small></span>${a.doc && C?.docTitle(a.doc) ? `<a class="gadd" href="${docHref(a.doc)}" aria-label="Open">${ic('file-text', 's')}</a>` : ''}</li>`
      : `<li data-g="${a.k}"><span class="ii">${ic('inbox')}</span><span class="gt"><b>${esc(a.t)}</b><small>From ${esc(a.from)}<i class="awt">Awaited</i></small></span>${!C?.print ? `<button class="gadd" type="button" data-gadd="${a.k}" aria-label="Add when received">${ic('upload', 's')}</button><div class="gres" data-gres="${a.k}"></div>` : ''}</li>`;
    return card(null, `<header class="gh s-aw"><span class="awi">${ic(open ? 'hourglass' : 'circle-check', 's')}</span><h3>${esc(b.h || 'Awaited')}</h3><span class="cnt">${open}</span></header><ul class="ilist aw">${b.items.map(li).join('')}</ul>`, { cls: 'flush full awcard' });
  },
  opts(b) {
    return card(b.h, `<div class="opts">${b.items.map((o, k) => `<div class="opt"><div class="oph"><span class="opi">${ic(o.i)}</span><div><small>Option ${String.fromCharCode(65 + k)}</small><b>${esc(o.t)}</b></div></div><p>${esc(o.x)}</p>
      <ul class="opg">${o.good.map(t => `<li>${ic('circle-check', 's')}<span>${esc(t)}</span></li>`).join('')}</ul><ul class="opb ${b.need ? 'nd' : ''}">${o.bad.map(t => `<li>${ic(b.need ? 'clipboard-list' : 'triangle-alert', 's')}<span>${esc(t)}</span></li>`).join('')}</ul></div>`).join('')}</div>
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
    return card(b.h || 'Proposed organogram', `<div class="orgp">
      <div class="otop"><span class="oti">${ic(o.board.i)}</span><div><b>${esc(o.board.t)}</b><span>${esc(o.board.s)}</span></div></div>
      <div class="ocom">${o.committees.map(([t, x, i]) => `<div class="oc"><span class="oci">${ic(i, 's')}</span><div><b>${esc(t)}</b><small>${esc(x)}</small></div></div>`).join('')}</div>
      <div class="oline"></div>
      <div class="ochair"><span class="oxi">${ic(o.chair.i, 's')}</span><div><b>${esc(o.chair.t)}</b><small>${esc(o.chair.h)}. ${esc(o.chair.s)}</small></div></div>
      <div class="oline"></div>
      <div class="omc"><span class="oxi">${ic(o.mc.i, 's')}</span><div><b>${esc(o.mc.t)}</b><small>${esc(o.mc.s)}</small></div></div>
      <div class="oline"></div>
      <div class="oheads">${o.heads.map(head).join('')}</div></div>
      <p class="fine">Open each head to see what it owns, its teams and how it is measured. Names are proposals to confirm.</p>`, { cls: 'full', sub: b.sub || 'For approval' });
  },
  orgcur(b, data) {
    return R.org({ org: data.orgcur.org, nodes: data.orgcur.nodes }).replace('<h3>Organisation</h3>', `<h3>${esc(b.h || 'Current organogram')}</h3>`).replace('>Current structure<', '>As presented on 26 November<');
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
    const head = `<section class="nhead full"><p class="nk">${ic('calendar', 's')}${esc(fmtDate(m.date))}${m.venue ? `<i></i>${ic('map-pin', 's')}${esc(m.venue)}` : ''}</p>
      <h3>${esc(m.short || m.title)}</h3><p class="np">${esc(m.purpose)}</p>
      <p class="nw">${ic('users', 's')}<span>${esc(m.present)}</span></p></section>`;
    const kp = m.kpis ? `<section class="kpis nkpis full">${m.kpis.map(k => `<div class="kpi ${k.tone || ''}"><b class="num">${esc(k.v)}</b><span>${esc(k.l)}</span></div>`).join('')}</section>` : '';
    const mats = `<div class="nmats full">${m.matters.map((x, k) => `<section class="nm"><header><span class="nmi">${ic(x.i || 'file-text', 's')}</span><h4><small>${k + 1}</small>${esc(x.h)}</h4></header>
        ${x.k ? `<div class="nmk"><b class="num">${esc(x.k.v)}</b><span>${esc(x.k.l)}</span></div>` : ''}
        <ul>${x.p.map(p => `<li>${esc(p)}</li>`).join('')}</ul></section>`).join('')}</div>`;
    const bySide = (list, h) => list.length ? `<div class="nsides full">${['pihs', 'sh', 'mt'].filter(s => list.some(x => x.by === s)).map(s => `<section class="nsd s-${s}"><header><i class="dot"></i><h4>${esc(h)}: ${esc(sides[s])}</h4><span class="cnt num">${list.filter(x => x.by === s).length}</span></header><ul>${list.filter(x => x.by === s).map(x => `<li>${esc(x.t)}</li>`).join('')}</ul></section>`).join('')}</div>` : '';
    const agreed = `<section class="nag full"><h4>${ic('circle-check', 's')}${esc(m.ah || 'Agreed')}</h4><ol>${m.agreed.map(a => `<li><span>${esc(a.t)}</span><em>${esc(a.own)}</em><em class="when">${esc(a.when)}</em></li>`).join('')}</ol></section>`;
    const conf = m.confirm.length ? `<section class="ncf full"><h4>${ic('info', 's')}To confirm</h4><ul>${m.confirm.map(c => `<li>${esc(c)}</li>`).join('')}</ul></section>` : '';
    return head + kp + mats + bySide(m.grievances, 'Grievances') + bySide(m.proposals, 'Proposals') + agreed + conf;
  },
};

/* ------------------------------------------------------------------ sitting II, visual sections (28 November) */
const fM = v => v < 0 ? `(${n2(-v)})` : n2(v);
const bi = (k, cls = '') => { const b = BRANDS[k]; if (!b) return ''; const dark = b.c === '#000000';
  return `<svg class="bi ${cls}" viewBox="0 0 24 24" role="img" aria-label="${esc(b.t)}"><path fill="${dark ? 'currentColor' : b.c}" d="${b.p}"/></svg>`; };
const PLI = { portal: 'globe', outreach: 'school', amb: 'id-card' };
const plIcon = k => BRANDS[k] ? bi(k) : ic(PLI[k] || 'circle');
const logo = (x, cls = '') => x.logo ? `<span class="lg ${cls}"><img src="${x.logo}" alt="" onerror="this.parentNode.classList.add('mono');this.parentNode.textContent='${esc(x.mono)}'"></span>`
  : `<span class="lg mono ${cls}">${esc(x.mono)}</span>`;
const STAT = { today: ['Taken up today', 'ok'], part: ['Partly done', 'pt'], wait: ['Awaited', 'aw'] };
const LVL = ['None', 'Light', 'Active', 'Strong'];
const meter = v => `<span class="mtr l${v}" aria-label="${LVL[v]}"><i></i><i></i><i></i></span>`;

/* organogram chart shared by the old organogram and the chart view of a proposal */
function orgTools(key, inner = false) {
  if (C?.print) return '';
  return `<div class="otools">${inner ? '' : `<div class="seg sm"><button type="button" data-ov="chart" aria-pressed="false">${ic('network', 's')}Chart</button><button type="button" data-ov="list" aria-pressed="false">${ic('list-tree', 's')}List</button></div>`}
    <button type="button" class="opt2" data-op aria-pressed="false">${ic('list', 's')}Posts</button><div class="ozm"><button type="button" data-oz="-1" aria-label="Zoom out">${ic('zoom-out', 's')}</button><button type="button" data-oz="0" aria-label="Fit">${ic('maximize', 's')}</button><button type="button" data-oz="1" aria-label="Zoom in">${ic('zoom-in', 's')}</button></div>
    ${inner ? '' : `<a class="obld" href="orgbuilder.html#t=${key}">${ic('pencil', 's')}Edit in the builder</a>`}</div>`;
}
function orgChart(t) {
  const leaf = n => !n.ch.length;
  const box = n => `<div class="onode c-${n.c || 'x'}"><span class="oni">${ic(n.i || 'user-round', 's')}</span><div class="onb"><b>${esc(n.t)}</b>${n.tag ? `<em class="otg ${n.tag.toLowerCase()}">${esc(n.tag)}</em>` : ''}${n.note ? `<small>${esc(n.note)}</small>` : ''}${n.posts.length ? `<em class="opc">${n.posts.length} ${n.posts.length === 1 ? 'post' : 'posts'}</em><ul>${n.posts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}</div></div>`;
  const kids = n => { if (!n.ch.length) return '';
    const lv = n.ch.filter(leaf), nl = n.ch.filter(c => !leaf(c));
    if (!nl.length) return `<ul class="ostk">${n.ch.map(c => `<li>${box(c)}</li>`).join('')}</ul>`;
    const cols = [...nl.map(c => `<li>${tree(c)}</li>`), ...(lv.length >= 3 ? [`<li class="og"><ul class="ostk">${lv.map(c => `<li>${box(c)}</li>`).join('')}</ul></li>`] : lv.map(c => `<li>${tree(c)}</li>`))];
    return `<ul class="orow${cols.length === 1 ? ' one' : ''}">${cols.join('')}</ul>`; };
  const tree = n => `${box(n)}${kids(n)}`;
  const out = n => `<li><span class="oo c-${n.c || 'x'}">${ic(n.i || 'user-round', 's')}<b>${esc(n.t)}</b>${n.tag ? `<em class="otg ${n.tag.toLowerCase()}">${esc(n.tag)}</em>` : ''}</span>${n.posts.length || n.note ? `<small>${esc([n.note, n.posts.join(', ')].filter(Boolean).join(' · '))}</small>` : ''}${n.ch.length ? `<ul>${n.ch.map(out).join('')}</ul>` : ''}</li>`;
  return `<div class="otw" data-ozw><div class="otc" data-otc><div class="otree">${tree(t)}</div></div></div><ul class="ool">${out(t)}</ul>`;
}

Object.assign(R, {
  sigs(b) {
    const n = b.items.length, done = b.items.filter(x => x[1]).length, C0 = 2 * Math.PI * 26;
    return card(null, `<div class="sigs"><div class="sgh"><span class="sgr"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="rt" cx="32" cy="32" r="26"/><circle class="rvl" cx="32" cy="32" r="26" style="stroke-dasharray:${(done / n * C0).toFixed(1)} ${C0.toFixed(1)}"/></svg><b class="num">${done}/${n}</b></span>
      <div><h3>Notes of 26 November</h3><p>${done} of ${n} signatures</p></div></div>
      <ul class="sgl">${b.items.map(([nm, ok]) => `<li class="${ok ? 'ok' : ''}"><span class="sga">${esc(nm.replace(/[^A-Za-z ]/g, '').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase())}</span><b>${esc(nm)}</b><small>${ic(ok ? 'circle-check' : 'pen-line', 's')}${ok ? 'Signed' : 'To sign'}</small></li>`).join('')}</ul></div>`, { cls: 'full sigcard', doc: b.doc });
  },
  decs(b) {
    const cnt = k => b.items.filter(d => d.st === k).length;
    const f = `<div class="seg decf" role="group" aria-label="Filter decisions"><button type="button" data-df="" aria-pressed="true">All <em class="num">${b.items.length}</em></button>${Object.keys(STAT).filter(cnt).map(k => `<button type="button" data-df="${k}" aria-pressed="false"><i class="dt ${STAT[k][1]}"></i>${STAT[k][0]} <em class="num">${cnt(k)}</em></button>`).join('')}</div>`;
    return card('Decisions of 26 November', `${C?.print ? '' : f}<div class="decs">${b.items.map(d => `<article class="dec ${STAT[d.st][1]}" data-st="${d.st}">
      <header><span class="dci">${ic(d.i)}</span><span class="dcn num">${esc(d.id)}</span><span class="dcs ${STAT[d.st][1]}">${STAT[d.st][0]}</span></header>
      <h4>${esc(d.t)}</h4><p>${esc(d.x)}</p>${d.s ? `<a class="dca" href="#/board/${d.s}">${ic('arrow-right', 's')}Agenda item ${d.n}</a>` : ''}</article>`).join('')}</div>`, { cls: 'full', sub: `${b.items.length} decisions` });
  },
  tiles(b) {
    return `<section class="tiles">${b.items.map(([i, v, l, sub, tone]) => `<div class="tile ${tone || ''}"><span class="tli">${ic(i)}</span><b class="num">${esc(v)}</b><span>${esc(l)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`).join('')}</section>`;
  },
  wf(b) {
    let run = 0;
    const rows = b.items.map(([l, v, k]) => { let a = 0, z = v; if (k === 'step') { a = run; z = run + v; } run = z; return { l, v, k, a, z }; });
    const all = rows.flatMap(r => [r.a, r.z]), lo = Math.min(0, ...all), hi = Math.max(0, ...all), sp = hi - lo || 1, P = x => ((x - lo) / sp * 100).toFixed(2);
    const body = rows.map((r, j) => { const cls = r.k === 'step' ? (r.v < 0 ? 'dn' : 'up') : (r.z < 0 ? 'neg' : 'tot');
      const next = rows[j + 1], lk = next && next.k === 'step' ? `<b class="wlk" style="left:${P(r.z)}%"></b>` : '';
      return `<div class="wfr ${r.k}"><span class="wfl">${esc(r.l)}</span><span class="wft">${lo < 0 ? `<b class="wz" style="left:${P(0)}%"></b>` : ''}<i class="${cls}" style="left:${P(Math.min(r.a, r.z))}%;width:${Math.max(.6, Math.abs(r.z - r.a) / sp * 100).toFixed(2)}%"></i>${lk}</span><em class="num ${cls}">${r.k === 'step' ? (r.v > 0 ? '+' : '−') + n2(Math.abs(r.v)) : fM(r.v)}</em></div>`; }).join('');
    return card(b.h, `<div class="wf">${body}</div>`, { sub: b.unit, doc: b.doc });
  },
  groups(b) {
    const tot = b.items.reduce((a, x) => a + x[3], 0);
    return card(b.h, `<div class="gbar">${b.items.map((x, k) => `<i class="g${k}" style="flex:${x[3]}" title="${esc(x[0])}: ${x[3]}"></i>`).join('')}</div>
      <div class="grps">${b.items.map(([c, i, t, n, amt], k) => `<div class="grp g${k}"><span class="gpi">${ic(i)}</span><span class="gpc num">${esc(c)}</span><b>${esc(t)}</b><span class="gpn"><em class="num">${n}</em> ${n === 1 ? 'entry' : 'entries'}</span><span class="gpa num">Rs ${n2(amt)}M</span></div>`).join('')}</div>`, { cls: 'full', sub: `${tot} entries` });
  },
  lenders(b) {
    const mx = Math.max(...b.items.map(x => x[1]));
    return card(b.h, `<div class="lnd">${b.items.map(([l, o, now]) => `<div class="lnr"><span class="lnl">${esc(l)}</span><span class="lnt"><i class="o" style="width:${(o / mx * 100).toFixed(1)}%"></i><i class="n" style="width:${(now / mx * 100).toFixed(1)}%"></i></span><em class="num">${n2(o)}<small>${now ? n2(now) + ' now' : 'repaid'}</small></em></div>`).join('')}</div>
      <ul class="leg row"><li><i class="lo"></i>At 1 July 2025</li><li><i class="ln"></i>Owed now</li></ul>`, { cls: 'full', sub: `Rs M, total ${n2(b.items.reduce((a, x) => a + x[1], 0))}`, doc: b.doc });
  },
  flags(b) {
    return card(b.h, `<div class="flg">${b.items.map(([i, t, x]) => `<div class="fl"><span class="fli">${ic(i)}</span><b>${esc(t)}</b><small>${esc(x)}</small></div>`).join('')}</div>`, { cls: 'full', sub: `${b.items.length} points` });
  },
  stack(b) {
    const tot = b.items.reduce((a, x) => a + x[1], 0);
    return card(b.h, `<div class="stk2">${b.items.map(([l, v], k) => `<i class="s${k}" style="flex:${v}" title="${esc(l)}"><span>${v / tot > .07 ? esc(l.split(' ')[0]) : ''}</span></i>`).join('')}</div>
      <ul class="sleg">${b.items.map(([l, v], k) => `<li><i class="s${k}"></i><span>${esc(l)}</span><em class="num">${n2(v)}</em><small class="num">${Math.round(v / tot * 100)}%</small></li>`).join('')}</ul>`, { cls: 'full', sub: `Rs M, total ${n2(tot)}`, doc: b.doc });
  },
  match(b) {
    const ST = { same: ['Books and list agree', 'ok', 'circle-check'], diff: ['Amounts differ', 'pt', 'triangle-alert'], one: ['On one source only', 'aw', 'circle-help'] };
    const cnt = k => b.rows.filter(r => r[4] === k).length, hi = ['landmark', 'pen-line', 'printer'];
    const f = C?.print ? '' : `<div class="seg decf" role="group"><button type="button" data-mf="" aria-pressed="true">All <em class="num">${b.rows.length}</em></button>${Object.keys(ST).map(k => `<button type="button" data-mf="${k}" aria-pressed="false"><i class="dt ${ST[k][1]}"></i>${ST[k][0]} <em class="num">${cnt(k)}</em></button>`).join('')}</div>`;
    return card(b.h, `${f}<div class="tw"><table class="mtx"><thead><tr><th>Lender</th>${b.cols.map((c, i) => `<th class="r"><span>${ic(hi[i], 's')}${esc(c)}</span></th>`).join('')}<th></th></tr></thead>
      <tbody>${b.rows.map(r => `<tr data-ms="${r[4]}"><td>${esc(r[0])}</td>${[1, 2, 3].map(i => `<td class="r num">${r[i] ? esc(r[i]) : '<span class="nil">·</span>'}</td>`).join('')}<td><span class="mst ${ST[r[4]][1]}" title="${ST[r[4]][0]}">${ic(ST[r[4]][2], 's')}</span></td></tr>`).join('')}</tbody></table></div>`, { cls: 'full', sub: b.unit });
  },
  lists(b) {
    const mxP = Math.max(...b.printed.map(x => x[1] + x[2])), mxH = Math.max(...b.hand.map(x => x[1]));
    const totP = b.printed.reduce((a, x) => a + x[1], 0), pend = b.printed.reduce((a, x) => a + x[2], 0), totH = b.hand.reduce((a, x) => a + x[1], 0);
    const scan = (src, t) => `<a class="scan" href="${docHref(b.doc)}" title="Open the original sheet"><img src="${src}" alt="${esc(t)}"><span>${ic('scan', 's')}Original</span></a>`;
    const p = `<div class="lst"><header><span class="lsi">${ic('printer')}</span><div><h4>Printed list</h4><small>Repaid to lenders</small></div><b class="num">Rs ${n2(totP)}M</b></header>
      <div class="lsb">${scan(b.scans[0], 'Printed list, original')}<div class="lsr">${b.printed.map(([l, v, pd]) => `<div class="lr"><span>${esc(l)}</span><span class="ltk"><i style="width:${(v / mxP * 100).toFixed(1)}%"></i>${pd ? `<i class="pd" style="width:${(pd / mxP * 100).toFixed(1)}%"></i>` : ''}</span><em class="num">${n2(v)}${pd ? `<small>${n2(pd)} due</small>` : ''}</em></div>`).join('')}</div></div>
      <ul class="leg row"><li><i class="lp"></i>Paid</li><li><i class="lpd"></i>Still due, Rs ${n2(pend)}M</li></ul></div>`;
    const h = `<div class="lst hand"><header><span class="lsi">${ic('pen-line')}</span><div><h4>Handwritten list</h4><small>Liabilities on PIHS, 26 November</small></div><b class="num">${esc(b.handTotal || `Rs ${n1(totH)}M`)}</b></header>
      <div class="lsb">${scan(b.scans[1], 'Handwritten list, original')}<div class="lsr">${b.hand.map(([l, v, note]) => `<div class="lr"><span>${esc(l)}</span>${v ? `<span class="ltk"><i style="width:${(v / mxH * 100).toFixed(1)}%"></i></span><em class="num">${n1(v)}${note ? `<small>${esc(note)}</small>` : ''}</em>` : `<span class="ltk na"><s>${esc(note)}</s></span><em></em>`}</div>`).join('')}</div></div></div>`;
    return card('The two lists of 26 November', `<div class="lsts">${p}${h}</div>`, { cls: 'full', sub: 'Rs M', doc: b.doc });
  },
  donut(b) {
    const tot = b.items.reduce((a, x) => a + x[1], 0), r = 64, C0 = 2 * Math.PI * r; let off = 0;
    const segs = b.items.map(([l, v], k) => { const len = v / tot * C0, s = `<circle class="dn d${k}" data-dk="${k}" cx="90" cy="90" r="${r}" style="stroke-dasharray:${(len - 1.5).toFixed(2)} ${C0.toFixed(2)};stroke-dashoffset:${(-off).toFixed(2)}"/>`; off += len; return s; }).join('');
    return card(b.h, `<div class="dnut"><svg viewBox="0 0 180 180" role="img" aria-label="${esc(b.h)}"><g transform="rotate(-90 90 90)">${segs}</g><text x="90" y="86" class="dnv num" text-anchor="middle">${n1(tot)}</text><text x="90" y="104" class="dnl" text-anchor="middle">${esc(b.unit)}</text></svg>
      <ul class="dleg">${b.items.map(([l, v], k) => `<li data-dk="${k}"><i class="d${k}"></i><span>${esc(l)}</span><em class="num">${n1(v)}</em><small class="num">${Math.round(v / tot * 100)}%</small></li>`).join('')}</ul></div>`, { sub: b.unit, doc: b.doc });
  },
  gate(b) {
    const c = (k, i, l, x) => `<div class="gtc ${k}"><small>${ic(i, 's')}${l}</small><span>${esc(x)}</span></div>`;
    return card(b.h, `<ol class="gate">${b.items.map(([t, q, y, w, n], k) => `<li><span class="gtn num">${k + 1}</span><div class="gtq"><b>${esc(t)}</b><span>${esc(q)}</span></div>${c('y', 'circle-check', 'If yes', y)}${c('w', 'clock', 'If not yet', w)}${c('n', 'arrow-right', 'If no', n)}</li>`).join('')}</ol>`, { cls: 'full' });
  },
  ctiles(b) {
    return card(b.h, `<div class="ctl">${b.items.map(([i, t, x]) => `<div class="ctr"><span class="cti">${ic(i)}</span><b>${esc(t)}</b><small>${esc(x)}</small></div>`).join('')}</div>`, { cls: 'full' });
  },

  /* organograms */
  otree(b, data) {
    const t = data.orgs[b.org].tree;
    const ch = b.changes ? `<div class="ochg">${b.changes.map(([i, t, x]) => `<div class="oc2"><span>${ic(i, 's')}</span><b>${esc(t)}</b><small>${esc(x)}</small></div>`).join('')}</div>` : '';
    return card(b.h, `${ch}${b.read ? `<p class="oread">${ic('info', 's')}<span>${esc(b.read)}</span></p>` : ''}${orgTools(b.org)}${orgChart(t)}`,
      { cls: 'full ocard' + (b.old ? ' old' : '') + (b.changes ? ' prop' : ''), sub: b.sub, doc: b.doc });
  },
  /* a proposal laid out as a designed document: the chain of command as bands, then one column per branch with a card for each department */
  odoc(b, data) {
    const t = data.orgs[b.org].tree, open = C?.print ? ' open' : '';
    const chain = []; let n = t; while (n) { chain.push(n); n = n.ch.length === 1 ? n.ch[0] : null; }
    const top = chain[chain.length - 1], branches = top.ch.filter(c => c.ch.length), leaves = top.ch.filter(c => !c.ch.length);
    const tag = x => x.tag ? `<em class="otg ${x.tag.toLowerCase()}">${esc(x.tag)}</em>` : '';
    const resp = x => x.resp?.length ? `<h6>${ic('list-checks', 's')}Responsibilities <i>Draft</i></h6><ul class="wdr">${x.resp.map(r => `<li>${ic('check', 's')}<span>${esc(r)}</span></li>`).join('')}</ul>` : '';
    const band = (x, k) => `<div class="wdb c-${x.c || 'x'}"><span class="odbi">${ic(x.i, 'l')}</span><div class="odbt"><b>${esc(x.t)}</b>${tag(x)}${x.note ? `<small>${esc(x.note)}</small>` : ''}${x.posts.length ? `<small>${esc(x.posts.join(', '))}</small>` : ''}</div>
      ${x.resp?.length ? `<details class="odbd"${open}><summary>${ic('list-checks', 's')}Responsibilities</summary>${resp(x)}</details>` : ''}</div>${k < chain.length - 1 ? '<i class="odln"></i>' : ''}`;
    const dcard = x => `<details class="wdc c-${x.c || 'x'}${x.tag ? ' tg' : ''}"${open}><summary><span class="odci">${ic(x.i, 's')}</span><span class="odct"><b>${esc(x.t)}</b><small>${esc(x.posts[0] || x.note || '')}</small></span>${tag(x)}${ic('chevron-down', 's odchev')}</summary>
      <div class="odcb">${x.note && x.posts.length ? `<p class="wdn">${ic('info', 's')}${esc(x.note)}</p>` : ''}${resp(x)}
        ${x.posts.length ? `<h6>${ic('users', 's')}Posts</h6><div class="odp">${x.posts.map(p => `<span>${esc(p)}</span>`).join('')}</div>` : ''}
        ${x.ch.length ? `<h6>${ic('network', 's')}Units</h6><ul class="odu">${x.ch.map(u => `<li>${ic(u.i, 's')}<b>${esc(u.t)}</b>${u.posts.length ? `<small>${esc(u.posts.join(', '))}</small>` : ''}</li>`).join('')}</ul>` : ''}</div></details>`;
    const col = (h, i, x, items, cls) => `<section class="odcol ${cls}"><header><span>${ic(i)}</span><div><b>${esc(h)}</b>${tag(x || {})}<small>${esc((x && x.note) || (b.leaf && b.leaf.x) || '')}</small></div><em class="num">${items.length}</em></header>
      ${x && x.resp?.length ? `<details class="odbd in"${open}><summary>${ic('list-checks', 's')}Responsibilities</summary>${resp(x)}</details>` : ''}<div class="odg">${items.map(dcard).join('')}</div></section>`;
    const cols = [...branches.map(x => col(x.t, x.i, x, x.ch, 'br')), ...(leaves.length ? [col(b.leaf?.t || 'Reporting directly', b.leaf?.i || 'users', null, leaves, 'lv')] : [])];
    const ch = b.changes ? `<div class="ochg">${b.changes.map(([i, t, x]) => `<div class="oc2"><span>${ic(i, 's')}</span><b>${esc(t)}</b><small>${esc(x)}</small></div>`).join('')}</div>` : '';
    const sw = C?.print ? '' : `<div class="otools"><div class="seg sm"><button type="button" data-odv="doc" aria-pressed="true">${ic('file-text', 's')}Document</button><button type="button" data-odv="chart" aria-pressed="false">${ic('network', 's')}Chart</button></div>
      <button type="button" class="opt2" data-odx aria-pressed="false">${ic('maximize-2', 's')}Open all</button><a class="obld" href="orgbuilder.html#t=${b.org}">${ic('pencil', 's')}Edit in the builder</a></div>`;
    return card(b.h, `${ch}${b.read ? `<p class="oread">${ic('info', 's')}<span>${esc(b.read)}</span></p>` : ''}${sw}
      <div class="odoc" data-odoc><div class="odchain">${chain.map(band).join('')}<i class="odsplit"></i></div><div class="odcols n${cols.length}">${cols.join('')}</div></div>
      <div class="odchart" hidden>${orgTools(b.org, true)}${orgChart(t)}</div>`, { cls: 'full ocard odcard prop', sub: b.sub, doc: b.doc });
  },
  onav(b, data) {
    const cnt = t => { let n = 0; const w = x => { n++; (x.ch || []).forEach(w); }; w(t); return n; };
    return `<section class="card full onav"><header class="ch"><h3>${esc(b.h)}</h3>${b.sub ? `<span class="chs">${esc(b.sub)}</span>` : ''}</header><div class="onv">${b.items.map(x => {
      const t = x.org && data.orgs[x.org] ? data.orgs[x.org].tree : null;
      return `<article class="onc" style="--c:${x.c || 'var(--pihs)'}"><a class="onm" href="#/board/${esc(b.sec)}?doc=${esc(x.id)}"><span class="oni">${ic(x.i)}</span><span><b>${esc(x.t)}</b><small>${esc(x.sub)}</small></span>${t ? `<em class="num">${cnt(t)}<i>boxes</i></em>` : ''}</a>
        <div class="ona"><a href="#/board/${esc(b.sec)}?doc=${esc(x.id)}">${ic('eye', 's')}Open</a>${x.full ? `<a href="${esc(x.full)}" target="_blank" rel="noopener">${ic('maximize-2', 's')}Full screen</a>` : ''}${x.org ? `<a href="orgbuilder.html#t=${esc(x.org)}">${ic('pencil', 's')}Edit a copy</a>` : ''}</div></article>`; }).join('')}</div></section>`;
  },
  mdir(b) {
    const L = b.logos.map(([id, src, mono, t]) => `<a class="mdl" href="marketing/#p=${esc(id)}" target="_blank" rel="noopener" title="${esc(t)}">${src ? `<img src="${esc(src)}" alt="">` : `<span>${esc(mono)}</span>`}</a>`).join('');
    return `<section class="card full mdir"><div class="mdh"><span class="bldi">${ic('compass')}</span><div><h3>Marketing directory</h3><p>Every institution profiled with its positioning, hospital, admissions, scholarships, channels, events and student life, and the lesson for PIHS.</p>
      <div class="mds">${b.stats.map(([v, l]) => `<span><b class="num">${v}</b>${esc(l)}</span>`).join('')}</div></div>
      <div class="mda"><a class="btn pri" href="#/board/${esc(b.sec)}?doc=directory">${ic('compass', 's')}Open the directory</a><a class="btn" href="marketing/" target="_blank" rel="noopener">${ic('maximize-2', 's')}Full screen</a></div></div>
      <div class="mdr"><div class="mdt">${L}${L}</div></div></section>`;
  },
  builder() {
    if (C?.print) return '';
    const T = [['blank', 'Blank page', 'plus'], ['existing', 'Organogram (Old)', 'building-2'], ['wajid', 'Wajid Sb Proposed', 'badge-check'], ['dao', 'DAO Proposed', 'network'], ['current', 'Payroll, 26 November', 'history']];
    const F = [['move', 'Any structure'], ['git-branch', 'Change who reports to whom'], ['list-checks', 'Responsibilities for each post'], ['layers', 'Library of positions'], ['printer', 'Print or PDF']];
    return `<section class="card full bld"><div class="bldh"><span class="bldi">${ic('workflow')}</span><div><h3>Create an organogram</h3><p>Build any structure from scratch or from one of the organograms above. Every box, reporting line, responsibility and colour can be changed.</p>
      <div class="bldf">${F.map(([i, t]) => `<span>${ic(i, 's')}${esc(t)}</span>`).join('')}</div></div>
      <a class="btn pri" href="orgbuilder.html#t=blank">${ic('plus', 's')}Create organogram</a></div><div class="bldt"><span>Start from</span>${T.map(([k, t, i]) => `<a href="orgbuilder.html#t=${k}">${ic(i, 's')}${esc(t)}</a>`).join('')}</div></section>`;
  },

  /* marketing */
  mktmap(b, data) {
    const m = data.mkt, M = m.map, X = v => (v / M.W * 100).toFixed(2) + '%', Y = v => (v / M.H * 100).toFixed(2) + '%';
    const hubs = [...new Set(m.inst.map(x => x.hub))];
    const I = M.inset, ic0 = M.cities[I.hub];
    const lines = m.inst.filter(x => x.hub !== I.hub).map(x => { const c = M.cities[x.hub]; return `<line x1="${c[0]}" y1="${c[1]}" x2="${x.mx}" y2="${x.my}" class="ml"/>`; }).join('');
    const ang = Math.atan2(I.c[1] - ic0[1], I.c[0] - ic0[0]), ex = I.c[0] - I.r * Math.cos(ang), ey = I.c[1] - I.r * Math.sin(ang);
    const inset = `<g class="mins"><line x1="${ic0[0]}" y1="${ic0[1]}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" class="mil"/><circle cx="${I.c[0]}" cy="${I.c[1]}" r="${I.r}" class="mic"/><circle cx="${I.c[0]}" cy="${I.c[1]}" r="${I.r - 38}" class="mir"/>
      <text x="${I.c[0]}" y="${I.c[1] + I.r + 18}" class="mct" text-anchor="middle">${esc(I.t)}</text></g>`;
    const cities = hubs.map(h => { const c = M.cities[h]; return `<g class="mc"><circle cx="${c[0]}" cy="${c[1]}" r="9" class="mcr"/><circle cx="${c[0]}" cy="${c[1]}" r="3.6" class="mcd"/><text x="${c[0] + 8}" y="${c[1] + 22}" class="mct">${esc(h)}</text></g>`; }).join('') + inset;
    const pins = m.inst.map(x => `<button type="button" class="pin t-${x.type}${x.me ? ' me' : ''}${x.ins ? ' ins' : ''}" title="${esc(x.n)}" data-mi="${x.id}" data-segs="${x.seg.join(' ')}" aria-pressed="${x.me}" style="--mx:${X(x.mx)};--my:${Y(x.my)};--px:${(6 + x.x * .88).toFixed(1)}%;--py:${(94 - x.y * .86).toFixed(1)}%;--s:${x.tier}">${logo(x)}<span class="pnm">${esc(x.short)}</span></button>`).join('');
    const ttl = x => m.types.find(t => t[0] === x.type)[1];
    const pl = x => m.pl.map(k => `<li>${plIcon(k)}<span>${esc(m.pln[k])}</span>${meter(x.pl[k])}<small>${LVL[x.pl[k]]}</small></li>`).join('');
    const det = m.inst.map(x => `<article class="mkd" data-md="${x.id}" ${x.me ? '' : 'hidden'}><header>${logo(x, 'xl')}<div><h4>${esc(x.n)}</h4><p>${ic('map-pin', 's')}${esc(x.city)}</p></div></header>
      <div class="mkpr"><span class="mkpill t-${x.type}"><i></i>${esc(ttl(x))}</span><span class="mkpill sc">${ic('building-2', 's')}${esc(x.scale)}</span></div>
      <div class="mkbox y"><h5>${ic('sparkles', 's')}${x.me ? 'What PIHS has' : 'What works for them'}</h5><ul>${x.works.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div>
      <div class="mkbox g"><h5>${ic('copy', 's')}${x.me ? 'First step' : 'What PIHS takes from it'}</h5><p>${esc(x.lesson)}</p></div>
      <div class="mkpl"><h5>Channels</h5><ul>${pl(x)}</ul></div></article>`).join('');
    const seg = C?.print ? '' : `<div class="seg mseg" role="group" aria-label="Show">${m.segs.map(([k, t], i) => `<button type="button" data-mseg="${k}" aria-pressed="${i === 0}">${esc(t)}</button>`).join('')}</div>`;
    const view = C?.print ? '' : `<div class="seg sm mview"><button type="button" data-mview="map" aria-pressed="true">${ic('map', 's')}On the map</button><button type="button" data-mview="plot" aria-pressed="false">${ic('chart-column', 's')}Reach and trust</button></div>`;
    return `<section class="card full mk" data-mk><header class="mkh"><div><span class="eyebrow">${ic('globe', 's')}The landscape</span><h3>Who markets well, and what PIHS can take from it</h3><p>Nearby colleges, institutes of the same scale, regional universities and national benchmarks. Select any logo.</p></div>${view}</header>${seg}
      <div class="mkb"><div class="mks" data-view="map"><svg class="mkmap" viewBox="0 0 ${M.W} ${M.H}" aria-hidden="true"><path class="dln" d="${M.land}"/><path class="dpk" d="${M.pak}"/><g class="mlines">${lines}</g>${cities}</svg>
        <div class="mkplot" aria-hidden="true"><span class="q q1">Strong on both</span><span class="q q2">Trusted, quieter online</span><span class="q q3">Building both</span><span class="q q4">Visible online, less proof</span><span class="ax ax-x">Digital reach ${ic('arrow-right', 's')}</span><span class="ax ax-y">Trust signals ${ic('arrow-up', 's')}</span></div>${pins}</div>
        <aside class="mkp">${det}</aside></div>
      <ul class="mkleg">${m.types.map(([k, t]) => `<li><i class="t-${k}"></i>${esc(t)}</li>`).join('')}<li class="fine">Assessed from public pages and admission notices, November 2026</li></ul></section>`;
  },
  chmatrix(b, data) {
    const m = data.mkt, rows = [...m.inst].sort((a, c) => (c.me - a.me) || (Object.values(c.pl).reduce((s, v) => s + v, 0) - Object.values(a.pl).reduce((s, v) => s + v, 0)));
    return card('Where each one shows up', `<div class="tw"><table class="chm"><thead><tr><th></th>${m.pl.map(k => `<th title="${esc(m.pln[k])}"><span class="chh">${plIcon(k)}<small>${esc(m.pln[k].split(' ')[0])}</small></span></th>`).join('')}</tr></thead>
      <tbody>${rows.map(x => `<tr class="${x.me ? 'me' : ''}" data-mi="${x.id}"><td><span class="chnm">${logo(x, 'sm')}<b>${esc(x.short)}</b></span></td>${m.pl.map(k => `<td>${meter(x.pl[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <ul class="leg row mlv">${[1, 2, 3].map(v => `<li>${meter(v)}${LVL[v]}</li>`).join('')}<li><span class="mtr l0"><i></i><i></i><i></i></span>Not seen</li></ul>`, { cls: 'full', sub: 'Channel by channel' });
  },
  working(b, data) {
    const m = data.mkt, by = Object.fromEntries(m.inst.map(x => [x.id, x]));
    return card('What is working for others', `<div class="wkg">${m.working.map(([i, t, x, ids]) => `<div class="wk"><span class="wki">${ic(i)}</span><b>${esc(t)}</b><small>${esc(x)}</small>
      <span class="wkl">${ids.length ? ids.map(id => `<button type="button" data-mi="${id}" title="${esc(by[id].n)}">${logo(by[id], 'sm')}</button>`).join('') : `<em>Seen nationally</em>`}</span></div>`).join('')}</div>`, { cls: 'full', sub: `${m.working.length} patterns` });
  },
  mstage(b, data) {
    const m = data.mkt;
    return `<section class="card full mstg"><div class="msa"><h3>${ic('triangle-alert', 's')}Where PIHS stands</h3><div class="msg">${m.stage.map(([i, t, x]) => `<div class="ms bad"><span>${ic(i)}</span><b>${esc(t)}</b><small>${esc(x)}</small></div>`).join('')}</div></div>
      <div class="msb"><h3>${ic('heart', 's')}Rebuild trust first</h3><ol class="msp">${m.rebuild.map(([i, t, x], k) => `<li><span class="msn num">${k + 1}</span><span class="msi">${ic(i, 's')}</span><b>${esc(t)}</b><small>${esc(x)}</small></li>`).join('')}</ol></div></section>`;
  },
  mchannels(b, data) {
    const m = data.mkt, groups = [...new Set(m.channels.map(c => c[0]))], GI = { Digital: 'smartphone', Community: 'users', 'On the ground': 'map-pin' };
    const NOW = ['New for PIHS', 'Weak today', 'Some today'];
    const cardC = ([g, k, t, x, brands, li, now]) => `<div class="chc"><span class="chi">${brands.length ? brands.map(x => bi(x)).join('') : ic(li)}</span><b>${esc(t)}</b><small>${esc(x)}</small><em class="cnow n${now}">${NOW[now]}</em></div>`;
    const panels = groups.map((g, i) => `<div class="tpanel" data-p="${i}" ${i && !C?.print ? 'hidden' : ''}>${C?.print ? `<h4 class="chg2">${ic(GI[g], 's')}${esc(g)}</h4>` : ''}<div class="chgrid">${m.channels.filter(c => c[0] === g).map(cardC).join('')}</div></div>`).join('');
    return `<section class="card full mch" data-tabs><header class="ch"><h3>Channels proposed</h3><span class="chs">${m.channels.length} channels</span></header>
      ${C?.print ? '' : `<div class="seg" role="tablist">${groups.map((g, i) => `<button role="tab" type="button" aria-pressed="${i === 0}" data-t="${i}">${ic(GI[g], 's')}${esc(g)} <em class="num">${m.channels.filter(c => c[0] === g).length}</em></button>`).join('')}</div>`}${panels}</section>`;
  },
  mteams(b, data) {
    return card('Teams required', `<div class="tmg">${data.mkt.teams.map(([i, t, x]) => `<div class="tm2"><span class="tmi">${ic(i)}</span><b>${esc(t)}</b><small>${esc(x)}</small></div>`).join('')}</div>`, { cls: 'full', sub: `${data.mkt.teams.length} teams` });
  },
  feecard(b, data) {
    return `<section class="card full fee"><span class="fei">${ic('wallet')}</span><div><h3>Fees</h3><p>${esc(data.mkt.fees)}</p></div></section>`;
  },
});


/* ------------------------------------------------------------------ the meeting of 23 December: two agendas, topics and decisions */
const STT = { done: ['circle-check', 'Achieved'], go: ['hourglass', 'In progress'], open: ['circle-dot', 'To decide'], ref: ['folder', 'Papers'], info: ['eye', 'Overview'] };
const pill = k => STT[k] ? `<span class="stp ${k}">${ic(STT[k][0], 's')}${STT[k][1]}</span>` : '';
const DK = 'pihs-dec-23';
const decGet = () => { try { return JSON.parse(localStorage.getItem(DK) || '{}'); } catch { return window.__dec || {}; } };
const decSet = v => { window.__dec = v; try { localStorage.setItem(DK, JSON.stringify(v)); } catch {} };
export function trackList(data, k) {
  const st = data.sittings.find(x => x.tracks), secs = Object.fromEntries(data.sections.map(s => [s.id, s]));
  return `<ol class="agx">${st.agenda.filter(a => a.trk === k).map(a => { const s = secs[a.s];
    const docs = a.docs.filter(d => C?.docTitle(d)).map(d => `<a class="dchip" href="#/board/${s.id}?doc=${d}">${ic('file-text', 's')}<span>${esc(C.docShort(d))}</span></a>`).join('');
    return `<li><a class="agl" href="#/board/${s.id}"><span class="agn num">${s.n}</span><span class="agb"><b>${esc(a.t)}</b><small>${esc(a.x)}</small></span>${pill(a.st)}${ic('chevron-right', 's')}</a>${docs ? `<div class="agd">${docs}</div>` : ''}</li>`; }).join('')}</ol>`;
}
Object.assign(R, {
  agx(b, data) { return `<section class="card full agc">${trackList(data, b.k)}</section>`; },
  cap(b) { return `<section class="full"><div class="cap" data-cap="${b.k}"></div></section>`; },
  stand(b) { return `<section class="full stn">${b.rows.map((r, i) => `<details class="acc big" ${i ? '' : 'open'}><summary><span><b>${esc(r[0])}</b><small>${esc(r[4])}</small></span>${ic('chevron-right', 's')}</summary><div class="accb"><div class="stg">${['Iqbal Sb', 'Wajid Sb', 'Jawad Sb'].map((n, k) => `<div><b>${n}</b>${esc(r[k + 1])}</div>`).join('')}</div><div class="stm"><b>Where we can meet</b>${esc(r[4])}</div></div></details>`).join('')}</section>`; },
  now(b) { return `<section class="nowb full">${pill(b.st)}<p>${esc(b.x)}</p></section>`; },
  prog(b) {
    return `<section class="prg full">${b.cols.map(([k, h, x, items]) => `<div class="prc ${k}"><header>${ic(STT[k][0])}<div><h3>${esc(h)}</h3><small>${esc(x)}</small></div></header><ul>${items.map(([i, t, d, to]) => { const inn = `<span class="pri">${ic(i)}</span><span><b>${esc(t)}</b><small>${esc(d)}</small></span>`; return `<li>${to ? `<a href="#/board/${to}">${inn}</a>` : `<div>${inn}</div>`}</li>`; }).join('')}</ul></div>`).join('')}</section>`;
  },
  pts(b) {
    return card(b.h, `${b.x ? `<p class="hx">${esc(b.x)}</p>` : ''}<ul class="pts ${b.n === 1 ? 'one' : ''}">${b.items.map(([i, t, d, to, lab]) => `<li><span class="pri">${ic(i)}</span><div><b>${esc(t)}</b><p>${esc(d)}</p>${to ? `<a class="src" href="${to.startsWith('?') ? `#/board/${b.sec}${to}` : `#/board/${to}`}">${ic(to.startsWith('?') || to.includes('?doc') ? 'file-text' : 'arrow-right', 's')}${esc(lab)}</a>` : ''}</div></li>`).join('')}</ul>`, { cls: 'full' });
  },
  ask(b) {
    return `<section class="card full askc"><header class="ch"><h3>As Iqbal Sb has asked</h3><span class="chs">${esc(b.p)}</span></header><ul>${b.items.map(t => `<li>${ic('quote', 's')}<span>${esc(t)}</span></li>`).join('')}</ul><footer class="cf"><a class="src" href="#/board/${b.sec}?doc=ll-proposal-22dec">${ic('file-text', 's')}Read the full proposal</a></footer></section>`;
  },
  dec(b) {
    const o = b.o || ['Yes', 'Not yet', 'No'], cur = decGet()[b.k]?.v;
    return `<section class="card full decc" data-dec="${b.k}"><header><span class="pri">${ic('gavel')}</span><div><small>Decision</small><h3>${esc(b.q)}</h3></div></header>
      <div class="dco" role="radiogroup" aria-label="${esc(b.q)}">${['y', 'l', 'n'].map((v, i) => `<button type="button" role="radio" class="${v}" data-v="${v}" aria-checked="${cur === v}"><span class="dch">${ic(['circle-check', 'hourglass', 'route'][i], 's')}<b>${esc(o[i])}</b></span><span>${esc(b[v])}</span></button>`).join('')}</div></section>`;
  },
  drec(b, data) {
    const st = data.sittings.find(x => x.tracks), g = decGet();
    const grp = st.tracks.filter(t => !b.only || t.k === b.only).map(tr => { const rows = data.sections.filter(s => s.trk === tr.k).flatMap(s => (s.blocks || []).filter(x => x.t === 'dec').map(d => [s, d]));
      return `<h4>${esc(tr.n)}</h4>${rows.map(([s, d]) => { const o = d.o || ['Yes', 'Not yet', 'No'], c = g[d.k] || {}; return `<div class="drr" data-drow="${d.k}" data-q="${esc(d.q)}" data-o="${esc(o.join('|'))}"><a href="#/board/${s.id}"><b>${esc(s.nav)}</b><small>${esc(d.q)}</small></a><span class="drv ${c.v || ''}">${c.v ? esc(o[{ y: 0, l: 1, n: 2 }[c.v]]) : 'Not yet taken up'}</span><input type="text" maxlength="160" value="${esc(c.t || '')}" placeholder="Person and date" aria-label="Person and date for ${esc(s.nav)}"></div>`; }).join('')}`; }).join('');
    return card(b.h, `<p class="hx">${esc(b.x)}</p><div class="drl">${grp}</div><div class="drb"><button class="btn sm" type="button" data-dcopy>${ic('copy', 's')}<span>Copy the record</span></button><button class="btn sm ghost" type="button" data-dclear>${ic('rotate-ccw', 's')}<span>Start again</span></button></div>`, { cls: 'full' });
  },
  steps(b) {
    return card(b.h, `${b.x ? `<p class="hx">${esc(b.x)}</p>` : ''}<ol class="stl">${b.items.map(([d, t, x]) => `<li><span class="std num">${esc(d)}</span><b>${esc(t)}</b><small>${esc(x)}</small></li>`).join('')}</ol>`, { cls: 'full' });
  },
});

export function agendaTable(data, sit) {
  const secs = Object.fromEntries(data.sections.map(s => [s.id, s]));
  const st = (data.sittings || []).find(x => x.id === (sit || data.meeting.sit)), agenda = st ? st.agenda : data.agenda;
  if (st?.tracks) return `<div data-tabs><div class="trs sm">${st.tracks.map((t, i) => `<button type="button" data-t="${t.k}" aria-pressed="${!i}">${ic(t.i, 's')}<b>${esc(t.n)}</b></button>`).join('')}</div>${st.tracks.map((t, i) => `<div class="tpanel" data-p="${t.k}" ${i ? 'hidden' : ''}>${trackList(data, t.k)}</div>`).join('')}</div>`;
  const rows = agenda.map((a, k) => {
    const s = a.s && secs[a.s];
    const docs = a.docs.filter(d => C?.docTitle(d)).map(d => `<a class="dchip" href="#/board/${s.id}?doc=${d}">${ic('file-text', 's')}<span>${esc(C.docShort ? C.docShort(d) : C.docTitle(d))}</span></a>`).join('');
    const title = s ? `<a class="atl" href="#/board/${s.id}">${esc(a.t)}${ic('chevron-right', 's')}</a>` : `<b>${esc(a.t)}</b>`;
    return `<tr class="${s ? 'go' : ''}"><td class="an num">${k + 1}</td><td class="at">${title}<span class="ab">${esc(a.by)}</span></td><td class="ad">${docs}</td></tr>`;
  }).join('');
  return `<div class="agenda"><table class="atbl"><thead><tr><th>#</th><th>Item</th><th>Documents</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="atot">${ic('clock', 's')}<span>${st ? `${esc(st.n)}, ${esc(fmtDate(st.date))}. ` : ''}${st?.limit ? esc(st.limit) : `${agenda.length} items, to finish in under three hours`}</span></p></div>`;
}

export function renderBlocks(blocks, data) {
  return blocks.filter(b => !(b.po && !C?.print) && !(b.wo && C?.print)).map(b => { const prev = _W; _W = b.w || ''; const h = R[b.t] ? R[b.t](b, data) : ''; _W = prev; return h; }).join('');
}

export function wire(root) {
  root.querySelectorAll('[data-dec]').forEach(c => c.querySelectorAll('[data-v]').forEach(btn => btn.onclick = () => {
    const g = decGet(), k = c.dataset.dec, on = btn.getAttribute('aria-checked') === 'true'; g[k] = { ...(g[k] || {}), v: on ? '' : btn.dataset.v }; decSet(g);
    c.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-checked', String(!on && x === btn))); }));
  root.querySelectorAll('[data-drow] input').forEach(i => i.oninput = () => { const g = decGet(), k = i.closest('[data-drow]').dataset.drow; g[k] = { ...(g[k] || {}), t: i.value }; decSet(g); });
  root.querySelectorAll('[data-dcopy]').forEach(btn => btn.onclick = async () => {
    const g = decGet(), tx = ['Record of the meeting, 23 December 2026', ''].concat([...root.querySelectorAll('[data-drow]')].map(r => { const c = g[r.dataset.drow] || {}, o = r.dataset.o.split('|'); return `${r.dataset.q}\n   ${c.v ? o[{ y: 0, l: 1, n: 2 }[c.v]] : 'Not yet taken up'}${c.t ? ', ' + c.t : ''}`; }), ['', 'This is a note of the discussion. It is not an agreement.']).join('\n');
    try { await navigator.clipboard.writeText(tx); btn.lastElementChild.textContent = 'Copied'; } catch { btn.lastElementChild.textContent = 'Copy is blocked here'; } setTimeout(() => btn.lastElementChild.textContent = 'Copy the record', 1800); });
  root.querySelectorAll('[data-dclear]').forEach(btn => btn.onclick = () => { if (!confirm('Clear all answers on this device?')) return; decSet({}); root.querySelectorAll('[data-drow]').forEach(r => { const v = r.querySelector('.drv'); v.className = 'drv'; v.textContent = 'Not yet taken up'; r.querySelector('input').value = ''; }); });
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

  /* sitting II: filters, donut legend, organogram view and zoom, marketing landscape */
  const filt = (attr, rowSel, key) => root.querySelectorAll(`[${attr}]`).forEach(btn => btn.onclick = () => {
    const c = btn.closest('.card'), v = btn.getAttribute(attr);
    c.querySelectorAll(`[${attr}]`).forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
    c.querySelectorAll(rowSel).forEach(r => r.hidden = !!v && r.dataset[key] !== v);
  });
  filt('data-df', '.dec', 'st'); filt('data-mf', 'tr[data-ms]', 'ms');
  root.querySelectorAll('.dleg li[data-dk]').forEach(li => {
    const svg = li.closest('.dnut').querySelector('svg'), on = x => { svg.classList.toggle('hov', x); li.closest('.dleg').classList.toggle('hov', x);
      svg.querySelectorAll('.dn').forEach(c => c.classList.toggle('on', x && c.dataset.dk === li.dataset.dk)); li.classList.toggle('on', x); };
    li.onmouseenter = () => on(true); li.onmouseleave = () => on(false);
  });
  const fit = w => { const c = w.querySelector('[data-otc]'); if (!w.clientWidth) return; c.style.zoom = 1; const z = Math.min(1, (w.clientWidth - 8) / c.scrollWidth); c.style.zoom = z.toFixed(3); };
  root.querySelectorAll('[data-ozw]').forEach(fit);
  root.querySelectorAll('[data-ov]').forEach(btn => btn.onclick = () => { const c = btn.closest('.ocard'); c.dataset.view = btn.dataset.ov;
    c.querySelectorAll('[data-ov]').forEach(x => x.setAttribute('aria-pressed', String(x === btn))); const w = c.querySelector('[data-ozw]'); if (btn.dataset.ov === 'chart') fit(w); });
  root.querySelectorAll('[data-op]').forEach(btn => btn.onclick = () => { const c = btn.closest('.ocard'), w = c.querySelector('[data-ozw]'), on = !w.classList.contains('posts');
    w.classList.toggle('posts', on); btn.setAttribute('aria-pressed', String(on)); fit(w); });
  root.querySelectorAll('[data-oz]').forEach(btn => btn.onclick = () => { const c = btn.closest('.ocard'), w = c.querySelector('[data-ozw]'), t = w.querySelector('[data-otc]');
    if (c.dataset.view !== 'chart') { c.dataset.view = 'chart'; c.querySelectorAll('[data-ov]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.ov === 'chart'))); }
    const d = +btn.dataset.oz; if (!d) return fit(w); t.style.zoom = Math.max(.3, Math.min(1.6, (+t.style.zoom || 1) + d * .15)).toFixed(3); });
  if (!window.__ofit) { window.__ofit = 1; let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => document.querySelectorAll('[data-ozw]').forEach(fit), 150); }); }
  root.querySelectorAll('[data-odv]').forEach(btn => btn.onclick = () => { const c = btn.closest('.odcard'), v = btn.dataset.odv;
    c.querySelectorAll('[data-odv]').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
    c.querySelector('[data-odoc]').hidden = v !== 'doc'; c.querySelector('.odchart').hidden = v !== 'chart'; c.dataset.view = v === 'chart' ? 'chart' : '';
    c.querySelector('[data-odx]').hidden = v !== 'doc'; if (v === 'chart') fit(c.querySelector('[data-ozw]')); });
  root.querySelectorAll('[data-odx]').forEach(btn => btn.onclick = () => { const c = btn.closest('.odcard'), on = btn.getAttribute('aria-pressed') !== 'true';
    c.querySelectorAll('[data-odoc] details').forEach(d => d.open = on); btn.setAttribute('aria-pressed', String(on)); btn.lastChild.textContent = on ? 'Close all' : 'Open all'; });
  root.querySelectorAll('[data-mk]').forEach(mk => {
    const stage = mk.querySelector('.mks');
    mk.querySelectorAll('[data-mview]').forEach(btn => btn.onclick = () => { stage.dataset.view = btn.dataset.mview; mk.querySelectorAll('[data-mview]').forEach(x => x.setAttribute('aria-pressed', String(x === btn))); });
    mk.querySelectorAll('[data-mseg]').forEach(btn => btn.onclick = () => { const v = btn.dataset.mseg; mk.querySelectorAll('[data-mseg]').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
      mk.querySelectorAll('.pin').forEach(p => p.classList.toggle('dim', v !== 'all' && !p.dataset.segs.split(' ').includes(v))); });
  });
  root.querySelectorAll('[data-mi]').forEach(el => el.addEventListener('click', () => {
    const mk = root.querySelector('[data-mk]'); if (!mk) return; const id = el.dataset.mi;
    mk.querySelectorAll('.pin').forEach(p => p.setAttribute('aria-pressed', String(p.dataset.mi === id)));
    mk.querySelectorAll('.mkd').forEach(d => d.hidden = d.dataset.md !== id);
    if (!el.closest('[data-mk]')) mk.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else if (innerWidth < 900) mk.querySelector('.mkp').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }));
}
