/* Organogram builder: any structure, every box editable, reporting lines (solid, dotted, assistant, also reports to),
   responsibilities, posts and measures for each box, a library of positions, a roles document, undo, autosave, files and print. */
import { ICONS } from './icons.js?v=202611281450';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.circle || ''}</svg>`;
const paintIcons = (root = document) => root.querySelectorAll('[data-i]').forEach(e => { e.outerHTML = ic(e.dataset.i); });
paintIcons();

/* ---------------------------------------------------------------- reference data */
const PAL = [['Purple', '#452974'], ['Violet', '#7B5BBF'], ['Teal', '#0A7C93'], ['Blue', '#1D5FE0'], ['Green', '#1F7A4D'], ['Gold', '#B08900'], ['Orange', '#C47A12'], ['Red', '#B3402F'], ['Pink', '#B5367A'], ['Slate', '#475569']];
const CLS = { top: '#B08900', exec: '#452974', blk: '#1D5FE0', adm: '#0A7C93', acad: '#7B5BBF', side: '#C47A12' };
const TAGS = ['New', 'Renamed', 'Changed', 'Proposed', 'Vacant', 'Acting', 'Interim', 'Committee', 'Outsourced', 'Visiting'];
const TYPES = [['position', 'Post', 'user-round'], ['department', 'Department', 'building-2'], ['committee', 'Committee', 'users'], ['group', 'Label', 'square-dashed']];
const TPL = [['blank', 'Blank page', 'Start from one box', 'plus'], ['existing', 'Organogram (Old)', 'Administration and academic blocks', 'building-2'], ['wajid', 'Organogram (Wajid Sb Proposed)', 'For Board approval', 'badge-check'],
  ['dao', 'Organogram (DAO Proposed)', 'Heads, committees and teams', 'network'], ['current', 'Departments on the payroll', '26 November', 'history']];
const TITLES = { blank: 'New organogram', existing: 'Organogram (Old)', wajid: 'Organogram (Wajid Sb Proposed)', dao: 'Organogram (DAO Proposed)', current: 'Departments on the payroll, 26 November' };
const R = (...x) => x;
// position library: [category, icon, colour, [[title, icon, responsibilities, kind]]]
const LIB = [
  ['Governance', 'landmark', '#B08900', [
    ['Board of Directors', 'landmark', R('Approves policy, the budget and the organogram', 'Appoints and reviews the senior team', 'Approves spending outside the budget')],
    ['Chairman', 'crown', R('Chairs the Board', 'Represents the institute with regulators and partners')],
    ['Vice Chairman', 'crown', R("Chairs the Board in the Chairman's absence")],
    ['Board Secretary', 'file-text', R('Board papers, minutes and records', 'Statutory filings')],
    ['Finance Committee', 'wallet', R('Budget and monthly budget against actual', 'Payments outside the budget', 'The creditor register'), 'committee'],
    ['Academic Council', 'graduation-cap', R('Programmes, curricula and the academic calendar', 'Results and academic appointments'), 'committee'],
    ['Audit Committee', 'shield-check', R('Internal audit and controls', 'External audit'), 'committee'],
    ['Discipline and Appeals Committee', 'scale', R('Applies the Code of Conduct', 'Hears appeals'), 'committee'],
    ['Selection Board', 'user-check', R('Senior appointments and promotions'), 'committee'],
    ['Advisory Board', 'users', R('Outside advice on strategy and programmes'), 'committee']]],
  ['Executive', 'briefcase', '#452974', [
    ['Chief Executive Officer', 'briefcase', R('Runs the institute within the approved budget', 'Leads the heads of department', 'Reports to the Board monthly')],
    ['CEO Office', 'briefcase', R('Supports the Chief Executive Officer'), 'department'],
    ['Managing Director', 'briefcase', R('Day-to-day management of the institute')],
    ['Rector', 'school', R('Academic and administrative head of the university')],
    ['Vice Chancellor', 'school', R('Heads academics and administration', 'Chairs the academic council')],
    ['Pro Vice Chancellor', 'school', R('Supports the Vice Chancellor on academics')],
    ['VC or Campus Director', 'school', R('Heads all academic departments', 'Accreditation and affiliation')],
    ['Principal', 'school', R('Leads teaching and the academic staff')],
    ['Vice Principal', 'school', R('Supports the Principal')],
    ['Chief Operating Officer', 'settings-2', R('Operations across departments')],
    ['Chief Financial Officer', 'banknote', R('Finance, budget and reporting', 'Bank and payment controls')],
    ['Management Committee', 'users', R('Heads meet weekly', 'Reports to the Board monthly'), 'committee'],
    ['Executive Assistant', 'user-round', R('Diary, correspondence and follow-up')]]],
  ['Academic posts', 'graduation-cap', '#7B5BBF', [
    ['Dean', 'graduation-cap', R('Leads the faculty and the heads of department', 'Academic calendar and timetables')],
    ['Director Academics', 'graduation-cap', R('Programmes, curricula and teaching quality')],
    ['Director Nursing', 'heart-pulse', R('Nursing programmes and clinical placements', 'PNC requirements')],
    ['Dean Nursing', 'heart-pulse', R('Leads nursing and midwifery')],
    ['Head of Department', 'graduation-cap', R("Leads the department's teaching and faculty", 'Timetable, attendance and results')],
    ['Professor', 'graduation-cap', R('Teaching, research and supervision')], ['Associate Professor', 'graduation-cap', R('Teaching and research')],
    ['Assistant Professor', 'graduation-cap', R('Teaching and student supervision')], ['Senior Lecturer', 'graduation-cap', R('Teaching')], ['Lecturer', 'graduation-cap', R('Teaching')],
    ['Demonstrator', 'flask-conical', R('Lab and practical sessions')], ['Clinical Instructor', 'stethoscope', R('Clinical teaching and supervision')],
    ['Programme Coordinator', 'clipboard-list', R('Timetables, records and student follow-up')], ['Visiting Faculty', 'user-round', R('Teaching by contract')],
    ['Teaching Assistant', 'user-round', R('Supports teaching')], ['Trainee Intern', 'user-round', R('Supervised training')],
    ['Director Research', 'microscope', R('Research, grants and publications')], ['QEC Director', 'badge-check', R('Quality enhancement and self-assessment')],
    ['Librarian', 'library', R('Library services and records')], ['Lab Incharge', 'flask-conical', R('Labs, equipment and safety')], ['Lab Technician', 'flask-conical', R('Lab preparation and upkeep')]]],
  ['Departments', 'layers', '#7B5BBF', [
    ['Department of Nursing and Midwifery', 'heart-pulse', R('BSN, Post-RN and midwifery programmes'), 'department'],
    ['Department of Rehabilitation Sciences', 'activity', R('DPT and rehabilitation programmes'), 'department'],
    ['Department of Allied Health Sciences', 'microscope', R('Allied health programmes and labs'), 'department'],
    ['Department of Public Health', 'shield-check', R('Public health programmes and community work'), 'department'],
    ['Department of Pharmacy', 'pill', R('Pharm-D programme'), 'department'], ['Department of FSc / MTG', 'flask-conical', R('FSc and MTG classes'), 'department'],
    ['Medical Lab Technology', 'microscope', R('MLT programme and labs'), 'department'], ['Lab and Library', 'library', R('Labs and the library'), 'department'],
    ['Administration Department', 'building-2', R('Campus operations'), 'department'], ['Accounts Department', 'banknote', R('Accounts and payments'), 'department'],
    ['HR Department', 'users', R('People and payroll inputs'), 'department'], ['IT Department', 'monitor', R('Systems and support'), 'department'],
    ['Examinations Department', 'clipboard-check', R('Examinations and results'), 'department'], ['Admissions Department', 'user-plus', R('Admissions'), 'department'],
    ['Student Affairs Department', 'heart', R('Student welfare'), 'department'], ['Marketing Department', 'megaphone', R('Marketing and outreach'), 'department']]],
  ['Administration', 'building-2', '#0A7C93', [
    ['Registrar', 'clipboard-list', R('Heads the administrative departments', 'Student records, registration and enrolment', 'Policies, notices and committee minutes')],
    ['Deputy Registrar', 'clipboard-list', R('Supports the Registrar')], ['Assistant Registrar', 'clipboard-list', R('Records and correspondence')],
    ['Director Admin', 'building-2', R('Campus operations, security, transport and maintenance')], ['Administration Manager', 'building-2', R('Daily administration')],
    ['Admin Officer', 'shield-check', R('Supervisors, duty rosters and logs')], ['Procurement Officer', 'clipboard-list', R('Quotations, purchase orders and vendors')],
    ['Store Keeper', 'folder', R('Stores, issues and stock records')], ['Maintenance Officer', 'zap', R('Repairs and preventive maintenance')],
    ['Electrician', 'zap', R()], ['Plumber', 'zap', R()], ['Security Supervisor', 'shield-check', R('Guards, gates and the night log')], ['Security Guard', 'shield-check', R()],
    ['Transport Supervisor', 'bus', R('Vehicles and drivers')], ['Driver', 'bus', R()], ['Hostel Warden', 'building-2', R('Hostel rules, rooms and welfare')],
    ['Receptionist', 'phone', R('Visitors and calls')], ['Office Assistant', 'user-round', R()], ['Computer Operator', 'monitor', R()], ['Office Boy', 'user-round', R()], ['Janitorial Supervisor', 'user-round', R('Cleaning rosters')]]],
  ['Finance', 'banknote', '#1F7A4D', [
    ['Head of Finance', 'banknote', R('Budget, accounts and reporting', 'Two-signature payments')], ['Finance Manager', 'banknote', R('Ledgers, reconciliations and the monthly close')],
    ['Accounts Officer', 'banknote', R('Vouchers and entries')], ['Accountant', 'calculator', R('Books and reconciliations')], ['Cashier', 'wallet', R('Petty cash')],
    ['Fee Officer', 'wallet', R('Fee vouchers and collections through the bank')], ['Internal Auditor', 'shield-check', R('Checks controls and payments')], ['Senior Clerk', 'file-text', R()], ['Junior Clerk', 'file-text', R()]]],
  ['Examinations', 'clipboard-check', '#1D5FE0', [
    ['Controller of Examinations', 'clipboard-check', R('Examination schedules, papers and conduct', 'Results and transcripts')], ['Deputy Controller', 'clipboard-check', R()],
    ['Examination Officer', 'clipboard-check', R()], ['Compliance Unit', 'shield-check', R('University and council compliance'), 'department'],
    ['Enrolment Unit', 'users', R('Registration with the university'), 'department'], ['Records Officer', 'folder', R()]]],
  ['People and HR', 'users', '#C47A12', [
    ['HR Manager', 'users', R('Hiring, contracts and HR policy')], ['HR Officer', 'users', R('Attendance, leave and records')], ['HR Assistant', 'user-round', R()],
    ['Payroll Officer', 'wallet', R('Payroll inputs and slips')], ['Training Officer', 'graduation-cap', R('Inductions and training')]]],
  ['Admissions and marketing', 'megaphone', '#B3402F', [
    ['Director Admissions', 'user-plus', R('Admissions plan, merit lists and the CRM')], ['Admissions Manager', 'user-plus', R('Enquiries and applications')], ['Admission Officer', 'user-plus', R()],
    ['Admission Assistant', 'user-round', R()], ['Head of Marketing', 'megaphone', R('Marketing plan and budget', 'Campaigns and reporting')],
    ['Digital Marketing Lead', 'smartphone', R('Social media, ads and the website')], ['Content Creator', 'camera', R('Photos, reels and posts')], ['Video Editor', 'video', R()],
    ['Graphic Designer', 'image', R()], ['Ads Executive', 'target', R('Paid campaigns and leads')], ['Outreach Officer', 'school', R('Schools, colleges and events')],
    ['Ambassador Coordinator', 'id-card', R('Ambassadors, referral codes and payouts')], ['Call Centre Agent', 'phone', R('Calls and follow-up')]]],
  ['Student affairs', 'heart', '#B5367A', [
    ['Director Student Affairs', 'heart', R('Student welfare and discipline cases')], ['Student Affairs Manager', 'heart', R('Complaints and student support')],
    ['Counsellor', 'message-circle', R('Counselling')], ['Career and Placement Officer', 'briefcase', R('Placements and jobs')], ['Sports Officer', 'award', R()], ['Societies Coordinator', 'users', R()]]],
  ['IT and systems', 'monitor', '#475569', [
    ['IT Manager', 'monitor', R('Systems, network and access')], ['Systems Administrator', 'settings-2', R()], ['Network Administrator', 'globe', R()], ['Software Developer', 'monitor', R()],
    ['LMS Administrator', 'graduation-cap', R('LMS courses and users')], ['IT Technician', 'monitor', R('Devices and support')], ['Data Officer', 'chart-column', R('Reports and data')]]],
  ['Clinical and quality', 'stethoscope', '#1F7A4D', [
    ['Clinical Affairs Head', 'stethoscope', R('Clinical placements and hospital liaison')], ['Clinical Coordinator', 'stethoscope', R('Rotations and supervision')],
    ['Hospital Liaison Officer', 'handshake', R()], ['Nursing Supervisor', 'heart-pulse', R()], ['QA Manager', 'badge-check', R('Quality reviews')],
    ['Compliance Officer', 'shield-check', R('Regulatory compliance')], ['Legal Advisor', 'scale', R('Contracts and legal matters')]]],
  ['Shapes', 'square-dashed', '#475569', [
    ['Label', 'square-dashed', R(), 'group'], ['Department box', 'building-2', R(), 'department'], ['Committee', 'users', R(), 'committee'],
    ['Vacant post', 'user-x', R(), 'vacant'], ['Assistant', 'user-round', R(), 'asst'], ['Blank box', 'user-round', R()]]],
];

let ORGS = {}, doc = null, sel = null, hist = [], hi = -1, view = { x: 40, y: 50, z: 1 }, LAY = {}, mode = 'chart', clip = null;
const OPEN = new Set((() => { try { return JSON.parse(localStorage.getItem('pihs-org-open')) || ['post', 'resp', 'rep']; } catch { return ['post', 'resp', 'rep']; } })());
const ser = (d, sp) => JSON.stringify(d, (k, v) => k[0] === '_' ? undefined : v, sp);
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch {} } };
const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------------------------------------------------------------- model */
const base = () => ({ id: uid(), t: 'New box', person: '', grade: '', note: '', resp: [], kpi: [], posts: [], i: 'user-round', color: '#452974', tag: '', head: '', vac: '', vacant: false,
  line: 'solid', kind: 'node', type: 'position', also: [], layout: 'auto', fold: false, ch: [] });
const norm = n => { const b = base(); for (const k in b) if (n[k] === undefined) n[k] = k === 'id' ? uid() : b[k]; n.ch.forEach(norm); return n; };
const fromTpl = n => ({ ...base(), t: n.t || 'New box', note: n.note || '', posts: [...(n.posts || [])], resp: [...(n.resp || [])], kpi: [...(n.kpi || [])], i: n.i || 'user-round', color: CLS[n.c] || '#452974',
  tag: n.tag || '', line: n.c === 'side' ? 'dotted' : 'solid', type: n.type || 'position', ch: (n.ch || []).map(fromTpl) });
function newDoc(k) {
  const top = { id: 'top', virt: true, t: '', ch: [] };
  if (k === 'blank' || !ORGS[k]) top.ch.push({ ...base(), t: 'Board of Directors', i: 'landmark', color: '#B08900', resp: ['Approves policy, the budget and the organogram'] });
  else top.ch.push(fromTpl(ORGS[k].tree));
  return { v: 2, key: k, title: TITLES[k] || 'Organogram', sub: 'Prime Institute of Health Sciences', root: top, people: [],
    set: { dir: 'v', compact: true, show: { people: true, posts: false, resp: false, kpi: false, grade: true }, nw: 210, gx: 22, gy: 48, page: 'A4', orient: 'landscape' } };
}
function migrate(d) {
  if (!d.root.virt) d.root = { id: 'top', virt: true, t: '', ch: [d.root] };
  d.root.ch.forEach(norm); d.v = 2; d.people = d.people || [];
  d.set.show = d.set.show || { people: true, posts: d.set.posts !== false, resp: false, kpi: false, grade: true };
  return d;
}
const walk = (n, f, p = null, d = 0) => { f(n, p, d); n.ch.forEach(c => walk(c, f, n, d + 1)); };
const find = id => { let r = null; walk(doc.root, (n, p) => { if (n.id === id) r = { n, p }; }); return r; };
const isDesc = (a, b) => { let r = false; walk(a, n => { if (n.id === b.id) r = true; }); return r; };
const clone = n => ({ ...JSON.parse(ser(n)), id: uid(), also: [], ch: n.ch.map(clone) });
const countAll = n => { let c = 0; walk(n, () => c++); return c; };
const real = () => { const a = []; walk(doc.root, (n, p, d) => { if (!n.virt) a.push({ n, p, d: d - 1 }); }); return a; };

/* ---------------------------------------------------------------- history and saving */
function commit(msg) {
  const s = ser(doc);
  if (hist[hi] !== s) { hist = hist.slice(0, hi + 1); hist.push(s); if (hist.length > 150) hist.shift(); hi = hist.length - 1; }
  store.set('pihs-org2:' + doc.key, s); store.set('pihs-org-last', JSON.stringify(doc.key));
  $('#undo').disabled = hi <= 0; $('#redo').disabled = hi >= hist.length - 1;
  if (msg) toast(msg);
}
function jump(d) { const j = hi + d; if (j < 0 || j >= hist.length) return; hi = j; doc = JSON.parse(hist[hi]); store.set('pihs-org2:' + doc.key, hist[hi]);
  $('#undo').disabled = hi <= 0; $('#redo').disabled = hi >= hist.length - 1; if (sel && !find(sel)) sel = null; render(); }
let tt; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 1900); }

/* ---------------------------------------------------------------- layout */
const kidsOf = n => n.fold ? [] : n.ch;
function modeOf(n) {
  const k = kidsOf(n).filter(c => c.kind !== 'asst' || doc.set.dir === 'h');
  if (!k.length) return 'none';
  if (n.virt || doc.set.dir === 'h') return 'row';
  if (n.layout !== 'auto') return n.layout;
  if (!doc.set.compact) return 'row';
  const leaves = k.filter(c => !kidsOf(c).length);
  return leaves.length === k.length && k.length >= 2 ? 'stack' : leaves.length >= 3 ? 'mixed' : 'row';
}
function layout() {
  const V = doc.set.dir === 'v', GX = doc.set.gx, GY = doc.set.gy, IND = 30, GS = 10;
  const sz = n => { if (n.virt) return { w: 0, h: 0 }; const e = document.querySelector(`.nd[data-id="${n.id}"]`); return { w: e.offsetWidth, h: e.offsetHeight }; };
  const B = s => V ? s.w : s.h, D = s => V ? s.h : s.w;
  const size = n => {
    const s = sz(n), m = modeOf(n), kids = kidsOf(n).filter(c => c.kind !== 'asst' || !V), as = V ? kidsOf(n).filter(c => c.kind === 'asst') : [];
    kids.forEach(size); as.forEach(size);
    n._s = s; n._m = m; n._as = as; n._k = kids;
    let asD = 0, asB = 0;
    if (as.length) { const col = side => as.filter((_, i) => i % 2 === side);
      asD = Math.max(...[0, 1].map(sd => col(sd).reduce((a, c) => a + c._s.h + 8, 0))); asB = 2 * (18 + Math.max(...as.map(c => c._s.w))); }
    const gx = n.virt ? GX * 4 : GX;
    const top = n.virt ? 0 : D(s) + (as.length ? GY * .5 + asD + GY * .5 : GY);
    if (m === 'row') { const sb = kids.reduce((a, c) => a + c._sb, 0) + gx * (kids.length - 1);
      n._gx = gx; n._kb = sb; n._sb = Math.max(B(s), sb, asB); n._top = top; n._sd = top + Math.max(...kids.map(c => c._sd)); }
    else if (m === 'mixed') { const row = kids.filter(c => kidsOf(c).length), lv = kids.filter(c => !kidsOf(c).length);
      let d = 0; lv.forEach(c => { c._off = d; d += c._sd + GS; });
      const colB = IND + Math.max(...lv.map(c => c._sb)), rb = row.reduce((a, c) => a + c._sb, 0) + GX * row.length;
      n._row = row; n._lv = lv; n._kb = rb + colB; n._sb = Math.max(B(s), n._kb, asB); n._top = top; n._sd = top + Math.max(d - GS, ...row.map(c => c._sd)); }
    else if (m === 'stack') { let d = as.length ? top : D(s) + GY * .45; n._top = d;
      kids.forEach(c => { c._off = d; d += c._sd + GS; }); n._sb = Math.max(B(s), IND + Math.max(...kids.map(c => c._sb)), asB); n._sd = d - GS; }
    else { n._sb = Math.max(B(s), asB); n._sd = D(s) + (as.length ? GY * .5 + asD : 0); }
  };
  const P = {};
  const place = (n, b0, d0) => {
    const s = n._s, m = n._m;
    const nb = m === 'stack' && !n._as.length ? b0 : b0 + (n._sb - B(s)) / 2;
    if (!n.virt) P[n.id] = V ? { x: nb, y: d0, w: s.w, h: s.h } : { x: d0, y: nb, w: s.w, h: s.h };
    if (n._as.length) { const cx = nb + B(s) / 2; let dl = d0 + D(s) + GY * .5, dr = dl;
      n._as.forEach((c, i) => { const right = i % 2 === 0; const x = right ? cx + 18 : cx - 18 - c._s.w; place(c, x - (c._sb - c._s.w) / 2, right ? dr : dl); if (right) dr += c._s.h + 8; else dl += c._s.h + 8; }); }
    if (m === 'row') { let cb = b0 + (n._sb - n._kb) / 2; n._k.forEach(c => { place(c, cb, d0 + n._top); cb += c._sb + n._gx; }); }
    else if (m === 'stack') n._k.forEach(c => place(c, nb + IND, d0 + c._off));
    else if (m === 'mixed') { let cb = b0 + (n._sb - n._kb) / 2; n._row.forEach(c => { place(c, cb, d0 + n._top); cb += c._sb + GX; }); n._colX = cb;
      n._lv.forEach(c => place(c, cb + IND, d0 + n._top + c._off)); }
  };
  size(doc.root); place(doc.root, 0, 0);
  LAY = P;
  const L = [], cls = c => c.line === 'dotted' ? 'dot' : '';
  walk(doc.root, n => {
    if (n.virt || !P[n.id] || !n._m) return;
    const p = P[n.id];
    (n._as || []).forEach(c => { const q = P[c.id], cx = p.x + p.w / 2, y = q.y + Math.min(22, q.h / 2), ex = q.x + q.w / 2 > cx ? q.x : q.x + q.w;
      L.push([`M${cx} ${p.y + p.h}V${y}H${ex}`, 'asst ' + cls(c)]); });
    if (n._m === 'row') n._k.forEach(c => { const q = P[c.id];
      if (V) { const cx = p.x + p.w / 2, my = q.y - GY / 2, qx = q.x + q.w / 2, r = Math.min(8, Math.abs(qx - cx) / 2);
        L.push([Math.abs(qx - cx) < 1 ? `M${cx} ${p.y + p.h}V${q.y}` : `M${cx} ${p.y + p.h}V${my - r}Q${cx} ${my} ${cx + Math.sign(qx - cx) * r} ${my}H${qx - Math.sign(qx - cx) * r}Q${qx} ${my} ${qx} ${my + r}V${q.y}`, cls(c)]); }
      else { const cy = p.y + p.h / 2, mx = q.x - GY / 2, qy = q.y + q.h / 2, r = Math.min(8, Math.abs(qy - cy) / 2);
        L.push([Math.abs(qy - cy) < 1 ? `M${p.x + p.w} ${cy}H${q.x}` : `M${p.x + p.w} ${cy}H${mx - r}Q${mx} ${cy} ${mx} ${cy + Math.sign(qy - cy) * r}V${qy - Math.sign(qy - cy) * r}Q${mx} ${qy} ${mx + r} ${qy}H${q.x}`, cls(c)]); } });
    if (n._m === 'mixed') { const cx = p.x + p.w / 2, my = p.y + p.h + (n._top - p.h) / 2, sx = n._colX + 16;
      n._row.forEach(c => { const q = P[c.id], qx = q.x + q.w / 2; L.push([`M${cx} ${p.y + p.h}V${my}H${qx}V${q.y}`, cls(c)]); });
      n._lv.forEach(c => { const q = P[c.id], y = q.y + Math.min(22, q.h / 2); L.push([`M${cx} ${p.y + p.h}V${my}H${sx - 6}Q${sx} ${my} ${sx} ${my + 6}V${y - 6}Q${sx} ${y} ${sx + 6} ${y}H${q.x}`, cls(c)]); }); }
    if (n._m === 'stack') n._k.forEach(c => { const q = P[c.id], sx = p.x + 16, y = q.y + Math.min(22, q.h / 2);
      L.push([`M${sx} ${p.y + p.h}V${y - 6}Q${sx} ${y} ${sx + 6} ${y}H${q.x}`, cls(c)]); });
  });
  // also reports to: a dashed curve from each further manager to the box
  walk(doc.root, n => (n.also || []).forEach(mid => { const a = P[mid], b = P[n.id]; if (!a || !b) return;
    const x1 = a.x + a.w / 2, y1 = a.y + a.h, x2 = b.x + b.w / 2, y2 = b.y, dy = Math.max(40, Math.abs(y2 - y1) / 2);
    L.push([V ? `M${x1} ${y1}C${x1} ${y1 + dy} ${x2} ${y2 - dy} ${x2} ${y2}` : `M${a.x + a.w} ${a.y + a.h / 2}C${a.x + a.w + 60} ${a.y + a.h / 2} ${b.x - 60} ${b.y + b.h / 2} ${b.x} ${b.y + b.h / 2}`, 'also']); }));
  let W = 0, H = 0; Object.values(P).forEach(r => { W = Math.max(W, r.x + r.w); H = Math.max(H, r.y + r.h); });
  return { P, L, W: W + 24, H: H + 24 };
}

/* ---------------------------------------------------------------- render */
const tagCls = t => /vacant/i.test(t) ? 'r' : /renamed|changed|acting|interim/i.test(t) ? 'w' : '';
function nodeHTML(n, top) {
  const S = doc.set.show, folded = n.ch.length && n.fold ? `<span class="fold">+${countAll(n) - 1}</span>` : '';
  const chips = [!S.resp && n.resp.length ? `<span class="chip dut" title="${n.resp.length} responsibilities">${ic('list-checks', 'xs')}${n.resp.length}</span>` : '', n.tag ? `<span class="chip tag ${tagCls(n.tag)}">${esc(n.tag)}</span>` : '', n.head ? `<span class="chip">${esc(n.head)} staff</span>` : '', n.vac ? `<span class="chip vac">${esc(n.vac)} open</span>` : ''].join('');
  const list = (arr, cls, lbl) => arr.length ? `${lbl ? `<span class="lbl">${lbl}</span>` : ''}<ul class="${cls}">${arr.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : '';
  const who = n.vacant ? `<span class="pr vac">${ic('user-x', 'xs')}Vacant</span>` : S.people && n.person ? `<span class="pr">${ic('user-round', 'xs')}${esc(n.person)}</span>` : '';
  return `<div class="nd t-${n.type}${n.vacant ? ' vac' : ''}${top ? ' rootn' : ''}${doc.set.dir === 'h' ? ' h' : ''}${n.id === sel ? ' sel' : ''}" data-id="${n.id}" style="--c:${n.color}" tabindex="0" role="button" aria-label="${esc(n.t)}">
    ${n.type === 'group' ? '' : `<span class="ndi">${ic(n.i, 's')}</span>`}<div class="ndb"><b>${esc(n.t)}</b>${who}${S.grade && n.grade ? `<span class="gr">${esc(n.grade)}</span>` : ''}${n.note ? `<small>${esc(n.note)}</small>` : ''}
    ${S.resp ? list(n.resp, 'rs', 'Responsibilities') : ''}${S.posts ? list(n.posts, 'ps', S.resp ? 'Posts' : '') : ''}${S.kpi ? list(n.kpi, 'kp', 'Measured by') : ''}${chips ? `<div class="chips">${chips}</div>` : ''}</div>${folded}</div>`;
}
function render() {
  const box = $('#nodes'), st = $('#st');
  st.style.setProperty('--nw', doc.set.nw + 'px');
  let h = ''; const vis = (n, top) => { if (!n.virt) h += nodeHTML(n, top); kidsOf(n).forEach(c => vis(c, n.virt)); }; vis(doc.root, false);
  box.innerHTML = h;
  const { P, L, W, H } = layout();
  box.querySelectorAll('.nd').forEach(e => { const r = P[e.dataset.id]; e.style.transform = `translate(${r.x}px,${r.y}px)`; });
  $('#ln').setAttribute('width', W); $('#ln').setAttribute('height', H);
  $('#ln').innerHTML = L.map(([d, c]) => `<path class="ln ${c}" d="${d}"/>`).join('');
  st.style.width = W + 'px'; st.style.height = H + 'px'; st._W = W; st._H = H;
  $('#empty').hidden = !!doc.root.ch.length;
  applyView(); outline(); if (!quiet) inspector(); topbar(); if (mode === 'roles') roles();
  if (!$('#paneU').hidden) people();
}
let quiet = false, qr; function quietRender() { cancelAnimationFrame(qr); qr = requestAnimationFrame(() => { quiet = true; render(); quiet = false; }); }
function topbar() {
  $('#ttl').textContent = doc.title; document.title = `${doc.title} · Organogram builder`;
  $('#dirv').setAttribute('aria-pressed', String(doc.set.dir === 'v')); $('#dirh').setAttribute('aria-pressed', String(doc.set.dir === 'h'));
  const S = doc.set.show;
  $('#showm').innerHTML = `<h6>Show in each box</h6>` + [['people', 'Who holds the post', 'user-round'], ['grade', 'Grade or level', 'hash'], ['resp', 'Responsibilities', 'list-checks'], ['posts', 'Posts under it', 'users'], ['kpi', 'How it is measured', 'target']]
    .map(([k, l, i]) => `<label>${ic(i)}<span>${l}</span><input type="checkbox" data-show="${k}" ${S[k] ? 'checked' : ''}></label>`).join('');
  $$('[data-show]').forEach(c => c.onchange = () => { doc.set.show[c.dataset.show] = c.checked; commit(); render(); });
}
function applyView() { $('#st').style.transform = `translate(${view.x}px,${view.y}px) scale(${view.z})`; $('#zl').textContent = Math.round(view.z * 100) + '%'; quick(); }
function fit() { const cv = $('#cv'), st = $('#st'); if (!st._W) return; const z = Math.min(1.1, (cv.clientWidth - 60) / st._W, (cv.clientHeight - 110) / st._H);
  view.z = Math.max(.12, z); view.x = (cv.clientWidth - st._W * view.z) / 2; view.y = Math.max(46, (cv.clientHeight - st._H * view.z) / 2 - 10); applyView(); }
