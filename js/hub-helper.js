/* ==========================================================================
   hub-helper.js · added to teacher-hub.html (Teacher Studio → Students)
   • Dashboard: real counts for active assignments and work waiting to be
     marked; Recent Activity lists the latest submissions with Mark links.
   • Assignments tab: active assignments (with how many have submitted) and
     the "Needs grading" queue, each with a working button.
   • Every button goes to a page that exists (the MYP manager link was a 404).
   • Students: IGCSE students load too; each row shows tests done, waiting and
     average, with buttons for Progress and for removing a student.
   • Analytics: average score and completion for every assignment.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__hubHelper) return; window.__hubHelper = true;

  var P = {
    DP:    { k: 'dp',    a: 'dpAssignments',  s: 'dpSubmissions',  n: 'DP' },
    MYP:   { k: 'myp',   a: 'mypAssignments', s: 'mypSubmissions', n: 'MYP' },
    IGCSE: { k: 'igcse', a: 'igAssignments',  s: 'igSubmissions',  n: 'IGCSE' }
  };
  var STU = [], CACHE = {}, SEQ = 0;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function prog() { try { return P[currentProgramme] ? currentProgramme : 'DP'; } catch (e) { return 'DP'; } }
  function cfg() { return P[prog()]; }
  function store() { try { if (typeof db !== 'undefined' && db) return db; } catch (e) {} return window.db || firebase.firestore(); }
  function go(url) { if (typeof window.__hhGo === 'function') return window.__hhGo(url); location.href = url; }
  function ts(x) { if (!x) return 0; if (x.toDate) return x.toDate().getTime(); if (x.seconds) return x.seconds * 1000; var t = new Date(x).getTime(); return isNaN(t) ? 0 : t; }
  function ago(x) { var t = ts(x); if (!t) return ''; var m = Math.round((Date.now() - t) / 60000); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; var h = Math.round(m / 60); if (h < 24) return h + ' h ago'; var d = Math.round(h / 24); if (d < 8) return d + ' day' + (d > 1 ? 's' : '') + ' ago'; return new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); }
  function due(a) { var t = ts(a.dueDate); return t ? new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'no due date'; }
  function progOf(s) { var l = ((s.level || '') + ' ' + (s.tags || []).join(' ')).toUpperCase(); if (l.indexOf('MYP') > -1) return 'MYP'; if (l.indexOf('IGCSE') > -1 || /\bIG\s?(9|10)\b/.test(l) || l.indexOf('IG ') === 0) return 'IGCSE'; if (l.indexOf('DP') > -1) return 'DP'; return ''; }
  function stuFor(x) { for (var i = 0; i < STU.length; i++) { var s = STU[i]; if (x.studentDocId === s.id || x.studentId === s.id || (s.studentId && x.studentId === s.studentId) || (s.uid && x.studentDocId === s.uid)) return s; } return null; }
  function subOf(x, s) { return x.studentDocId === s.id || x.studentId === s.id || (s.studentId && x.studentId === s.studentId) || (s.uid && x.studentDocId === s.uid); }
  function who(x) { var s = stuFor(x); return s ? (s.name || s.email || s.studentId) : (x.studentName || x.studentEmail || 'A student'); }
  function pct(x, a) {
    if (x.criterionLevels && Object.keys(x.criterionLevels).length) { var t = 0, n = 0; Object.keys(x.criterionLevels).forEach(function (k) { var v = +x.criterionLevels[k]; if (v > 0) { t += v; n++; } }); return n ? Math.round(t / (n * 8) * 100) : null; }
    var tm = (a && a.totalMarks) || x.totalMarks || 0; if (x.totalScore == null || !tm) return null; return Math.round(x.totalScore / tm * 100);
  }
  function isActive(a) { return !a.status || a.status === 'active'; }
  function markUrl(x) { return 'dp-teacher-assignments.html?prog=' + cfg().k + '&grade=' + encodeURIComponent(x.id); }
  function managerUrl(tab) { return 'dp-teacher-assignments.html?prog=' + cfg().k + (tab ? '&tab=' + tab : ''); }
  function createUrl() { return prog() === 'MYP' ? 'myp-test-builder.html' : managerUrl('assignments'); }

  /* ---------- small pieces of UI ---------- */
  var CSS = '' +
    '.hh-row{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.85);border:1px solid rgba(255,255,255,.95);margin-bottom:8px;font-size:13.5px;color:#1e2547}' +
    '.hh-row .t{flex:1;min-width:0}.hh-row .t b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hh-row .t span{color:#5d6788;font-size:12px}' +
    '.hh-btn{border:0;border-radius:999px;padding:6px 13px;font-weight:700;font-size:12.5px;cursor:pointer;background:linear-gradient(120deg,#6366f1,#8b5cf6 45%,#ec4899);color:#fff;white-space:nowrap;text-decoration:none}' +
    '.hh-btn.soft{background:#ede9fe;color:#6d28d9}.hh-btn.warn{background:#ffe4e6;color:#e11d48}' +
    '.hh-pill{display:inline-block;border-radius:999px;padding:2px 9px;font-size:11px;font-weight:800}' +
    '.hh-pill.sub{background:#ffe4e6;color:#e11d48}.hh-pill.gr{background:#fef3c7;color:#b45309}.hh-pill.rel{background:#dcfce7;color:#15803d}.hh-pill.dr{background:#e0f2fe;color:#0369a1}' +
    '.hh-empty{padding:14px;border-radius:12px;background:rgba(255,255,255,.6);color:#5d6788;font-size:13.5px;line-height:1.5}' +
    '.hh-more{display:inline-block;margin-top:6px;color:#6d28d9;font-weight:800;font-size:13px;cursor:pointer;text-decoration:none}' +
    '.stat-card.hh-click{cursor:pointer}' +
    '.hh-bar{height:8px;border-radius:9px;background:rgba(30,37,71,.08);overflow:hidden;margin-top:6px}.hh-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#34d3c3,#8b5cf6)}' +
    '.hh-sub{display:block;font-size:11.5px;color:#8f98b5;font-weight:600;margin-top:2px}' +
    '.hh-acts{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:12px}' +
    '#studentsTbody .hh-ib{margin-left:6px}';
  function addCss() { if ($('hhCss')) return; var s = document.createElement('style'); s.id = 'hhCss'; s.textContent = CSS; document.head.appendChild(s); }
  function pill(st) { var m = { submitted: ['sub', 'Needs marking'], graded: ['gr', 'Marked, not released'], released: ['rel', 'Released'], draft: ['dr', 'In progress'] }[st] || ['dr', st || '—']; return '<span class="hh-pill ' + m[0] + '">' + m[1] + '</span>'; }
  function wire(root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('[data-go]'), function (b) { if (b.__hh) return; b.__hh = true; b.onclick = function (e) { e.preventDefault(); go(b.getAttribute('data-go')); }; });
    Array.prototype.forEach.call((root || document).querySelectorAll('[data-tab]'), function (b) { if (b.__hh) return; b.__hh = true; b.onclick = function (e) { e.preventDefault(); switchTab(b.getAttribute('data-tab')); }; });
  }

  /* ---------- data ---------- */
  function loadAllStudents() {
    return store().collection('students').get().then(function (snap) { var a = []; snap.forEach(function (d) { var x = d.data(); x.id = d.id; a.push(x); }); STU = a; return a; });
  }
  function loadProg(p, fresh) {
    if (CACHE[p] && !fresh) return Promise.resolve(CACHE[p]);
    var c = P[p], out = { asg: [], subs: [], err: '' }, d = store();
    return Promise.all([
      d.collection(c.a).get().then(function (s) { s.forEach(function (x) { out.asg.push(Object.assign({ id: x.id }, x.data())); }); }).catch(function (e) { out.err += 'Assignments: ' + e.message + ' '; }),
      d.collection(c.s).get().then(function (s) { s.forEach(function (x) { out.subs.push(Object.assign({ id: x.id }, x.data())); }); }).catch(function (e) { out.err += 'Submissions: ' + e.message; })
    ]).then(function () { CACHE[p] = out; return out; });
  }
  function asgOf(D, x) { for (var i = 0; i < D.asg.length; i++) if (D.asg[i].id === x.assignmentId) return D.asg[i]; return null; }

  /* ---------- dashboard + assignments tab ---------- */
  function renderDash(D) {
    var p = prog(), c = cfg();
    var active = D.asg.filter(isActive), waiting = D.subs.filter(function (x) { return x.status === 'submitted'; });
    if ($('statAssignments')) $('statAssignments').textContent = active.length;
    if ($('statGrading')) $('statGrading').textContent = waiting.length;

    var recent = D.subs.filter(function (x) { return x.status && x.status !== 'draft' || x.startedAt; })
      .sort(function (a, b) { return (ts(b.submittedAt) || ts(b.gradedAt) || ts(b.startedAt)) - (ts(a.submittedAt) || ts(a.gradedAt) || ts(a.startedAt)); }).slice(0, 6);
    var ra = $('recentActivityList');
    if (ra) {
      ra.innerHTML = D.err ? '<li>Could not load ' + c.n + ' work: ' + esc(D.err) + '</li>' :
        recent.length ? recent.map(function (x) {
          var a = asgOf(D, x), t = a ? a.title : (x.assignmentTitle || 'Assignment');
          var btn = x.status === 'submitted' ? '<a class="hh-btn" href="#" data-go="' + esc(markUrl(x)) + '">Mark</a>' : x.status === 'graded' ? '<a class="hh-btn soft" href="#" data-go="marking-centre.html">Release</a>' : '';
          return '<li class="hh-row" style="margin:0"><div class="t"><b>' + esc(who(x)) + ' · ' + esc(t) + '</b><span>' + pill(x.status) + ' ' + esc(ago(x.submittedAt || x.startedAt)) + '</span></div>' + btn + '</li>';
        }).join('') + '<li style="background:none;border:0;padding:0"><a class="hh-more" href="#" data-go="marking-centre.html">All ' + c.n + ' work in Marking &amp; Progress →</a></li>'
        : '<li>No ' + c.n + ' submissions yet. When a student submits, it appears here with a Mark button.</li>';
      wire(ra);
    }

    var al = $('activeAssList');
    if (al) {
      al.innerHTML = D.err ? '<div class="hh-empty">' + esc(D.err) + '</div>' :
        active.length ? active.sort(function (a, b) { return (ts(a.dueDate) || 9e15) - (ts(b.dueDate) || 9e15); }).slice(0, 8).map(function (a) {
          var n = (a.studentIds || []).length, subs = D.subs.filter(function (x) { return x.assignmentId === a.id && x.status && x.status !== 'draft'; });
          var done = {}; subs.forEach(function (x) { done[x.studentDocId || x.studentId] = 1; });
          return '<div class="hh-row"><div class="t"><b>' + esc(a.title || 'Untitled') + '</b><span>' + esc((a.type || 'hw').toUpperCase()) + ' · due ' + esc(due(a)) + ' · ' + Object.keys(done).length + (n ? ' / ' + n : '') + ' submitted</span></div>' +
            '<a class="hh-btn soft" href="#" data-go="marking-centre.html#tests">Track</a></div>';
        }).join('') + (active.length > 8 ? '<a class="hh-more" href="#" data-go="' + esc(managerUrl('assignments')) + '">See all ' + active.length + ' →</a>' : '')
        : '<div class="hh-empty">No active ' + c.n + ' assignments. <a class="hh-more" href="#" data-go="' + esc(createUrl()) + '">Create one →</a></div>';
      wire(al);
    }

    var gl = $('gradingQueueList');
    if (gl) {
      var q = waiting.sort(function (a, b) { return ts(a.submittedAt) - ts(b.submittedAt); });
      gl.innerHTML = D.err ? '<div class="hh-empty">' + esc(D.err) + '</div>' :
        q.length ? q.slice(0, 8).map(function (x) {
          var a = asgOf(D, x);
          return '<div class="hh-row"><div class="t"><b>' + esc(who(x)) + '</b><span>' + esc(a ? a.title : 'Assignment') + ' · ' + esc(ago(x.submittedAt)) + (x.focusLossCount ? ' · left the test ' + x.focusLossCount + '×' : '') + '</span></div><a class="hh-btn" href="#" data-go="' + esc(markUrl(x)) + '">Mark</a></div>';
        }).join('') + '<a class="hh-more" href="#" data-go="marking-centre.html">Open Marking &amp; Progress →</a>'
        : '<div class="hh-empty">Nothing waiting to be marked in ' + c.n + '. ✅</div>';
      wire(gl);
    }
    renderAnalytics(D);
  }

  function renderAnalytics(D) {
    var sec = $('analytics'); if (!sec) return;
    var box = $('hhAnalytics');
    if (!box) { var old = sec.querySelector('.card'); box = document.createElement('div'); box.id = 'hhAnalytics'; box.className = 'card'; if (old) old.replaceWith(box); else sec.appendChild(box); }
    var rows = D.asg.slice().sort(function (a, b) { return ts(b.createdAt || b.dueDate) - ts(a.createdAt || a.dueDate); }).map(function (a) {
      var subs = D.subs.filter(function (x) { return x.assignmentId === a.id; });
      var marked = subs.filter(function (x) { return x.status === 'graded' || x.status === 'released'; });
      var ps = marked.map(function (x) { return pct(x, a); }).filter(function (v) { return v != null; });
      var avg = ps.length ? Math.round(ps.reduce(function (s, v) { return s + v; }, 0) / ps.length) : null;
      var n = (a.studentIds || []).length, sent = subs.filter(function (x) { return x.status && x.status !== 'draft'; }).length;
      return '<div class="hh-row" style="display:block"><div style="display:flex;justify-content:space-between;gap:10px"><b>' + esc(a.title || 'Untitled') + '</b><span style="color:#5d6788;font-size:12px">' + sent + (n ? ' / ' + n : '') + ' submitted · ' + marked.length + ' marked · average ' + (avg == null ? '—' : avg + '%') + '</span></div>' +
        '<div class="hh-bar"><i style="width:' + (avg || 0) + '%"></i></div></div>';
    });
    box.innerHTML = '<h3 style="margin-bottom:12px">' + cfg().n + ' results by assignment</h3>' +
      (rows.length ? rows.join('') : '<div class="hh-empty">No ' + cfg().n + ' assignments yet.</div>') +
      '<div class="hh-acts"><a class="hh-btn" href="#" data-go="marking-centre.html#students">Progress of each student →</a></div>';
    wire(box);
  }

  function hubLoadDashboardData() {
    var my = ++SEQ, p = prog();
    ['statAssignments', 'statGrading'].forEach(function (id) { if ($(id)) $(id).textContent = '…'; });
    var ra = $('recentActivityList'); if (ra) ra.innerHTML = '<li>Loading ' + P[p].n + ' activity…</li>';
    return (STU.length ? Promise.resolve() : loadAllStudents().catch(function () {}))
      .then(function () { return loadProg(p, true); })
      .then(function (D) { if (my === SEQ) renderDash(D); })
      .catch(function (e) { if (ra) ra.innerHTML = '<li>Could not load: ' + esc(e.message) + '</li>'; });
  }

  /* ---------- students ---------- */
  function hubLoadStudents() {
    var p = prog();
    return loadAllStudents().then(function (all) {
      var list = all.filter(function (s) { return progOf(s) === p; }), tags = {};
      list.forEach(function (s) { (s.tags || []).forEach(function (t) { tags[t] = 1; }); });
      try { allStudents = list; } catch (e) { window.allStudents = list; }
      var tf = $('studentTagFilter'); if (tf) tf.innerHTML = '<option value="ALL">All Tags</option>' + Object.keys(tags).map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join('');
      if ($('statStudents')) $('statStudents').textContent = list.length;
      window.renderStudents();
      return loadProg(p).then(function () { window.renderStudents(); });
    }).catch(function (e) { var tb = $('studentsTbody'); if (tb) tb.innerHTML = '<tr><td colspan="5">Could not load students: ' + esc(e.message) + '</td></tr>'; });
  }

  function hubRenderStudents() {
    var tb = $('studentsTbody'); if (!tb) return;
    var list; try { list = allStudents; } catch (e) { list = window.allStudents || []; }
    var search = ($('studentSearch') ? $('studentSearch').value : '').toLowerCase();
    var lv = $('studentFilter') ? $('studentFilter').value : 'ALL', tg = $('studentTagFilter') ? $('studentTagFilter').value : 'ALL';
    var D = CACHE[prog()];
    var rows = list.filter(function (s) {
      var L = String(s.level || '').toUpperCase();
      var okL = lv === 'ALL' || (lv === 'CORE' ? L.indexOf('CORE') > -1 : lv === 'EXT' ? L.indexOf('EXT') > -1 : L.indexOf(lv) > -1);
      var okS = !search || String(s.name || '').toLowerCase().indexOf(search) > -1 || String(s.email || '').toLowerCase().indexOf(search) > -1;
      return okL && okS && (tg === 'ALL' || (s.tags || []).indexOf(tg) > -1);
    }).sort(function (a, b) { return String(a.name || a.email || '').localeCompare(String(b.name || b.email || '')); });
    if (!rows.length) { tb.innerHTML = '<tr><td colspan="5">No ' + cfg().n + ' students found.' + (list.length ? '' : ' Students appear here once they register with level ' + cfg().n + '.') + '</td></tr>'; return; }
    tb.innerHTML = rows.map(function (s) {
      var info = '';
      if (D) {
        var mine = D.subs.filter(function (x) { return subOf(x, s); });
        var sent = mine.filter(function (x) { return x.status && x.status !== 'draft'; }), wait = mine.filter(function (x) { return x.status === 'submitted'; });
        var ps = mine.filter(function (x) { return x.status === 'graded' || x.status === 'released'; }).map(function (x) { return pct(x, asgOf(D, x)); }).filter(function (v) { return v != null; });
        var avg = ps.length ? Math.round(ps.reduce(function (t, v) { return t + v; }, 0) / ps.length) + '%' : '—';
        info = '<span class="hh-sub">' + sent.length + ' submitted · ' + wait.length + ' waiting · average ' + avg + '</span>';
      }
      var L = String(s.level || ''), cls = /HL/.test(L) ? 'hl' : 'sl';
      var joined = s.registeredAt ? new Date(ts(s.registeredAt)).toLocaleDateString() : '-';
      return '<tr><td style="font-weight:600;">' + esc(s.name || 'Unknown') + info + '</td>' +
        '<td style="color:var(--text-muted);font-size:13px;">' + esc(s.email || '-') + '</td>' +
        '<td><span class="badge ' + cls + '">' + esc(L || 'N/A') + '</span></td>' +
        '<td style="font-size:13px;">' + esc(joined) + '</td>' +
        '<td style="white-space:nowrap"><button class="btn-icon" title="Progress" data-go="marking-centre.html#student=' + encodeURIComponent(s.id) + '">📈</button>' +
        '<button class="btn-icon hh-ib" title="Edit" data-edit="' + esc(s.id) + '">✏️</button>' +
        '<button class="btn-icon hh-ib" title="Remove student" data-del="' + esc(s.id) + '" style="color:#f28b82;">🗑️</button></td></tr>';
    }).join('');
    wire(tb);
    Array.prototype.forEach.call(tb.querySelectorAll('[data-edit]'), function (b) { b.onclick = function () { editStudent(b.getAttribute('data-edit')); }; });
    Array.prototype.forEach.call(tb.querySelectorAll('[data-del]'), function (b) { b.onclick = function () { removeStudent(b.getAttribute('data-del')); }; });
  }

  function removeStudent(id) {
    var s = STU.filter(function (x) { return x.id === id; })[0]; if (!s) return;
    if (!confirm('Remove ' + (s.name || s.email || 'this student') + ' from your student list?\n\nTheir submitted work and marks are kept. They can register again later.')) return;
    store().collection('students').doc(id).delete().then(function () { CACHE = {}; hubLoadStudents(); }).catch(function (e) { alert('Could not remove: ' + e.message); });
  }

  /* ---------- buttons ---------- */
  function fixButtons() {
    var p = prog(), c = cfg();
    var ass = $('openAssignmentsBtn');
    if (ass) {
      ass.textContent = 'Open ' + c.n + ' Assignments & Grading';
      ass.onclick = function () { go(managerUrl()); };
      var row = $('hhAssActs');
      if (!row) { row = document.createElement('div'); row.id = 'hhAssActs'; row.className = 'hh-acts'; ass.parentNode.insertBefore(row, ass.nextSibling); ass.parentNode.style.textAlign = 'center'; }
      row.innerHTML = (p === 'MYP' ? '<button class="btn-outline" data-go="myp-test-builder.html">🪄 MYP Test Builder</button>' : '<button class="btn-outline" data-go="' + esc(managerUrl('assignments')) + '">➕ New assignment</button>') +
        '<button class="btn-outline" data-go="marking-centre.html">✓ Marking &amp; Progress</button>';
      wire(row);
    }
    var qb = $('openQbankBtn');
    if (qb) { var f = { DP: 'dp-question-bank.html', MYP: 'myp-question-bank.html', IGCSE: 'igcse-question-bank.html' }[p]; qb.onclick = function () { go(f); }; }

    var dash = $('dashboard');
    if (dash) {
      if (!fixButtons.qa) fixButtons.qa = Array.prototype.slice.call(dash.querySelectorAll('.btn-outline[onclick]'));
      var qa = fixButtons.qa;
      if (qa[0]) { qa[0].textContent = p === 'MYP' ? 'Create New MYP Test' : 'Create New ' + c.n + ' Assignment'; qa[0].onclick = function () { go(createUrl()); }; }
      if (qa[1]) qa[1].onclick = function () { switchTab('qbank'); };
      if (qa[2]) qa[2].onclick = function () { go('whiteboard.html'); };
      var holder = qa[0] && qa[0].parentNode;
      if (holder && !$('hhMarkBtn')) {
        var m = document.createElement('button'); m.id = 'hhMarkBtn'; m.className = 'btn-outline'; m.textContent = 'Mark submitted work'; m.onclick = function () { go('marking-centre.html'); };
        var s2 = document.createElement('button'); s2.className = 'btn-outline'; s2.textContent = 'Student progress'; s2.onclick = function () { go('marking-centre.html#students'); };
        holder.insertBefore(s2, holder.firstChild); holder.insertBefore(m, holder.firstChild);
      }
      var cards = dash.querySelectorAll('.stat-card');
      var acts = [function () { switchTab('students'); }, function () { switchTab('assignments'); }, function () { go('marking-centre.html'); }];
      Array.prototype.forEach.call(cards, function (el, i) { if (acts[i]) { el.classList.add('hh-click'); el.title = ['See students', 'See assignments', 'Mark submitted work'][i]; el.onclick = acts[i]; } });
    }
    var lf = $('studentFilter');
    if (lf && p === 'MYP' && lf.options.length < 2) lf.innerHTML = '<option value="ALL">All MYP</option><option value="MYP 4">MYP 4</option><option value="MYP 5">MYP 5</option>';
  }

  /* ---------- install ---------- */
  function install() {
    addCss();
    window.loadDashboardData = hubLoadDashboardData;
    window.loadStudents = hubLoadStudents;
    window.renderStudents = hubRenderStudents;
    var orig = window.setProgramme;
    if (typeof orig === 'function' && !orig.__hh) {
      var w = function (p) { var r = orig.apply(this, arguments); try { fixButtons(); } catch (e) { console.warn('hub-helper', e); } return r; };
      w.__hh = true; window.setProgramme = w;
    }
    var sw = window.switchTab;
    if (typeof sw === 'function' && !sw.__hh) {
      var w2 = function (t) { var r = sw.apply(this, arguments); if ((t === 'assignments' || t === 'analytics') && CACHE[prog()]) renderDash(CACHE[prog()]); return r; };
      w2.__hh = true; window.switchTab = w2;
    }
    fixButtons();
  }
  var started = false;
  function start() {
    var ov = $('passwordOverlay');
    if (ov && getComputedStyle(ov).display !== 'none') return;
    try { if (!firebase.auth().currentUser) return; } catch (e) { return; }
    if (started) return; started = true;
    hubLoadStudents(); hubLoadDashboardData(); fixButtons();
  }
  install();
  var prevAuth = window.tgOnAuthorized;
  window.tgOnAuthorized = function () { if (typeof prevAuth === 'function') { try { prevAuth(); } catch (e) {} } setTimeout(start, 50); };
  try { firebase.auth().onAuthStateChanged(function (u) { if (u) setTimeout(start, 80); }); } catch (e) {}
  start();
  window.hubRefresh = function () { CACHE = {}; STU = []; hubLoadStudents(); hubLoadDashboardData(); };
})();
