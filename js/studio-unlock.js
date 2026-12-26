/* ==========================================================================
   studio-unlock.js · opens a teacher tool as soon as teacher-guard.js has
   confirmed it is Atul's Google account, so the old password box never shows.
   Load it just before </body>, after teacher-guard.js.
   ========================================================================== */
(function () {
  'use strict';
  function el(id) { return document.getElementById(id); }
  function shown(x) { return x && getComputedStyle(x).display !== 'none'; }

  function unlockThisPage() {
    // Students (teacher-hub.html)
    var hub = el('passwordOverlay');
    if (hub && shown(hub)) {
      sessionStorage.setItem('teacherHubAuth', 'true');
      hub.style.display = 'none';
      if (typeof window.initHub === 'function') window.initHub();
    }
    // Class Records (class-records.html)
    var rec = el('lockScreen');
    if (rec && el('pwInput') && shown(rec)) {
      sessionStorage.setItem('feedbackAdminAuth', 'true');
      rec.style.display = 'none';
      if (el('app')) el('app').style.display = 'block';
      if (typeof window.loadRecords === 'function') window.loadRecords();
    }
    // DP Planner (dp-teacher-planner.html)
    var plan = el('auth-gate-container');
    if (plan) sessionStorage.setItem('teacher_auth', 'true');
    // The planner opens itself on page load once this flag is set; only step in if it has already loaded.
    if (plan && shown(plan) && document.readyState === 'complete') {
      plan.style.display = 'none';
      if (el('app-container')) el('app-container').style.display = 'block';
      if (typeof window.initPlanner === 'function') window.initPlanner();
    }
    // IA / EE Generator (ia-ee-generator.html)
    var ia = el('authGate');
    if (ia && el('authPass') && shown(ia)) {
      sessionStorage.setItem('ia_auth', 'true');
      ia.style.display = 'none';
    }
  }

  var previous = window.tgOnAuthorized;
  window.tgOnAuthorized = function () {
    if (typeof previous === 'function') { try { previous(); } catch (e) {} }
    unlockThisPage();
  };
})();