function centerOn(id) { const r = LAY[id], cv = $('#cv'); if (!r) return; view.x = cv.clientWidth / 2 - (r.x + r.w / 2) * view.z; view.y = cv.clientHeight / 3 - r.y * view.z; applyView(); }
function quick() {
  const q = $('#qa'), r = sel && LAY[sel];
  if (!r || mode !== 'chart') { q.hidden = true; return; }
  q.hidden = false; q.style.left = (view.x + (r.x + r.w / 2) * view.z) + 'px'; q.style.top = (view.y + (r.y + r.h) * view.z + 10) + 'px';
}

/* ---------------------------------------------------------------- outline */
function outline() {
  const q = $('#q').value.trim().toLowerCase(); let hits = 0, total = 0;
  const m = n => q && [n.t, n.person, n.note, n.grade, ...n.posts, ...n.resp].join(' ').toLowerCase().includes(q);
  const li = n => { total++; const hit = m(n); if (hit) hits++;
    return `<li><button data-id="${n.id}" class="${n.id === sel ? 'sel' : ''} ${hit ? 'hit' : ''}" style="--c:${n.color}"><i></i><span>${esc(n.t)}${n.person ? ` <small>· ${esc(n.person)}</small>` : ''}</span>${n.ch.length ? `<em>${n.ch.length}</em>` : ''}</button>${n.ch.length ? `<ul>${n.ch.map(li).join('')}</ul>` : ''}</li>`; };
  $('#ol').innerHTML = doc.root.ch.map(li).join('');
  $('#cnt').textContent = q ? `${hits} found` : `${total} boxes`;
  $$('.nd').forEach(e => { const r = find(e.dataset.id); e.classList.toggle('hit', !!(r && m(r.n))); });
}

