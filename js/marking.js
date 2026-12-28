/* ==========================================================================
   marking.js · Marking & Progress (Atul Soral Physicism)
   Reads DP, MYP and IGCSE assignments and submissions together, so nothing
   is hidden behind the programme switch. Marking itself still happens in
   dp-teacher-assignments.html, which this page opens on the right paper.
   ========================================================================== */
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function toast(m) { var t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3200); }
var P = {
  dp: { n: 'DP', a: 'dpAssignments', s: 'dpSubmissions', c: '#7c3aed', page: 'dp-student-dashboard.html' },
  myp: { n: 'MYP', a: 'mypAssignments', s: 'mypSubmissions', c: '#0d9488', page: 'myp-practice.html' },
  igcse: { n: 'IGCSE', a: 'igAssignments', s: 'igSubmissions', c: '#2563eb', page: 'dp-student-dashboard.html?prog=igcse' }
};
var SITE = 'https://soralatul16.github.io/atul-soral-physicism/';
var LIVE = false, D = { students: [], asg: [], subs: [], errs: [] }, VIEW = 'mark', PROG = '', SEL = {};

/* ---------------- helpers ---------------- */
function ts(x) { if (!x) return 0; if (x.toDate) return x.toDate().getTime(); if (x.seconds) return x.seconds * 1000; var t = new Date(x).getTime(); return isNaN(t) ? 0 : t; }
function ago(x) { var t = ts(x); if (!t) return '—'; var m = Math.round((Date.now() - t) / 60000); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; var h = Math.round(m / 60); if (h < 24) return h + ' h ago'; var d = Math.round(h / 24); if (d < 8) return d + ' day' + (d > 1 ? 's' : '') + ' ago'; return new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); }
function when(x) { var t = ts(x); return t ? new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'; }
function progOfStudent(s) { var l = ((s.level || '') + ' ' + (s.tags || []).join(' ')).toUpperCase(); if (l.indexOf('MYP') > -1) return 'myp'; if (l.indexOf('IGCSE') > -1 || l.indexOf('IG9') > -1 || l.indexOf('IG10') > -1) return 'igcse'; return 'dp'; }
function stuFor(sub) { for (var i = 0; i < D.students.length; i++) { var s = D.students[i]; if (sub.studentDocId === s.id || sub.studentId === s.id || (s.studentId && sub.studentId === s.studentId) || (s.uid && sub.studentDocId === s.uid)) return s; } return null; }
function subMatches(sub, s) { return sub.studentDocId === s.id || sub.studentId === s.id || (s.studentId && sub.studentId === s.studentId) || (s.uid && sub.studentDocId === s.uid); }
function isAssigned(a, s) { var ids = a.studentIds || []; return ids.indexOf(s.id) > -1 || (s.studentId && ids.indexOf(s.studentId) > -1) || (s.uid && ids.indexOf(s.uid) > -1); }
function asgOf(sub) { for (var i = 0; i < D.asg.length; i++) if (D.asg[i].id === sub.assignmentId && D.asg[i].prog === sub.prog) return D.asg[i]; return null; }
function pctOf(sub, a) {
  if (sub.criterionLevels && Object.keys(sub.criterionLevels).length) { var t = 0, n = 0; Object.keys(sub.criterionLevels).forEach(function (k) { var v = +sub.criterionLevels[k]; if (v > 0) { t += v; n++; } }); return n ? Math.round(t / (n * 8) * 100) : null; }
  var tm = (a && a.totalMarks) || sub.totalMarks || 0; if (sub.totalScore == null || !tm) return null; return Math.round(sub.totalScore / tm * 100);
}
function scoreTxt(sub, a) {
  if (sub.criterionLevels && Object.keys(sub.criterionLevels).length) return Object.keys(sub.criterionLevels).sort().map(function (k) { return k + ' ' + sub.criterionLevels[k]; }).join(' · ');
  return (sub.totalScore != null ? sub.totalScore : '–') + ' / ' + ((a && a.totalMarks) || 0);
}
function stLabel(st) { return st === 'submitted' ? ['sub', 'Needs marking'] : st === 'graded' ? ['gr', 'Marked · not released'] : st === 'released' ? ['rel', 'Released'] : st === 'draft' ? ['dr', 'Started, not submitted'] : ['no', 'Not started']; }
function markUrl(sub) { return 'dp-teacher-assignments.html?prog=' + sub.prog + '&grade=' + encodeURIComponent(sub.id); }
function name(s) { return s ? (s.name || s.email || s.studentId || s.id) : 'Unknown student'; }
function bestPer(subs) { var by = {}; subs.forEach(function (x) { var k = x.prog + '|' + x.assignmentId; var cur = by[k]; var rank = function (y) { return { released: 4, graded: 3, submitted: 2, draft: 1 }[y.status] || 0; }; if (!cur || rank(x) > rank(cur) || (rank(x) === rank(cur) && (x.attemptNumber || 1) > (cur.attemptNumber || 1))) by[k] = x; }); return by; }
function q() { return ($('q').value || '').toLowerCase(); }
function inProg(x) { return !PROG || x.prog === PROG; }

/* ---------------- load ---------------- */
function load() {
  if (!LIVE) { demo(); render(); return; }
  $('view').innerHTML = '<div class="card empty"><div class="i">⏳</div>Loading DP, MYP and IGCSE work…</div>';
  var db = firebase.firestore(), jobs = [db.collection('students').get().then(function (s) { var a = []; s.forEach(function (d) { a.push(Object.assign({ id: d.id }, d.data())); }); D.students = a; })];
  D.asg = []; D.subs = []; D.errs = [];
  Object.keys(P).forEach(function (p) {
    jobs.push(db.collection(P[p].a).get().then(function (s) { s.forEach(function (d) { D.asg.push(Object.assign({ id: d.id, prog: p }, d.data())); }); }).catch(function (e) { D.errs.push(P[p].n + ' tests: ' + e.message); }));
    jobs.push(db.collection(P[p].s).get().then(function (s) { s.forEach(function (d) { D.subs.push(Object.assign({ id: d.id, prog: p }, d.data())); }); }).catch(function (e) { D.errs.push(P[p].n + ' submissions: ' + e.message); }));
  });
  Promise.all(jobs).then(function () { D.students.sort(function (a, b) { return String(name(a)).localeCompare(String(name(b))); }); render(); openFromHash(); })
    .catch(function (e) { $('view').innerHTML = '<div class="note warn">Could not load: ' + esc(e.message) + '</div>'; });
}
window.reload = load;

function demo() {
  var now = Date.now(), H = 36e5;
  D.students = [['s1', 'Aarav Mehta', 'MYP 5', 'aarav@school.example'], ['s2', 'Sofia Rossi', 'MYP 5', 'sofia@school.example'], ['s3', 'Kenji Tanaka', 'MYP 5', ''], ['s4', 'Maya Iyer', 'DP HL', 'maya@school.example'], ['s5', 'Leo Park', 'DP SL', 'leo@school.example'], ['s6', 'Zara Khan', 'IGCSE', 'zara@school.example'], ['s7', 'Atul (test student)', 'MYP 5', 'me@school.example']]
    .map(function (r) { return { id: r[0], name: r[1], level: r[2], email: r[3], studentId: r[0].toUpperCase() }; });
  D.asg = [
    { id: 'm1', prog: 'myp', title: 'MYP 5 Physics · Forces & Energy · Criteria A + C', type: 'formative', totalMarks: 49, timeLimit: 55, studentIds: ['s1', 's2', 's3', 's7'], dueDate: new Date(now + 48 * H).toISOString(), createdAt: now - 26 * H, criteriaMarks: { A: 25, C: 24 } },
    { id: 'm0', prog: 'myp', title: 'MYP 5 · Electricity · Criterion B', type: 'hw', totalMarks: 11, studentIds: ['s1', 's2', 's3'], dueDate: new Date(now - 72 * H).toISOString(), createdAt: now - 9 * 24 * H },
    { id: 'd1', prog: 'dp', title: 'DP · B.1 Thermal energy transfers quiz', type: 'formative', totalMarks: 30, studentIds: ['s4', 's5'], dueDate: new Date(now - 24 * H).toISOString(), createdAt: now - 5 * 24 * H },
    { id: 'g1', prog: 'igcse', title: 'IGCSE · Motion and forces test', type: 'summative', totalMarks: 40, studentIds: ['s6'], dueDate: new Date(now + 24 * H).toISOString(), createdAt: now - 2 * 24 * H }];
  D.subs = [
    { id: 'x1', prog: 'myp', assignmentId: 'm1', studentDocId: 's7', studentId: 'S7', status: 'submitted', submittedAt: now - 15 * H, timeTaken: 41, focusLossCount: 1 },
    { id: 'x2', prog: 'myp', assignmentId: 'm1', studentDocId: 's1', studentId: 'S1', status: 'submitted', submittedAt: now - 3 * H, timeTaken: 52, focusLossCount: 2 },
    { id: 'x3', prog: 'myp', assignmentId: 'm1', studentDocId: 's2', studentId: 'S2', status: 'draft', startedAt: now - 1 * H },
    { id: 'x4', prog: 'myp', assignmentId: 'm0', studentDocId: 's1', studentId: 'S1', status: 'released', submittedAt: now - 8 * 24 * H, criterionLevels: { B: 6 }, totalScore: 6 },
    { id: 'x5', prog: 'myp', assignmentId: 'm0', studentDocId: 's2', studentId: 'S2', status: 'graded', submittedAt: now - 7 * 24 * H, criterionLevels: { B: 5 }, totalScore: 5 },
    { id: 'x6', prog: 'dp', assignmentId: 'd1', studentDocId: 's4', studentId: 'S4', status: 'released', submittedAt: now - 2 * 24 * H, totalScore: 24 },
    { id: 'x7', prog: 'dp', assignmentId: 'd1', studentDocId: 's5', studentId: 'S5', status: 'submitted', submittedAt: now - 30 * H, totalScore: 0 },
    { id: 'x8', prog: 'igcse', assignmentId: 'g1', studentDocId: 's6', studentId: 'S6', status: 'submitted', submittedAt: now - 5 * H }];
}

/* ---------------- cards ---------------- */
function renderCards() {
  $('cards').innerHTML = Object.keys(P).map(function (p) {
    var subs = D.subs.filter(function (x) { return x.prog === p; }), asg = D.asg.filter(function (a) { return a.prog === p; });
    var toMark = subs.filter(function (x) { return x.status === 'submitted'; }).length, drafts = subs.filter(function (x) { return x.status === 'graded'; }).length, rel = subs.filter(function (x) { return x.status === 'released'; }).length;
    var stu = D.students.filter(function (s) { return progOfStudent(s) === p; }).length;
    return '<div class="pc' + (PROG === p ? ' on' : '') + '" style="--c:' + P[p].c + '" onclick="setProg(\'' + (PROG === p ? '' : p) + '\')"><h3>' + P[p].n + '</h3><div class="big">' + toMark + ' <small>to mark</small></div><div class="row"><span><b>' + drafts + '</b> marked, not released</span><span><b>' + rel + '</b> released</span><span><b>' + asg.length + '</b> tests</span><span><b>' + stu + '</b> students</span></div></div>';
  }).join('');
  $('nMark').textContent = D.subs.filter(function (x) { return x.status === 'submitted' && inProg(x); }).length;
}
window.setProg = function (p) { PROG = p; $('pf').value = p; render(); };
window.go = function (v) { VIEW = v; if (history.replaceState) history.replaceState(null, '', '#' + v); render(); };

/* ---------------- to mark ---------------- */
function rowSub(x, withSel) {
  var s = stuFor(x), a = asgOf(x), l = stLabel(x.status), strikes = +x.focusLossCount || 0;
  return '<tr>' + (withSel ? '<td><input type="checkbox" class="chk" ' + (SEL[x.prog + '|' + x.id] ? 'checked' : '') + ' onchange="sel(\'' + x.prog + '\',\'' + x.id + '\',this.checked)"></td>' : '') +
    '<td class="nm"><b>' + esc(name(s)) + '</b><small>' + esc(s ? (s.level || '') : (x.studentId || '')) + '</small></td>' +
    '<td><span class="pb ' + x.prog + '">' + P[x.prog].n + '</span> ' + esc(a ? a.title : 'Test not found') + (x.attemptNumber > 1 ? ' <small style="color:var(--faint)">(attempt ' + x.attemptNumber + ')</small>' : '') + '</td>' +
    '<td class="hide-s" style="font-size:.78rem;color:var(--muted)">' + ago(x.submittedAt) + (x.timeTaken ? ' · ' + x.timeTaken + ' min' : '') + '</td>' +
    '<td class="hide-s">' + (strikes ? '<span class="' + (strikes >= 2 ? 'warn' : '') + '">⚠ ' + strikes + '</span>' : '<span style="color:var(--faint)">0</span>') + '</td>' +
    (x.status === 'graded' ? '<td class="pct">' + esc(scoreTxt(x, a)) + '</td>' : '') +
    '<td><div class="acts">' + (x.status === 'graded' ? '<a class="btn o" href="' + markUrl(x) + '">Review</a><button class="btn g" onclick="release([\'' + x.prog + '|' + x.id + '\'])">Release</button>' : '<a class="btn p" href="' + markUrl(x) + '">✅ Mark</a>') + '</div></td></tr>';
}
function renderMark() {
  var Q = q(), match = function (x) { if (!inProg(x)) return false; if (!Q) return true; var s = stuFor(x), a = asgOf(x); return (name(s) + ' ' + (a ? a.title : '')).toLowerCase().indexOf(Q) > -1; };
  var pend = D.subs.filter(function (x) { return x.status === 'submitted' && match(x); }).sort(function (a, b) { return ts(a.submittedAt) - ts(b.submittedAt); });
  var drafts = D.subs.filter(function (x) { return x.status === 'graded' && match(x); }).sort(function (a, b) { return ts(b.gradedAt) - ts(a.gradedAt); });
  var h = '';
  if (D.errs.length) h += '<div class="note warn">Some data could not be read: ' + esc(D.errs.join(' · ')) + '. This usually means the Firestore rules do not allow your account to read that collection.</div>';
  h += '<div class="card"><h2>📥 Waiting to be marked <span class="c">' + pend.length + '</span><span style="margin-left:auto;font-size:.74rem;color:var(--muted);font-weight:600">Oldest first</span></h2>' +
    (pend.length ? '<table><thead><tr><th>Student</th><th>Test</th><th class="hide-s">Submitted</th><th class="hide-s">Warnings</th><th></th></tr></thead><tbody>' + pend.map(function (x) { return rowSub(x, false); }).join('') + '</tbody></table>'
      : '<div class="empty"><div class="i">🎉</div>Nothing to mark' + (PROG ? ' in ' + P[PROG].n : '') + '.</div>') + '</div>';
  var ids = drafts.map(function (x) { return x.prog + '|' + x.id; }), nSel = ids.filter(function (k) { return SEL[k]; }).length;
  h += '<div class="card"><h2>📝 Marked, not yet released <span class="c">' + drafts.length + '</span>' + (drafts.length ? '<span style="margin-left:auto;display:flex;gap:6px"><button class="btn o" onclick="selAll(' + JSON.stringify(ids).replace(/"/g, '&quot;') + ')">Select all</button><button class="btn g" ' + (nSel ? '' : 'disabled style="opacity:.5"') + ' onclick="releaseSel()">Release ' + nSel + ' selected</button></span>' : '') + '</h2>' +
    '<div style="font-size:.78rem;color:var(--muted);margin:-4px 0 8px">Students cannot see these results until you release them.</div>' +
    (drafts.length ? '<table><thead><tr><th></th><th>Student</th><th>Test</th><th class="hide-s">Submitted</th><th class="hide-s">Warnings</th><th>Result</th><th></th></tr></thead><tbody>' + drafts.map(function (x) { return rowSub(x, true); }).join('') + '</tbody></table>' : '<div class="empty">No marked work waiting for release.</div>') + '</div>';
  $('view').innerHTML = h;
}
window.sel = function (p, id, on) { SEL[p + '|' + id] = on; renderMark(); };
window.selAll = function (ids) { var all = ids.every(function (k) { return SEL[k]; }); ids.forEach(function (k) { SEL[k] = !all; }); renderMark(); };
window.releaseSel = function () { release(Object.keys(SEL).filter(function (k) { return SEL[k]; })); };
window.release = function (keys) {
  keys = keys.filter(function (k) { var p = k.split('|'); return D.subs.some(function (x) { return x.prog === p[0] && x.id === p[1] && x.status === 'graded'; }); });
  if (!keys.length) return;
  if (!confirm('Release ' + keys.length + ' result' + (keys.length > 1 ? 's' : '') + ' to the student' + (keys.length > 1 ? 's' : '') + '? They will see their marks and feedback straight away.')) return;
  var done = function () { var rel = []; keys.forEach(function (k) { var p = k.split('|'); D.subs.forEach(function (x) { if (x.prog === p[0] && x.id === p[1]) { x.status = 'released'; rel.push(x); } }); delete SEL[k]; }); render(); toast('✅ Released ' + keys.length + ' result' + (keys.length > 1 ? 's' : '')); mailReleased(rel); };
  if (!LIVE) return done();
  var db = firebase.firestore(), b = db.batch();
  keys.forEach(function (k) { var p = k.split('|'); b.update(db.collection(P[p[0]].s).doc(p[1]), { status: 'released', releasedAt: firebase.firestore.FieldValue.serverTimestamp() }); });
  b.commit().then(done).catch(function (e) { toast('Could not release: ' + e.message); });
};

/* ---- after release: one email (BCC) telling the students their work is graded ---- */
function mailReleased(subs) {
  var emails = [], titles = {}, noMail = [];
  subs.forEach(function (x) { var s = stuFor(x), a = asgOf(x); if (a) titles[a.title] = 1; if (s && s.email) { if (emails.indexOf(s.email) < 0) emails.push(s.email); } else noMail.push(name(s)); });
  var old = $('mrMail'); if (old) old.remove();
  if (!emails.length && !noMail.length) return;
  var t = Object.keys(titles), tt = t.length === 1 ? '"' + t[0] + '"' : 'your physics task';
  var base = SITE;
  var progs = {}; subs.forEach(function (x) { progs[x.prog] = 1; });
  var lk = Object.keys(progs).map(function (p) { return base + 'dp-student-dashboard.html' + (p === 'dp' ? '' : '?prog=' + p); }).join('\n');
  var subj = 'Your physics task has been graded' + (t.length === 1 ? ': ' + t[0] : '');
  var one = subs.length === 1 ? stuFor(subs[0]) : null, hi = one && one.name ? 'Hi ' + String(one.name).split(' ')[0] : 'Hi everyone';
  var body = hi + ',\n\n' + tt.charAt(0).toUpperCase() + tt.slice(1) + ' has been marked and your result is now ready.\n\nOpen your dashboard to see your marks and the feedback on every question:\n' + lk + '\n\nRead the feedback carefully and come to me with any questions.\n\nMr Atul Soral';
  var m = document.createElement('div'); m.id = 'mrMail';
  m.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:500;max-width:360px;background:#fff;border-radius:16px;padding:16px 18px;box-shadow:0 24px 50px -20px rgba(30,37,71,.5);border:1px solid #e0e7ff;font-size:.85rem;line-height:1.5';
  m.innerHTML = '<b>📧 Tell the students</b><div style="margin:6px 0 10px;color:#475569">' + (emails.length ? emails.length + ' student' + (emails.length > 1 ? 's' : '') + ' (in BCC) will get one email saying the task is graded, with the link.' : '') +
    (noMail.length ? '<br>No email saved for: ' + esc(noMail.join(', ')) + '.' : '') + '</div><div style="display:flex;gap:8px;justify-content:flex-end">' +
    '<button class="btn o" onclick="this.closest(\'#mrMail\').remove()">Not now</button>' +
    (emails.length ? '<a class="btn p" target="_top" href="mailto:?bcc=' + encodeURIComponent(emails.join(',')) + '&subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body) + '" onclick="setTimeout(function(){var e=document.getElementById(\'mrMail\');if(e)e.remove()},400)">Open email</a>' : '') + '</div>';
  document.body.appendChild(m);
}

/* ---------------- tests ---------------- */
function testStats(a) {
  var subs = D.subs.filter(function (x) { return x.prog === a.prog && x.assignmentId === a.id; });
  var per = [], cnt = { rel: 0, gr: 0, sub: 0, dr: 0, no: 0 }, pcts = [];
  (a.studentIds || []).forEach(function (sid) {
    var s = D.students.filter(function (z) { return z.id === sid || z.studentId === sid; })[0] || { id: sid, name: sid };
    var mine = subs.filter(function (x) { return subMatches(x, s); }), b = null;
    mine.forEach(function (x) { var r = { released: 4, graded: 3, submitted: 2, draft: 1 }; if (!b || (r[x.status] || 0) > (r[b.status] || 0)) b = x; });
    var k = b ? stLabel(b.status)[0] : 'no'; cnt[k]++; if (b && (b.status === 'graded' || b.status === 'released')) { var pc = pctOf(b, a); if (pc != null) pcts.push(pc); }
    per.push({ s: s, sub: b, k: k });
  });
  return { per: per, cnt: cnt, avg: pcts.length ? Math.round(pcts.reduce(function (x, y) { return x + y; }, 0) / pcts.length) : null, n: (a.studentIds || []).length };
}
function renderTests() {
  var Q = q(), list = D.asg.filter(function (a) { return inProg(a) && (!Q || String(a.title || '').toLowerCase().indexOf(Q) > -1); }).sort(function (a, b) { return ts(b.createdAt) - ts(a.createdAt); });
  if (!list.length) { $('view').innerHTML = '<div class="card empty"><div class="i">📭</div>No tests yet.</div>'; return; }
  $('view').innerHTML = list.map(function (a) {
    var t = testStats(a), n = t.n || 1, c = t.cnt, late = a.dueDate && ts(a.dueDate) < Date.now() ? c.no + c.dr : 0;
    return '<div class="tcard"><div class="tc-h"><div class="t" style="flex:1"><b><span class="pb ' + a.prog + '">' + P[a.prog].n + '</span> ' + esc(a.title || 'Untitled') + '</b><div>' + (a.type === 'hw' ? 'Homework' : a.type === 'summative' ? 'Summative' : 'Formative') + ' · ' + (a.totalMarks || 0) + ' marks · ' + t.n + ' students · due ' + when(a.dueDate) + '</div></div>' +
      (t.avg != null ? '<span class="st rel">Average ' + t.avg + '%</span>' : '') + (late ? '<span class="st late">⏰ ' + late + ' overdue</span>' : '') + '</div>' +
      '<div class="tbar"><i style="width:' + c.rel / n * 100 + '%;background:#10b981"></i><i style="width:' + c.gr / n * 100 + '%;background:#f59e0b"></i><i style="width:' + c.sub / n * 100 + '%;background:#f43f5e"></i><i style="width:' + c.dr / n * 100 + '%;background:#7dd3fc"></i></div>' +
      '<div class="legend"><span><i style="background:#10b981"></i>' + c.rel + ' released</span><span><i style="background:#f59e0b"></i>' + c.gr + ' marked</span><span><i style="background:#f43f5e"></i>' + c.sub + ' to mark</span><span><i style="background:#7dd3fc"></i>' + c.dr + ' started</span><span><i style="background:#e5e7eb"></i>' + c.no + ' not started</span></div>' +
      '<div class="chips">' + t.per.map(function (r) { var lbl = esc(name(r.s).split(' ')[0]) + (r.sub && (r.k === 'rel' || r.k === 'gr') ? ' · ' + esc(scoreTxt(r.sub, a)) : ''); return r.sub && (r.k === 'sub' || r.k === 'gr' || r.k === 'rel') ? '<a class="chip ' + r.k + '" href="' + markUrl(r.sub) + '" title="' + stLabel(r.sub.status)[1] + ' · open">' + lbl + '</a>' : '<button class="chip ' + r.k + '" onclick="openStu(\'' + r.s.id + '\')" title="' + (r.k === 'dr' ? 'Started, not submitted' : 'Not started') + '">' + lbl + '</button>'; }).join('') + '</div>' +
      '<div class="acts" style="justify-content:flex-start">' + ((c.no + c.dr) ? '<button class="btn o" onclick="remind(\'' + a.prog + '\',\'' + a.id + '\')">🔔 Remind ' + (c.no + c.dr) + '</button>' : '') + (c.gr ? '<button class="btn g" onclick="releaseTest(\'' + a.prog + '\',\'' + a.id + '\')">Release ' + c.gr + ' marked</button>' : '') + '<a class="btn o" href="dp-teacher-assignments.html?prog=' + a.prog + '&tab=grading">Open in Assignments</a></div></div>';
  }).join('');
}
window.releaseTest = function (p, id) { release(D.subs.filter(function (x) { return x.prog === p && x.assignmentId === id && x.status === 'graded'; }).map(function (x) { return x.prog + '|' + x.id; })); };
window.remind = function (p, id) {
  var a = D.asg.filter(function (x) { return x.prog === p && x.id === id; })[0]; if (!a) return;
  var t = testStats(a), emails = t.per.filter(function (r) { return r.k === 'no' || r.k === 'dr'; }).map(function (r) { return r.s.email; }).filter(Boolean);
  if (!emails.length) return toast('These students have no email saved');
  var body = 'Dear Student,\n\nThis is a reminder that you have not yet submitted:\n\n' + a.title + '\nDeadline: ' + when(a.dueDate) + '\n\nOpen ' + SITE + P[p].page + ', sign in with your school Google account and find it under My Assignments.\n\nRegards,\nMr Atul Soral';
  var url = 'mailto:?bcc=' + encodeURIComponent(emails.join(',')) + '&subject=' + encodeURIComponent('Reminder: ' + a.title) + '&body=' + encodeURIComponent(body);
  var l = document.createElement('a'); l.href = url; l.target = '_top'; document.body.appendChild(l); l.click(); l.remove();
};

/* ---------------- students ---------------- */
function stuSummary(s) {
  var asg = D.asg.filter(function (a) { return isAssigned(a, s); }), subs = D.subs.filter(function (x) { return subMatches(x, s); }), best = bestPer(subs);
  var rows = asg.map(function (a) { return { a: a, sub: best[a.prog + '|' + a.id] || null }; }).sort(function (x, y) { return ts(y.a.createdAt) - ts(x.a.createdAt); });
  var done = 0, missing = 0, pend = 0, pcts = [], crit = {};
  rows.forEach(function (r) {
    var st = r.sub ? r.sub.status : '';
    if (st === 'submitted' || st === 'graded' || st === 'released') done++; else if (r.a.dueDate && ts(r.a.dueDate) < Date.now()) missing++;
    if (st === 'submitted') pend++;
    if (st === 'released' || st === 'graded') { var pc = pctOf(r.sub, r.a); if (pc != null) pcts.push({ t: ts(r.sub.submittedAt) || ts(r.a.createdAt), v: pc }); if (r.sub.criterionLevels) Object.keys(r.sub.criterionLevels).forEach(function (k) { var v = +r.sub.criterionLevels[k]; if (v > 0) (crit[k] = crit[k] || []).push(v); }); }
  });
  pcts.sort(function (a, b) { return a.t - b.t; });
  var avg = pcts.length ? Math.round(pcts.reduce(function (x, y) { return x + y.v; }, 0) / pcts.length) : null;
  var cAvg = {}; Object.keys(crit).forEach(function (k) { cAvg[k] = Math.round(crit[k].reduce(function (x, y) { return x + y; }, 0) / crit[k].length * 10) / 10; });
  return { rows: rows, done: done, missing: missing, pend: pend, pcts: pcts, avg: avg, crit: cAvg, last: pcts.length ? pcts[pcts.length - 1].v : null };
}
function spark(pts) {
  if (pts.length < 2) return pts.length ? '<span class="pct">' + pts[0].v + '%</span>' : '<span style="color:var(--faint)">—</span>';
  var w = 90, h = 26, v = pts.slice(-8).map(function (p) { return p.v; }), d = v.map(function (y, i) { return (i ? 'L' : 'M') + (i / (v.length - 1) * (w - 6) + 3).toFixed(1) + ' ' + (h - 3 - y / 100 * (h - 6)).toFixed(1); }).join(' ');
  var up = v[v.length - 1] >= v[0];
  return '<svg class="spark" width="' + w + '" height="' + h + '"><path d="' + d + '" fill="none" stroke="' + (up ? '#10b981' : '#f43f5e') + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}
function critChips(c) { var k = Object.keys(c).sort(); return k.length ? '<div class="crits">' + k.map(function (x) { return '<span class="c' + x + '" title="Average level, criterion ' + x + '">' + x + ' ' + c[x] + '</span>'; }).join('') + '</div>' : ''; }
function renderStudents() {
  var Q = q(), list = D.students.filter(function (s) { return (!PROG || progOfStudent(s) === PROG) && (!Q || (name(s) + ' ' + (s.email || '') + ' ' + (s.level || '') + ' ' + (s.tags || []).join(' ')).toLowerCase().indexOf(Q) > -1); });
  if (!list.length) { $('view').innerHTML = '<div class="card empty"><div class="i">👤</div>No students match.</div>'; return; }
  $('view').innerHTML = '<div class="card"><h2>👤 Student progress <span class="c">' + list.length + '</span><span style="margin-left:auto;font-size:.74rem;color:var(--muted);font-weight:600">Uses the same student list as the Students page · click a student for their full record</span></h2><table><thead><tr><th>Student</th><th>Programme</th><th>Done</th><th class="hide-s">Missing</th><th>Average</th><th class="hide-s">Trend</th><th class="hide-s">MYP levels</th><th></th></tr></thead><tbody>' +
    list.map(function (s) {
      var m = stuSummary(s), p = progOfStudent(s);
      return '<tr style="cursor:pointer" onclick="openStu(\'' + s.id + '\')"><td class="nm"><b>' + esc(name(s)) + '</b><small>' + esc(s.email || s.studentId || '') + '</small></td><td><span class="pb ' + p + '">' + esc(s.level || P[p].n) + '</span></td>' +
        '<td>' + m.done + ' / ' + m.rows.length + (m.pend ? ' <span class="st sub" title="Waiting for you">' + m.pend + ' to mark</span>' : '') + '</td><td class="hide-s">' + (m.missing ? '<span class="warn">' + m.missing + '</span>' : '0') + '</td>' +
        '<td class="pct">' + (m.avg != null ? m.avg + '%' : '—') + '</td><td class="hide-s">' + spark(m.pcts) + '</td><td class="hide-s">' + critChips(m.crit) + '</td><td style="text-align:right;color:#6d28d9;font-weight:800">›</td></tr>';
    }).join('') + '</tbody></table></div>';
}
window.openStu = function (id) {
  var s = D.students.filter(function (x) { return x.id === id; })[0]; if (!s) return;
  var m = stuSummary(s), p = progOfStudent(s);
  var h = '<div class="dh"><div class="av">' + esc(name(s).charAt(0).toUpperCase()) + '</div><div><h3>' + esc(name(s)) + '</h3><small>' + esc((s.level || P[p].n) + (s.tags && s.tags.length ? ' · ' + s.tags.join(', ') : '') + (s.email ? ' · ' + s.email : '')) + '</small></div>' +
    (s.email ? '<a class="btn o" href="mailto:' + esc(s.email) + '?subject=' + encodeURIComponent('Physics') + '" target="_top">✉️ Email</a>' : '') + '<button class="x" onclick="closeStu()">✕</button></div><div class="db">' +
    '<div class="kp"><div><b>' + m.done + ' / ' + m.rows.length + '</b><span>tests done</span></div><div><b class="' + (m.missing ? 'warn' : '') + '">' + m.missing + '</b><span>missing after deadline</span></div><div><b>' + (m.avg != null ? m.avg + '%' : '—') + '</b><span>average (released + marked)</span></div><div><b>' + (m.last != null ? m.last + '%' : '—') + '</b><span>latest result</span></div></div>';
  if (Object.keys(m.crit).length) h += '<div class="card"><h2>MYP criterion levels (average)</h2>' + ['A', 'B', 'C', 'D'].map(function (c) { var v = m.crit[c]; return '<div style="display:flex;align-items:center;gap:10px;margin:6px 0"><span class="crits"><span class="c' + c + '">' + c + '</span></span><div class="tbar" style="flex:1;margin:0"><i style="width:' + (v ? v / 8 * 100 : 0) + '%;background:linear-gradient(90deg,#8b5cf6,#3b82f6)"></i></div><b style="width:42px;text-align:right">' + (v || '—') + '</b></div>'; }).join('') + '</div>';
  if (m.pcts.length > 1) h += '<div class="card"><h2>Results over time</h2>' + bigSpark(m.pcts) + '</div>';
  h += '<div class="card"><h2>All tests and homework</h2>' + (m.rows.length ? '<table><thead><tr><th>Test</th><th>Status</th><th>Result</th><th class="hide-s">Submitted</th><th></th></tr></thead><tbody>' + m.rows.map(function (r) {
    var st = r.sub ? r.sub.status : '', late = !r.sub && r.a.dueDate && ts(r.a.dueDate) < Date.now(), l = late ? ['late', 'Missing'] : stLabel(st);
    return '<tr><td><span class="pb ' + r.a.prog + '">' + P[r.a.prog].n + '</span> ' + esc(r.a.title || '') + '<div style="font-size:.72rem;color:var(--faint)">due ' + when(r.a.dueDate) + '</div></td><td><span class="st ' + l[0] + '">' + l[1] + '</span>' + (r.sub && r.sub.focusLossCount ? ' <span class="' + (r.sub.focusLossCount >= 2 ? 'warn' : '') + '" style="font-size:.72rem">⚠ ' + r.sub.focusLossCount + '</span>' : '') + '</td>' +
      '<td class="pct">' + (r.sub && (st === 'graded' || st === 'released') ? esc(scoreTxt(r.sub, r.a)) + (pctOf(r.sub, r.a) != null ? ' <small style="color:var(--muted)">(' + pctOf(r.sub, r.a) + '%)</small>' : '') : '—') + '</td><td class="hide-s" style="font-size:.78rem;color:var(--muted)">' + (r.sub ? when(r.sub.submittedAt) : '—') + '</td>' +
      '<td><div class="acts">' + (r.sub && st === 'submitted' ? '<a class="btn p" href="' + markUrl(r.sub) + '">✅ Mark</a>' : r.sub && (st === 'graded' || st === 'released') ? '<a class="btn o" href="' + markUrl(r.sub) + '">Open</a>' : '') + '</div></td></tr>';
  }).join('') + '</tbody></table>' : '<div class="empty">No tests assigned to this student yet.</div>') + '</div></div>';
  $('stuDrawer').innerHTML = h; $('stuOv').classList.add('open');
  if (history.replaceState) history.replaceState(null, '', '#student=' + encodeURIComponent(id));
};
function bigSpark(pts) {
  var w = 760, h = 170, l = 36, b = 24, v = pts.slice(-12);
  var X = function (i) { return l + (v.length < 2 ? 0 : i / (v.length - 1) * (w - l - 16)); }, Y = function (y) { return 10 + (1 - y / 100) * (h - 10 - b); };
  var g = [0, 25, 50, 75, 100].map(function (y) { return '<line x1="' + l + '" x2="' + (w - 8) + '" y1="' + Y(y) + '" y2="' + Y(y) + '" stroke="#eef0f6"/><text x="' + (l - 6) + '" y="' + (Y(y) + 4) + '" text-anchor="end" font-size="11" fill="#94a3b8">' + y + '%</text>'; }).join('');
  var d = v.map(function (p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1); }).join(' ');
  var dots = v.map(function (p, i) { return '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="4" fill="#7c3aed" stroke="#fff" stroke-width="1.5"><title>' + p.v + '% · ' + new Date(p.t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + '</title></circle>'; }).join('');
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:auto" font-family="Segoe UI,sans-serif">' + g + '<path d="' + d + '" fill="none" stroke="url(#gl)" stroke-width="3" stroke-linejoin="round"/><defs><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#3b82f6"/></linearGradient></defs>' + dots + '</svg>';
}
window.closeStu = function () { $('stuOv').classList.remove('open'); if (history.replaceState) history.replaceState(null, '', '#' + VIEW); };

/* ---------------- routing & start ---------------- */
function render() {
  renderCards();
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) { t.classList.toggle('on', t.dataset.t === VIEW); });
  if (VIEW === 'tests') renderTests(); else if (VIEW === 'students') renderStudents(); else renderMark();
}
window.render = render;
function openFromHash() { var h = decodeURIComponent(location.hash.slice(1)); if (h.indexOf('student=') === 0) { VIEW = 'students'; render(); openStu(h.slice(8)); } }
(function () { var h = location.hash.slice(1); if (h === 'tests' || h === 'students' || h === 'mark') VIEW = h; else if (h.indexOf('student=') === 0) VIEW = 'students'; })();
window.tgOnAuthorized = function () { LIVE = true; $('modeChip').className = 'mode live'; $('modeChip').textContent = '● Signed in'; load(); };
if (typeof firebase === 'undefined') { load(); openFromHash(); }
})();
