/* ==========================================================================
   grade-helper.js · added to dp-teacher-assignments.html (after assign-helper.js)
   1. 🤖 AI Grade All Parts now really marks:
        • the marks are put into every part's mark box (and the total updates;
          for MYP the criterion levels follow from the marks)
        • the feedback for each part goes into a full-size comment box
        • an overall comment for the student is written at the end
        • parts the AI could not mark are highlighted for you to do by hand
   2. Release → the student gets an email (ready to send, one click) telling
      them the task has been graded, with their score and a link to it.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__gradeHelper) return; window.__gradeHelper = true;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function prog() { try { return currentProgramme; } catch (e) { return 'dp'; } }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = String(h || ''); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function callAI(data) { var f = window.aiChatFn || firebase.functions().httpsCallable('aiChat'); return f(data); }

  var CSS = '.gh-ta{flex:1;min-width:220px;min-height:38px;padding:6px 10px;border:1.5px solid var(--border);border-radius:8px;font:inherit;font-size:.8rem;line-height:1.45;resize:vertical;outline:none;background:#fff}' +
    '.gh-ta:focus,.grade-marks-select:focus{border-color:var(--accent)}' +
    '.gh-ai{outline:2px solid #a78bfa;outline-offset:1px;background:#f5f3ff !important}' +
    '.gh-chk{outline:2px solid #f59e0b;outline-offset:1px;background:#fffbeb !important}' +
    '.gh-tag{font-size:.66rem;font-weight:800;border-radius:999px;padding:2px 8px;background:#ede9fe;color:#6d28d9;white-space:nowrap}.gh-tag.chk{background:#fef3c7;color:#b45309}' +
    '#ghBar{display:none;margin:0 0 12px;padding:10px 14px;border-radius:12px;font-size:.82rem;line-height:1.5;font-weight:600}' +
    '#ghBar.ok{display:block;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46}#ghBar.run{display:block;background:#f5f3ff;border:1px solid #ddd6fe;color:#5b21b6}#ghBar.bad{display:block;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412}' +
    '#ghMail{position:fixed;inset:0;z-index:400;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,.35);backdrop-filter:blur(4px)}' +
    '#ghMail .box{background:#fff;border-radius:18px;padding:24px;max-width:460px;width:92%;box-shadow:0 24px 60px -20px rgba(30,37,71,.45);font-size:.88rem;line-height:1.5;color:#1f2228}' +
    '#ghMail h3{font-family:Georgia,serif;color:#0B7285;margin-bottom:8px}#ghMail pre{white-space:pre-wrap;font:inherit;font-size:.8rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin:10px 0;max-height:180px;overflow:auto}' +
    '#ghMail .acts{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:8px}#ghMail a,#ghMail button{border:0;border-radius:999px;padding:9px 16px;font-weight:700;cursor:pointer;text-decoration:none;font-size:.82rem}' +
    '#ghMail .p{background:linear-gradient(120deg,#0B7285,#6366f1);color:#fff}#ghMail .o{background:#f1f5f9;color:#334155}';
  function addCss() { if ($('ghCss')) return; var s = document.createElement('style'); s.id = 'ghCss'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- comment boxes: full size, grow with the text ---------- */
  function grow(t) { t.style.height = 'auto'; t.style.height = Math.min(220, t.scrollHeight + 2) + 'px'; }
  function upgradeComments() {
    Array.prototype.forEach.call(document.querySelectorAll('input.grade-comment-input'), function (inp) {
      var t = document.createElement('textarea');
      t.className = 'grade-comment-input gh-ta'; t.setAttribute('data-partid', inp.getAttribute('data-partid'));
      t.placeholder = 'Feedback for the student on this part…'; t.value = inp.value; t.rows = 2;
      t.addEventListener('input', function () { grow(t); });
      inp.parentNode.replaceChild(t, inp); grow(t);
    });
    var hdr = $('gradingCardsContainer'); if (hdr && !$('ghBar')) { var b = document.createElement('div'); b.id = 'ghBar'; hdr.parentNode.insertBefore(b, hdr); }
    if ($('ghBar')) { $('ghBar').className = ''; $('ghBar').innerHTML = ''; }
    var rel = document.querySelector('button[onclick="saveGrade(\'released\')"]'); if (rel) rel.innerHTML = '🚀 Release &amp; email student';
  }
  function bar(kind, html) { var b = $('ghBar'); if (b) { b.className = kind; b.innerHTML = html; } }

  /* ---------- one part ---------- */
  function readMarks(reply, max) {
    var obj = null, m = /\{[\s\S]*\}/.exec(reply || '');
    try { obj = JSON.parse(m ? m[0] : reply); } catch (e) { obj = null; }
    var mk = obj ? (obj.marks != null ? obj.marks : obj.score != null ? obj.score : obj.awarded) : null;
    var fb = obj ? (obj.feedback || obj.comment || obj.reason || '') : '';
    if (mk == null) {   // the AI answered in words: find the number in the sentence
      var t = String(reply || ''), r =
        /(\d+)\s*(?:\/|out of)\s*\d+/i.exec(t) ||
        /award(?:ed|s)?\s*(?:a total of\s*)?(\d+)/i.exec(t) ||
        /(\d+)\s*marks?\s*(?:can|could|should|may)\s*be\s*awarded/i.exec(t) ||
        /(?:marks?|score)\s*[:=]\s*(\d+)/i.exec(t) ||
        /\b(\d+)\s*marks?\b/i.exec(t);
      if (r) mk = r[1];
      fb = fb || t.replace(/```(json)?/g, '').replace(/\{[\s\S]*\}/, '').trim();
    }
    mk = parseInt(mk, 10);
    if (isNaN(mk)) return { marks: null, feedback: String(fb || reply || '').slice(0, 500) };
    return { marks: Math.max(0, Math.min(max, mk)), feedback: String(fb).replace(/^\s*(feedback|comment)\s*:\s*/i, '').slice(0, 500) };
  }
  window.aiGradeOnePart = function (qText, markScheme, maxMarks, studentAns) {
    var sys = 'You are an experienced IB / IGCSE Physics examiner marking one part of a student answer against its mark scheme. ' +
      'Award whole marks from 0 to ' + maxMarks + '. Give credit for correct physics and valid alternative methods even if worded differently; ' +
      'apply error-carried-forward; deduct for wrong physics, missing or wrong units and missing working where the scheme needs it. ' +
      'Write the feedback TO THE STUDENT (use "you"): say what earned marks and exactly what was missing, in 1-3 short sentences. ' +
      'Reply with JSON only, exactly: {"marks": <integer 0-' + maxMarks + '>, "feedback": "<text>"}';
    var usr = 'QUESTION:\n' + plain(qText) + '\n\nMARK SCHEME:\n' + plain(markScheme) + '\n\nMAXIMUM MARKS: ' + maxMarks + '\n\nSTUDENT ANSWER:\n' + studentAns;
    var data = { messages: [{ role: 'system', content: sys }, { role: 'user', content: usr }], temperature: 0.1, maxTokens: 300, responseFormat: 'json' };
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function attempt(n) {
      return callAI(data).catch(function (e) {
        var m = String(e && e.message || '');
        if (/429|rate|timed out|deadline/i.test(m) && n < 3) return wait(8000 * (n + 1)).then(function () { return attempt(n + 1); });
        if (data.responseFormat && n === 0 && !/429/.test(m)) { delete data.responseFormat; return attempt(1); }
        throw e;
      });
    }
    return attempt(0).then(function (res) { return readMarks(res && res.data && res.data.reply, maxMarks); });
  };

  /* ---------- all parts ---------- */
  function partLabel(g, gi, pi) { return 'Q' + (gi + 1) + ((g.parts || []).length > 1 ? String.fromCharCode(97 + pi) : ''); }
  function tag(el, kind, txt) {
    var row = el && el.closest('.grade-card-actions'); if (!row) return;
    var t = row.querySelector('.gh-tag'); if (!t) { t = document.createElement('span'); row.insertBefore(t, row.firstChild); }
    t.className = 'gh-tag' + (kind === 'chk' ? ' chk' : ''); t.textContent = txt;
  }
  window.aiGradeAllParts = async function () {
    var sub, asg, qs; try { sub = activeGradingSubmission; asg = activeGradingAssignment; qs = activeGradingQuestions; } catch (e) {}
    if (!sub || !asg) return;
    var btn = $('btnAiGradeAll'), prev = btn ? btn.innerHTML : '';
    if (btn) btn.disabled = true;
    try {
      if (!firebase.auth().currentUser) await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());
      var jobs = [], ans = sub.answers || {};
      qs.forEach(function (g, gi) { (g.parts || []).forEach(function (p, pi) { jobs.push({ g: g, p: p, lab: partLabel(g, gi, pi) }); }); });
      var done = 0, failed = [], check = [], aiN = 0;
      bar('run', '🤖 Marking ' + jobs.length + ' parts…');
      async function one(j) {
        var g = j.g, p = j.p, max = +p.marks || 1;
        var sel = document.querySelector('.grade-marks-select[data-partid="' + p.id + '"]');
        var com = document.querySelector('.grade-comment-input[data-partid="' + p.id + '"]');
        var a = ans[p.id], draw = ans[p.id + '__draw'];
        function put(mk, fb, kind) {
          if (sel) { if (mk != null) sel.value = String(mk); sel.classList.remove('gh-ai', 'gh-chk'); sel.classList.add(kind === 'chk' ? 'gh-chk' : 'gh-ai'); sel.addEventListener('change', function () { sel.classList.remove('gh-chk'); }, { once: true }); }
          if (com) { com.value = fb; if (com.tagName === 'TEXTAREA') grow(com); com.classList.remove('gh-ai', 'gh-chk'); com.classList.add(kind === 'chk' ? 'gh-chk' : 'gh-ai'); }
        }
        if (g.type === 'MCQ') {
          var ok = a !== null && a !== undefined && a === p.correct;
          put(ok ? max : 0, a === null || a === undefined ? 'No answer given.' : ok ? 'Correct.' : 'Not correct. The right answer is ' + String.fromCharCode(65 + (p.correct || 0)) + '.');
          tag(sel, '', 'auto'); return;
        }
        var txt = a !== undefined && a !== null && a !== '' ? String(a) : '';
        if (!txt && draw) { put(null, 'Your diagram needs checking by your teacher.', 'chk'); tag(sel, 'chk', 'check diagram'); check.push(j.lab); return; }
        if (!txt) { put(0, 'No answer given.'); tag(sel, '', 'no answer'); return; }
        try {
          var r = await window.aiGradeOnePart(p.text || g.stem || '', p.markScheme || '(no mark scheme given: mark on correct physics)', max, txt);
          if (r.marks == null) { put(null, r.feedback, 'chk'); tag(sel, 'chk', 'mark by hand'); failed.push(j.lab); }
          else { put(r.marks, (draw ? 'Your teacher will also check your diagram. ' : '') + r.feedback, draw ? 'chk' : ''); tag(sel, draw ? 'chk' : '', draw ? 'AI · check diagram' : 'AI ' + r.marks + '/' + max); if (draw) check.push(j.lab); aiN++; }
        } catch (e) { put(null, '', 'chk'); tag(sel, 'chk', 'mark by hand'); failed.push(j.lab + (e && e.message ? ' (' + e.message.slice(0, 80) + ')' : '')); }
        finally { done++; if (btn) btn.innerHTML = '🤖 Marking ' + done + '/' + jobs.length + '…'; }
      }
      var i = 0; async function worker() { while (i < jobs.length) { var j = jobs[i++]; await one(j); } }
      await Promise.all([worker(), worker()]);
      window.recalcGradingScore();

      var oc = $('overallComments');
      if (oc && !oc.value.trim()) { bar('run', '🤖 Writing the overall comment…'); try { oc.value = await overall(sub, asg, qs); } catch (e) { } }
      var tot = $('gradeTotalScore') ? $('gradeTotalScore').textContent : '', mx = $('gradeMaxMarks') ? $('gradeMaxMarks').textContent : '';
      var msg = '✅ AI marked ' + aiN + ' written part' + (aiN === 1 ? '' : 's') + '. Total so far: <b>' + esc(tot) + ' / ' + esc(mx) + '</b>' + (prog() === 'myp' ? ' (criterion levels set from the marks)' : '') + '. ';
      if (check.length) msg += 'Check the diagram' + (check.length > 1 ? 's' : '') + ' in ' + esc(check.join(', ')) + '. ';
      if (failed.length) msg += '<br>⚠ Mark by hand: ' + esc(failed.join(', ')) + '. ';
      msg += '<br>Purple boxes were filled by the AI; change anything you disagree with, then press <b>Release &amp; email student</b>.';
      bar(failed.length || check.length ? 'bad' : 'ok', msg);
      var first = document.querySelector('.gh-chk') || $('ghBar'); if (first && first.scrollIntoView) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      var x = err && err.message || String(err);
      bar('bad', '⚠ AI marking stopped: ' + esc(x));
    } finally { if (btn) { btn.innerHTML = prev; btn.disabled = false; } }
  };

  function overall(sub, asg, qs) {
    var lines = [];
    qs.forEach(function (g, gi) { (g.parts || []).forEach(function (p, pi) {
      var s = document.querySelector('.grade-marks-select[data-partid="' + p.id + '"]'), c = document.querySelector('.grade-comment-input[data-partid="' + p.id + '"]');
      lines.push(partLabel(g, gi, pi) + ' (' + (g.topic || 'physics') + (p.criterion || g.criterion ? ', criterion ' + (p.criterion || g.criterion) : '') + '): ' + (s ? s.value : '?') + '/' + (p.marks || 1) + (c && c.value ? ' - ' + c.value.slice(0, 160) : ''));
    }); });
    var lv = ''; Array.prototype.forEach.call(document.querySelectorAll('.myp-crit-select'), function (x) { lv += ' ' + x.getAttribute('data-criterion') + '=' + x.value + '/8'; });
    var data = { messages: [
      { role: 'system', content: 'You are a warm, honest IB Physics teacher writing the overall comment a student will read with their marked test. Address the student as "you". In 60-110 words: one sentence on overall performance, 2 specific strengths, 2 specific things to improve with a concrete next step. No headings, no score repeated, plain sentences.' },
      { role: 'user', content: 'Test: ' + (asg.title || '') + '\nScore: ' + ($('gradeTotalScore') || {}).textContent + '/' + ($('gradeMaxMarks') || {}).textContent + (lv ? '\nMYP levels:' + lv : '') + '\n\nPart by part:\n' + lines.join('\n') } ],
      temperature: 0.5, maxTokens: 300 };
    return callAI(data).then(function (r) { return String((r.data && r.data.reply) || '').trim(); });
  }

  /* ---------- release → email the student ---------- */
  function studentOf(sub) {
    var list = []; try { list = allStudents || []; } catch (e) {}
    for (var i = 0; i < list.length; i++) { var s = list[i]; if (sub.studentDocId === s.id || sub.studentId === s.id || (s.studentId && sub.studentId === s.studentId)) return s; }
    return null;
  }
  function link() { var p = prog(); return 'https://soralatul16.github.io/atul-soral-physicism/dp-student-dashboard.html' + (p === 'dp' ? '' : '?prog=' + p); }
  function showMail(stu, title, score) {
    var first = String((stu && stu.name) || '').split(' ')[0] || 'there';
    var subj = 'Your physics task has been graded: ' + title;
    var body = 'Hi ' + first + ',\n\nYour task "' + title + '" has been marked and your result is now ready.\n\n' + (score ? 'Result: ' + score + '\n\n' : '') +
      'Open your dashboard to see your marks and the feedback on every question:\n' + link() + '\n\nRead the feedback carefully and come to me with any questions.\n\nMr Atul Soral';
    var old = $('ghMail'); if (old) old.remove();
    var m = document.createElement('div'); m.id = 'ghMail';
    var to = stu && stu.email;
    m.innerHTML = '<div class="box"><h3>✅ Released' + (stu ? ' to ' + esc(stu.name || stu.email) : '') + '</h3>' +
      (to ? 'Send ' + esc(first) + ' an email that the task has been graded:' : '<b>No email address is saved for this student</b>, so copy the message and send it another way:') +
      '<pre>' + esc(body) + '</pre><div class="acts"><button class="o" id="ghSkip">Close</button><button class="o" id="ghCopy">Copy message</button>' +
      (to ? '<a class="p" id="ghSend" target="_top" href="mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body) + '">📧 Email ' + esc(first) + '</a>' : '') + '</div></div>';
    document.body.appendChild(m);
    $('ghSkip').onclick = function () { m.remove(); };
    $('ghCopy').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(subj + '\n\n' + body) : Promise.reject()).then(function () { $('ghCopy').textContent = 'Copied ✓'; }).catch(function () { $('ghCopy').textContent = 'Select the text above'; }); };
    if ($('ghSend')) $('ghSend').addEventListener('click', function () { setTimeout(function () { m.remove(); }, 400); });
  }

  var origSave = window.saveGrade;
  window.saveGrade = function (status) {
    var sub; try { sub = activeGradingSubmission; } catch (e) {}
    if (!sub) return;
    var a; try { a = activeGradingAssignment; } catch (e) {}
    var grades = {}, total = 0, levels = {}, P = prog();
    Array.prototype.forEach.call(document.querySelectorAll('.grade-marks-select'), function (s) { var id = s.getAttribute('data-partid'), mk = parseInt(s.value, 10) || 0; grades[id] = grades[id] || {}; grades[id].marks = mk; if (P !== 'myp') total += mk; });
    Array.prototype.forEach.call(document.querySelectorAll('.grade-comment-input'), function (c) { var id = c.getAttribute('data-partid'); grades[id] = grades[id] || {}; grades[id].comment = c.value.trim(); });
    if (P === 'myp') { total = 0; Array.prototype.forEach.call(document.querySelectorAll('.myp-crit-select'), function (s) { var l = parseInt(s.value, 10) || 0; levels[s.getAttribute('data-criterion')] = l; total += l; }); }
    if (status === 'released') {
      var unmarked = Array.prototype.filter.call(document.querySelectorAll('.grade-marks-select.gh-chk'), function () { return true; }).length;
      if (P === 'myp' && Object.keys(levels).some(function (k) { return !levels[k]; }) && !confirm('One or more MYP criterion levels is still "—" (0). Release anyway?')) return;
      if (unmarked && !confirm(unmarked + ' part(s) are highlighted for you to check. Release anyway?')) return;
    }
    var up = { grades: grades, totalScore: total, comments: ($('overallComments') || { value: '' }).value.trim(), status: status, gradedAt: firebase.firestore.FieldValue.serverTimestamp() };
    if (status === 'released') up.releasedAt = firebase.firestore.FieldValue.serverTimestamp();
    if (P === 'myp') { up.criterionLevels = levels; up.programme = 'myp'; }
    var max = $('gradeMaxMarks') ? $('gradeMaxMarks').textContent : (a && a.totalMarks) || '';
    var score = P === 'myp' ? Object.keys(levels).map(function (k) { return 'Criterion ' + k + ': ' + levels[k] + '/8'; }).join(', ') : total + ' / ' + max;
    var stu = studentOf(sub), title = (a && a.title) || sub.assignmentTitle || 'Physics task';
    db.collection(col('dpSubmissions')).doc(sub.id).update(up).then(function () {
      window.closeGradingOverlay();
      try { loadSubmissions(); } catch (e) {}
      var dp = $('panel-dashboard'); if (dp && dp.classList.contains('active')) { try { loadAnalytics(); } catch (e) {} }
      if (status === 'released') showMail(stu, title, score);
      else { var t = document.createElement('div'); t.textContent = '💾 Saved as a draft (the student cannot see it yet).'; t.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:400;background:#1e293b;color:#fff;padding:10px 18px;border-radius:999px;font-size:.85rem;font-weight:600'; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2800); }
    }).catch(function (err) { alert('Could not save the grade: ' + err.message); });
  };
  window.saveGrade.__orig = origSave;
  window.ghShowMail = showMail;

  /* ---------- start ---------- */
  addCss();
  function wrapOpen() {
    var f = window.openGradingWorkspace; if (typeof f !== 'function' || f.__gh) return !!(f && f.__gh);
    var w = function () { var r = f.apply(this, arguments); try { upgradeComments(); } catch (e) { console.warn('grade-helper', e); } return r; };
    w.__gh = true; window.openGradingWorkspace = w; return true;
  }
  if (!wrapOpen()) { var n = 0, h = setInterval(function () { if (wrapOpen() || ++n > 200) clearInterval(h); }, 300); }
})();