/* ---------------------------------------------------------------- position library */
const KIND = { department: 'Dept', committee: 'Committee', group: 'Label', vacant: 'Vacant', asst: 'Assistant' };
function library() {
  const q = $('#pq').value.trim().toLowerCase();
  $('#lib').innerHTML = LIB.map(([cat, ci, col, items], k) => { const f = items.filter(x => !q || x[0].toLowerCase().includes(q) || cat.toLowerCase().includes(q));
    return f.length ? `<h5 style="--c:${col}"><i>${ic(ci, 'xs')}</i>${esc(cat)}<em>${f.length}</em></h5>` +
      f.map(x => `<button class="it" data-lib="${k}|${items.indexOf(x)}" style="--c:${col}">${ic(x[1], 's')}<span>${esc(x[0])}</span>${KIND[x[3]] ? `<small>${KIND[x[3]]}</small>` : ''}</button>`).join('') : ''; }).join('');
}
function fromLib(ref) {
  const [k, j] = ref.split('|').map(Number), [, , col, items] = LIB[k], [t, i, resp, ty] = items[j];
  const n = { ...base(), t, i, color: col, resp: [...resp] };
  if (ty === 'vacant') n.vacant = true; else if (ty === 'asst') { n.kind = 'asst'; n.line = 'dotted'; } else if (ty) n.type = ty;
  if (n.type === 'committee') n.line = 'dotted';
  return n;
}
function addNode(n, parentId) {
  const p = parentId ? find(parentId) : null, target = p ? p.n : doc.root;
  if (n.kind === 'asst' && target.virt) n.kind = 'node';
  target.fold = false; target.ch.push(n); sel = n.id; commit(`${n.t} added`); render(); if (mode === 'chart') centerOn(n.id);
}

