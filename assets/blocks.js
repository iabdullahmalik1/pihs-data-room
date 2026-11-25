// Visual blocks shared by the horizons, the document pages and the print route.
import { ICONS } from './icons.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const COL = { pihs: 'var(--pihs)', mt: 'var(--mt)', gold: 'var(--gold)', red: 'var(--red)', mute: 'color-mix(in srgb,var(--ink) 28%,var(--bg))', good: 'var(--good)', bad: 'var(--red)' };
const CAT = ['var(--pihs)', 'var(--mt)', 'var(--gold)', 'color-mix(in srgb,var(--pihs) 55%,var(--bg))', 'color-mix(in srgb,var(--mt) 55%,var(--bg))', 'color-mix(in srgb,var(--ink) 35%,var(--bg))', 'color-mix(in srgb,var(--ink) 18%,var(--bg))'];
const decOf = vs => Math.min(2, Math.max(0, ...vs.map(v => (String(v).split('.')[1] || '').length)));
const num = (v, d) => Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

/* ctx: { docTitle(id) -> string|null, paperTitle(id) -> string|null, meetings, sides, themes, print } */
export function renderBlock(b, ctx) {
  const f = R[b.t];
  return f ? f(b, ctx) : '';
}

const docLink = (b, ctx) => {
  if (!b.doc) return '';
  const t = ctx.docTitle(b.doc);
  return t ? `<a class="go" href="#/v/${b.doc}">${ic('file-text', 's')}${esc(t)}</a>` : '';
};
const head = (b, ctx) => (b.title || b.doc) ? `<div class="bh">${b.title ? `<h4>${esc(b.title)}</h4>` : '<span></span>'}${docLink(b, ctx)}</div>` : '';
const note = b => b.note ? `<p class="note">${esc(b.note)}</p>` : '';
const box = (b, ctx, inner, cls = '') => `<section class="blk ${cls}">${head(b, ctx)}${inner}${note(b)}</section>`;

