/* ==========================================================================
   student-boost.js · Atul Soral Physicism
   Adds to the student dashboard (dp-student-dashboard.html), without changing
   how tests are stored or marked:
     1. Progress & rewards: physics levels + XP, weekly streak, badges,
        score trend, best score, mastery by theme, "next up" countdown
     2. Results the moment they're released: score pop-up + confetti
     3. Exam mode for timed tests: full screen, copy/paste/print blocked,
        name watermark, second-tab detection, live strike counter.
        Leaving full screen for 10 s counts as one of the existing 3 strikes.
   Everything is worked out from the student's own submissions; nothing new
   is stored except a short list of exam events on their own submission.
   Load it just before </body>, after the page's own script.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__aspBoost) return; window.__aspBoost = true;

  /* ---------------- helpers ---------------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toDate(t) { if (!t) return null; if (t.toDate) return t.toDate(); var d = new Date(t); return isNaN(d) ? null : d; }
  function uid() { return window.studentDocId || (window.currentUser && window.currentUser.uid) || window.studentId || 'me'; }
  var MEM = {};
  function store(k, v) {
    var key = 'aspBoost_' + k + '_' + ctx().prog + '_' + uid();
    try { if (v === undefined) return JSON.parse(localStorage.getItem(key) || 'null'); localStorage.setItem(key, JSON.stringify(v)); }
    catch (e) { if (v === undefined) return key in MEM ? MEM[key] : null; MEM[key] = v; }
  }
  function weekKey(d) { var x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); var day = x.getUTCDay() || 7; x.setUTCDate(x.getUTCDate() + 4 - day); var y = new Date(Date.UTC(x.getUTCFullYear(), 0, 1)); return x.getUTCFullYear() * 100 + Math.ceil(((x - y) / 864e5 + 1) / 7); }
  function prevWeek(k) { var d = new Date(Date.UTC(Math.floor(k / 100), 0, 4 + ((k % 100) - 1) * 7 - 7)); return weekKey(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); }

  var LEVELS = ['Quark', 'Electron', 'Photon', 'Proton', 'Neutron', 'Nucleus', 'Atom', 'Molecule', 'Planet', 'Star', 'Supernova', 'Galaxy'];

  /* Which course and page are we on?
       dashboard = dp-student-dashboard.html (DP, and IGCSE/MYP via ?prog=)
       myphome   = myp-practice.html (MYP students' home page)              */
  var MASTERY = {
    dp:    { title: 'Mastery by theme', keys: { A: 'Space, time & motion', B: 'Particulate nature of matter', C: 'Wave behaviour', D: 'Fields', E: 'Nuclear & quantum' }, re: /\b([A-E])\.\d/, explorer: 'Complete work in 3 different themes' },
    igcse: { title: 'Mastery by topic', keys: { 1: 'Motion, forces & energy', 2: 'Thermal physics', 3: 'Waves', 4: 'Electricity & magnetism', 5: 'Nuclear physics', 6: 'Space physics' }, re: /\b([1-6])\.\d/, explorer: 'Complete work in 3 different topics' },
    myp:   { title: 'Criteria levels', keys: { A: 'Knowing & understanding', B: 'Inquiring & designing', C: 'Processing & evaluating', D: 'Reflecting on impacts of science' }, crit: true, explorer: 'Be assessed on all 4 criteria' }
  };
  function ctx() {
    var onMypHome = Array.isArray(window.mypAssignments) && typeof window.renderMYPAssignments === 'function' && !$('attemptView');
    if (onMypHome) return { prog: 'myp', page: 'myphome', asg: window.mypAssignments || [], subs: window.mypSubmissions || [], start: 'startMYPAssign', fb: 'viewMYPFeedback' };
    var p = window.currentProgramme === 'myp' ? 'myp' : (window.currentProgramme === 'igcse' ? 'igcse' : 'dp');
    return { prog: p, page: 'dashboard', asg: window.allAssignments || [], subs: window.allSubmissions || [], start: 'startTask', fb: 'viewFeedback' };
  }
  /* percentage for one marked submission: marks for DP/IGCSE, criterion levels (out of 8) for MYP */
  function pctOf(s, a) {
    if (s.criterionLevels && typeof s.criterionLevels === 'object') {
      var t = 0, n = 0; ['A', 'B', 'C', 'D'].forEach(function (c) { var v = parseFloat(s.criterionLevels[c]); if (!isNaN(v)) { t += v; n++; } });
      return n ? Math.round(100 * t / (n * 8)) : null;
    }
    if (typeof s.totalScore === 'number' && (a.totalMarks || 0) > 0) return Math.round(100 * s.totalScore / a.totalMarks);
    return null;
  }
  function scoreText(s, a) {
    if (s.criterionLevels) return ['A', 'B', 'C', 'D'].filter(function (c) { return s.criterionLevels[c] !== undefined; }).map(function (c) { return 'Crit ' + c + ': ' + s.criterionLevels[c]; }).join(' · ');
    return s.totalScore + ' / ' + a.totalMarks + ' marks';
  }

  /* ---------------- work out the student's progress ---------------- */
  function compute() {
    var C = ctx(), M = MASTERY[C.prog];
    var asg = C.asg, subs = C.subs;
    var byId = {}; asg.forEach(function (a) { byId[a.id] = a; });
    var done = subs.filter(function (s) { return s.status && s.status !== 'draft' && byId[s.assignmentId]; });
    var scored = done.filter(function (s) { return (s.status === 'graded' || s.status === 'released') && pctOf(s, byId[s.assignmentId]) != null; })
      .map(function (s) { var a = byId[s.assignmentId]; return { s: s, a: a, pct: pctOf(s, a), at: toDate(s.submittedAt) || toDate(s.startedAt) || new Date(0) }; })
      .sort(function (x, y) { return x.at - y.at; });

    var onTime = done.filter(function (s) { var a = byId[s.assignmentId], at = toDate(s.submittedAt); return a.dueDate && at && at <= new Date(a.dueDate); }).length;
    var early = done.filter(function (s) { var a = byId[s.assignmentId], at = toDate(s.submittedAt); return a.dueDate && at && (new Date(a.dueDate) - at) > 864e5; }).length;
    var focused = done.filter(function (s) { var a = byId[s.assignmentId]; return a.type !== 'hw' && !(s.focusLossCount > 0); }).length;

    // improvement on a retake
    var comeback = false, perAsg = {};
    scored.forEach(function (r) { (perAsg[r.a.id] = perAsg[r.a.id] || []).push(r); });
    Object.keys(perAsg).forEach(function (k) { var l = perAsg[k]; for (var i = 1; i < l.length; i++) if (l[i].pct > l[i - 1].pct) comeback = true; });

    // weekly streak (weeks in a row with at least one finished task)
    var weeks = {}; done.forEach(function (s) { var d = toDate(s.submittedAt) || toDate(s.startedAt); if (d) weeks[weekKey(d)] = 1; });
    var wk = weekKey(new Date()), streak = 0; if (!weeks[wk]) wk = prevWeek(wk);
    while (weeks[wk]) { streak++; wk = prevWeek(wk); }

    // mastery: DP themes A–E / IGCSE topics 1–6 from task titles ("E.3 …", "4.3 …"); MYP criteria A–D from levels
    var mastery = {};
    scored.forEach(function (r) {
      if (M.crit) {
        var L = r.s.criterionLevels || {};
        Object.keys(M.keys).forEach(function (c) { var v = parseFloat(L[c]); if (!isNaN(v)) (mastery[c] = mastery[c] || []).push(Math.round(100 * v / 8)); });
      } else {
        var m = M.re.exec(r.a.title || r.a.topic || ''); if (m) (mastery[m[1]] = mastery[m[1]] || []).push(r.pct);
      }
    });
    var themesDone = Object.keys(mastery).length, explorerNeed = M.crit ? 4 : 3;

    var best = scored.reduce(function (m, r) { return r.pct > m ? r.pct : m; }, 0);
    var avg = scored.length ? Math.round(scored.reduce(function (t, r) { return t + r.pct; }, 0) / scored.length) : null;

    var badges = [
      { id: 'first', ic: '🚀', name: 'First Launch', how: 'Finish your first task', got: done.length >= 1 },
      { id: 'ontime', ic: '⏰', name: 'Right on Time', how: 'Hand in 3 tasks before the deadline', got: onTime >= 3 },
      { id: 'early', ic: '🌅', name: 'Early Bird', how: 'Hand in a task a full day early', got: early >= 1 },
      { id: 'focus', ic: '🧘', name: 'Laser Focus', how: 'Finish a timed test with no focus warnings', got: focused >= 1 },
      { id: 'sharp', ic: '🎯', name: 'Sharpshooter', how: M.crit ? 'Average level 7 or more on a task' : 'Score 80% or more', got: M.crit ? best >= 87 : best >= 80 },
      { id: 'perfect', ic: '💯', name: M.crit ? 'Top Level' : 'Full Marks', how: M.crit ? 'Get level 8 on every criterion in a task' : 'Score 100% on any task', got: best >= 100 },
      { id: 'comeback', ic: '📈', name: 'Comeback', how: 'Beat your score on a retake', got: comeback },
      { id: 'streak', ic: '🔥', name: 'On Fire', how: 'Finish work 3 weeks in a row', got: streak >= 3 },
      { id: 'explorer', ic: '🌌', name: 'Explorer', how: M.explorer, got: themesDone >= explorerNeed },
      { id: 'ten', ic: '🏅', name: 'Ten Down', how: 'Finish 10 tasks', got: done.length >= 10 }
    ];
    var gotCount = badges.filter(function (b) { return b.got; }).length;
    var xp = done.length * 20 + scored.reduce(function (t, r) { return t + Math.round(r.pct / 5); }, 0) + onTime * 10 + gotCount * 25;
    var lvl = Math.min(LEVELS.length - 1, Math.floor(xp / 150));

    var next = asg.filter(function (a) { return a.status !== 'closed' && a.dueDate && !subs.some(function (s) { return s.assignmentId === a.id; }); })
      .sort(function (x, y) { return new Date(x.dueDate) - new Date(y.dueDate); })[0] || null;

    return { C: C, M: M, done: done, scored: scored, best: best, avg: avg, streak: streak, badges: badges, xp: xp, lvl: lvl, mastery: mastery, next: next, byId: byId };
  }

  /* ---------------- progress panel ---------------- */
  function sparkline(pts) {
    if (pts.length < 2) return '<div class="sb-empty">Your score trend appears after two marked tasks.</div>';
    var w = 260, h = 70, n = pts.length, step = w / (n - 1);
    var xy = pts.map(function (p, i) { return [Math.round(i * step), Math.round(h - 6 - (p / 100) * (h - 12))]; });
    var line = xy.map(function (p) { return p.join(','); }).join(' ');
    var area = '0,' + h + ' ' + line + ' ' + w + ',' + h;
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" class="sb-spark" preserveAspectRatio="none"><defs><linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".35"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></linearGradient></defs>' +
      '<polygon points="' + area + '" fill="url(#sbg)"/><polyline points="' + line + '" fill="none" stroke="#8b5cf6" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      xy.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.2" fill="#fff" stroke="#ec4899" stroke-width="2"/>'; }).join('') + '</svg>';
  }
  var countdownTimer = null;
  function renderPanel() {
    var P = compute(), C = P.C, M = P.M;
    var el = $('sbPanel');
    if (!el) {
      el = document.createElement('div'); el.id = 'sbPanel';
      if (C.page === 'myphome') {
        var sec = $('asgnSection'); if (!sec) return;
        var hdr = sec.querySelector('.section-hdr');
        if (hdr && hdr.nextSibling) sec.insertBefore(el, hdr.nextSibling); else sec.insertBefore(el, sec.firstChild);
      } else {
        var wrap = document.querySelector('.wrap'); if (!wrap) return;
        wrap.insertBefore(el, wrap.querySelector('.section'));
      }
    }
    function fmt(p) { return p == null ? '—' : (M.crit ? (p * 8 / 100).toFixed(1) + ' / 8' : p + '%'); }
    var into = P.xp % 150, pctLvl = Math.round(100 * into / 150);
    var nextLvl = P.lvl < LEVELS.length - 1 ? LEVELS[P.lvl + 1] : 'max level';
    var last = P.scored.length ? P.scored[P.scored.length - 1] : null;

    var masteryHtml = Object.keys(M.keys).map(function (t) {
      var l = P.mastery[t]; var v = l ? Math.round(l.reduce(function (a, b) { return a + b; }, 0) / l.length) : null;
      return '<div class="sb-m"><span class="sb-mt"><b>' + t + '</b> ' + esc(M.keys[t]) + '</span><span class="sb-mv">' + fmt(v) + '</span>' +
        '<div class="sb-bar"><i style="width:' + (v || 0) + '%;background:' + (v == null ? 'transparent' : v >= 75 ? 'var(--sb-g-mint)' : v >= 50 ? 'var(--sb-g-teal)' : 'var(--sb-g-amber)') + '"></i></div></div>';
    }).join('');

    var badgesHtml = P.badges.map(function (b) {
      return '<div class="sb-badge' + (b.got ? ' got' : '') + '" title="' + esc(b.how) + '"><span class="sb-bi">' + b.ic + '</span><b>' + esc(b.name) + '</b><small>' + esc(b.got ? 'Earned' : b.how) + '</small></div>';
    }).join('');

    var nextHtml = P.next
      ? '<div class="sb-next-t">' + esc(P.next.title || 'Next task') + '</div><div class="sb-count" id="sbCount"></div>' +
        '<button class="sb-btn" onclick="' + C.start + '(\'' + esc(P.next.id) + '\')">' + (P.next.type === 'hw' ? '📝 Start now' : '🚀 Start test') + '</button>'
      : '<div class="sb-next-t">Nothing due 🎉</div><div class="sb-empty">You are all caught up. Try a simulation or practise past questions.</div>';

    el.innerHTML =
      '<div class="sb-grid">' +
        '<div class="sb-card sb-level"><div class="sb-lbl">Your level</div><div class="sb-lv">' + ['⚛️','⚡','💡','🔴','⚪','🟣','🧿','🧬','🪐','⭐','💥','🌌'][P.lvl] + ' ' + LEVELS[P.lvl] + '</div>' +
          '<div class="sb-xpbar"><i style="width:' + pctLvl + '%"></i></div><div class="sb-sub">' + P.xp + ' XP · ' + (150 - into) + ' XP to ' + nextLvl + '</div></div>' +
        '<div class="sb-card sb-streak"><div class="sb-lbl">Weekly streak</div><div class="sb-big">🔥 ' + P.streak + '</div><div class="sb-sub">' + (P.streak ? 'weeks in a row. Keep it going!' : 'Finish a task this week to start one') + '</div></div>' +
        '<div class="sb-card sb-best"><div class="sb-lbl">' + (M.crit ? 'Best average level' : 'Best score') + '</div><div class="sb-big">' + (P.scored.length ? fmt(P.best) : '—') + '</div><div class="sb-sub">' + (P.avg == null ? 'No marks yet' : 'Average ' + fmt(P.avg) + (last ? ' · last ' + fmt(last.pct) : '')) + '</div></div>' +
        '<div class="sb-card sb-nextc"><div class="sb-lbl">Next up</div>' + nextHtml + '</div>' +
      '</div>' +
      '<div class="sb-grid2">' +
        '<div class="sb-card"><h4>📈 ' + (M.crit ? 'Level trend' : 'Score trend') + '</h4>' + sparkline(P.scored.slice(-10).map(function (r) { return r.pct; })) + '</div>' +
        '<div class="sb-card"><h4>🧭 ' + M.title + '</h4>' + masteryHtml + '</div>' +
      '</div>' +
      '<div class="sb-card"><h4>🏆 Badges <span class="sb-tag">' + P.badges.filter(function (b) { return b.got; }).length + ' of ' + P.badges.length + '</span></h4><div class="sb-badges">' + badgesHtml + '</div></div>';

    if (countdownTimer) clearInterval(countdownTimer);
    if (P.next) {
      var due = new Date(P.next.dueDate);
      var tick = function () {
        var c = $('sbCount'); if (!c) return;
        var ms = due - new Date();
        if (ms <= 0) { c.innerHTML = '<span class="sb-late">⚠️ Overdue</span>'; return; }
        var d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4), s = Math.floor(ms % 6e4 / 1e3);
        c.innerHTML = '<span><b>' + d + '</b>d</span><span><b>' + h + '</b>h</span><span><b>' + m + '</b>m</span><span><b>' + s + '</b>s</span>';
      };
      tick(); countdownTimer = setInterval(tick, 1000);
    }
    celebrate(P);
  }

  /* ---------------- new badges + newly released results ---------------- */
  function celebrate(P) {
    function isRel(s) { return s.status === 'released' && pctOf(s, P.byId[s.assignmentId]) != null; }
    var seenB = store('badges') || null, gotIds = P.badges.filter(function (b) { return b.got; }).map(function (b) { return b.id; });
    var seenR = store('released'), relIds = P.done.filter(isRel).map(function (s) { return s.id; });
    if (seenB === null || seenR === null) { store('badges', gotIds); store('released', relIds); return; } // first visit: no fireworks for old work
    var newB = P.badges.filter(function (b) { return b.got && seenB.indexOf(b.id) === -1; });
    var newR = P.done.filter(function (s) { return isRel(s) && seenR.indexOf(s.id) === -1; });
    store('badges', gotIds); store('released', relIds);
    if (!newB.length && !newR.length) return;
    var html = '';
    newR.slice(0, 3).forEach(function (s) {
      var a = P.byId[s.assignmentId], pct = pctOf(s, a) || 0;
      var ring = P.M.crit ? (pct * 8 / 100).toFixed(1) : pct + '%';
      var msg = pct >= 90 ? 'Outstanding!' : pct >= 75 ? 'Great work!' : pct >= 50 ? 'Good effort, see the feedback to push higher.' : 'Look through the feedback. Every mistake shows you what to practise.';
      html += '<div class="sb-res"><div class="sb-ring" style="--p:' + pct + '"><span>' + ring + '</span></div><div><b>' + esc(a.title) + '</b><div class="sb-sub">' + esc(scoreText(s, a)) + ' · ' + msg + '</div>' +
        '<button class="sb-btn" onclick="document.getElementById(\'sbPop\').remove();' + P.C.fb + '(\'' + esc(a.id) + '\')">See feedback</button></div></div>';
    });
    newB.forEach(function (b) { html += '<div class="sb-res"><div class="sb-bigic">' + b.ic + '</div><div><b>New badge: ' + esc(b.name) + '</b><div class="sb-sub">' + esc(b.how) + '</div></div></div>'; });
    var pop = document.createElement('div'); pop.id = 'sbPop';
    pop.innerHTML = '<div class="sb-popbox"><h3>' + (newR.length ? '🎉 Your result is in' : '🏆 Badge unlocked') + '</h3>' + html + '<button class="sb-btn ghost" onclick="document.getElementById(\'sbPop\').remove()">Close</button></div>';
    document.body.appendChild(pop);
    confetti();
  }
  function confetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('canvas'); c.className = 'sb-confetti'; document.body.appendChild(c);
    var x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight;
    var cols = ['#8b5cf6', '#ec4899', '#34d3c3', '#3b9cf6', '#fbbf24', '#f97362'];
    var ps = []; for (var i = 0; i < 140; i++) ps.push({ x: W / 2 + (Math.random() - .5) * 200, y: H * .35, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 4, r: Math.random() * 6 + 3, c: cols[i % cols.length], a: Math.random() * 6 });
    var t = 0;
    (function f() {
      x.clearRect(0, 0, W, H); t++;
      ps.forEach(function (p) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.a += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
      if (t < 160) requestAnimationFrame(f); else c.remove();
    })();
  }

  /* ---------------- exam mode for timed tests ---------------- */
  var exam = { on: false, sub: null, grace: null, toastT: null, bc: null, tab: Math.random().toString(36).slice(2) };
  var fsSupported = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  function isFs() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function goFs() { var d = document.documentElement; var r = d.requestFullscreen ? d.requestFullscreen() : (d.webkitRequestFullscreen && d.webkitRequestFullscreen()); if (r && r.catch) r.catch(function () {}); }
  function logEvent(kind) {
    try {
      if (!window.attemptingSubmission || !window.db || typeof window.col !== 'function') return;
      window.db.collection(window.col('dpSubmissions')).doc(window.attemptingSubmission.id).update({
        examEvents: firebase.firestore.FieldValue.arrayUnion({ event: kind, at: new Date().toISOString() })
      }).catch(function () {});
    } catch (e) {}
  }
  function examToast(msg) {
    var t = $('sbExamToast'); if (!t) { t = document.createElement('div'); t.id = 'sbExamToast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(exam.toastT); exam.toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function overlay(id, html) {
    var o = $(id); if (!o) { o = document.createElement('div'); o.id = id; o.className = 'sb-exam-ov'; document.body.appendChild(o); }
    o.innerHTML = '<div class="sb-exam-box">' + html + '</div>'; o.style.display = 'flex'; return o;
  }
  function hide(id) { var o = $(id); if (o) o.style.display = 'none'; }

  function watermark() {
    var name = (window.studentName || 'Student') + ' · ' + (window.studentId || '') + ' · ' + new Date().toLocaleDateString('en-GB');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="200"><text x="20" y="110" transform="rotate(-24 180 100)" font-family="Segoe UI,Arial" font-size="15" fill="#1e2547" fill-opacity="0.07">' + esc(name) + '</text></svg>';
    var w = $('sbWatermark'); if (!w) { w = document.createElement('div'); w.id = 'sbWatermark'; document.body.appendChild(w); }
    w.style.backgroundImage = 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")'; w.style.display = 'block';
  }
  function strikeChip() {
    var host = $('attemptTimerContainer'); if (!host) return;
    var c = $('sbStrikes'); if (!c) { c = document.createElement('span'); c.id = 'sbStrikes'; host.parentNode.insertBefore(c, host.nextSibling); }
    var used = window.focusLossCount || 0, left = Math.max(0, 3 - used);
    c.className = 'sb-strikes' + (used ? ' warn' : '');
    c.innerHTML = (used ? '⚠️ ' : '🛡️ ') + left + ' warning' + (left === 1 ? '' : 's') + ' left';
  }

  function blockKeys(e) {
    if (!exam.on) return;
    var k = (e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey;
    var inBox = /^(textarea|input)$/i.test((e.target && e.target.tagName) || '');
    if (e.key === 'F12' || (mod && e.shiftKey && /^[ijc]$/.test(k)) || (mod && /^[cvxpsu]$/.test(k)) || (mod && k === 'a' && !inBox)) {
      e.preventDefault(); e.stopPropagation(); examToast('🔒 That shortcut is turned off during the test'); logEvent('blocked_' + (mod ? 'ctrl_' : '') + k);
    }
  }
  function keyUp(e) { if (exam.on && e.key === 'PrintScreen') { examToast('📸 Screenshots are recorded during tests'); logEvent('screenshot_key'); } }
  function blockClip(e) { if (!exam.on) return; e.preventDefault(); examToast(e.type === 'paste' ? '🔒 Pasting is turned off during the test' : '🔒 Copying is turned off during the test'); logEvent(e.type); }
  function blockMenu(e) { if (exam.on) { e.preventDefault(); } }
  function blockSelect(e) { if (exam.on && !/^(textarea|input)$/i.test((e.target && e.target.tagName) || '')) e.preventDefault(); }

  function onFsChange() {
    if (!exam.on) return;
    if (isFs()) { hide('sbFsReturn'); clearInterval(exam.grace); exam.grace = null; return; }
    if (window.submitting) return;
    logEvent('fullscreen_exit');
    var left = 10, dialog = !!window.isShowingDialog;
    var o = overlay('sbFsReturn', '<div class="sb-exam-ic">⛶</div><h3>Go back to full screen</h3><p>Tests must stay in full screen.' + (dialog ? '' : ' Return within <b id="sbFsLeft">10</b> seconds or this counts as a warning.') + '</p><button class="sb-btn" id="sbFsBack">Return to full screen</button>');
    o.querySelector('#sbFsBack').onclick = goFs;
    clearInterval(exam.grace);
    if (dialog) return;
    exam.grace = setInterval(function () {
      left--; var l = $('sbFsLeft'); if (l) l.textContent = left;
      if (left <= 0) {
        clearInterval(exam.grace); exam.grace = null;
        if (!isFs() && exam.on && typeof window.handleFocusLoss === 'function') window.handleFocusLoss('fullscreen_exit');
        strikeChip();
      }
    }, 1000);
  }

  function startExam(assignment, submission) {
    exam.on = true; exam.sub = submission && submission.id;
    document.documentElement.classList.add('sb-exam');
    watermark(); strikeChip();
    exam.chipT = setInterval(strikeChip, 1500);
    // one tab only
    try {
      if ('BroadcastChannel' in window) {
        exam.bc = exam.bc || new BroadcastChannel('asp-exam');
        exam.bc.onmessage = function (m) {
          var d = m.data || {}; if (!exam.on || d.sub !== exam.sub || d.tab === exam.tab) return;
          if (d.type === 'hello') { exam.bc.postMessage({ type: 'here', sub: exam.sub, tab: exam.tab }); logEvent('second_tab_opened'); examToast('⚠️ This test was opened in another tab. That has been recorded.'); }
          if (d.type === 'here') { overlay('sbTwoTabs', '<div class="sb-exam-ic">🗂️</div><h3>This test is already open</h3><p>Close this tab and carry on in the tab you started in. Opening a test twice is recorded for your teacher.</p>'); }
        };
        exam.bc.postMessage({ type: 'hello', sub: exam.sub, tab: exam.tab });
      }
    } catch (e) {}
    if (fsSupported && !isFs()) {
      var o = overlay('sbFsGate', '<div class="sb-exam-ic">🔒</div><h3>Exam mode</h3><p>This is a timed test. It opens in full screen, and copying, pasting and printing are turned off.</p>' +
        '<ul class="sb-rules"><li>🛡️ You have 3 warnings. Leaving the test window or full screen uses one.</li><li>⏱️ Your timer is already running.</li><li>📊 The calculator and data booklet are still allowed.</li></ul>' +
        '<button class="sb-btn" id="sbFsGo">Enter full screen and begin</button>');
      o.querySelector('#sbFsGo').onclick = function () { goFs(); hide('sbFsGate'); };
    }
  }
  function endExam() {
    if (!exam.on) return;
    exam.on = false; document.documentElement.classList.remove('sb-exam');
    clearInterval(exam.grace); clearInterval(exam.chipT);
    ['sbFsGate', 'sbFsReturn', 'sbTwoTabs'].forEach(hide);
    var w = $('sbWatermark'); if (w) w.style.display = 'none';
    if (isFs()) { var r = document.exitFullscreen ? document.exitFullscreen() : (document.webkitExitFullscreen && document.webkitExitFullscreen()); if (r && r.catch) r.catch(function () {}); }
  }

  /* ---------------- answered-progress bar (all tasks) ---------------- */
  var prog = { t: null };
  function progTick() {
    var head = document.querySelector('#attemptView .attempt-header'); if (!head) return;
    if (getComputedStyle(head).position === 'static') head.style.position = 'relative';
    var bar = $('sbProg'); if (!bar) { bar = document.createElement('div'); bar.id = 'sbProg'; bar.innerHTML = '<i></i>'; head.appendChild(bar); }
    var txt = $('sbProgTxt');
    if (!txt) { var left = head.querySelector('.attempt-header-left'); if (left) { txt = document.createElement('div'); txt.id = 'sbProgTxt'; left.appendChild(txt); } }
    var items = document.querySelectorAll('#attemptView .q-nav-item'), n = items.length, a = 0;
    for (var i = 0; i < n; i++) if (items[i].classList.contains('answered')) a++;
    bar.firstChild.style.width = n ? (a / n * 100) + '%' : '0';
    if (txt) txt.innerHTML = n ? '✍️ <b>' + a + '</b> of ' + n + ' answered' + (a === n ? ' · ready to submit' : '') : '';
  }
  function startProgress() { clearInterval(prog.t); progTick(); prog.t = setInterval(progTick, 1200); }
  function stopProgress() { clearInterval(prog.t); prog.t = null; }
  document.addEventListener('input', function (e) { if (prog.t && e.target.closest && e.target.closest('#attemptView')) setTimeout(progTick, 50); }, true);
  document.addEventListener('click', function (e) { if (prog.t && e.target.closest && e.target.closest('#attemptView')) setTimeout(progTick, 50); }, true);

  document.addEventListener('keydown', blockKeys, true);
  document.addEventListener('keyup', keyUp, true);
  ['copy', 'cut', 'paste'].forEach(function (t) { document.addEventListener(t, blockClip, true); });
  document.addEventListener('contextmenu', blockMenu, true);
  document.addEventListener('selectstart', blockSelect, true);
  document.addEventListener('dragstart', blockMenu, true);
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);

  /* ---------------- hook into the page's own functions ---------------- */
  if (typeof window.renderDashboard === 'function') {
    var _render = window.renderDashboard;
    window.renderDashboard = function () { var r = _render.apply(this, arguments); try { renderPanel(); } catch (e) { console.warn('progress panel:', e); } return r; };
  }
  if (typeof window.renderMYPAssignments === 'function') {   // MYP students' home page (myp-practice.html)
    var _renderMyp = window.renderMYPAssignments;
    window.renderMYPAssignments = function () { var r = _renderMyp.apply(this, arguments); try { renderPanel(); } catch (e) { console.warn('progress panel:', e); } return r; };
  }
  if (typeof window.enterAttemptMode === 'function') {
    var _enter = window.enterAttemptMode;
    window.enterAttemptMode = function (assignment, submission) {
      var r = _enter.apply(this, arguments);
      try { startProgress(); } catch (e) {}
      try { if (assignment && assignment.type !== 'hw') startExam(assignment, submission); } catch (e) { console.warn('exam mode:', e); }
      return r;
    };
  }
  var av = $('attemptView');
  if (av && 'MutationObserver' in window) new MutationObserver(function () { if (!av.classList.contains('open')) { endExam(); stopProgress(); } }).observe(av, { attributes: true, attributeFilter: ['class'] });
  if ((window.allSubmissions || window.mypSubmissions || []).length) { try { renderPanel(); } catch (e) {} }
  window.aspBoostMarkSeen = function (released, badges) { store('released', released); store('badges', badges); }; // used by the preview page
})();