/* ---------------------------------------------------------------- roles document */
function roles() {
  const all = real(), nm = id => find(id)?.n.t || '';
  const S = (t, arr, cls, icn) => `<div class="${cls}"><h6>${ic(icn, 'xs')}${t}</h6>${arr.length ? `<ul>${arr.map(x => `<li>${ic('check', 'xs')}<span>${esc(x)}</span></li>`).join('')}</ul>` : `<p class="no">None listed yet</p>`}</div>`;
  const stats = [[all.length, 'Boxes'], [all.filter(x => x.n.type === 'department').length, 'Departments'], [all.filter(x => x.n.type === 'committee').length, 'Committees'],
    [all.filter(x => x.n.vacant).length, 'Vacant posts'], [all.filter(x => x.n.resp.length).length, 'With responsibilities']];
  let h = `<div class="rdoc"><div class="rhead"><img src="assets/brand/pihs-seal-96.png" alt=""><div><h1>${esc(doc.title)}: roles and responsibilities</h1><p>${esc(doc.sub)}</p></div></div>
    <div class="rstats">${stats.map(([v, l]) => `<div><b class="num">${v}</b><span>${l}</span></div>`).join('')}</div>`;
  doc.root.ch.forEach((top, k) => {
    if (doc.root.ch.length > 1) h += `<div class="rsec">Chart ${k + 1}: ${esc(top.t)}</div>`;
    walk(top, (n, p, d) => {
      const kids = n.ch.map(c => c.t);
      h += `<article class="rl${n.id === sel ? ' sel' : ''}" data-rid="${n.id}" style="--c:${n.color};--d:${Math.min(d, 6)}"><div class="rlh"><span class="ndi">${ic(n.i)}</span>
        <div><b>${esc(n.t)}</b>${n.tag ? ` <span class="chip tag ${tagCls(n.tag)}">${esc(n.tag)}</span>` : ''}<small>${[n.vacant ? 'Vacant' : n.person, n.grade, n.note].filter(Boolean).map(esc).join(' · ') || '&nbsp;'}</small></div>
        <div class="rlr">${p ? `Reports to<b>${esc(p.t)}</b>` : '<b>Top of the chart</b>'}${n.also.length ? `Also to ${n.also.map(nm).map(esc).join(', ')}` : ''}</div></div>
        <div class="rlb">${S('Responsibilities', n.resp, 'rsl', 'list-checks')}${n.posts.length ? S('Posts', n.posts, 'psl', 'users') : ''}${n.kpi.length ? S('Measured by', n.kpi, 'kpl', 'target') : ''}
        ${kids.length ? `<div><h6>${ic('network', 'xs')}Reporting to this box</h6><ul>${kids.map(x => `<li>${ic('corner-down-right', 'xs')}<span>${esc(x)}</span></li>`).join('')}</ul></div>` : ''}</div></article>`;
    });
  });
  $('#roles').innerHTML = h + '</div>';
}
$('#roles').addEventListener('click', e => { const a = e.target.closest('[data-rid]'); if (!a) return; sel = a.dataset.rid; render(); if (innerWidth <= 820) $('#right').classList.add('on'); });
function setMode(m) { mode = m; $('#vchart').setAttribute('aria-pressed', String(m === 'chart')); $('#vroles').setAttribute('aria-pressed', String(m === 'roles'));
  $('#roles').hidden = m !== 'roles'; $$('.zm,.legend,.hint').forEach(e => e.hidden = m !== 'chart'); if (m === 'roles') roles(); quick(); }
$('#vchart').onclick = () => setMode('chart'); $('#vroles').onclick = () => setMode('roles');

