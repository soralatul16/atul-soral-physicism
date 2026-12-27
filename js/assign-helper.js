/* ==========================================================================
   assign-helper.js · added to dp-teacher-assignments.html
   1. Opens on the programme and submission given in the link:
        dp-teacher-assignments.html?prog=myp&grade=<submissionId>
        dp-teacher-assignments.html?prog=igcse&tab=grading
   2. Fixes MYP/IGCSE work showing as "Deleted Assignment" when the
      programme is switched while the Grading tab is open.
   3. Shows, on the Grading tab, how much work is waiting in every
      programme, with one-click switching.
   4. MYP marking: suggests a level (1–8) for each criterion from the
      marks you award, which you can accept or change.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__assignHelper) return; window.__assignHelper = true;
  var Q = new URLSearchParams(location.search);
  var WANT_PROG = (Q.get('prog') || '').toLowerCase();
  var WANT_GRADE = Q.get('grade') || '';
  var WANT_TAB = Q.get('tab') || (WANT_GRADE ? 'grading' : '');
  var NAMES = { dp: 'DP', myp: 'MYP', igcse: 'IGCSE' };
  var SUBS = { dp: 'dpSubmissions', myp: 'mypSubmissions', igcse: 'igSubmissions' };
  function $(id) { return document.getElementById(id); }
  function ready() { return typeof window.setProgramme === 'function' && typeof window.switchTab === 'function' && $('mainContent') && $('mainContent').style.display === 'block' && typeof db !== 'undefined'; }
  function when(test, fn, ms, tries) { var n = 0; (function loop() { var ok = false; try { ok = test(); } catch (e) {} if (ok) return fn(); if (++n > (tries || 120)) return; setTimeout(loop, ms || 250); })(); }
  function prog() { try { return currentProgramme; } catch (e) { return 'dp'; } }

  /* ---- 2. re-label submissions once the right assignments have loaded ---- */
  function relabel() {
    try {
      if (typeof allSubmissions === 'undefined' || !allSubmissions.length || typeof allAssignments === 'undefined') return;
      var changed = false;
      allSubmissions.forEach(function (sub) {
        var a = allAssignments.find(function (x) { return x.id === sub.assignmentId; });
        if (a && (sub.assignmentTitle !== a.title || sub.totalMarks !== a.totalMarks)) { sub.assignmentTitle = a.title; sub.assignmentType = a.type || 'hw'; sub.totalMarks = a.totalMarks || 0; changed = true; }
      });
      if (changed && typeof renderSubmissionsGrid === 'function') renderSubmissionsGrid();
    } catch (e) { console.warn('assign-helper relabel', e); }
  }
  function wrap(name, after) {
    var f = window[name]; if (typeof f !== 'function' || f.__wrapped) return;
    var w = function () { var r = f.apply(this, arguments); try { after.apply(this, arguments); } catch (e) { console.warn('assign-helper', name, e); } return r; };
    w.__wrapped = true; window[name] = w;
  }

  /* ---- 3. "waiting in every programme" strip on the Grading tab ---- */
  function strip() {
    var panel = $('panel-grading'); if (!panel || typeof db === 'undefined') return;
    var bar = $('ahWaiting');
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'ahWaiting';
      bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px;padding:10px 14px;border-radius:14px;background:linear-gradient(135deg,#f5f3ff,#eff6ff);border:1px solid #e0e7ff;font:600 .82rem "Segoe UI",system-ui,sans-serif;color:#3b4266';
      panel.insertBefore(bar, panel.firstChild);
    }
    bar.innerHTML = '<span>Showing <b style="color:#6d28d9">' + NAMES[prog()] + '</b> work. Waiting to be marked:</span>' +
      ['dp', 'myp', 'igcse'].map(function (p) { return '<button data-p="' + p + '" style="border:1.5px solid ' + (p === prog() ? '#8b5cf6' : '#e2e8f0') + ';background:' + (p === prog() ? '#ede9fe' : '#fff') + ';border-radius:999px;padding:4px 12px;font-weight:800;cursor:pointer;color:#3b4266">' + NAMES[p] + ' <span id="ahN-' + p + '">…</span></button>'; }).join('') +
      '<a href="marking-centre.html" style="margin-left:auto;color:#6d28d9;font-weight:800;text-decoration:none">Open Marking &amp; Progress →</a>';
    Array.prototype.forEach.call(bar.querySelectorAll('button[data-p]'), function (b) { b.onclick = function () { if (b.dataset.p !== prog()) setProgramme(b.dataset.p); }; });
    ['dp', 'myp', 'igcse'].forEach(function (p) {
      db.collection(SUBS[p]).where('status', '==', 'submitted').get().then(function (s) { var el = $('ahN-' + p); if (el) { el.textContent = s.size; el.style.color = s.size ? '#e11d48' : '#94a3b8'; } })
        .catch(function () { var el = $('ahN-' + p); if (el) el.textContent = '?'; });
    });
  }

  /* ---- 4. MYP: suggested level from marks ---- */
  function levelFrom(got, max) { if (!max || got <= 0) return 0; return Math.min(8, Math.max(1, Math.ceil(got / max * 8))); }
  function suggest() {
    if (prog() !== 'myp' || typeof activeGradingQuestions === 'undefined' || !activeGradingQuestions) return;
    var critOf = {}, max = {}, got = {};
    activeGradingQuestions.forEach(function (g) { (g.parts || []).forEach(function (p) { var c = p.criterion || g.criterion; if (!c) return; critOf[p.id] = c; max[c] = (max[c] || 0) + (+p.marks || 1); }); });
    Array.prototype.forEach.call(document.querySelectorAll('.grade-marks-select'), function (s) { var c = critOf[s.getAttribute('data-partid')]; if (c) got[c] = (got[c] || 0) + (parseInt(s.value) || 0); });
    Array.prototype.forEach.call(document.querySelectorAll('.myp-crit-select'), function (sel) {
      var c = sel.getAttribute('data-criterion'), lv = levelFrom(got[c] || 0, max[c] || 0);
      if (!sel.__ah) { sel.__ah = true; sel.addEventListener('change', function () { sel.dataset.touched = '1'; }); if (sel.value !== '0') sel.dataset.touched = '1'; }
      var hint = sel.parentNode.querySelector('.ah-hint');
      if (!hint) { hint = document.createElement('div'); hint.className = 'ah-hint'; hint.style.cssText = 'font-size:.68rem;margin-top:6px;color:#475569;font-weight:600;line-height:1.35'; sel.parentNode.appendChild(hint); }
      hint.innerHTML = max[c] ? 'Marks ' + (got[c] || 0) + ' / ' + max[c] + ' → suggested <b>' + (lv || '—') + '</b>' + (sel.dataset.touched && +sel.value !== lv ? ' <a href="#" style="color:#6d28d9">use</a>' : '') : 'No marked parts for ' + c;
      var use = hint.querySelector('a'); if (use) use.onclick = function (e) { e.preventDefault(); sel.value = String(lv); sel.dataset.touched = ''; window.recalcGradingScore(); };
      if (!sel.dataset.touched && max[c] && sel.value !== String(lv)) sel.value = String(lv);
    });
    var tot = 0; Array.prototype.forEach.call(document.querySelectorAll('.myp-crit-select'), function (s) { tot += parseInt(s.value) || 0; });
    var t = $('gradeTotalScore'); if (t) t.textContent = tot;
  }

  /* ---- start ---- */
  when(ready, function () {
    wrap('renderAssignmentGrid', relabel);
    wrap('renderSubmissionsGrid', function () { strip(); });
    wrap('setProgramme', function () { setTimeout(strip, 50); });
    wrap('switchTab', function (t) { if (t === 'grading') setTimeout(strip, 50); });
    wrap('recalcGradingScore', suggest);
    var p = NAMES[WANT_PROG] ? WANT_PROG : '';
    if (p && p !== prog()) setProgramme(p);
    if (WANT_TAB) switchTab(WANT_TAB);
    if (WANT_GRADE) {
      when(function () {
        var s = typeof allSubmissions !== 'undefined' && allSubmissions.find(function (x) { return x.id === WANT_GRADE; });
        return s && typeof allAssignments !== 'undefined' && allAssignments.some(function (a) { return a.id === s.assignmentId; });
      }, function () { relabel(); openGradingWorkspace(WANT_GRADE); if (history.replaceState) history.replaceState(null, '', location.pathname + '?prog=' + prog() + '&tab=grading'); }, 300, 80);
    }
  }, 250, 2400);
})();
