/* PIHS: future of education and the partner landscape. Rendering and interaction. */
(() => {
  const D = window.DATA, W = window.WORLD;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nf = new Intl.NumberFormat('en-US');

  /* ---------- icons (Lucide shapes) ---------- */
  const P = {
    cross: '<path d="M11 2h2a1 1 0 0 1 1 1v6h6a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-6v6a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-6H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h6V3a1 1 0 0 1 1-1Z"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.2 12.5h4.3l1.5-3 3 6 2-4h6.8"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
    spark: '<path d="M9.94 14.06 4 20M12 3l1.9 5.8L20 10l-5.1 3.7L16.8 20 12 16.3 7.2 20l1.9-6.3L4 10l6.1-1.2Z"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>',
    swords: '<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 6.5 14 2h3v3l-4.5 4.5M5 14l4 4M7 17l-3 3M3 19l2 2"/>',
    handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    down: '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    coins: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18M7 6h1v4M16.71 13.88l.7.71-2.82 2.82"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
    route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    map: '<path d="M14.1 6 9.9 4 3.6 6.8A1 1 0 0 0 3 7.7V19a1 1 0 0 0 1.4.9L9.9 18l4.2 2 6.3-2.8a1 1 0 0 0 .6-.9V5a1 1 0 0 0-1.4-.9z"/><path d="M9.9 4v14M14.1 6v14"/>',
    layers: '<path d="m12.83 2.18 8.58 3.9a1 1 0 0 1 0 1.83l-8.58 3.9a2 2 0 0 1-1.66 0L2.6 7.91a1 1 0 0 1 0-1.83l8.58-3.9a2 2 0 0 1 1.66 0Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65M22 12.65l-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    grad: '<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0zM22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
    chev: '<path d="m6 9 6 6 6-6"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M16 14v4M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01"/>',
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    bot: '<path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-14.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
  };
  const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || P.info}</svg>`;

  /* ---------- logos: the site favicon, with a monogram underneath if it fails ---------- */
  const MC = { C: '#B3402F', P: '#0A7C93', B: '#8A6A00' };
  const initials = s => s.replace(/\(.*?\)/g, '').split(/[\s.]+/).filter(w => /^[A-Za-z]/.test(w) && !/^(of|and|the|for|with)$/i.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('') || s.slice(0, 2).toUpperCase();
  const logo = (e, s = 40) => `<span class="logo" style="--s:${s}px;--mc:${MC[e.t]}"><span class="mono">${esc(initials(e.s))}</span>${e.d ? `<img src="https://www.google.com/s2/favicons?domain=${e.d}&sz=128" alt="" loading="lazy" width="${s}" height="${s}" onload="if(this.naturalWidth>16)this.parentNode.classList.add('ok');else this.remove()" onerror="this.remove()">` : ''}</span>`;
  const byId = Object.fromEntries(D.E.map(e => [e.id, e]));

  /* ---------- sections ---------- */
  const SECS = [['answer', 'Answer'], ['global', 'Global'], ['pakistan', 'Pakistan'], ['newera', 'New-era models'], ['map', 'Landscape map'], ['verticals', 'Verticals'], ['matrix', 'Programme matrix'], ['money', 'Earnings'], ['structure', 'Structure'], ['roadmap', 'Roadmap'], ['risks', 'Risks'], ['sources', 'Sources']];
  const head = (no, icon, t, p) => `<div class="sh rv"><div class="no">${ic(icon)}${esc(no)}</div><h2>${t}</h2>${p ? `<p>${p}</p>` : ''}</div>`;

  const hero = () => `<section class="hero" id="answer"><canvas id="net" aria-hidden="true"></canvas><div class="glow"></div><div class="wrap">
    <div class="kick"><span class="dot"></span>Way forward · research for the Board, 28 November 2026</div>
    <h1>The future of education, and <em>where PIHS fits</em></h1>
    <p class="lede">Students in Pakistan are moving away from campus degrees and toward skills, tests and jobs abroad. PIHS already owns what that market needs: a hospital, a nursing school, empty rooms and 800 hostel beds. This research shows the market, the competitors, the partners and the lines that would use those assets.</p>
    <div class="hstats">
      <div class="hs"><b data-tick="762499">762,499</b><span>Pakistanis registered for jobs abroad in 2025</span><small>Bureau of Emigration</small></div>
      <div class="hs"><b>−11.8%</b><span>Fall in university enrolment, 2020-21 to 2023-24</span><small>Pakistan Economic Survey 2025-26</small></div>
      <div class="hs"><b>4.1M</b><span>Nurses the world will still be short of in 2030</span><small>WHO</small></div>
      <div class="hs"><b>$41.6B</b><span>Remittances in FY2026, a record</span><small>State Bank of Pakistan</small></div>
    </div>
    <div class="answer rv">
      <div><div class="k">${ic('target')}Our recommendation</div><h2>Keep the degree route, and open a skills and pathways arm in the space PIHS already has.</h2>
        <p>Degrees remain the long-term base, but they are slow: regulators have paused new institutions and campus enrolment is falling. The fastest income and the strongest demand are in short, paid, job-linked courses for health workers, run with partners who bring the certificate or the employer. We suggest running them as a separate unit with its own accounts, working name PIHS Academy, while the partner campus talks with IUHT and Federal Ziauddin continue on the timetable in the options paper.</p></div>
      <ol class="steps">
        <li><span><b>Open a global health careers centre first.</b> OET and IELTS preparation, UK and Gulf licensing preparation, with OEC for placement. Low capital, fast to start.</span></li>
        <li><span><b>Turn the hospital into a clinical skills centre.</b> AHA BLS, ACLS and PALS as an aligned training site, plus assistant certificates.</span></li>
        <li><span><b>Fix the intake.</b> Entry test preparation before the 2027 test season, and an AI and digital module in every programme.</span></li>
        <li><span><b>Add employer-linked lines next.</b> A billing and coding academy with a US billing employer, and a residential Japan care track pilot.</span></li>
      </ol>
    </div></div></section>`;

  const stat = (icon, v, l, src, tone = '') => `<div class="card stat ${tone} rv" data-spot><span class="ib">${ic(icon)}</span><b class="num">${v}</b><span>${l}</span><small>${src}</small></div>`;
  const bars = (title, icon, rows, max, fmt, tone, take, note) => `<div class="card chart rv"><h3>${ic(icon)}${title}</h3><div class="bars">${rows.map(([l, v]) => `<div class="bar"><span class="l">${esc(l)}</span><span class="t"><i class="f ${tone}" data-w="${Math.max(4, v / max * 100)}"></i><span class="v ${v / max < .28 ? 'out' : ''}" ${v / max < .28 ? `style="left:calc(${v / max * 100}% + 10px)"` : ''}>${fmt(v)}</span></span></div>`).join('')}</div>${take ? `<p class="take">${take}</p>` : ''}${note ? `<p class="note">${note}</p>` : ''}</div>`;

  const global = () => `<section class="sec" id="global"><div class="wrap">${head('Global', 'globe', 'How education is changing worldwide', 'More people study than ever, but more of them want skills, credentials and work than a single campus degree. Health care is the clearest area of shortage.')}
    <div class="grid g4">
      ${stat('grad', '269M', 'Students in higher education in 2024, up from 100M in 2000. About a third study at private institutions.', 'UNESCO')}
      ${stat('plane', '7.3M', 'Students studying outside their home country in 2023, projected to reach 9M by 2030.', 'UNESCO', 't')}
      ${stat('layers', '39%', 'Share of workers\' core skills expected to change by 2030; 59 in 100 will need training.', 'WEF Future of Jobs 2025', 'g')}
      ${stat('bot', '92% to 95%', 'UK students who use AI in their studies (2025 to 2026).', 'HEPI student surveys', 'r')}
    </div>
    <div class="grid g2" style="margin-top:14px">
      ${bars('Students in higher education, worldwide', 'trend', D.FIG.globalHE, 269, v => v + 'M', '', 'Demand for learning has grown 2.7 times in a generation. Most of the growth is in Asia and in private and online providers.', 'UNESCO IESALC, 2025.')}
      ${bars('Global nurse shortage', 'heart', D.FIG.nurseGap, 5.8, v => v + 'M', 't', 'The shortage narrows but stays large, and about 70 percent of it sits in Africa and the Eastern Mediterranean region, which includes Pakistan. High-income countries need 8.4M more health workers by 2030.', 'WHO State of the World\'s Nursing 2025; WHO health workforce projections.')}
    </div>
    <h3 style="margin:40px 0 16px;font-size:20px" class="rv">Six shifts that matter for PIHS</h3>
    <div class="grid g3">
      ${[['layers', 'Short credentials beside degrees', 'Certificates, licences and short courses are bought on their own and stacked toward degrees.', 'WEF: 39 percent of core skills change by 2030.', 'Sell short, paid certificates next to the BSN.'],
         ['plane', 'Education tied to jobs abroad', 'Countries short of nurses recruit abroad; students pick courses by where they lead.', 'WHO: 4.1M nurse shortage in 2030. UK degrees taught abroad: 699,660 students.', 'Build courses around named exams and employers.'],
         ['bot', 'AI in every subject', 'Students already use AI. Employers expect it. Course content now costs far less to make.', 'Duolingo published 20,500 course skills in one quarter using AI, against 1,800 in 2024.', 'Make AI a required module and use it to build PIHS content.'],
         ['globe', 'Online at scale, offline for trust', 'Online-only firms that bought growth failed; hybrid models with physical centres held up.', '2U went bankrupt; Byju\'s entered insolvency; PhysicsWallah listed after opening 303 centres.', 'Use the campus and hostel as the trust anchor.'],
         ['handshake', 'Partners award, campuses deliver', 'Universities and awarding bodies license delivery to local centres.', 'University of London: 17 centres and 7,000+ students in Pakistan.', 'PIHS delivers; the partner brings the name.'],
         ['coins', 'Price and outcomes win', 'Learners pay for results they can see: a pass, a licence, a job.', 'PhysicsWallah grew on low prices; WGU spends 21 percent of revenue on marketing.', 'Publish pass and placement rates; keep fees modest.']]
        .map(([i, t, p, ev, so]) => `<div class="card shift rv" data-spot><span class="ib">${ic(i)}</span><h3>${t}</h3><p>${p}</p><p class="ev">${ev}</p><p class="so">${ic('target')}${so}</p></div>`).join('')}
    </div></div></section>`;

  const pakistan = () => `<section class="sec alt" id="pakistan"><div class="wrap">${head('Pakistan', 'flag', 'Pakistan: where students are going', 'A very young population, falling campus enrolment, fewer medical aspirants, and record numbers leaving to work. The money and the motivation are moving toward skills that pay, at home or abroad.')}
    <div class="grid g4">
      ${stat('users', '67%', 'Of Pakistanis are under 30 (population 241.5M).', 'Pakistan Bureau of Statistics')}
      ${stat('building', '278', 'Universities (163 public, 115 private), with 2.39M enrolled including distance learning.', 'Economic Survey 2025-26', 't')}
      ${stat('alert', '25.15M', 'Children out of school. Public spending on education is 0.8 percent of GDP.', 'Pakistan Institute of Education', 'r')}
      ${stat('cpu', '$4.6B', 'IT exports in FY2026, up 21 percent; freelance exports $1.165B from 2.37M freelancers.', 'SBP; freelancer estimates', 'g')}
    </div>
    <div class="grid g2" style="margin-top:14px">
      ${bars('University enrolment (excluding distance)', 'down', D.FIG.uniEnrol, 2.23, v => v + 'M', 'r', 'Campus enrolment fell 11.8 percent in three years. Distance universities (VU 214,171 students; AIOU over 1M) are where numbers hold.', 'Pakistan Economic Survey 2025-26.')}
      ${bars('MDCAT candidates', 'down', D.FIG.mdcat, 204253, v => nf.format(v), 'r', 'A third fewer students sit the medical entry test than in 2022. More of them will look at nursing and allied health, and they need help to pass entry tests.', 'PMDC and press reports; 2026 is approximate.')}
      ${bars('Registered for jobs abroad', 'plane', D.FIG.abroad, 762499, v => nf.format(v), 't', 'Registrations reached about 762,500 in 2025. The 2026 pace is about a quarter lower, so quality and the right destinations matter more than volume. 3,883 doctors registered in 2025.', 'Bureau of Emigration and Overseas Employment.')}
      ${bars('UK study visas to Pakistanis', 'grad', D.FIG.ukVisas, 35179, v => nf.format(v), 'g', 'Pakistan is still the third largest source of UK study visas, but numbers fell 12.5 percent. Teaching UK qualifications in Pakistan grew instead: 18,055 students, up 88.6 percent in five years.', 'UK Home Office; HESA TNE data 2024-25.')}
    </div>
    <div class="card rv" style="margin-top:14px"><h3>${ic('target')} What this means for PIHS</h3>
      <ul class="steps" style="margin-top:14px">
        <li><span><b>Do not rely on degree intake alone.</b> Campus enrolment is falling and the medical pipeline is smaller; the 2026 intake already showed it.</span></li>
        <li><span><b>Follow the money already moving.</b> Families spend on tests, licences and routes abroad. Remittances of $41.6B show how much depends on them.</span></li>
        <li><span><b>Use the hostel as a strength.</b> A remote campus is weak for day students and strong for residential, intensive courses such as languages and licensing preparation.</span></li>
        <li><span><b>Help applicants pass entry tests.</b> PIHS lost intake when 10 to 20 percent passed its affiliate test. Preparation fixes a cause, and earns.</span></li>
      </ul></div></div></section>`;

  const newera = () => {
    const B = D.E.filter(e => e.t === 'B');
    const win = new Set(['pw', 'duolingo', 'asu', 'wgu', 'aku', 'maqsad', 'taleemabad', 'aiou', 'minerva']), loss = new Set(['twou', 'byjus']);
    return `<section class="sec" id="newera"><div class="wrap">${head('New-era models', 'compass', 'What new-era institutions teach us', 'We looked at the institutions that grew fastest and those that failed. The pattern is consistent: low cost to deliver, a physical anchor, and outcomes the learner can see. Growth bought with marketing and debt did not last.')}
      <div class="grid g3">${B.map(e => `<button class="card bm rv" data-p="${e.id}" data-spot><div class="hd">${logo(e, 42)}<div><b>${esc(e.n)}</b><span>${esc(e.city)}</span></div></div>
        <div>${win.has(e.id) ? '<span class="tag win">' + ic('trend') + 'Grew</span>' : loss.has(e.id) ? '<span class="tag loss">' + ic('down') + 'Failed</span>' : '<span class="tag">Mixed</span>'}</div>
        <p class="sc">${esc(e.scale)}</p><p class="ls">${ic('spark')}<span>${esc(e.lesson)}</span></p></button>`).join('')}</div></div></section>`;
  };

  const mapSec = () => `<section class="sec mapsec" id="map"><div class="wrap">${head('Landscape map', 'map', 'Competitors, possible partners and benchmarks', 'Select any logo for its scale, revenue, courses, marketing and structure. For possible partners, the profile also shows how to partner, the effect, the gap and our suggested structure. Zoom into a region to see the players grouped by type.')}
    <div class="mctl">
      <div class="seg" id="regionSeg" role="tablist" aria-label="Region">${D.R.map(r => `<button data-v="${r.id}" role="tab">${esc(r.k)}</button>`).join('')}</div>
      ${Object.entries(D.T).map(([k, t]) => `<button class="chipf" data-type="${k}" style="--c:${t.c}" aria-pressed="true"><i></i>${esc(t.kp)}<b>${D.E.filter(e => e.t === k).length}</b></button>`).join('')}
      <label class="sel">${ic('layers')}<select id="vSel" aria-label="Vertical"><option value="">All verticals</option>${Object.entries(D.V).map(([k, v]) => `<option value="${k}">${esc(v.k)}</option>`).join('')}</select></label>
    </div>
    <div class="map rv" id="mapEl"><svg class="world" id="world" viewBox="0 18 1000 500" role="img" aria-label="World map of competitors, partners and benchmarks"><g class="dots"></g><g class="arcs"></g></svg>
      <div class="pins" id="pins"></div><div class="holo" id="holo"></div><div class="pop" id="pop" aria-hidden="true"></div>
      <div class="mleg">${Object.values(D.T).map(t => `<span style="--c:${t.c}"><i></i>${esc(t.k)}</span>`).join('')}<span style="--c:#24D3C6"><i style="border-radius:2px"></i>Lines run from PIHS to possible partners</span></div>
      <div class="seg mmode" id="mapMode"><button data-v="type">By type</button><button data-v="map">On the map</button></div></div>
    <div class="listhd"><div class="lh"><h3 id="listTitle">All players</h3><div class="seg sm" id="viewSeg"><button data-v="cards" class="on">Profiles</button><button data-v="scale">Compare scale</button></div></div><label class="search">${ic('search')}<input id="q" type="search" placeholder="Search by name, city or course…" aria-label="Search the landscape"></label></div>
    <div class="plist" id="plist"></div><div class="stab" id="stab" hidden></div></div></section>`;

  const verticals = () => `<section class="sec" id="verticals"><div class="wrap">${head('Verticals', 'layers', 'Every vertical, not only health', 'The question we were asked is wider than nursing: what could PIHS launch in its space with a partner, in any field. Each vertical below shows who is in it and how it fits PIHS.')}
    <div class="grid g3">${Object.entries(D.V).map(([k, v]) => { const es = D.E.filter(e => e.v.includes(k)); const ln = D.LINES.find(l => l.v === k);
      const fit = { health: 'Core today, slow to grow', path: 'Strongest fit', skills: 'Strong fit, uses the hospital', rcm: 'Good fit, employer-led', digital: 'Add to every programme', uk: 'Year two', lang: 'Fits the hostel', prep: 'Feeds admissions', online: 'Partner, not build' }[k];
      const blurb = { health: 'Degrees in nursing, allied health, pharmacy and medicine. Crowded in the twin cities and paused by regulators for new institutions.', path: 'Preparation for jobs abroad: English tests, licensing exams, and links to employers through OEC.', skills: 'Short clinical certificates and CPD that clinicians renew every two years.', rcm: 'US medical billing, coding and credentialing, done from Pakistan for US providers.', digital: 'AI, data and freelancing skills, often free or low cost, needed by every student.', uk: 'UK-awarded qualifications taught in Pakistan through approved centres.', lang: 'Japanese, German and English for work abroad.', prep: 'Entry test preparation and school learning apps.', online: 'Distance and online universities that reach students through local campuses.' }[k];
      return `<div class="card vcard rv" style="--c:${v.c}" data-spot><div class="hd"><span class="ib">${ic(v.i)}</span><div><h3>${esc(v.k)}</h3><span class="sub">${es.length} players on the map</span></div></div>
        <p>${esc(blurb)}</p><div class="who">${es.slice(0, 9).map(e => `<button data-p="${e.id}" title="${esc(e.n)}" aria-label="${esc(e.n)}">${logo(e, 28)}</button>`).join('')}</div>
        <div class="meta"><span class="tag" style="--c:${v.c}"><i></i>${fit}</span>${ln ? `<a class="tag" href="#matrix" data-line="${ln.id}">${ic('target')}${esc(ln.k)}</a>` : ''}</div></div>`; }).join('')}</div></div></section>`;

  const matrix = () => `<section class="sec alt" id="matrix"><div class="wrap">${head('Programme matrix', 'target', 'Which lines to open first', 'Ten lines PIHS could open with a partner, scored from 1 to 5 on six tests. Change the weighting to see how the order moves. Select a line for the reasoning and the partners.')}
    <div class="card mx rv"><div class="mxtop"><div class="lseg" id="preset">${Object.entries(D.PRESETS).map(([k, p]) => `<button data-v="${k}">${esc(p.k)}</button>`).join('')}</div><span class="fine">Score out of 100. Scores are our judgement from the evidence on this page.</span></div>
      <div id="mxrows"></div></div></div></section>`;

  const money = () => `<section class="sec" id="money"><div class="wrap">${head('Earnings', 'calc', 'What the first lines could earn in a year', 'Learners and fees for six lines. Fees marked as market prices were found in Islamabad and online; the rest are our assumptions. Edit any number to test your own view.')}
    <div class="calc rv"><div class="card"><div class="lseg" id="scen" style="margin-bottom:14px"><button data-v="0">Conservative</button><button data-v="1">Base</button><button data-v="2">Target</button></div>
      <div class="tscroll"><table class="ctab"><thead><tr><th>Line</th><th class="r">Learners a year</th><th class="r">Fee (Rs)</th><th class="r">Gross (Rs M)</th></tr></thead><tbody id="cbody"></tbody><tfoot><tr><td>Total</td><td class="r num" id="tLearn"></td><td></td><td class="r num" id="tGross"></td></tr></tfoot></table></div></div>
      <div class="card kn"><label><span class="row"><span>Share paid to partners</span><b class="num" id="shV">25%</b></span><input type="range" id="sh" min="0" max="50" value="25" step="5"></label>
        <label><span class="row"><span>Teaching and running cost</span><b class="num" id="coV">40%</b></span><input type="range" id="co" min="20" max="70" value="40" step="5"></label>
        <div class="out"><div><b id="oG">0</b><span>Gross fees, Rs crore</span></div><div class="hl"><b id="oC">0</b><span>Left for PIHS after partners and costs, Rs crore</span></div><div><b id="oL">0</b><span>Learners through the building</span></div><div><b id="oM">0</b><span>Contribution per month, Rs M</span></div></div>
        <p class="fine">Gross fees before tax. Costs cover trainers, materials, exams and marketing; rent and hostel income are left out because PIHS already carries the building. These are planning figures to test, and need a costed plan for each line before any spend.</p></div></div></div></section>`;

  const structure = () => `<section class="sec alt" id="structure"><div class="wrap">${head('Structure', 'building', 'Suggested structure: two arms under one board', 'The degree arm and the skills arm have different regulators, clocks and economics. Keeping them apart protects the degree licence and lets the skills arm move fast and show its own numbers.')}
    <div class="struct">
      <div class="board rv">PIHS Board<small>Approves budgets, partners and the yearly plan for both arms</small></div>
      <div class="arm a1 rv"><div class="k">Arm one · existing</div><h3>PIHS degrees</h3><p>BSN, allied health, pharmacy, physiotherapy, public health and the medical college. Governed by the affiliating university, PNMC, AHPC and PMDC.</p>
        <ul><li>${ic('check')}Renew the SZABMU affiliation now.</li><li>${ic('check')}Negotiate a partner campus with IUHT or Federal Ziauddin.</li><li>${ic('check')}Prepare the case for a degree-awarding institute once land and finance are settled.</li><li>${ic('check')}Measure on intake, pass rates and retention.</li></ul></div>
      <div class="arm a2 rv"><div class="k">Arm two · new</div><h3>PIHS Academy (working name)</h3><p>Short courses, certificates, test preparation and job pathways. No degree licence needed. Its own budget, manager and accounts from day one.</p>
        <ul><li>${ic('check')}Health careers centre: OET, IELTS, UK and Gulf licensing.</li><li>${ic('check')}Clinical skills centre: AHA courses and assistant certificates.</li><li>${ic('check')}Employer academies: billing and coding; Japan care track.</li><li>${ic('check')}Funded seats from NAVTTC where the margin works.</li></ul>
        <div class="plug"><div><b>Certifying partner</b>AHA, OET, Pearson: sets the standard, PIHS delivers. Contract: training-site or centre agreement.</div><div><b>Employer partner</b>Billing firms, OEC for jobs abroad: sets the hiring test. Contract: academy MoU, no job guarantees.</div><div><b>Funding partner</b>NAVTTC pays per trained seat. Contract: accreditation and phase awards.</div><div><b>Platform partner</b>Coursera, DigiSkills: content at low cost. Contract: yearly licence.</div></div></div>
      <div class="shared rv"><b>Shared:</b><span class="tag">Building and hostel</span><span class="tag">Hospital and skills lab</span><span class="tag">Admissions CRM and marketing</span><span class="tag">Finance and the bank account</span><span class="tag">Quality office</span></div>
    </div>
    <div class="grid g3" style="margin-top:14px">
      <div class="card rv"><h3>${ic('shield')} Three rules</h3><ul class="steps" style="margin-top:12px"><li><span>Every fee goes into the bank, booked under the Academy.</span></li><li><span>No certificate is sold as a degree, and no course promises a visa or a job.</span></li><li><span>Placement abroad only through OEC or a licensed promoter.</span></li></ul></div>
      <div class="card rv"><h3>${ic('users')} The team to start</h3><p class="sub" style="font-size:14.5px;margin-top:10px;color:var(--ink2)">One Academy manager, a coordinator, two English trainers with health experience, AHA instructors drawn from the hospital, and a part-time placement officer. Trainers for later lines are hired only when a cohort is sold.</p></div>
      <div class="card rv"><h3>${ic('target')} How the Board judges it</h3><p class="sub" style="font-size:14.5px;margin-top:10px;color:var(--ink2)">Learners enrolled, completion, exam pass rates (OET grade B, BLS pass), placements reported, contribution per month, and the share of rooms and hostel beds in use.</p></div>
    </div></div></section>`;

  const roadmap = () => `<section class="sec" id="roadmap"><div class="wrap">${head('Roadmap', 'route', 'What happens when', 'Each phase starts only when the one before has shown results. The degree route runs alongside on the timetable in the options paper.')}
    <div class="road">
      ${[['First 90 days', 'December 2026 to February 2027', 'Start what is cheap and certain', ['Appoint the Academy manager and open its account.', 'OET and IELTS preparation for current BSN students and outside nurses.', 'Agree AHA training-site alignment with one training centre.', 'Add an AI and digital module to the spring semester.', 'Hold first meetings with OEC and two billing employers.']],
         ['Months 4 to 12', 'March to November 2027', 'Add employer-linked lines', ['Entry test preparation before the MDCAT and affiliate test season.', 'Billing and coding academy, first two cohorts.', 'Japan care track pilot: one residential cohort of 20 to 30.', 'Apply for NAVTTC accreditation and bid for caregiving seats.', 'Study the home care offer with a costed plan.']],
         ['Months 13 to 24', '2028', 'Scale what works, stop what does not', ['Pearson centre approval for Health and Social Care and Computing.', 'Decide on a University of London centre from the AI module demand.', 'Add German to B2 if the Japan pilot places its learners.', 'Fold the Academy\'s results into the partner campus case.', 'Board review: keep, grow or close each line.']]]
        .map(([w, d, h, li], i) => `<div class="card ph rv"><span class="when">${ic('clock')}${w}</span><p class="sub">${d}</p><h3>${h}</h3><ul>${li.map(x => `<li>${ic('check')}<span>${x}</span></li>`).join('')}</ul></div>`).join('')}
    </div></div></section>`;

  const risks = () => `<section class="sec alt" id="risks"><div class="wrap">${head('Risks', 'alert', 'What could go wrong, and what to check first', 'These are the points where this plan is most exposed. Each has a check that should be done before money is committed.')}
    <div class="grid g2">${[
      ['Routes abroad can close', 'The UK closed its care worker visa in July 2025, and Pakistan is on lists that limit active recruitment of its health workers by the UK and Germany. Registrations abroad are running a quarter lower in 2026.', 'Spread across Gulf, Japan, UK and Germany routes; teach skills that also earn at home.'],
      ['AI cuts entry-level billing jobs', 'CareCloud is handling more volume with the same headcount through AI.', 'Teach AI-assisted billing and coding; agree hiring numbers with employers before each cohort.'],
      ['Reputation from over-promising', 'Students who pay for routes abroad and fail can turn on the institution, as the 2026 refunds showed.', 'No job or visa promises; publish pass rates; written refund terms.'],
      ['Regulatory confusion', 'Certificates sold as degrees, or recruitment without a licence, would put the degree arm at risk.', 'Legal review of every course name and contract; placement only through OEC or licensed promoters.'],
      ['Management bandwidth', 'The current team is stretched by the degree business, finance clean-up and the medical college.', 'A separate Academy manager with targets; nothing starts without its own owner.'],
      ['Partner terms and figures not yet confirmed', 'Several partner terms (VU, PIAIC, SMIT, Federal Ziauddin) and some fees here are assumptions.', 'Confirm each in writing before it enters the budget.'],
    ].map(([h, p, m]) => `<div class="card risk rv"><span class="ib">${ic('alert')}</span><div><h3 style="font-size:16.5px">${h}</h3><p>${p}</p><p class="mit">${ic('shield')}<span>${m}</span></p></div></div>`).join('')}</div></div></section>`;

  const sources = () => `<section class="sec" id="sources"><div class="wrap">${head('Sources', 'file', 'Sources', 'Figures are as published by each source and were checked between 27 and 28 November 2026. Market fees are list prices on the date checked.')}
    <ol class="srcs rv">${Object.values(D.SRC).map(([t, u]) => `<li>${u ? `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t)}</li>`).join('')}
      <li>UNESCO IESALC, higher education and student mobility figures, 2025</li><li>World Economic Forum, Future of Jobs Report 2025</li><li>WHO, State of the World's Nursing 2025, and health workforce projections</li><li>HEPI, Student Generative AI Surveys 2025 and 2026</li><li>HESA, transnational education data 2024-25</li><li>HolonIQ, education market and venture funding, 2025 and H1 2026</li></ol></div></section>`;

  /* ---------- page ---------- */
  $('#main').innerHTML = hero() + global() + pakistan() + newera() + mapSec() + verticals() + matrix() + money() + structure() + roadmap() + risks() + sources();
  document.body.insertAdjacentHTML('beforeend', `<footer class="ft"><div class="wrap"><span>Prepared by DAO PropTech Consultants for the PIHS Board, Sitting II, 28 November 2026.</span><a href="../" style="color:var(--pihs);font-weight:600">Back to the data room</a></div></footer>`);
  $('#snav').innerHTML = SECS.map(([id, k]) => `<a href="#${id}" data-s="${id}">${k}</a>`).join('');

  /* reveal on scroll, bars fill */
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); $$('.f[data-w]', e.target).forEach(f => f.style.width = f.dataset.w + '%'); io.unobserve(e.target); }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));
  /* active section in nav */
  const navIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { $$('#snav a').forEach(a => a.classList.toggle('on', a.dataset.s === e.target.id)); const on = $(`#snav a[data-s="${e.target.id}"]`); on && on.scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM ? 'auto' : 'smooth' }); } }), { rootMargin: '-45% 0px -50% 0px' });
  SECS.forEach(([id]) => { const s = document.getElementById(id); s && navIO.observe(s); });
  /* spotlight */
  document.addEventListener('pointermove', e => { const el = e.target.closest && e.target.closest('[data-spot]'); if (!el) return; const r = el.getBoundingClientRect(); el.style.setProperty('--x', e.clientX - r.left + 'px'); el.style.setProperty('--y', e.clientY - r.top + 'px'); });
  /* tickers */
  $$('[data-tick]').forEach(el => { const end = +el.dataset.tick; if (RM) return; const t0 = performance.now(), d = 1600; const step = t => { const p = Math.min((t - t0) / d, 1); el.textContent = nf.format(Math.round(end * (1 - Math.pow(2, -10 * p)))); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); });

  /* embedded in the data room: the room's header is used, and the room's theme is followed */
  const root = document.documentElement;
  const EMBED = /[?&]embed=1/.test(location.search) || window.self !== window.top;
  if (EMBED) root.classList.add('embed');
  const setTheme = t => { root.dataset.theme = t; $('#theme').innerHTML = ic(t === 'dark' ? 'sun' : 'moon'); $('meta[name=theme-color]').content = t === 'dark' ? '#0B0812' : '#FFFFFF'; try { localStorage.setItem('pihs-theme', t); } catch (e) { } };
  let saved = null; try { saved = localStorage.getItem('pihs-theme'); } catch (e) { }
  let pr = null; try { pr = window.parent !== window ? window.parent.document.documentElement : null; } catch (e) { pr = null; }
  const fromParent = () => { const t = pr && pr.dataset.theme; return t === 'dark' || t === 'light' ? t : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); };
  if (pr) { setTheme(fromParent()); new MutationObserver(() => setTheme(fromParent())).observe(pr, { attributes: true, attributeFilter: ['data-theme'] }); }
  else setTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('#theme').addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  /* ---------- hero particle network ---------- */
  (() => {
    const cv = $('#net'), cx = cv.getContext('2d'); let w, h, pts = [], run = false, mx = -999, my = -999;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const size = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, w * h / 14000)); pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, a: .15 + Math.random() * .5, c: Math.random() < .3 ? '36,211,198' : '200,180,246' })); };
    const draw = () => { cx.clearRect(0, 0, w, h);
      for (const p of pts) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = mx - p.x, dy = my - p.y, d = Math.hypot(dx, dy); if (d < 160) { p.x += dx * .002; p.y += dy * .002; } }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 120) { cx.strokeStyle = `rgba(200,180,246,${(1 - d / 120) * .16})`; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); } }
      for (const p of pts) { cx.fillStyle = `rgba(${p.c},${p.a})`; cx.beginPath(); cx.arc(p.x, p.y, 1.6, 0, 7); cx.fill(); }
      if (run && !RM) requestAnimationFrame(draw); };
    size(); new ResizeObserver(() => { size(); if (!run) draw(); }).observe(cv);
    cv.parentNode.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    new IntersectionObserver(([e]) => { const was = run; run = e.isIntersecting; if (run && !was) draw(); }).observe(cv);
    draw();
  })();

  /* ---------- sheet ---------- */
  const sheet = $('#sheet'), scrim = $('#scrim'); let lastFocus = null;
  const SRCS = e => (e.src || []).map(k => D.SRC[k]).filter(Boolean);
  const scaleTiles = e => { const ks = D.MK.filter(([k]) => e.m && e.m[k]);
    return `<div class="blk"><div class="k">${ic('layers')}Scale</div>${ks.length ? `<div class="stiles">${ks.map(([k, l, i]) => `<div><span>${ic(i)}${l}</span><b>${esc(e.m[k][0])}</b></div>`).join('')}</div>` : '<p class="fine">Scale figures are not published.</p>'}</div>`; };
  const openP = id => {
    const e = byId[id]; if (!e) return; const t = D.T[e.t]; lastFocus = document.activeElement;
    const fact = (k, v) => v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : '';
    sheet.innerHTML = `<div class="shd">${logo(e, 54)}<div><h3 id="sheetTitle">${esc(e.n)}</h3><span>${esc(e.city)}</span></div><button class="iconbtn x" id="sx" aria-label="Close">${ic('x')}</button></div>
      <div class="sbody"><div class="chips"><span class="tag" style="--c:${t.c}"><i></i>${t.k}</span>${e.v.map(v => `<span class="tag" style="--c:${D.V[v].c}"><i></i>${esc(D.V[v].k)}</span>`).join('')}</div>
      <div class="blk"><div class="k">${ic('info')}What it does</div><p>${esc(e.what)}</p></div>
      ${scaleTiles(e)}
      <dl class="facts">${fact('Scale', e.scale)}${fact('Revenue', e.rev)}${fact('Courses', e.courses)}${fact('Marketing', e.mkt)}${fact('Structure', e.struct)}</dl>
      ${e.threat ? `<div class="blk w"><div class="k">${ic('swords')}What it means for PIHS</div><p>${esc(e.threat)}</p></div>` : ''}
      ${e.lesson ? `<div class="blk g"><div class="k">${ic('spark')}The lesson</div><p>${esc(e.lesson)}</p></div>` : ''}
      ${e.p ? `<div class="pgrid"><div class="blk p"><div class="k">${ic('handshake')}How to partner</div><p>${esc(e.p.way)}</p></div>
        <div class="blk"><div class="k">${ic('trend')}Effect on PIHS</div><p>${esc(e.p.effect)}</p></div>
        <div class="blk w"><div class="k">${ic('alert')}Gap to close</div><p>${esc(e.p.gap)}</p></div>
        <div class="blk"><div class="k">${ic('shield')}Will it last</div><p>${esc(e.p.sustain)}</p></div>
        <div class="blk p"><div class="k">${ic('building')}Suggested structure</div><p>${esc(e.p.suggest)}</p></div>
        <div class="blk"><div class="k">${ic('target')}Fit with PIHS</div><div class="fit" aria-label="${e.p.fit} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= e.p.fit ? 'on' : ''}"></i>`).join('')}<span class="fine" style="margin-left:8px">${e.p.fit} of 5</span></div></div></div>` : ''}
      ${SRCS(e).length ? `<div class="slinks"><div class="k fine" style="font-weight:700;text-transform:uppercase;letter-spacing:.06em">Sources</div>${SRCS(e).map(([tt, u]) => u ? `<a href="${u}" target="_blank" rel="noopener">${ic('ext')}${esc(tt)}</a>` : `<span>${ic('file')}${esc(tt)}</span>`).join('')}</div>` : ''}</div>`;
    sheet.classList.add('on'); scrim.classList.add('on'); document.body.style.overflow = 'hidden';
    $('#sx').addEventListener('click', closeP); setTimeout(() => $('#sx').focus(), 50);
  };
  const closeP = () => { sheet.classList.remove('on'); scrim.classList.remove('on'); document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); };
  scrim.addEventListener('click', closeP);
  document.addEventListener('keydown', e => { if (!sheet.classList.contains('on')) return; if (e.key === 'Escape') closeP();
    if (e.key === 'Tab') { const f = $$('button,a[href],input', sheet); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
  document.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b && !b.classList.contains('pin')) { e.preventDefault(); openP(b.dataset.p); } });

  /* ---------- map ---------- */
  const proj = (lon, lat) => [(lon + 180) / 360 * 1000, (90 - lat) / 180 * 500];
  D.E.forEach(e => { [e.x, e.y] = proj(e.lon, e.lat); });
  const HUB = { x: proj(73.22, 33.58)[0], y: proj(73.22, 33.58)[1] };
  const VIEW = { all: [0, 18, 1000, 500], pk: [664, 146, 74, 37], gulf: [569, 146, 140, 70], eu: [434, 71, 160, 80], am: [112, 89, 220, 110], as: [580, 140, 440, 220] };
  const RHEX = { pk: '#7B5BBF', gulf: '#C49A1B', eu: '#2F7FD1', am: '#2BB7C4', as: '#D1567A', af: '#34303f' };
  const world = $('#world'), pins = $('#pins'), pop = $('#pop'), mapEl = $('#mapEl');
  $('.dots', world).innerHTML = Object.entries(W.regions).map(([k, d]) => `<path data-r="${k}" d="${d}"/>`).join('');
  let region = 'all', vb = [...VIEW.all], types = new Set(['C', 'P', 'B']), vert = '', mode = 'type', anim = 0, q = '';
  pins.innerHTML = `<div class="pin hub" title="PIHS, Islamabad"><img src="../assets/brand/pihs-seal-96.png" alt="PIHS"></div>` +
    D.E.map(e => `<div class="pin" data-pin="${e.id}" style="--rc:${D.T[e.t].c}" tabindex="0" role="button" aria-label="${esc(e.n)}, ${D.T[e.t].k}">${logo(e, 30)}<span class="pl">${esc(e.s)}</span></div>`).join('');
  const hubEl = $('.pin.hub', pins);
  const visible = () => D.E.filter(e => types.has(e.t) && (!vert || e.v.includes(vert)) && (region === 'all' || e.r === region));
  const holo = () => {
    const typed = region !== 'all' && mode === 'type'; mapEl.classList.toggle('typed', typed);
    $$('#mapMode button').forEach(b => b.classList.toggle('on', b.dataset.v === mode));
    if (!typed) { $('#holo').innerHTML = ''; return; }
    const vis = visible(), groups = Object.entries(D.T).map(([k, t]) => ({ k, t, es: vis.filter(e => e.t === k) })).filter(g => g.es.length);
    $('#holo').style.setProperty('--n', Math.max(groups.length, 1));
    $('#holo').innerHTML = groups.length ? groups.map((g, i) => `<div class="hcol" style="--c:${g.t.c};--i:${i}"><div class="hlogos">${g.es.map((e, k) => `<button class="hlogo" data-p="${e.id}" style="--k:${k}" title="${esc(e.n)}">${logo(e, 38)}<span class="hn">${esc(e.s)}</span></button>`).join('')}</div>
      <div class="hbeam" aria-hidden="true"></div><div class="hdisc" aria-hidden="true"></div><div class="hlab"><b>${esc(g.t.kp)}</b><span>${g.es.length}</span></div></div>`).join('') : `<div class="empty" style="grid-column:1/-1;align-self:center">Nothing matches these filters in this region.</div>`;
  };
  const place = () => {
    const Wd = mapEl.clientWidth, H = world.getBoundingClientRect().height || Wd / 2, A = H / Wd;
    const v = [vb[0], vb[1] + vb[3] / 2 - vb[2] * A / 2, vb[2], vb[2] * A]; world.setAttribute('viewBox', v.join(' '));
    const sx = Wd / v[2], sy = H / v[3];
    const vis = new Set(visible().map(e => e.id)), size = Wd < 600 ? 22 : 30, worldView = vb[2] > 700;
    const pts = D.E.map(e => ({ e, x: (e.x - v[0]) * sx, y: (e.y - v[1]) * sy }));
    const hx = (HUB.x - v[0]) * sx, hy = (HUB.y - v[1]) * sy;
    const groups = [], used = [{ x: hx, y: hy, r: 26 }], clustered = new Set();
    if (worldView) for (const q of pts) { if (!vis.has(q.e.id)) continue; const g = groups.find(g => Math.hypot(g.x - q.x, g.y - q.y) < (Wd < 600 ? 56 : 46)); if (g) g.items.push(q); else groups.push({ x: q.x, y: q.y, items: [q] }); }
    const cl = groups.filter(g => g.items.length >= 3);
    cl.forEach(g => { g.items.forEach(q => clustered.add(q.e.id)); g.x = g.items.reduce((a, q) => a + q.x, 0) / g.items.length; g.y = g.items.reduce((a, q) => a + q.y, 0) / g.items.length;
      if (Math.hypot(g.x - hx, g.y - hy) < 40) { g.x = hx + 4; g.y = hy + 40; } used.push({ x: g.x, y: g.y, r: 36 }); });
    /* Zoomed in, the players crowded around Islamabad stand on rings round PIHS, grouped by type. */
    const ringed = new Set();
    if (!worldView) {
      const near = pts.filter(q => vis.has(q.e.id) && Math.hypot(q.x - hx, q.y - hy) < Math.max(70, Wd * .11)).sort((a, b) => 'PCB'.indexOf(a.e.t) - 'PCB'.indexOf(b.e.t) || a.e.s.localeCompare(b.e.s));
      let i = 0, R = size * 2.2;
      while (i < near.length) { const cap = Math.max(6, Math.floor(2 * Math.PI * R / (size + 12))), n = Math.min(cap, near.length - i);
        for (let j = 0; j < n; j++, i++) { const a = -Math.PI / 2 + 2 * Math.PI * j / n + (R > size * 3 ? Math.PI / n : 0); const q = near[i]; q.dx = hx + R * Math.cos(a); q.dy = hy + R * Math.sin(a) * .92; ringed.add(q.e.id); used.push({ x: q.dx, y: q.dy }); }
        R += size + 14; }
    }
    for (const q of pts) { if (clustered.has(q.e.id) || ringed.has(q.e.id) || !vis.has(q.e.id)) continue;
      let k = 0, x = q.x, y = q.y; while (used.some(u => Math.hypot(u.x - x, u.y - y) < (u.r || size) + 4) && k < 160) { k++; const a = k * 2.4, rr = size * .62 * Math.sqrt(k); x = q.x + rr * Math.cos(a); y = q.y + rr * Math.sin(a); }
      used.push({ x, y }); q.dx = x; q.dy = y; }
    hubEl.style.left = hx + 'px'; hubEl.style.top = hy + 'px';
    for (const q of pts) { const el = pins.querySelector(`[data-pin="${q.e.id}"]`);
      if (clustered.has(q.e.id) || !vis.has(q.e.id)) { el.style.display = 'none'; continue; }
      const inView = q.dx > -20 && q.dx < Wd + 20 && q.dy > -20 && q.dy < H + 20; el.style.display = inView ? '' : 'none'; el.style.left = q.dx + 'px'; el.style.top = q.dy + 'px'; }
    let sp = $('.spokes', pins); if (!sp) { pins.insertAdjacentHTML('afterbegin', '<svg class="spokes" aria-hidden="true"></svg>'); sp = $('.spokes', pins); }
    sp.setAttribute('viewBox', `0 0 ${Wd} ${H}`);
    sp.innerHTML = pts.filter(q => ringed.has(q.e.id)).map(q => `<line x1="${hx}" y1="${hy}" x2="${q.dx}" y2="${q.dy}" stroke="${D.T[q.e.t].c}" stroke-opacity=".35" stroke-width="1"/>`).join('');
    let cw = $('.clusters', pins); if (!cw) { cw = document.createElement('div'); cw.className = 'clusters'; pins.appendChild(cw); }
    cw.innerHTML = cl.map(g => { const reg = Object.entries(g.items.reduce((a, q) => (a[q.e.r] = (a[q.e.r] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1])[0][0];
      return `<button class="cluster" data-reg="${reg}" style="left:${g.x}px;top:${g.y}px" aria-label="${g.items.length} players. Zoom in">${`<span class="stack">${g.items.slice(0, 3).map(q => logo(q.e, 24)).join('')}</span>`}${g.items.length}</button>`; }).join('');
    $$('.cluster', cw).forEach(b => b.addEventListener('click', () => zoom(b.dataset.reg)));
    const sw = vb[2] / 1000;
    $('.arcs', world).innerHTML = D.E.filter(e => e.t === 'P' && vis.has(e.id) && Math.hypot(e.x - HUB.x, e.y - HUB.y) > 3).map(e => { const mx = (e.x + HUB.x) / 2, my = Math.min(e.y, HUB.y) - Math.hypot(e.x - HUB.x, e.y - HUB.y) * .25;
      return `<path d="M${HUB.x} ${HUB.y}Q${mx} ${my} ${e.x} ${e.y}" stroke="#24D3C6" stroke-opacity=".45" stroke-width="${1.3 * sw}" style="stroke-dasharray:${3 * sw} ${6 * sw}"/>`; }).join('');
    $$('.dots path', world).forEach(p => { const r = p.dataset.r; p.setAttribute('stroke', region === 'all' ? (r === 'af' ? '#2a2537' : '#3a3350') : region === r ? (r === 'pk' ? '#4a3d73' : RHEX[r]) : '#231e31'); p.style.strokeWidth = (2.6 * sw) + 'px'; });
    mapEl.classList.toggle('lab', !worldView && Wd > 640 && ringed.size === 0);
  };
  const zoom = r => {
    region = r; $$('#regionSeg button').forEach(b => { b.classList.toggle('on', b.dataset.v === r); b.setAttribute('aria-selected', b.dataset.v === r); });
    mapEl.classList.toggle('z-pk', r === 'pk');
    const from = [...vb], to = VIEW[r], t0 = performance.now(), dur = RM ? 1 : 900; cancelAnimationFrame(anim);
    const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); vb = from.map((x, i) => x + (to[i] - x) * e); place(); if (p < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step); list(); holo();
  };
  const list = () => {
    const ql = q.trim().toLowerCase();
    const es = visible().filter(e => !ql || [e.n, e.s, e.city, e.courses, e.what].join(' ').toLowerCase().includes(ql));
    const order = { P: 0, C: 1, B: 2 };
    es.sort((a, b) => order[a.t] - order[b.t] || ((b.p?.fit || 0) - (a.p?.fit || 0)));
    $('#listTitle').textContent = `${es.length} ${es.length === 1 ? 'player' : 'players'}${region !== 'all' ? ' in ' + D.R.find(x => x.id === region).k : ''}`;
    $('#plist').hidden = view !== 'cards'; $('#stab').hidden = view !== 'scale';
    if (view === 'scale') { scaleTable(es); return; }
    $('#plist').innerHTML = es.length ? es.map((e, i) => `<button class="pcard" style="--i:${Math.min(i, 20)}" data-p="${e.id}"><div class="hd">${logo(e, 40)}<div><b>${esc(e.n)}</b><span>${esc(e.city)}</span></div></div><p>${esc(e.what)}</p>
      <div class="tags"><span class="tag" style="--c:${D.T[e.t].c}"><i></i>${D.T[e.t].k}</span>${e.p ? `<span class="tag">Fit ${e.p.fit} of 5</span>` : ''}${e.v.slice(0, 2).map(v => `<span class="tag" style="--c:${D.V[v].c}"><i></i>${esc(D.V[v].k)}</span>`).join('')}</div></button>`).join('') : `<div class="empty">No players match. Clear the search or filters.</div>`;
  };
  let view = 'cards', sortK = 'stu', sortD = -1;
  const SCOLS = [['stu', 'Students, learners or users'], ['rev', 'Revenue or price'], ['sites', 'Campuses and centres'], ['hosp', 'Hospitals'], ['prog', 'Programmes'], ['est', 'Founded']];
  const scaleTable = es => {
    const rows = [D.PIHS, ...es].map(e => ({ e, v: k => (e.m && e.m[k]) || null }));
    const head = rows.shift();
    rows.sort((a, b) => { const x = a.v(sortK), y = b.v(sortK); if (!x && !y) return 0; if (!x) return 1; if (!y) return -1; return (x[1] - y[1]) * sortD; });
    const cell = (r, k) => { const v = r.v(k); return `<td data-l="${SCOLS.find(c => c[0] === k)[1]}">${v ? esc(v[0]) : '<span class="np">Not published</span>'}</td>`; };
    const row = (r, cls) => `<tr class="${cls}"><th scope="row">${r.e.t === 'H' ? `<span class="logo" style="--s:30px"><img src="${'../assets/brand/pihs-seal-96.png'}" alt="" style="opacity:1;width:100%;height:100%"></span>` : logo(r.e, 30)}<span><b>${esc(r.e.n)}</b><small>${r.e.t === 'H' ? 'Reference: PIHS today' : esc(D.T[r.e.t].k)}</small></span></th>${SCOLS.map(([k]) => cell(r, k)).join('')}</tr>`;
    $('#stab').innerHTML = `<div class="tscroll"><table class="stbl"><thead><tr><th scope="col">Player</th>${SCOLS.map(([k, l]) => `<th scope="col"><button data-sort="${k}" aria-sort="${sortK === k ? (sortD < 0 ? 'descending' : 'ascending') : 'none'}">${l}${sortK === k ? ic('chev', sortD < 0 ? '' : 'up') : ''}</button></th>`).join('')}</tr></thead>
      <tbody>${row(head, 'ref')}${rows.map(r => row(r, r.e.id === head.e.id ? 'ref' : '')).join('')}</tbody></table></div><p class="fine dark">Figures as published by each player or reported in filings; revenue is ordered in US dollars. Blank cells are not published. Select a row for the full profile.</p>`;
    $$('#stab [data-sort]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.sort; if (sortK === k) sortD *= -1; else { sortK = k; sortD = -1; } list(); }));
    $$('#stab tbody tr:not(.ref)').forEach((tr, i) => { const id = rows[i].e.id; tr.tabIndex = 0; tr.addEventListener('click', () => openP(id)); tr.addEventListener('keydown', ev => { if (ev.key === 'Enter') openP(id); }); });
  };
  $$('#viewSeg button').forEach(b => b.addEventListener('click', () => { view = b.dataset.v; $$('#viewSeg button').forEach(x => x.classList.toggle('on', x === b)); list(); }));
  $$('#regionSeg button').forEach(b => b.addEventListener('click', () => zoom(b.dataset.v)));
  $$('#mapMode button').forEach(b => b.addEventListener('click', () => { mode = b.dataset.v; holo(); place(); }));
  $$('.chipf').forEach(b => b.addEventListener('click', () => { const k = b.dataset.type; if (types.has(k) && types.size > 1) types.delete(k); else types.add(k);
    $$('.chipf').forEach(x => { const on = types.has(x.dataset.type); x.classList.toggle('off', !on); x.setAttribute('aria-pressed', on); }); place(); list(); holo(); }));
  $('#vSel').addEventListener('change', e => { vert = e.target.value; place(); list(); holo(); });
  $('#q').addEventListener('input', e => { q = e.target.value; list(); });
  const showPop = el => { const e = byId[el.dataset.pin]; if (!e) return;
    pop.innerHTML = `<div class="hd">${logo(e, 40)}<div><b>${esc(e.n)}</b><span>${esc(D.T[e.t].k)} · ${esc(e.city)}</span></div></div><p>${esc(e.what)}</p><div class="hint">Select for the full profile</div>`;
    const mr = mapEl.getBoundingClientRect(), r = el.getBoundingClientRect(); let x = r.left - mr.left + r.width / 2 + 18, y = r.top - mr.top - 20;
    if (x + 300 > mr.width) x = r.left - mr.left - 308; y = Math.max(8, Math.min(y, mr.height - 170)); pop.style.left = Math.max(8, x) + 'px'; pop.style.top = y + 'px'; pop.classList.add('on'); };
  $$('[data-pin]', pins).forEach(el => {
    el.addEventListener('mouseenter', () => showPop(el)); el.addEventListener('focus', () => showPop(el));
    el.addEventListener('mouseleave', () => pop.classList.remove('on')); el.addEventListener('blur', () => pop.classList.remove('on'));
    el.addEventListener('click', () => { pop.classList.remove('on'); openP(el.dataset.pin); });
    el.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openP(el.dataset.pin); } });
  });
  new ResizeObserver(place).observe(mapEl);
  zoom('all');

  /* ---------- matrix ---------- */
  let preset = 'balanced', openLine = 'careers';
  const score = l => { const w = D.PRESETS[preset].w; return Math.round(l.s.reduce((a, s, i) => a + s * w[i], 0) / (5 * w.reduce((a, b) => a + b, 0)) * 100); };
  const renderMx = () => {
    $$('#preset button').forEach(b => b.classList.toggle('on', b.dataset.v === preset));
    const ls = [...D.LINES].sort((a, b) => score(b) - score(a));
    $('#mxrows').innerHTML = ls.map((l, i) => `<div class="mxrow ${l.id === openLine ? 'open' : ''}" data-l="${l.id}"><button class="mxh" aria-expanded="${l.id === openLine}"><span class="rk">${i + 1}</span><span><b>${esc(l.k)}</b><span class="fine">${esc(D.V[l.v].k)}</span><span class="meter"><i style="width:${score(l)}%"></i></span></span><span class="sc">${score(l)}</span>${ic('chev', 'cv')}</button>
      <div class="mxb"><div><div class="mxin"><p><b style="color:var(--ink)">${esc(l.t)}</b></p><p>${esc(l.why)}</p>
        <div class="crit">${D.CRIT.map((c, j) => `<div>${c}<div class="dots">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= l.s[j] ? 'on' : ''}"></i>`).join('')}</div></div>`).join('')}</div>
        <div class="whos">${l.who.map(id => byId[id]).filter(Boolean).map(e => `<button data-p="${e.id}">${logo(e, 24)}${esc(e.s)}</button>`).join('')}</div></div></div></div></div>`).join('');
    $$('.mxh').forEach(b => b.addEventListener('click', () => { const id = b.parentNode.dataset.l; openLine = openLine === id ? '' : id; $$('.mxrow').forEach(r => { const on = r.dataset.l === openLine; r.classList.toggle('open', on); $('.mxh', r).setAttribute('aria-expanded', on); }); }));
  };
  $$('#preset button').forEach(b => b.addEventListener('click', () => { preset = b.dataset.v; renderMx(); }));
  renderMx();
  $$('[data-line]').forEach(a => a.addEventListener('click', () => { openLine = a.dataset.line; renderMx(); }));

  /* ---------- calculator ---------- */
  let scen = 1; const vals = D.CALC.map(c => ({ n: c.n[1], fee: c.fee }));
  const crore = v => (v / 1e7).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const renderCalc = () => {
    $$('#scen button').forEach(b => b.classList.toggle('on', +b.dataset.v === scen));
    $('#cbody').innerHTML = D.CALC.map((c, i) => `<tr><td><b>${esc(c.k)}</b><span class="fs">${esc(c.feeSrc)}</span></td><td class="r"><input type="number" min="0" step="10" inputmode="numeric" data-i="${i}" data-f="n" value="${vals[i].n}" aria-label="${esc(c.k)} learners"></td><td class="r"><input type="number" min="0" step="1000" inputmode="numeric" data-i="${i}" data-f="fee" value="${vals[i].fee}" aria-label="${esc(c.k)} fee"></td><td class="r num" data-g="${i}"></td></tr>`).join('');
    $$('#cbody input').forEach(inp => inp.addEventListener('input', () => { vals[+inp.dataset.i][inp.dataset.f] = Math.max(0, +inp.value || 0); totals(); }));
    totals();
  };
  const totals = () => {
    let G = 0, L = 0; vals.forEach((v, i) => { const g = v.n * v.fee; G += g; L += v.n; $(`[data-g="${i}"]`).textContent = (g / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 }); });
    const sh = +$('#sh').value / 100, co = +$('#co').value / 100, C = G * (1 - sh - co);
    $('#shV').textContent = Math.round(sh * 100) + '%'; $('#coV').textContent = Math.round(co * 100) + '%';
    $('#tLearn').textContent = nf.format(L); $('#tGross').textContent = (G / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
    $('#oG').textContent = crore(G); $('#oC').textContent = crore(C); $('#oL').textContent = nf.format(L); $('#oM').textContent = (C / 12 / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  };
  $$('#scen button').forEach(b => b.addEventListener('click', () => { scen = +b.dataset.v; D.CALC.forEach((c, i) => { vals[i].n = c.n[scen]; }); renderCalc(); }));
  ['#sh', '#co'].forEach(s => $(s).addEventListener('input', totals));
  renderCalc();
})();