/* ---------------------------------------------------------------- inspector */
function inspector() {
  const RP = $('#right');
  if (!sel || !find(sel)) { sel = null; RP.innerHTML = chartPanel(); bindChart(); return; }
  const { n, p } = find(sel), atTop = p.virt;
  const opts = [`<option value="top" ${atTop ? 'selected' : ''}>No one: top of a chart</option>`];
  walk(doc.root, (x, _, d) => { if (!x.virt && x.id !== n.id && !isDesc(n, x)) opts.push(`<option value="${x.id}" ${p.id === x.id ? 'selected' : ''}>${' '.repeat(Math.max(0, d - 1))}${esc(x.t)}${x.person ? ` (${esc(x.person)})` : ''}</option>`); });
  const alsoOpts = []; walk(doc.root, (x, _, d) => { if (!x.virt && x.id !== n.id && x.id !== p.id && !n.also.includes(x.id) && !isDesc(n, x)) alsoOpts.push(`<option value="${x.id}">${' '.repeat(Math.max(0, d - 1))}${esc(x.t)}</option>`); });
  const segB = (k, v, l, dis = false) => `<button type="button" data-set="${k}" data-v="${v}" aria-pressed="${n[k] === v}" ${dis ? 'disabled' : ''}>${l}</button>`;
  const idx = p.ch.indexOf(n);
  const sec = (k, icn, title, body, extra = '') => `<details class="fs" data-sec="${k}" ${OPEN.has(k) ? 'open' : ''}><summary><h5>${ic(icn, 'xs')}${title}${extra}</h5>${ic('chevron-down', 'xs chev')}</summary><div class="fsb">${body}</div></details>`;
  const LE = (f, label, ph) => `<div class="le" data-list="${f}" data-owner="${n.id}">${n[f].map((x, i) => `<div class="lr" data-i="${i}"><span class="gh" title="Drag to reorder, or onto another box to move it">${ic('grip-vertical', 'xs')}</span><input data-li="${f}:${i}" value="${esc(x)}" aria-label="${label} ${i + 1}"><button type="button" class="x" data-lrm="${f}:${i}" aria-label="Remove">${ic('x', 'xs')}</button></div>`).join('')}
    <div class="ladd"><input data-ladd="${f}" placeholder="${ph}" aria-label="Add: ${label}"><button type="button" data-laddb="${f}" aria-label="Add">${ic('plus', 'xs')}</button></div></div>`;
  const cnt = a => a.length ? `<em class="ct">${a.length}</em>` : '';
  const ppl = names().map(([x]) => `<option value="${esc(x)}">`).join('');
  RP.innerHTML = `<div class="ih"><span class="ndi" style="--c:${n.color}">${ic(n.i)}</span><div><b>${esc(n.t)}</b><small>${atTop ? 'Top of a chart' : `Reports to ${esc(p.t)}`}${n.ch.length ? `, ${n.ch.length} below` : ''}</small></div></div>
  <div class="qbar"><button data-a="child" title="Add a box below (Tab)">${ic('plus', 's')}<span>Below</span></button><button data-a="sib" title="Add a box beside (Enter)">${ic('columns-3', 's')}<span>Beside</span></button><button data-a="asst" title="Add an assistant">${ic('corner-down-right', 's')}<span>Assistant</span></button><button data-a="dup" title="Duplicate (Ctrl D)">${ic('copy', 's')}<span>Copy</span></button><button data-a="del" class="del" title="Delete (Del)">${ic('trash-2', 's')}<span>Delete</span></button></div>
  ${sec('post', 'user-round', 'Post', `<label class="f"><span>Title</span><input data-f="t" value="${esc(n.t)}"></label>
    <div class="two"><label class="f"><span>Held by</span><input data-f="person" list="pplist" value="${esc(n.person)}" placeholder="Name" ${n.vacant ? 'disabled' : ''}><datalist id="pplist">${ppl}</datalist></label><label class="f"><span>Grade or level</span><input data-f="grade" value="${esc(n.grade)}" placeholder="e.g. BPS-19"></label></div>
    <label class="tg">Vacant post<input type="checkbox" id="vacant" ${n.vacant ? 'checked' : ''}></label>
    <label class="f"><span>Note</span><input data-f="note" value="${esc(n.note)}" placeholder="One line"></label>
    <label class="f"><span>Label</span><input data-f="tag" list="tags" value="${esc(n.tag)}" placeholder="New, Renamed, Acting…"><datalist id="tags">${TAGS.map(x => `<option value="${x}">`).join('')}</datalist></label>`)}
  ${sec('resp', 'list-checks', 'Responsibilities', LE('resp', 'Responsibility', 'Add a responsibility and press Enter') + `<button type="button" class="lnk" data-gotab="D">${ic('layers', 'xs')}Pick from the duty library</button>`, cnt(n.resp))}
  ${sec('rep', 'git-branch', 'Reporting', `<label class="f"><span>Reports to</span><select id="par">${opts.join('')}</select></label>
    ${atTop ? '' : `<div class="f"><span>Line to the manager</span><div class="seg">${segB('line', 'solid', 'Solid')}${segB('line', 'dotted', 'Dotted')}</div></div>
    <div class="f"><span>Place</span><div class="seg">${segB('kind', 'node', 'Below the manager')}${segB('kind', 'asst', 'Assistant beside', doc.set.dir === 'h')}</div></div>`}
    <div class="f"><span>Also reports to <em>dotted line</em></span>${n.also.length ? `<div class="also">${n.also.map(id => `<span>${esc(find(id)?.n.t || '?')}<button type="button" data-rmalso="${id}" aria-label="Remove">${ic('x', 'xs')}</button></span>`).join('')}</div>` : ''}
      <select id="addalso"><option value="">Add another manager…</option>${alsoOpts.join('')}</select></div>
    ${n.ch.length ? `<div class="f"><span>Reporting to this box <em>${n.ch.length}</em></span><div class="kids">${n.ch.map(c => `<button type="button" data-goto="${c.id}">${esc(c.t)}</button>`).join('')}</div></div>
    <div class="f"><span>Boxes below</span><div class="seg">${segB('layout', 'auto', 'Auto')}${segB('layout', 'row', 'Side by side', doc.set.dir === 'h')}${segB('layout', 'stack', 'Stacked', doc.set.dir === 'h')}</div></div>
    <label class="tg">Fold the ${countAll(n) - 1} boxes below<input type="checkbox" id="fold" ${n.fold ? 'checked' : ''}></label>` : ''}`)}
  ${sec('posts', 'users', 'Posts and measures', `<div class="f"><span>Posts under it</span>${LE('posts', 'Post', 'Add a post and press Enter')}</div>
    <div class="f"><span>Measured by</span>${LE('kpi', 'Measure', 'How the post is judged')}</div>
    <div class="two"><label class="f"><span>Staff</span><input data-f="head" inputmode="numeric" value="${esc(n.head)}"></label><label class="f"><span>Open posts</span><input data-f="vac" inputmode="numeric" value="${esc(n.vac)}"></label></div>`, cnt([...n.posts, ...n.kpi]))}
  ${sec('look', 'palette', 'Kind and look', `<div class="f"><span>Kind of box</span><div class="seg">${TYPES.map(([v, l, i]) => `<button type="button" data-set="type" data-v="${v}" aria-pressed="${n.type === v}">${ic(i, 'xs')}${l}</button>`).join('')}</div></div>
    <button class="icb" type="button" id="pick">${ic(n.i)}<span>Icon: ${esc(n.i.replace(/-/g, ' '))}</span></button>
    <div class="sw">${PAL.map(([l, c]) => `<button type="button" data-col="${c}" style="--c:${c}" aria-label="${l}" aria-pressed="${n.color.toLowerCase() === c.toLowerCase()}"></button>`).join('')}<input type="color" id="colx" value="${n.color}" aria-label="Any colour"></div>
    ${n.ch.length ? `<button class="icb" type="button" id="colkids">${ic('palette')}<span>Use this colour for every box below</span></button>` : ''}`)}
  ${sec('more', 'settings-2', 'More actions', `<div class="acts">
    <button data-a="up" ${idx === 0 ? 'disabled' : ''}>${ic('arrow-left', 's')}Move earlier</button><button data-a="down" ${idx === p.ch.length - 1 ? 'disabled' : ''}>${ic('arrow-right', 's')}Move later</button>
    <button data-a="copy">${ic('clipboard', 's')}Copy branch</button><button data-a="paste" ${clip ? '' : 'disabled'}>${ic('clipboard-list', 's')}Paste below</button>
    <button data-a="lift" ${atTop ? 'disabled' : ''}>${ic('arrow-up', 's')}Up a level</button><button data-a="del" class="del">${ic('trash-2', 's')}Delete</button></div>`)}`;
  RP.querySelectorAll('details[data-sec]').forEach(d => d.ontoggle = () => { if (d.open) OPEN.add(d.dataset.sec); else OPEN.delete(d.dataset.sec); store.set('pihs-org-open', [...OPEN]); });
  RP.querySelectorAll('[data-f]').forEach(inp => {
    inp.oninput = () => { n[inp.dataset.f] = inp.value; quietRender(); };
    inp.onchange = () => { commit(); if (inp.dataset.f === 't' || inp.dataset.f === 'person') render(); };
  });
  // list editors: type to edit, Enter to add, x to remove, drag the handle to reorder or onto another box
  RP.querySelectorAll('[data-li]').forEach(inp => { const [f, i] = inp.dataset.li.split(':');
    inp.oninput = () => { n[f][+i] = inp.value; quietRender(); };
    inp.onchange = () => { if (!inp.value.trim()) { n[f].splice(+i, 1); commit('Removed'); render(); } else commit(); };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); RP.querySelector(`[data-ladd="${f}"]`)?.focus(); } }; });
  RP.querySelectorAll('[data-lrm]').forEach(b => b.onclick = () => { const [f, i] = b.dataset.lrm.split(':'); n[f].splice(+i, 1); commit('Removed. Undo with Ctrl Z'); render(); });
  const addL = f => { const inp = RP.querySelector(`[data-ladd="${f}"]`), v = inp.value.split('\n').map(s => s.trim()).filter(Boolean); if (!v.length) return;
    v.forEach(x => { if (!n[f].includes(x)) n[f].push(x); }); OPEN.add(f === 'resp' ? 'resp' : 'posts'); commit(); render(); RP.querySelector(`[data-ladd="${f}"]`)?.focus(); };
  RP.querySelectorAll('[data-ladd]').forEach(inp => { inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addL(inp.dataset.ladd); } };
    inp.onpaste = e => { const x = e.clipboardData.getData('text'); if (x.includes('\n')) { e.preventDefault(); inp.value = x; addL(inp.dataset.ladd); } }; });
  RP.querySelectorAll('[data-laddb]').forEach(b => b.onclick = () => addL(b.dataset.laddb));
  RP.querySelectorAll('.lr .gh').forEach(h => h.onpointerdown = e => { const r = h.closest('.lr'), f = h.closest('.le').dataset.list, i = +r.dataset.i;
    armDrag(e, r, { k: 'item', id: n.id, f, i, text: n[f][i] }, `${ic('list-checks', 's')}<span>${esc(n[f][i])}</span>`); });
  RP.querySelectorAll('[data-gotab]').forEach(b => b.onclick = () => { tab(b.dataset.gotab); if (innerWidth <= 820) { $('#right').classList.remove('on'); $('#left').classList.add('on'); } });
  RP.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { n[b.dataset.set] = b.dataset.v; if (b.dataset.set === 'type' && b.dataset.v === 'committee') n.line = 'dotted'; commit(); render(); });
  RP.querySelectorAll('[data-col]').forEach(b => b.onclick = () => { n.color = b.dataset.col; commit(); render(); });
  RP.querySelectorAll('[data-goto]').forEach(b => b.onclick = () => { sel = b.dataset.goto; render(); if (mode === 'chart') centerOn(sel); });
  RP.querySelectorAll('[data-rmalso]').forEach(b => b.onclick = () => { n.also = n.also.filter(x => x !== b.dataset.rmalso); commit(); render(); });
  $('#addalso').onchange = e => { if (e.target.value) { n.also.push(e.target.value); commit('Dotted line added'); render(); } };
  $('#colx').oninput = e => { n.color = e.target.value; quietRender(); }; $('#colx').onchange = () => { commit(); render(); };
  if ($('#colkids')) $('#colkids').onclick = () => { walk(n, x => { x.color = n.color; }); commit('Colour applied below'); render(); };
  $('#vacant').onchange = e => { n.vacant = e.target.checked; commit(); render(); };
  $('#pick').onclick = () => openIcons(i => { n.i = i; commit(); render(); });
  $('#par').onchange = e => reparent(n.id, e.target.value);
  if ($('#fold')) $('#fold').onchange = e => { n.fold = e.target.checked; commit(); render(); };
  RP.querySelectorAll('[data-a]').forEach(b => b.onclick = () => act(b.dataset.a));
}
function chartPanel() {
  const s = doc.set, b = (k, v, l) => `<button type="button" data-cs="${k}" data-v="${v}" aria-pressed="${s[k] === v}">${l}</button>`, all = real();
  return `<div class="ih"><span class="ndi" style="--c:#452974">${ic('network')}</span><div><b>Chart settings</b><small>${all.length} boxes. Select a box to change it.</small></div></div>
  <div class="fs"><h5>${ic('type', 'xs')}Title</h5><label class="f"><span>Title</span><input id="ct" value="${esc(doc.title)}"></label><label class="f"><span>Subtitle</span><input id="cs" value="${esc(doc.sub)}"></label></div>
  <div class="fs"><h5>${ic('network', 'xs')}Layout</h5><div class="f"><span>Direction</span><div class="seg">${b('dir', 'v', 'Top to bottom')}${b('dir', 'h', 'Left to right')}</div></div>
    <label class="tg">Stack boxes that have none below<input type="checkbox" id="cc" ${s.compact ? 'checked' : ''}></label>
    <label class="f"><span>Box width <em>${s.nw}px</em></span><input type="range" min="150" max="320" step="10" id="cw" value="${s.nw}"></label>
    <label class="f"><span>Space between boxes <em>${s.gx}px</em></span><input type="range" min="10" max="80" step="2" id="cg" value="${s.gx}"></label>
    <label class="f"><span>Space between levels <em>${s.gy}px</em></span><input type="range" min="28" max="120" step="2" id="cy" value="${s.gy}"></label></div>
  <div class="fs"><h5>${ic('plus', 'xs')}Add</h5><div class="acts"><button id="addtop2">${ic('plus', 's')}Separate chart</button><button id="paste2" ${clip ? '' : 'disabled'}>${ic('clipboard-list', 's')}Paste as chart</button></div></div>
  <div class="fs"><h5>${ic('printer', 'xs')}Print</h5><div class="f"><span>Paper</span><div class="seg">${b('page', 'A4', 'A4')}${b('page', 'A3', 'A3')}</div></div>
    <div class="f"><span>Orientation</span><div class="seg">${b('orient', 'landscape', 'Landscape')}${b('orient', 'portrait', 'Portrait')}</div></div></div>
  <div class="fs"><h5>${ic('info', 'xs')}Keys</h5><div class="kb"><span><kbd>Tab</kbd>Add a box below</span><span><kbd>Enter</kbd>Add a box beside</span><span><kbd>Del</kbd>Delete the box</span>
    <span><kbd>Arrows</kbd>Move between boxes</span><span><kbd>Ctrl C</kbd><kbd>Ctrl V</kbd>Copy and paste a branch</span><span><kbd>Ctrl D</kbd>Duplicate</span>
    <span><kbd>Ctrl Z</kbd>Undo, <kbd>Ctrl Shift Z</kbd>Redo</span><span><kbd>F2</kbd>or double-click to rename</span></div></div>`;
}
function bindChart() {
  $('#ct').oninput = e => { doc.title = e.target.value; $('#ttl').textContent = doc.title; }; $('#ct').onchange = () => commit();
  $('#cs').oninput = e => { doc.sub = e.target.value; }; $('#cs').onchange = () => commit();
  $$('[data-cs]').forEach(b => b.onclick = () => { doc.set[b.dataset.cs] = b.dataset.v; commit(); render(); if (b.dataset.cs === 'dir') fit(); });
  $('#cc').onchange = e => { doc.set.compact = e.target.checked; commit(); render(); };
  [['#cw', 'nw'], ['#cg', 'gx'], ['#cy', 'gy']].forEach(([id, k]) => { $(id).oninput = e => { doc.set[k] = +e.target.value; render(); }; $(id).onchange = () => commit(); });
  $('#addtop2').onclick = () => addNode({ ...base(), t: 'New chart', i: 'landmark', color: '#475569' }, null);
  $('#paste2').onclick = () => { if (clip) addNode(clone(JSON.parse(clip)), null); };
}

