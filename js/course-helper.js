/* ==========================================================================
   course-helper.js · for ib-leadership-course.html and ib-physics-teaching.html
   • Grade Me without sign-in → shows a Sign-in button in place (no dead alert)
   • AI errors → a plain explanation of the real cause and how to fix it
   • "🤖 Test AI" chip → checks sign-in, the server function and the AI key
   ========================================================================== */
(function () {
  'use strict';
  if (window.__courseHelper) return; window.__courseHelper = true;

  function explain(err) {
    var code = String((err && err.code) || '').replace('functions/', ''), msg = String((err && err.message) || '');
    if (code === 'unauthenticated') return { t: 'You are not signed in on this page.', f: 'Press “Sign in with Google” and try again.', signin: true };
    if (code === 'failed-precondition') return { t: 'The AI key is missing on the server.', f: 'In Terminal: firebase functions:secrets:set GROQ_API_KEY (paste your Groq key), then firebase deploy --only functions:aiChat' };
    if (/API error 401|API error 403/.test(msg)) return { t: 'The AI key on the server is invalid or expired.', f: 'Make a new key at console.groq.com, set it with firebase functions:secrets:set GROQ_API_KEY, then redeploy aiChat.' };
    if (/API error 400|API error 404/.test(msg)) return { t: 'The AI provider rejected the request (the model name may have been retired).', f: 'The aiChat function needs its model name updated. Send me this message and I will give you the fix.' };
    if (/API error 429/.test(msg)) return { t: 'Too many AI requests in a short time.', f: 'Wait a minute and press Grade Me again.' };
    if (/timed out/i.test(msg) || code === 'deadline-exceeded') return { t: 'The AI took too long to answer.', f: 'Press Grade Me again. Shorter answers grade faster.' };
    if (code === 'not-found' || code === 'unavailable' || code === 'internal' && !msg.replace(/internal/i, '').trim() || /Failed to fetch|network|CORS/i.test(msg))
      return { t: 'The AI server function could not be reached.', f: 'Check that aiChat is deployed (firebase deploy --only functions:aiChat) and that you opened the page from soralatul16.github.io.' };
    return { t: 'AI error: ' + (msg || code || 'unknown'), f: 'If this keeps happening, send me this message.' };
  }
  function box(html, kind) { return '<div style="border-radius:12px;padding:10px 12px;margin-top:8px;font-size:.85rem;line-height:1.5;background:' + (kind === 'ok' ? '#ecfdf5' : '#fff7ed') + ';border:1px solid ' + (kind === 'ok' ? '#a7f3d0' : '#fed7aa') + ';color:' + (kind === 'ok' ? '#065f46' : '#9a3412') + '">' + html + '</div>'; }
  function signIn() {
    var p = new firebase.auth.GoogleAuthProvider();
    return firebase.auth().signInWithPopup(p).catch(function (e) {
      if (/popup-blocked|popup-closed|operation-not-supported|cancelled-popup/.test(e.code || '')) { if (/blocked|not-supported/.test(e.code)) return firebase.auth().signInWithRedirect(p); }
      throw e;
    });
  }
  window.courseSignIn = signIn;

  /* ---- wrap the AI caller once the page has created it ---- */
  function wrapCaller() {
    if (typeof window.aiChatFn !== 'function' || window.aiChatFn.__w) return;
    var orig = window.aiChatFn;
    var w = function (data) {
      return orig(data).catch(function (err) {
        var x = explain(err), e2 = new Error(x.t + ' ' + x.f); e2.code = err && err.code; e2.__x = x; throw e2;
      });
    };
    w.__w = true; window.aiChatFn = w;
  }

  /* ---- Grade Me without sign-in: show a button instead of an alert ---- */
  function wrapGrade(name) {
    var f = window[name]; if (typeof f !== 'function' || f.__w) return;
    var g = function (btn) {
      if (!window.currentUser) {
        var host = btn.closest('.quiz-box') || btn.closest('.sec') || btn.parentNode, res = host.querySelector('.ai-result');
        if (!res) { res = document.createElement('div'); res.className = 'ai-result'; host.appendChild(res); }
        res.innerHTML = box('🔒 AI grading needs your Google sign-in on this page. <button type="button" style="margin-left:6px;border:0;border-radius:999px;padding:5px 12px;font-weight:800;cursor:pointer;background:linear-gradient(135deg,#8b5cf6,#3b82f6);color:#fff">Sign in with Google</button>');
        res.classList.add('show');
        res.querySelector('button').onclick = function () { signIn().then(function () { setTimeout(function () { if (window.currentUser) g(btn); }, 600); }).catch(function (e) { res.innerHTML = box('Sign-in failed: ' + (e.message || e.code)); }); };
        return;
      }
      wrapCaller();
      return f.apply(this, arguments);
    };
    g.__w = true; window[name] = g;
    document.querySelectorAll('.ai-grade-btn').forEach(function (b) { if (!b.__w) { b.__w = true; b.onclick = function () { window[name](b); }; } });
  }

  /* ---- Test AI chip ---- */
  function chip() {
    if (document.getElementById('aiTestChip')) return;
    var c = document.createElement('div'); c.id = 'aiTestChip';
    c.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:9999;max-width:min(420px,calc(100vw - 32px));font:600 .8rem "Segoe UI",system-ui,sans-serif';
    c.innerHTML = '<button type="button" style="border:1px solid rgba(124,58,237,.3);background:rgba(255,255,255,.92);backdrop-filter:blur(10px);border-radius:999px;padding:8px 14px;font-weight:800;color:#6d28d9;cursor:pointer;box-shadow:0 10px 24px -14px rgba(30,37,71,.5)">🤖 Test AI</button><div id="aiTestOut"></div>';
    document.body.appendChild(c);
    c.querySelector('button').onclick = function () {
      var out = document.getElementById('aiTestOut');
      if (!window.currentUser) { out.innerHTML = box('Not signed in on this page. <a href="#" style="color:#6d28d9;font-weight:800">Sign in with Google</a>'); out.querySelector('a').onclick = function (e) { e.preventDefault(); signIn().then(function () { out.innerHTML = box('Signed in. Press Test AI again.', 'ok'); }); }; return; }
      wrapCaller();
      if (typeof window.aiChatFn !== 'function') { out.innerHTML = box('The page has not connected to the server yet. Reload the page.'); return; }
      out.innerHTML = box('Checking…', 'ok');
      window.aiChatFn({ messages: [{ role: 'user', content: 'Reply with the JSON {"ok":true}' }], maxTokens: 20, temperature: 0, responseFormat: 'json' })
        .then(function (r) { out.innerHTML = box('✅ AI is working (' + ((r.data && r.data.model) || 'model') + '). Grade Me will work on every answer box.', 'ok'); })
        .catch(function (e) { var x = e.__x || explain(e); out.innerHTML = box('❌ ' + x.t + '<br><b>Fix:</b> ' + x.f); });
    };
  }

  function tick() {
    wrapCaller(); wrapGrade('gradeWithAI'); wrapGrade('gradeAI');
    var lay = document.getElementById('layout'); if (lay && lay.classList.contains('unlocked')) chip();
  }
  setInterval(tick, 800); tick();
})();