const R = {
  kpis(b, ctx) {
    return box(b, ctx, `<div class="kpis">${b.items.map(k => `<div class="kpi ${k.c || ''}"><b>${esc(k.v)}</b><span>${esc(k.l)}</span></div>`).join('')}</div>`);
  },
  bars(b, ctx) {
    const mx = Math.max(...b.items.map(x => x.v), 0.0001);
    const d = b.dec ?? decOf(b.items.map(x => x.v));
    return box(b, ctx, `<div class="hbars">${b.items.map(x => `<div class="hb ${x.c || ''}" style="--bc:${COL[x.c] || 'var(--c)'}"><span class="l">${esc(x.l)}${x.s ? `<small>${esc(x.s)}</small>` : ''}</span><span class="tr"><i style="--w:${(x.v / mx * 100).toFixed(1)}%"></i></span><span class="v">${num(x.v, d)}${b.unit && b.unit !== 'Rs M' ? ` <em>${esc(b.unit)}</em>` : ''}</span></div>`).join('')}</div>`);
  },
  stack(b, ctx) {
    const tot = b.items.reduce((a, x) => a + x.v, 0); const d = decOf(b.items.map(x => x.v));
    return box(b, ctx, `<div class="stackbar">${b.items.map((x, k) => `<i style="width:${(x.v / tot * 100).toFixed(2)}%;background:${CAT[k % CAT.length]}" title="${esc(x.l)}"></i>`).join('')}</div>
      <div class="leg">${b.items.map((x, k) => `<div><i style="background:${CAT[k % CAT.length]}"></i><span>${esc(x.l)}</span><b>${num(x.v, Math.min(d, 1))}<em>${Math.round(x.v / tot * 100)}%</em></b></div>`).join('')}</div>`);
  },
  groups(b, ctx) {
    const W = 720, H = 250, pb = 30, pt = 24; const all = b.series.flatMap(s => s.v);
    const mx = Math.max(...all, 0) * 1.12, mn = Math.min(...all, 0) * 1.12; const span = (mx - mn) || 1;
    const y = v => pt + (H - pt - pb) * (mx - v) / span; const gw = W / b.cats.length;
    const bw = Math.min(56, (gw * .64) / b.series.length); const d = decOf(all);
    let s = `<svg class="gchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.title || 'Chart')}"><line class="gl0" x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}"/>`;
    b.cats.forEach((c, i) => {
      const cx = gw * i + gw / 2, x0 = cx - (bw * b.series.length + 6 * (b.series.length - 1)) / 2;
      b.series.forEach((se, k) => {
        const v = se.v[i], x = x0 + k * (bw + 6), top = Math.min(y(v), y(0)), h = Math.max(Math.abs(y(v) - y(0)), 1);
        s += `<rect x="${x}" y="${top}" width="${bw}" height="${h}" rx="5" fill="${COL[se.c] || CAT[k]}"${v < 0 ? ' class="neg"' : ''}><title>${esc(se.n)}, ${esc(c)}: ${v}</title></rect>`;
        s += `<text class="val" x="${x + bw / 2}" y="${v < 0 ? top + h + 14 : top - 6}" text-anchor="middle">${v < 0 ? '(' + num(-v, d) + ')' : num(v, d)}</text>`;
      });
      s += `<text x="${cx}" y="${H - 8}" text-anchor="middle">${esc(c)}</text>`;
    });
    s += '</svg>';
    const leg = `<div class="gleg">${b.series.map((se, k) => `<span><i style="background:${COL[se.c] || CAT[k]}"></i>${esc(se.n)}</span>`).join('')}</div>`;
    const foot = b.foot ? `<div class="tscroll"><table class="gfoot"><tbody>${b.foot.map(([l, vs]) => `<tr><td>${esc(l)}</td>${vs.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
    return box(b, ctx, `<div class="tscroll">${s}</div>${leg}${foot}`);
  },
  line(b, ctx) {
    const W = 720, H = 240, pl = 8, pr = 8, pt = 16, pb = 28; const all = b.series.flatMap(s => s.v); const mx = Math.max(...all) * 1.1;
    const x = i => pl + (W - pl - pr) * i / (b.cats.length - 1), y = v => pt + (H - pt - pb) * (1 - v / mx);
    let s = `<svg class="gchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.title)}">`;
    [0.25, .5, .75, 1].forEach(f => s += `<line class="gl" x1="0" x2="${W}" y1="${y(mx * f / 1.1)}" y2="${y(mx * f / 1.1)}"/>`);
    b.series.forEach((se, k) => {
      const pts = se.v.map((v, i) => `${x(i)},${y(v)}`).join(' ');
      s += `<polyline class="ln" points="${pts}" fill="none" stroke="${COL[se.c] || CAT[k]}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
      se.v.forEach((v, i) => s += `<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="${COL[se.c] || CAT[k]}"><title>${esc(se.n)} ${esc(b.cats[i])}: ${v}</title></circle>`);
    });
    b.cats.forEach((c, i) => s += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(c)}</text>`);
    s += '</svg>';
    return box(b, ctx, `<div class="tscroll">${s}</div><div class="gleg">${b.series.map((se, k) => `<span><i style="background:${COL[se.c] || CAT[k]}"></i>${esc(se.n)}</span>`).join('')}</div>`);
  },
  flow2(b, ctx) {
    const mx = Math.max(...b.in.map(x => x.v), ...b.out.map(x => x.v));
    const col = (t, xs) => `<div><h5>${t}</h5><div class="hbars">${xs.map(x => `<div class="hb"><span class="l">${esc(x.l)}</span><span class="tr"><i style="--w:${(x.v / mx * 100).toFixed(1)}%"></i></span><span class="v">${num(x.v, 1)}</span></div>`).join('')}</div></div>`;
    return box(b, ctx, `<div class="flow2">${col('Came in', b.in)}${col('Went out', b.out)}</div>`);
  },
  table(b, ctx) {
    const hl = new Set(b.hl || []);
    const isNum = c => /^[\s\d.,()%x\-Rs]+$/.test(c) && /\d/.test(c);
    return box(b, ctx, `<div class="tscroll"><table class="vt"><thead><tr>${b.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r, i) => `<tr class="${hl.has(i) ? 'hl' : ''}">${r.map(c => `<td class="${isNum(String(c)) ? 'n' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
  },
  points(b, ctx) { return box(b, ctx, `<ul class="pts">${b.items.map(p => `<li>${ic('circle-check')}<span>${esc(p)}</span></li>`).join('')}</ul>`); },
  phases(b, ctx) { return box(b, ctx, `<div class="phases">${b.items.map((p, k) => `<div class="ph"><span class="n">${k + 1}</span><b>${esc(p.l)}</b><em>${esc(p.d)}</em><p>${esc(p.x)}</p></div>`).join('')}</div>`); },
  callout(b) { return `<div class="callout ${b.c || 'info'}">${ic(b.c === 'warn' ? 'triangle-alert' : b.c === 'good' ? 'circle-check' : 'info')}<p>${esc(b.x)}</p></div>`; },
  sources(b) { return `<div class="srcs"><span>Sources</span><ol>${b.items.map(s => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a></li>`).join('')}</ol></div>`; },
  agenda(b) {
    return `<div class="agenda">${b.sittings.map((st, si) => {
      const tot = st.items.reduce((a, x) => a + x.m, 0); let t = 0;
      return `<section class="sit"><div class="sith"><span class="sn">${si + 1}</span><div><h4>${esc(st.h)}</h4><p>${esc(st.date)}. ${esc(st.dur)}, ${tot} minutes of items.</p></div></div>
        <div class="tbar">${st.items.map((x, k) => `<i style="flex:${x.m};background:${CAT[k % 3]}" title="${esc(x.t)}"></i>`).join('')}</div>
        <ol class="ag">${st.items.map(x => { const s = t; t += x.m; return `<li><span class="tm">${fmtMin(s)}</span><div><b>${esc(x.t)}</b><span class="meta">${esc(x.lead)}, ${x.m} min${x.docs?.length ? ` · ${x.docs.map(d => `<a href="${_ctx && _ctx.paperTitle(d) ? '#/p/' + d : '#/v/' + d}">${esc(ctxTitle(d))}</a>`).join(', ')}` : ''}</span></div></li>`; }).join('')}</ol></section>`;
    }).join('')}</div>`;
  },
  doclist(b, ctx) { return `<div class="doclist">${b.items.map(d => `<a href="#/v/${d}">${ic('file-text')}<span>${esc(ctx.docTitle(d) || d)}</span>${ic('chevron-right', 's')}</a>`).join('')}</div>`; },
  seats(b, ctx) {
    return box(b, ctx, `<div class="seats">${b.items.map(x => { const p = x.v / x.cap; return `<div class="seat"><div class="ring" style="--p:${(p * 100).toFixed(1)};--rc:${p < .35 ? 'var(--red)' : 'var(--c)'}"><b>${x.v}</b><span>of ${x.cap}</span></div><p>${esc(x.l)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</p></div>`; }).join('')}</div>`);
  },
  causes(b, ctx) { return box(b, ctx, `<div class="causes">${b.items.map((x, k) => `<div class="cause"><span class="n">${k + 1}</span><b>${esc(x.h)}</b><p>${esc(x.x)}</p></div>`).join('')}</div>`); },
  structure(b, ctx) { return box(b, ctx, `<div class="tiers">${b.tiers.map(t => `<div class="tier" style="--tc:${COL[t.c] || 'var(--c)'}"><b>${esc(t.h)}</b><p>${esc(t.x)}</p></div>`).join('<span class="tarr" aria-hidden="true"></span>')}</div>`); },
  two(b) {
    const col = (x) => `<div class="tw ${x.c}"><h4>${ic(x.c === 'good' ? 'circle-check' : 'triangle-alert')}${esc(x.h)}<span>${x.items.length}</span></h4><ul>${x.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`;
    return `<div class="two">${col(b.a)}${col(b.b)}</div>`;
  },
  org(b) {
    const node = (n, d = 0) => `<li><div class="onode ${n.s}"><b>${esc(n.t)}</b><span>${esc(n.d || '')}</span></div>${n.kids ? `<ul>${n.kids.map(k => node(k, d + 1)).join('')}</ul>` : ''}</li>`;
    return `<div class="orgw"><ul class="orgt">${node(b.root)}</ul></div>`;
  },
  legend(b) { return `<div class="olegend">${b.items.map(([k, l]) => `<span><i class="onode ${k}"></i>${esc(l)}</span>`).join('')}</div>`; },
  waterfall(b, ctx) {
    const W = 720, H = 260, pt = 20, pb = 46; let run = 0; const steps = b.items.map(x => { const from = x.k === 'total' ? 0 : run; const to = x.k === 'total' ? x.v : run + x.v; run = x.k === 'total' ? x.v : to; return { ...x, from, to }; });
    const mx = Math.max(...steps.map(s => Math.max(s.from, s.to))) * 1.08, mn = Math.min(0, ...steps.map(s => Math.min(s.from, s.to)));
    const y = v => pt + (H - pt - pb) * (mx - v) / (mx - mn); const bw = (W / steps.length) * .62;
    let s = `<svg class="gchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.title)}"><line class="gl0" x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}"/>`;
    steps.forEach((st, i) => {
      const cx = (W / steps.length) * (i + .5), top = y(Math.max(st.from, st.to)), h = Math.max(Math.abs(y(st.from) - y(st.to)), 1.5);
      const fill = st.k === 'total' ? 'var(--pihs)' : st.v < 0 ? 'var(--red)' : 'var(--mt)';
      s += `<rect x="${cx - bw / 2}" y="${top}" width="${bw}" height="${h}" rx="4" fill="${fill}"/><text class="val" x="${cx}" y="${top - 6}" text-anchor="middle">${st.v < 0 ? '(' + num(-st.v, 1) + ')' : num(st.v, 1)}</text>`;
      const words = st.l.split(' '); const l1 = words.slice(0, Math.ceil(words.length / 2)).join(' '), l2 = words.slice(Math.ceil(words.length / 2)).join(' ');
      s += `<text x="${cx}" y="${H - 26}" text-anchor="middle">${esc(l1)}</text><text x="${cx}" y="${H - 12}" text-anchor="middle">${esc(l2)}</text>`;
    });
    return box(b, ctx, `<div class="tscroll">${s}</svg></div>`);
  },
  bench(b, ctx) {
    const MC = ['var(--pihs)', 'var(--mt)', 'var(--red)'];
    return box(b, ctx, `<div class="bench">${b.rows.map(r => {
      const mx = r.max || b.max || 60, p = v => Math.min(100, v / mx * 100);
      return `<div class="br"><div class="bl"><b>${esc(r.l)}</b><span>Benchmark: ${esc(r.bl)}</span></div><div class="bw"><div class="bt"><span class="band" style="left:${p(r.band[0])}%;width:${Math.max(p(r.band[1]) - p(r.band[0]), .8)}%"></span>
        ${r.marks.map((m, k) => `<span class="mk" style="left:${p(m[1])}%;--mc:${MC[k]}" title="${esc(m[0])} ${m[1]}%"></span>`).join('')}</div>
        <div class="bvals">${r.marks.map((m, k) => `<span><i style="background:${MC[k]}"></i>${esc(m[0])} <b>${m[1]}%</b></span>`).join('')}<span class="bax">Scale 0% to ${mx}%</span></div></div></div>`;
    }).join('')}</div>`);
  },
  levers(b, ctx) {
    const mx = Math.max(...b.items.map(x => x.v));
    return box(b, ctx, `<div class="hbars levers">${b.items.map(x => `<div class="hb" style="--bc:var(--good)"><span class="l">${esc(x.l)}${x.s ? `<small>${esc(x.s)}</small>` : ''}</span><span class="tr"><i style="--w:${(x.v / mx * 100).toFixed(1)}%"></i></span><span class="v">+${num(x.v, 1)}</span></div>`).join('')}</div>`);
  },
  steps(b, ctx) {
    const mx = Math.max(...b.items.map(x => x.v));
    return box(b, ctx, `<div class="steps">${b.items.map((x, k) => `<div class="st"><div class="sc"><i style="height:${(x.v / mx * 100).toFixed(0)}%;background:${CAT[k]}"></i></div><b>Rs ${num(x.v, 2)}M</b><span>${esc(x.l)}</span><p>${esc(x.x)}</p></div>`).join('')}</div>`);
  },
  findings(b, ctx) {
    return `<div class="finds">${b.items.map((x, k) => `<article class="find"><span class="fn">${k + 1}</span><div><h4>${esc(x.h)}</h4><p class="ff"><b>Finding.</b> ${esc(x.f)}</p><p class="fp"><b>Proposal.</b> ${esc(x.p)}</p>${x.doc && ctx.docTitle(x.doc) ? `<a class="go" href="#/v/${x.doc}">${ic('file-text', 's')}${esc(ctx.docTitle(x.doc))}</a>` : ''}</div></article>`).join('')}</div>`;
  },
  options(b) {
    return `<div class="opts">${b.items.map(o => `<article class="opt"><div class="oh"><span class="okey">${esc(o.k)}</span><div><h4>${esc(o.t)}</h4><span class="by">${esc(o.by)}</span></div></div><p>${esc(o.what)}</p>
      <div class="pc"><div><h5>${ic('plus', 's')}For</h5><ul>${o.pros.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h5>${ic('minus', 's')}Against</h5><ul>${o.cons.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
      <p class="of">${ic('calculator', 's')}${esc(o.fin)}</p></article>`).join('')}</div>`;
  },
  matrix3(b, ctx) {
    return box(b, ctx, `<div class="tscroll"><table class="m3"><thead><tr><th></th>${b.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(([l, vs]) => `<tr><td>${esc(l)}</td>${vs.map(v => `<td><span class="dots d${v}" aria-label="${['Does not meet', 'Partly meets', 'Meets'][v]}"><i></i><i></i></span></td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
  },
  gates(b) {
    return `<div class="gates">${b.items.map(g => `<div class="gate"><div class="gh"><span class="gk">${esc(g.g)}</span><span class="gw">${esc(g.when)}</span></div><b>${esc(g.t)}</b><ul>${g.c.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>`).join('')}</div>`;
  },
  gmatrix(b, ctx) {
    const G = allGrievances(ctx); const sides = ['pihs', 'sh', 'mt'];
    const th = Object.keys(ctx.themes);
    const mx = Math.max(1, ...th.flatMap(t => sides.map(s => G.filter(g => g.th === t && g.by === s).length)));
    return `<section class="blk"><div class="tscroll"><table class="gm"><thead><tr><th>Subject</th>${sides.map(s => `<th><i class="sd ${s}"></i>${esc(ctx.sides[s])}</th>`).join('')}<th>Total</th></tr></thead><tbody>${th.map(t => {
      const row = sides.map(s => G.filter(g => g.th === t && g.by === s).length); const tot = row.reduce((a, v) => a + v, 0);
      return `<tr><td>${esc(ctx.themes[t])}</td>${row.map((v, k) => `<td>${v ? `<button class="gcell ${sides[k]}" data-th="${t}" data-by="${sides[k]}" style="--a:${(0.18 + 0.82 * v / mx).toFixed(2)}">${v}</button>` : '<span class="g0"></span>'}</td>`).join('')}<td class="n">${tot}</td></tr>`;
    }).join('')}<tr class="tot"><td>Total</td>${sides.map(s => `<td class="n">${G.filter(g => g.by === s).length}</td>`).join('')}<td class="n">${G.length}</td></tr></tbody></table></div><p class="note">Select a cell to filter the register below.</p></section>`;
  },
  gregister(b, ctx) {
    return `<section class="blk greg" data-greg><div class="gfil"><div class="seg sm" data-f="by" role="group" aria-label="Side"><button data-v="" aria-pressed="true">All sides</button>${Object.entries(ctx.sides).map(([k, v]) => `<button data-v="${k}" aria-pressed="false"><i class="sd ${k}"></i>${esc(v)}</button>`).join('')}</div>
      <div class="seg sm" data-f="m" role="group" aria-label="Source"><button data-v="" aria-pressed="true">All sources</button>${ctx.meetings.map(m => `<button data-v="${m.id}" aria-pressed="false">${esc(m.kind === 'paper' ? 'Brief, ' + dm(m.date) : dm(m.date))}</button>`).join('')}</div>
      <label class="gsel"><span>Subject</span><select data-f="th"><option value="">All subjects</option>${Object.entries(ctx.themes).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label></div>
      <div class="glist" data-glist>${gList(allGrievances(ctx), ctx)}</div></section>`;
  },
  delivery(b, ctx) {
    const ST = b.status, order = ['almost', 'impl', 'partial', 'prog', 'nv'];
    const cnt = k => b.rows.filter(r => r.s === k).length;
    const chip = k => `<span class="dvs ${ST[k][1]}">${esc(ST[k][0])}</span>`;
    const src = ctx.docTitle(b.doc) ? `<a class="go" href="#/v/${b.doc}">${ic('file-text', 's')}${esc(ctx.docTitle(b.doc))}</a>` : '';
    const mast = `<header class="dvm"><div><span class="dvside"><i class="sd mt"></i>Management side</span><h4>${esc(b.head.title)}</h4><p>${esc(b.head.foot)}</p></div>${src}</header>`;
    const bar = `<div class="dvbar" role="img" aria-label="Current position across ${b.rows.length} workstreams">${order.filter(cnt).map(k => `<i class="${ST[k][1]}" style="flex:${cnt(k)}"></i>`).join('')}</div>
      <div class="dvleg">${order.filter(cnt).map(k => `<button type="button" data-dvf="${k}" aria-pressed="false"><i class="${ST[k][1]}"></i><span>${esc(ST[k][0])}</span><b>${cnt(k)}</b></button>`).join('')}</div>`;
    const board = `<div class="dvboard">${b.rows.map((r, k) => `<a href="#dv-${k}" data-dvgo="${k}" class="dvt ${ST[r.s][1]}">${ic(r.i)}<span>${esc(r.w)}</span><i></i></a>`).join('')}</div>`;
    const col = (h, xs, cls) => `<div class="dvc ${cls}"><h5>${esc(h)}</h5>${xs.length > 1 ? `<ul>${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${esc(xs[0])}</p>`}</div>`;
    const rows = b.rows.map((r, k) => `<details class="dvr ${ST[r.s][1]}" id="dv-${k}" data-s="${r.s}"${ctx.print ? ' open' : ''}><summary><span class="dvi">${ic(r.i)}</span><span class="dvw"><b>${esc(r.w)}</b>${chip(r.s)}</span><span class="dvn" aria-hidden="true"><em>${r.d.length}</em><em>${r.c.length}</em><em>${r.r.length}</em></span>${ic('chevron-down')}</summary>
      <div class="dvg">${col(b.head.cols[0], r.p, 'p')}${col(b.head.cols[1], r.d, 'd')}${col(b.head.cols[2], r.c, 'c')}${col(b.head.cols[3], r.r, 'r')}</div></details>`).join('');
    const tools = ctx.print ? '' : `<div class="dvtools"><span>${b.rows.length} workstreams</span><button type="button" data-dvall>${ic('layers', 's')}Open all</button></div>`;
    return `<section class="blk dv" data-dv>${mast}${bar}${board}${tools}<div class="dvrows">${rows}</div><p class="note">Counts on each row: work undertaken, current position, roadblocks. Text as written in the management paper.</p></section>`;
  },
  meeting(b, ctx) {
    const m = ctx.meetings.find(x => x.id === b.id);
    const meta = `<section class="blk"><dl class="metagrid"><dt>Date</dt><dd>${esc(m.date)}</dd><dt>Venue</dt><dd>${esc(m.venue)}</dd><dt>Format</dt><dd>${esc(m.format)}</dd><dt>Present</dt><dd>${esc(m.present)}</dd><dt>Purpose</dt><dd>${esc(m.purpose)}</dd><dt>Record</dt><dd>Points are recorded by subject and attributed by side. No statement is attributed to an individual.</dd></dl></section>`;
    const mats = `<section class="blk"><div class="bh"><h4>Matters discussed</h4></div><div class="mt-mat">${m.matters.map((x, k) => `<details${k === 0 || ctx.print ? ' open' : ''}><summary><span>${k + 1}</span>${esc(x.h)}${ic('chevron-down')}</summary><ol>${x.p.map((p, j) => `<li><i>${k + 1}.${j + 1}</i><span>${esc(p)}</span></li>`).join('')}</ol>${x.doc && ctx.docTitle(x.doc) ? `<div class="ev"><a class="pill plain" href="#/v/${x.doc}">${ic('file-text')}Evidence: ${esc(ctx.docTitle(x.doc))}</a></div>` : ''}</details>`).join('')}</div></section>`;
    const gr = `<section class="blk"><div class="bh"><h4>Grievances raised</h4></div><div class="glist">${gList(allGrievances(ctx).filter(g => g.m === m.id), ctx)}</div></section>`;
    const pr = `<section class="blk"><div class="bh"><h4>Proposals put forward</h4></div><div class="props">${['pihs', 'sh', 'mt'].filter(s => m.proposals.some(p => p.by === s)).map(s => `<div class="pcol ${s}"><h5><i class="sd ${s}"></i>${esc(ctx.sides[s])}</h5><ul>${m.proposals.filter(p => p.by === s).map(p => `<li>${esc(p.t)}</li>`).join('')}</ul></div>`).join('')}</div></section>`;
    const ac = `<section class="blk"><div class="bh"><h4>Agreed at the meeting</h4></div><div class="tscroll"><table class="vt"><thead><tr><th>Ref</th><th>Item</th><th>Owner</th><th>By</th></tr></thead><tbody>${m.agreed.map((a, k) => `<tr><td class="n">A${String(k + 1).padStart(2, '0')}</td><td>${esc(a.t)}</td><td>${esc(a.own)}</td><td>${esc(a.when)}</td></tr>`).join('')}</tbody></table></div></section>`;
    const cf = `<section class="blk alt"><div class="bh"><h4>To be confirmed</h4></div><ul class="pts">${m.confirm.map(c => `<li>${ic('info')}<span>${esc(c)}</span></li>`).join('')}</ul></section>`;
    return meta + mats + gr + pr + ac + cf;
  },
};

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dm = d => `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]}`;
function fmtMin(m) { return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; }
let _ctx = null;
function ctxTitle(id) { return (_ctx && (_ctx.paperTitle(id) || _ctx.docTitle(id))) || id; }
export function setCtx(c) { _ctx = c; }

export function allGrievances(ctx) {
  const out = [];
  ctx.meetings.forEach(m => m.grievances.forEach((g, i) => out.push({ ...g, m: m.id, ref: `${dm(m.date)} G${String(i + 1).padStart(2, '0')}` })));
  return out;
}
export function gList(gs, ctx) {
  if (!gs.length) return `<p class="empty">No grievance matches these filters.</p>`;
  return gs.map(g => `<div class="gi ${g.by}"><span class="ref">${esc(g.ref)}</span><p>${esc(g.t)}</p><div class="meta"><span class="pill ${g.by}">${esc(ctx.sides[g.by])}</span><span class="pill plain">${esc(ctx.themes[g.th])}</span>${g.doc && ctx.docTitle(g.doc) ? `<a href="#/v/${g.doc}">${ic('file-text', 's')}${esc(ctx.docTitle(g.doc))}</a>` : ''}</div></div>`).join('');
}

// wire interactive parts inside a rendered container
export function wire(root, ctx) {
  root.querySelectorAll('[data-greg]').forEach(reg => {
    const st = { by: '', m: '', th: '' };
    const paint = () => { reg.querySelector('[data-glist]').innerHTML = gList(allGrievances(ctx).filter(g => (!st.by || g.by === st.by) && (!st.m || g.m === st.m) && (!st.th || g.th === st.th)), ctx); };
    reg.querySelectorAll('.seg[data-f]').forEach(seg => seg.querySelectorAll('button').forEach(b => b.onclick = () => { st[seg.dataset.f] = b.dataset.v; seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); paint(); }));
    const sel = reg.querySelector('select[data-f]'); sel.onchange = () => { st.th = sel.value; paint(); };
    reg._set = (th, by) => { st.th = th; st.by = by; sel.value = th; reg.querySelectorAll('.seg[data-f="by"] button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === by))); paint(); reg.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  });
  root.querySelectorAll('[data-dv]').forEach(dv => {
    const rows = [...dv.querySelectorAll('.dvr')]; let f = '';
    dv.querySelectorAll('[data-dvf]').forEach(btn => btn.onclick = () => {
      f = f === btn.dataset.dvf ? '' : btn.dataset.dvf;
      dv.querySelectorAll('[data-dvf]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.dvf === f)));
      rows.forEach(r => r.hidden = !!f && r.dataset.s !== f);
      dv.querySelectorAll('.dvt').forEach((t, k) => t.classList.toggle('dim', !!f && rows[k].dataset.s !== f));
    });
    dv.querySelectorAll('[data-dvgo]').forEach(a => a.onclick = e => { e.preventDefault(); const r = rows[+a.dataset.dvgo]; r.hidden = false; r.open = true; r.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
    const all = dv.querySelector('[data-dvall]');
    if (all) all.onclick = () => { const open = !rows.every(r => r.open); rows.forEach(r => r.open = open); all.lastChild.textContent = open ? 'Close all' : 'Open all'; };
  });
  root.querySelectorAll('.gcell').forEach(c => c.onclick = () => { const reg = root.querySelector('[data-greg]'); reg?._set(c.dataset.th, c.dataset.by); });
}