/* ---------------------------------------------------------------- actions */
function mk(kind = 'node', from) { return { ...base(), t: kind === 'asst' ? 'Assistant' : 'New post', i: kind === 'asst' ? 'user-round' : 'users', color: from?.color || '#452974', line: kind === 'asst' ? 'dotted' : 'solid', kind }; }
function act(a) {
  const r = sel && find(sel); if (!r) return; const { n, p } = r;
  if (a === 'child' || a === 'asst') { const c = mk(a === 'asst' ? 'asst' : 'node', n); n.fold = false; n.ch.push(c); sel = c.id; commit(a === 'asst' ? 'Assistant added' : 'Box added'); render(); inlineEdit(c.id); }
  else if (a === 'sib') { const c = mk('node', n); p.ch.splice(p.ch.indexOf(n) + 1, 0, c); sel = c.id; commit('Box added'); render(); inlineEdit(c.id); }
  else if (a === 'dup') { const c = clone(n); p.ch.splice(p.ch.indexOf(n) + 1, 0, c); sel = c.id; commit('Duplicated'); render(); }
  else if (a === 'up' || a === 'down') { const i = p.ch.indexOf(n), j = a === 'up' ? i - 1 : i + 1; if (j < 0 || j >= p.ch.length) return; [p.ch[i], p.ch[j]] = [p.ch[j], p.ch[i]]; commit(); render(); }
  else if (a === 'lift' && !p.virt) { const g = find(p.id).p; p.ch.splice(p.ch.indexOf(n), 1); g.ch.splice(g.ch.indexOf(p) + 1, 0, n); commit(`Now reports to ${g.virt ? 'no one' : g.t}`); render(); }
  else if (a === 'copy') { clip = ser(n); toast('Branch copied. Select a box and paste.'); inspector(); }
  else if (a === 'paste' && clip) { const c = clone(JSON.parse(clip)); n.fold = false; n.ch.push(c); sel = c.id; commit('Pasted'); render(); }
  else if (a === 'del') { const c = countAll(n); if (c > 1 && !confirm(`Delete "${n.t}" and the ${c - 1} boxes below it?`)) return;
    const gone = new Set(); walk(n, x => gone.add(x.id)); p.ch.splice(p.ch.indexOf(n), 1); walk(doc.root, x => { if (x.also) x.also = x.also.filter(id => !gone.has(id)); });
    sel = p.virt ? null : p.id; commit('Deleted. Undo with Ctrl Z'); render(); }
}
function reparent(id, pid, where = 'child') {
  const a = find(id); if (!a) return;
  const b = pid === 'top' ? { n: doc.root, p: null } : find(pid);
  if (!b || a.n.id === b.n.id || isDesc(a.n, b.n)) { toast('A box cannot move under itself'); render(); return; }
  a.p.ch.splice(a.p.ch.indexOf(a.n), 1);
  if (where === 'child') { if (b.n.virt && a.n.kind === 'asst') a.n.kind = 'node'; b.n.fold = false; b.n.ch.push(a.n); }
  else { const par = b.p, i = par.ch.indexOf(b.n) + (where === 'after' ? 1 : 0); par.ch.splice(i, 0, a.n); }
  const boss = where === 'child' ? b.n.id : b.p?.id; a.n.also = a.n.also.filter(x => x !== boss);
  commit(where === 'child' ? (b.n.virt ? 'Now the top of a chart' : `Now reports to ${b.n.t}`) : 'Moved'); render();
}
function inlineEdit(id) {
  if (mode !== 'chart') { const e = $('#right [data-f="t"]'); if (e) { e.focus(); e.select(); } return; }
  const r = LAY[id], f = find(id); if (!r || !f) return;
  const g = f.n.type === 'group', inp = document.createElement('input'); inp.className = 'ied'; inp.value = f.n.t;
  inp.style.left = (r.x + (g ? 8 : 48)) + 'px'; inp.style.top = (r.y + 7) + 'px'; inp.style.width = (r.w - (g ? 16 : 58)) + 'px';
  $('#st').appendChild(inp); inp.focus(); inp.select();
  let done = false; const end = ok => { if (done) return; done = true; const v = inp.value.trim(); if (ok && v && v !== f.n.t) { f.n.t = v; commit(); } inp.remove(); render(); };
  inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); if (e.key === 'Tab') { e.preventDefault(); end(true); act('child'); } };
  inp.onblur = () => end(true); inp.onpointerdown = e => e.stopPropagation();
}

/* ---------------------------------------------------------------- canvas: select, pan, zoom, drag to move */
const cv = $('#cv'); let drag = null; const pts = new Map();
const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
cv.addEventListener('pointerdown', e => {
  if (e.target.closest('.zm,.qa,.roles,.ied,.empty>div,.legend,.tips')) return;
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const nd = e.target.closest('.nd');
  drag = { id: nd?.dataset.id, x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false, ghost: null, lp: false, pinch: pts.size === 2 ? { d: dist(), z: view.z } : null };
  if (nd && e.pointerType === 'touch') { const d0 = drag; d0.lt = setTimeout(() => { if (drag === d0 && !d0.moved) { d0.lp = true; nd.classList.add('lift'); navigator.vibrate?.(15); } }, 380); }
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', e => {
  if (!drag) return; if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pts.size === 2) { if (!drag.pinch) drag.pinch = { d: dist(), z: view.z }; zoomAt(Math.max(.12, Math.min(2.5, drag.pinch.z * dist() / drag.pinch.d)), cv.clientWidth / 2, cv.clientHeight / 2); drag.moved = true; return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 6) return;
  drag.moved = true; clearTimeout(drag.lt);
  if (drag.id && (e.pointerType !== 'touch' || drag.lp)) {
    if (!drag.ghost) { drag.ghost = document.querySelector(`.nd[data-id="${drag.id}"]`); drag.ghost.classList.add('ghost'); $('#qa').hidden = true; }
    drag.ghost.style.translate = `${dx / view.z}px ${dy / view.z}px`;
    const under = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.classList?.contains('nd') && x.dataset.id !== drag.id);
    $$('.nd.drop,.nd.drop-b,.nd.drop-a').forEach(x => x !== under && x.classList.remove('drop', 'drop-b', 'drop-a'));
    if (under) { const b = under.getBoundingClientRect(), V = doc.set.dir === 'v', rel = V ? (e.clientX - b.left) / b.width : (e.clientY - b.top) / b.height;
      const zone = rel < .22 ? 'b' : rel > .78 ? 'a' : 'c';
      under.classList.toggle('drop', zone === 'c'); under.classList.toggle('drop-b', zone === 'b'); under.classList.toggle('drop-a', zone === 'a'); }
  } else { cv.classList.add('pan'); view.x = drag.vx + dx; view.y = drag.vy + dy; applyView(); }
});
const up = e => {
  pts.delete(e.pointerId); if (!drag) return; cv.classList.remove('pan'); clearTimeout(drag.lt); $$('.nd.lift').forEach(x => x.classList.remove('lift'));
  if (drag.ghost) { const t = $('.nd.drop,.nd.drop-b,.nd.drop-a'); drag.ghost.style.translate = ''; drag.ghost.classList.remove('ghost');
    if (t) { const z = t.classList.contains('drop-b') ? 'before' : t.classList.contains('drop-a') ? 'after' : 'child'; t.classList.remove('drop', 'drop-b', 'drop-a'); reparent(drag.id, t.dataset.id, z); } else quick(); }
  else if (!drag.moved && mode === 'chart') { sel = drag.id || null; render(); if (sel && innerWidth <= 820) $('#right').classList.add('on'); }
  if (!pts.size) drag = null;
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('dblclick', e => { const nd = e.target.closest('.nd'); if (nd) { sel = nd.dataset.id; render(); inlineEdit(sel); } });
cv.addEventListener('wheel', e => { if (mode !== 'chart') return; e.preventDefault();
  if (e.ctrlKey || e.metaKey) { const r = cv.getBoundingClientRect(); zoomAt(Math.max(.12, Math.min(2.5, view.z * Math.exp(-e.deltaY * .01))), e.clientX - r.left, e.clientY - r.top); }
  else { view.x -= e.deltaX; view.y -= e.deltaY; applyView(); } }, { passive: false });
function zoomAt(z, cx, cy) { view.x = cx - (cx - view.x) * z / view.z; view.y = cy - (cy - view.y) * z / view.z; view.z = z; applyView(); }
$('#zi').onclick = () => zoomAt(Math.min(2.5, view.z * 1.2), cv.clientWidth / 2, cv.clientHeight / 2);
$('#zo').onclick = () => zoomAt(Math.max(.12, view.z / 1.2), cv.clientWidth / 2, cv.clientHeight / 2);
$('#zf').onclick = fit;
$('#qa').onclick = e => { const b = e.target.closest('[data-q]'); if (b) act(b.dataset.q); };
$('#first').onclick = () => addNode({ ...base(), t: 'Board of Directors', i: 'landmark', color: '#B08900' }, null);
// library: click to add, drag onto a box
$('#lib').addEventListener('click', e => { const b = e.target.closest('[data-lib]'); if (!b) return; addNode(fromLib(b.dataset.lib), sel); if (innerWidth <= 820) $('#left').classList.remove('on'); });
$('#lib').addEventListener('pointerdown', e => { const b = e.target.closest('[data-lib]'); if (b) armDrag(e, b, { k: 'lib', ref: b.dataset.lib }, b.innerHTML); });
$('#ol').onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; sel = b.dataset.id; render();
  if (mode === 'chart') centerOn(sel); else $(`[data-rid="${sel}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  if (innerWidth <= 820) { $('#left').classList.remove('on'); $('#right').classList.add('on'); } };
$('#q').oninput = outline;
$('#q').onkeydown = e => { if (e.key === 'Enter') { const h = $('.ol button.hit'); if (h) { sel = h.dataset.id; render(); centerOn(sel); } } };
$('#pq').oninput = library;
function tab(k) { ['S', 'P', 'D', 'U'].forEach(x => { $('#pane' + x).hidden = x !== k; }); $$('[data-tab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tab === k)));
  if (k === 'D') duties(); if (k === 'U') people(); }
$$('[data-tab]').forEach(b => b.onclick = () => tab(b.dataset.tab));
$('#expall').onclick = () => { walk(doc.root, n => { n.fold = false; }); commit(); render(); fit(); };
$('#colall').onclick = () => { walk(doc.root, (n, p, d) => { if (d >= 2 && n.ch.length) n.fold = true; }); commit(); render(); fit(); };
$('#addtop').onclick = () => addNode({ ...base(), t: 'New chart', i: 'landmark', color: '#475569' }, null);
$('#olbtn').onclick = () => $('#left').classList.toggle('on');
$('#right').addEventListener('click', e => { if (innerWidth <= 820 && e.target === $('#right')) $('#right').classList.toggle('on'); });
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName), k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (mod && k === 'z') { if (typing) return; e.preventDefault(); jump(e.shiftKey ? 1 : -1); return; }
  if (mod && k === 'y') { if (typing) return; e.preventDefault(); jump(1); return; }
  if (mod && k === 'p') { e.preventDefault(); doPrint(mode === 'roles' ? 'roles' : 'chart'); return; }
  if (typing || $('#dlg').open) return;
  if (mod && k === 'v' && clip) { e.preventDefault(); if (sel) act('paste'); else addNode(clone(JSON.parse(clip)), null); return; }
  if (!sel) return;
  const r = find(sel);
  if (e.key === 'Tab') { e.preventDefault(); act('child'); }
  else if (e.key === 'Enter') { e.preventDefault(); act('sib'); }
  else if (e.key === 'F2') { e.preventDefault(); inlineEdit(sel); }
  else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); act('del'); }
  else if (mod && k === 'd') { e.preventDefault(); act('dup'); }
  else if (mod && k === 'c') { e.preventDefault(); act('copy'); }
  else if (e.key === 'Escape') { sel = null; render(); }
  else if (e.key.startsWith('Arrow') && r) { e.preventDefault(); const V = doc.set.dir === 'v', sib = r.p.ch, i = sib.indexOf(r.n);
    const go = { ArrowUp: V ? 'par' : 'prev', ArrowDown: V ? 'kid' : 'next', ArrowLeft: V ? 'prev' : 'par', ArrowRight: V ? 'next' : 'kid' }[e.key];
    const t = go === 'par' ? (r.p.virt ? null : r.p) : go === 'kid' ? kidsOf(r.n)[0] : go === 'prev' ? sib[i - 1] : sib[i + 1];
    if (t) { sel = t.id; render(); const q = LAY[sel], c = $('#cv');
      if (q && (view.x + q.x * view.z < 0 || view.x + (q.x + q.w) * view.z > c.clientWidth || view.y + q.y * view.z < 0 || view.y + (q.y + q.h) * view.z > c.clientHeight)) centerOn(sel); } }
});

/* ---------------------------------------------------------------- menus and files */
$$('[data-menu]').forEach(b => b.onclick = e => { e.stopPropagation(); const m = b.nextElementSibling, open = m.hidden; $$('.menu>div').forEach(x => { x.hidden = true; }); m.hidden = !open; });
document.addEventListener('click', e => { if (!e.target.closest('.menu')) $$('.menu>div').forEach(x => { x.hidden = true; }); });
$('#tpl').innerHTML = `<h6>Start from</h6>` + TPL.map(([k, t, s, i]) => `<button data-t="${k}">${ic(i)}<span>${esc(t)}<small>${esc(s)}</small></span></button>`).join('');
$('#tpl').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; $('#tpl').hidden = true; location.hash = 't=' + b.dataset.t; };
$('#undo').onclick = () => jump(-1); $('#redo').onclick = () => jump(1);
$('#dirv').onclick = () => { doc.set.dir = 'v'; commit(); render(); fit(); };
$('#dirh').onclick = () => { doc.set.dir = 'h'; commit(); render(); fit(); };
$('#reset').onclick = () => { if (!confirm('Reset this chart to its starting structure? Your changes to it will be lost.')) return; doc = newDoc(doc.key); sel = null; commit('Chart reset'); render(); fit(); };
$('#expjson').onclick = () => download(new Blob([ser(doc, 1)], { type: 'application/json' }), slug() + '.json');
$('#impjson').onchange = async e => { const f = e.target.files[0]; if (!f) return;
  try { const d = JSON.parse(await f.text()); if (!d.root || !d.set) throw 0; doc = migrate(d); doc.key = doc.key || 'file'; sel = null; commit('Chart opened'); render(); fit(); }
  catch { toast('That file is not a chart from this builder'); } e.target.value = ''; };
$('#expsvg').onclick = () => download(new Blob([svgExport()], { type: 'image/svg+xml' }), slug() + '.svg');
$('#expcsv').onclick = () => { const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`, nm = id => find(id)?.n.t || '';
  const rows = [['Position', 'Held by', 'Grade', 'Reports to', 'Also reports to', 'Kind', 'Vacant', 'Responsibilities', 'Posts', 'Measured by', 'Staff', 'Open posts', 'Label', 'Note']]
    .concat(real().map(({ n, p }) => [n.t, n.person, n.grade, p.virt ? '' : p.t, n.also.map(nm).join('; '), n.type, n.vacant ? 'Yes' : '', n.resp.join('; '), n.posts.join('; '), n.kpi.join('; '), n.head, n.vac, n.tag, n.note]));
  download(new Blob(['﻿' + rows.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' }), slug() + '-roles.csv'); };
$$('[data-print]').forEach(b => b.onclick = () => { $$('.menu>div').forEach(x => { x.hidden = true; }); doPrint(b.dataset.print); });
const slug = () => doc.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'organogram';
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }

/* ---------------------------------------------------------------- icon picker */
let onPick = null;
function openIcons(cb) { onPick = cb; $('#iq').value = ''; drawIcons(''); $('#dlg').showModal(); setTimeout(() => $('#iq').focus(), 30); }
function drawIcons(q) { $('#ig').innerHTML = Object.keys(ICONS).filter(k => k.includes(q.toLowerCase().trim().replace(/ /g, '-'))).map(k => `<button data-k="${k}">${ic(k)}<span>${k.replace(/-/g, ' ')}</span></button>`).join(''); }
$('#iq').oninput = e => drawIcons(e.target.value);
$('#ig').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { $('#dlg').close(); onPick && onPick(b.dataset.k); } };
$('#dx').onclick = () => $('#dlg').close();

/* ---------------------------------------------------------------- print and SVG */
function doPrint(what = 'chart') {
  const s = doc.set, mm = 3.7795, PG = { A4: [297, 210], A3: [420, 297] }[s.page] || [297, 210];
  const [pw, ph] = s.orient === 'landscape' ? PG : [PG[1], PG[0]];
  $('#pagecss').textContent = `@page{size:${s.page} ${s.orient};margin:10mm}`;
  const st = $('#st'), W = st._W, H = st._H, aw = (pw - 20) * mm - 4, ah = (ph - 20) * mm - 80, z = Math.min(1, aw / W, ah / H);
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const head = `<div class="ph"><img src="assets/brand/pihs-seal-96.png" alt=""><div><h1>${esc(doc.title)}</h1><p>${esc(doc.sub)}</p></div><div class="pd">${esc(today)}<br>Organogram builder, PIHS Data Room</div></div>`;
  let h = '';
  if (what !== 'roles') h += head + `<div class="pwrap" style="width:${W * z}px;height:${H * z}px"><div class="pz" style="zoom:${z.toFixed(4)}"></div></div>`;
  if (what !== 'chart') { roles(); h += `<div class="${what === 'both' ? 'pbreak' : ''}"><div class="roles">${$('#roles').innerHTML}</div></div>`; }
  $('#print').innerHTML = h;
  if (what !== 'roles') { const copy = st.cloneNode(true); copy.removeAttribute('id'); copy.style.transform = 'none'; copy.querySelectorAll('.ied').forEach(x => x.remove());
    copy.querySelectorAll('.sel,.hit,.drop').forEach(x => x.classList.remove('sel', 'hit', 'drop')); $('#print .pz').appendChild(copy); }
  $('#print').querySelectorAll('.rl.sel').forEach(x => x.classList.remove('sel'));
  setTimeout(() => window.print(), 80);
}
function svgExport() {
  const st = $('#st'), W = st._W, H = st._H, lines = $('#ln').innerHTML;
  const wrap = (t, w) => { const words = String(t).split(' '), out = []; let l = ''; words.forEach(x => { if ((l + ' ' + x).trim().length > w) { out.push(l.trim()); l = x; } else l += ' ' + x; }); if (l.trim()) out.push(l.trim()); return out; };
  const boxes = Object.entries(LAY).map(([id, r]) => { const n = find(id)?.n; if (!n) return '';
    const tl = wrap(n.t, Math.floor((r.w - 56) / 6.6)), y0 = r.y + 20, S = doc.set.show; let y = y0 + tl.length * 15;
    const line = (t, size, fill, weight = 400) => { const s = `<text x="${r.x + 50}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(t)}</text>`; y += size + 3.5; return s; };
    let body = '';
    if (n.vacant) body += line('Vacant', 11, '#B3402F', 600); else if (S.people && n.person) body += line(n.person, 11, n.color, 600);
    if (n.note) body += line(n.note.slice(0, 64), 10.5, '#716B7E');
    if (S.resp) n.resp.forEach(p => { body += line('✓ ' + p.slice(0, 60), 10.5, '#4A4458'); });
    if (S.posts) n.posts.forEach(p => { body += line('• ' + p.slice(0, 60), 10.5, '#4A4458'); });
    return `<g><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="14" fill="#fff" stroke="#E6E2EC" ${n.type === 'committee' || n.vacant ? 'stroke-dasharray="5 4"' : ''}/><rect x="${r.x}" y="${r.y + 10}" width="3.5" height="${r.h - 20}" rx="1.5" fill="${n.color}"/>
      <rect x="${r.x + 13}" y="${r.y + 10}" width="30" height="30" rx="10" fill="${n.color}" fill-opacity=".14"/><g transform="translate(${r.x + 20} ${r.y + 17}) scale(.66)" fill="none" stroke="${n.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n.i] || ''}</g>
      ${tl.map((t, i) => `<text x="${r.x + 50}" y="${y0 + i * 15}" font-size="12.5" font-weight="700" fill="#15111F">${esc(t)}</text>`).join('')}${body}</g>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Inter, Segoe UI, Arial, sans-serif"><rect width="100%" height="100%" fill="#fff"/><style>.ln{fill:none;stroke:#B8AFCB;stroke-width:1.6}.dot{stroke-dasharray:4 5}.also{stroke:#C47A12;stroke-dasharray:6 5}</style>${lines}${boxes}</svg>`;
}

/* ---------------------------------------------------------------- drag anything onto a box: positions, duties, people, list items */
let swallow = false;
document.addEventListener('click', e => { if (swallow) { e.stopPropagation(); e.preventDefault(); } }, true);
function armDrag(e, el, payload, label) {
  if (e.button > 0) return;
  const touch = e.pointerType === 'touch', sx = e.clientX, sy = e.clientY, st = { payload, over: null, started: false, id: e.pointerId };
  const begin = (x, y) => { st.started = true; st.g = document.createElement('div'); st.g.className = 'dghost'; st.g.innerHTML = label; document.body.appendChild(st.g);
    document.body.classList.add('dragging'); el.classList.add('dsrc'); if (innerWidth <= 820) { $('#left').classList.remove('on'); $('#right').classList.remove('on'); } move(x, y); };
  const move = (x, y) => { st.g.style.transform = `translate(${x + 14}px,${y + 12}px)`; hover(st, x, y); };
  const onMove = ev => { if (ev.pointerId !== st.id) return; const dx = ev.clientX - sx, dy = ev.clientY - sy;
    if (!st.started) { if (touch) { if (Math.hypot(dx, dy) > 8) done(); return; } if (Math.hypot(dx, dy) < 5) return; begin(ev.clientX, ev.clientY); }
    ev.preventDefault(); move(ev.clientX, ev.clientY); };
  const onUp = ev => { if (ev.pointerId !== st.id) return; if (st.started) { swallow = true; setTimeout(() => { swallow = false; }, 60); dropOn(st, ev); } done(); };
  const block = ev => { if (st.started) ev.preventDefault(); };
  const done = () => { clearTimeout(st.t); removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp); removeEventListener('touchmove', block);
    st.g?.remove(); document.body.classList.remove('dragging'); el.classList.remove('dsrc'); clearHover(); };
  if (touch) st.t = setTimeout(() => { begin(sx, sy); navigator.vibrate?.(15); }, 260);
  addEventListener('pointermove', onMove, { passive: false }); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp); addEventListener('touchmove', block, { passive: false });
}
function clearHover() { $$('.nd.drop').forEach(x => x.classList.remove('drop')); $$('.lr.ins-b,.lr.ins-a').forEach(x => x.classList.remove('ins-b', 'ins-a')); $('#cv').classList.remove('dropping'); }
function hover(st, x, y) {
  clearHover(); st.over = null; const P = st.payload, els = document.elementsFromPoint(x, y);
  const lr = els.find(el => el.classList?.contains('lr')), nd = els.find(el => el.classList?.contains('nd'));
  if (P.k === 'item' && lr) { const le = lr.closest('.le'); if (le.dataset.list === P.f && le.dataset.owner === P.id) { const r = lr.getBoundingClientRect(), b = y < r.top + r.height / 2;
    lr.classList.add(b ? 'ins-b' : 'ins-a'); st.over = { lr, before: b }; return; } }
  if (nd && !(P.k === 'item' && nd.dataset.id === P.id)) { nd.classList.add('drop'); st.over = { nd }; return; }
  if (P.k === 'lib' && els.includes($('#cv')) && mode === 'chart') { $('#cv').classList.add('dropping'); st.over = { canvas: true }; }
}
function dropOn(st, ev) {
  const P = st.payload, o = st.over; if (!o) return;
  if (P.k === 'lib') addNode(fromLib(P.ref), o.nd ? o.nd.dataset.id : null);
  else if (P.k === 'duty' && o.nd) addTo(o.nd.dataset.id, 'resp', P.text);
  else if (P.k === 'person' && o.nd) assign(o.nd.dataset.id, P.name);
  else if (P.k === 'item') {
    const src = find(P.id)?.n; if (!src) return;
    if (o.lr) { const arr = src[P.f], [x] = arr.splice(P.i, 1); let to = +o.lr.dataset.i + (o.before ? 0 : 1); if (P.i < to) to--; arr.splice(to, 0, x); commit('Reordered'); render(); }
    else if (o.nd) { const tg = find(o.nd.dataset.id).n, copy = ev.ctrlKey || ev.metaKey || ev.altKey; if (!tg[P.f].includes(P.text)) tg[P.f].push(P.text); if (!copy) src[P.f].splice(P.i, 1);
      commit(`${copy ? 'Copied' : 'Moved'} to ${tg.t}`); render(); }
  }
}
function addTo(id, f, text) { const r = find(id); if (!r) return; const n = r.n; if (n[f].includes(text)) { toast(`${n.t} already has this`); return; }
  n[f].push(text); sel = id; OPEN.add('resp'); commit(`Added to ${n.t}`); render(); flash(id); }
function assign(id, name) { const r = find(id); if (!r) return; r.n.person = name; r.n.vacant = false; sel = id; commit(`${name} now holds ${r.n.t}`); render(); flash(id); }
function flash(id) { const e = $(`.nd[data-id="${id}"]`); if (!e) return; e.classList.add('pop'); setTimeout(() => e.classList.remove('pop'), 700); }

/* ---------------------------------------------------------------- duty library */
const DUTY_MORE = [['Every head', 'clipboard-list', '#475569', ['Attends the weekly management meeting', 'Sends a monthly report to the Board', 'Prepares the yearly budget for the department', 'Hires, trains and supervises staff', 'Keeps records and files up to date', 'Answers complaints within two days', 'Follows the approved policies and SOPs', 'Signs off attendance and leave', 'Reviews performance once a year']]];
let MYD = store.get('pihs-org-duties') || [];
function duties() {
  const q = $('#dq').value.trim().toLowerCase();
  const areas = LIB.filter(c => !['Shapes', 'Departments'].includes(c[0])).map(([cat, ci, col, items]) => [cat, ci, col, [...new Set(items.flatMap(x => x[2]))]]);
  const groups = [['Written by you', 'pencil', '#B5367A', MYD, true], ...DUTY_MORE, ...areas];
  $('#duties').innerHTML = groups.map(([cat, ci, col, arr, mine]) => { const f = arr.filter(d => !q || d.toLowerCase().includes(q) || cat.toLowerCase().includes(q));
    return f.length ? `<h5 style="--c:${col}"><i>${ic(ci, 'xs')}</i>${esc(cat)}<em>${f.length}</em></h5>` + f.map(d => `<div class="dt" data-duty="${esc(d)}" style="--c:${col}" tabindex="0" role="button" title="Drag onto a box, or click to add it to the selected box">${ic('grip-vertical', 'xs')}<span>${esc(d)}</span>${mine ? `<button type="button" class="x" data-dutyrm="${esc(d)}" aria-label="Remove from the library">${ic('x', 'xs')}</button>` : ''}</div>`).join('') : ''; }).join('') || '<p class="hintl">No duty matches. Write it above.</p>';
}
$('#dq').oninput = duties;
$('#dform').onsubmit = e => { e.preventDefault(); const v = $('#dnew').value.trim(); if (!v) return; if (!MYD.includes(v)) MYD.unshift(v); store.set('pihs-org-duties', MYD); $('#dnew').value = ''; $('#dq').value = '';
  duties(); if (sel) addTo(sel, 'resp', v); else toast('Added to the library. Drag it onto a box.'); };
$('#duties').addEventListener('click', e => { const x = e.target.closest('[data-dutyrm]'); if (x) { MYD = MYD.filter(d => d !== x.dataset.dutyrm); store.set('pihs-org-duties', MYD); duties(); return; }
  const d = e.target.closest('[data-duty]'); if (!d) return; if (sel) addTo(sel, 'resp', d.dataset.duty); else toast('Select a box first, or drag the duty onto a box'); });
$('#duties').addEventListener('keydown', e => { const d = e.target.closest('[data-duty]'); if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); d.click(); } });
$('#duties').addEventListener('pointerdown', e => { if (e.target.closest('[data-dutyrm]')) return; const d = e.target.closest('[data-duty]'); if (d) armDrag(e, d, { k: 'duty', text: d.dataset.duty }, `${ic('list-checks', 's')}<span>${esc(d.dataset.duty)}</span>`); });

/* ---------------------------------------------------------------- people */
const initials = s => s.replace(/\b(Sb|Dr|Mr|Ms|Mrs|Prof)\b\.?/gi, '').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
function names() { const m = new Map(); (doc.people || []).forEach(x => m.set(x, 0)); walk(doc.root, n => { if (n.person && !n.vacant) m.set(n.person, (m.get(n.person) || 0) + 1); }); return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])); }
function people() {
  const list = names(), open = real().filter(x => x.n.type === 'position' && !x.n.person).length;
  $('#people').innerHTML = (list.length ? list.map(([x, c]) => `<div class="dt pp" data-person="${esc(x)}" tabindex="0" role="button" title="Drag onto a box, or click to give the selected post">${ic('grip-vertical', 'xs')}<span class="av">${esc(initials(x) || '?')}</span><span>${esc(x)}</span><em>${c ? `${c} post${c > 1 ? 's' : ''}` : 'No post'}</em><button type="button" class="x" data-personrm="${esc(x)}" aria-label="Remove ${esc(x)}">${ic('x', 'xs')}</button></div>`).join('')
    : '<p class="hintl">No names yet. Add the people who will hold the posts.</p>') + `<p class="hintl">${open} post${open === 1 ? ' has' : 's have'} no one named.</p>`;
}
$('#uform').onsubmit = e => { e.preventDefault(); const v = $('#unew').value.trim(); if (!v) return; if (!names().some(([x]) => x === v)) { doc.people.push(v); commit(`${v} added`); } $('#unew').value = ''; people();
  if (sel && !find(sel)?.n.person) assign(sel, v); };
$('#people').addEventListener('click', e => { const x = e.target.closest('[data-personrm]');
  if (x) { const nm = x.dataset.personrm, c = (names().find(([a]) => a === nm) || [])[1] || 0; if (c && !confirm(`Remove ${nm}? The ${c} post${c > 1 ? 's' : ''} they hold will show no name.`)) return;
    doc.people = doc.people.filter(a => a !== nm); walk(doc.root, n => { if (n.person === nm) n.person = ''; }); commit(`${nm} removed. Undo with Ctrl Z`); render(); people(); return; }
  const p = e.target.closest('[data-person]'); if (!p) return; if (sel) assign(sel, p.dataset.person); else toast('Select a box first, or drag the name onto a box'); });
$('#people').addEventListener('keydown', e => { const d = e.target.closest('[data-person]'); if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); d.click(); } });
$('#people').addEventListener('pointerdown', e => { if (e.target.closest('[data-personrm]')) return; const d = e.target.closest('[data-person]'); if (d) armDrag(e, d, { k: 'person', name: d.dataset.person }, `${ic('user-round', 's')}<span>${esc(d.dataset.person)}</span>`); });

/* ---------------------------------------------------------------- tips, help and the data room frame */
const tips = on => { $('#tips').hidden = !on; if (!on) store.set('pihs-org-tips', 1); };
$('#tipx').onclick = () => tips(false); $('#tipok').onclick = () => tips(false); $('#help').onclick = () => tips($('#tips').hidden);
if (!store.get('pihs-org-tips')) tips(true);
if (window.self !== window.top || /[?&]embed=1/.test(location.search)) { document.documentElement.classList.add('embed'); $('.brand').target = '_top'; }

/* ---------------------------------------------------------------- start */
function load() {
  const h = new URLSearchParams(location.hash.slice(1)), k = h.get('t') || store.get('pihs-org-last') || 'blank';
  const key = TPL.some(t => t[0] === k) || k === 'file' ? k : 'blank';
  const saved = store.get('pihs-org2:' + key);
  doc = saved && saved.root ? migrate(saved) : newDoc(key);
  hist = []; hi = -1; sel = null; commit(); render(); fit(); library();
  if (saved) toast('Your saved changes are open. File, then Reset, starts again.');
}
addEventListener('hashchange', load);
addEventListener('resize', () => { clearTimeout(window.__rz); window.__rz = setTimeout(quick, 100); });
fetch('data/board.json').then(r => r.json()).then(d => { ORGS = d.orgs || {}; load(); }).catch(() => { ORGS = {}; load(); toast('Templates could not be loaded; a blank chart is open'); });
