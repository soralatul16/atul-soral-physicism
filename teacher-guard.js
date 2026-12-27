/* ============================================================
   teacher-guard.js  —  shared teacher-access gate
   Load this AFTER firebase-config.js (and after firebase-auth-compat.js).
   Behaviour:
     • no user            → show a "Sign in with Google" box
     • signed in, not me  → log the attempt to 'security_log', redirect to index.html
     • signed in as me    → reveal the page (undo the pre-hide) and run any init
   If the browser blocks the Google sign-in window, the box explains how to
   allow it and offers a second way to sign in (full-page redirect).
   The page is hidden until the check passes, so content never flashes.
   ============================================================ */
(function () {
  var TEACHER_UID = 'dkc2ZtpolTTQ6kFvtJtYeStRuhf1'; // atulsoralphysicism@gmail.com

  // Hide the page body immediately (belt-and-suspenders; CSS also hides it).
  try { document.documentElement.style.visibility = 'hidden'; } catch (e) {}

  function reveal() {
    try { document.documentElement.style.visibility = ''; } catch (e) {}
    var g = document.getElementById('tgGate'); if (g) g.remove();
  }

  function showGate(html) {
    try { document.documentElement.style.visibility = ''; } catch (e) {}
    var g = document.getElementById('tgGate');
    if (!g) {
      g = document.createElement('div');
      g.id = 'tgGate';
      g.style.cssText = 'position:fixed;inset:0;z-index:999999;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#fdf2f8,#eef2ff 40%,#ecfeff);font-family:system-ui,-apple-system,Segoe UI,sans-serif;';
      document.body.appendChild(g);
    }
    g.innerHTML = '<div style="background:rgba(255,255,255,.9);border:1px solid #fff;border-radius:20px;padding:32px 28px;max-width:420px;text-align:center;box-shadow:0 18px 40px -24px rgba(76,70,160,.55)">' + html + '</div>';
  }

  function logAttempt(user, cb) {
    try {
      var db = window.db || firebase.firestore();
      db.collection('security_log').add({
        email: (user && user.email) || '(unknown)',
        uid: (user && user.uid) || '(none)',
        page: location.pathname + location.search,
        userAgent: navigator.userAgent,
        at: Date.now(),
        ts: (firebase.firestore.FieldValue && firebase.firestore.FieldValue.serverTimestamp) ? firebase.firestore.FieldValue.serverTimestamp() : null
      }).then(function () { cb && cb(); }).catch(function () { cb && cb(); });
    } catch (e) { cb && cb(); }
  }

  var BTN = 'border:none;border-radius:999px;padding:11px 22px;font-weight:700;cursor:pointer;font-size:.95rem;';
  function signInBox(note) {
    showGate('<h2 style="color:#0d9488;margin:0 0 8px">🔐 Teacher Access</h2>' +
      '<p style="color:#6b7280;font-size:.9rem;margin-bottom:16px">Sign in with your teacher Google account.</p>' +
      '<button id="tgSignIn" style="' + BTN + 'background:linear-gradient(135deg,#14b8a6,#3b82f6);color:#fff">Sign in with Google</button>' +
      '<div id="tgNote">' + (note || '') + '</div>');
    var b = document.getElementById('tgSignIn');
    if (b) b.onclick = popup;
  }
  function popup() {
    var p = new firebase.auth.GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    firebase.auth().signInWithPopup(p).catch(function (e) {
      var c = e.code || '';
      if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return;
      if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment' || c === 'auth/web-storage-unsupported') return blocked();
      note('Sign-in failed: ' + (e.message || c) + '<br><a href="#" id="tgRedir" style="color:#6d28d9;font-weight:700">Try the other way to sign in</a>');
      var r = document.getElementById('tgRedir'); if (r) r.onclick = function (ev) { ev.preventDefault(); redirect(); };
    });
  }
  function redirect() {
    try { sessionStorage.setItem('tgRedirectTried', '1'); } catch (e) {}
    var p = new firebase.auth.GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    firebase.auth().signInWithRedirect(p).catch(function (e) { note('Sign-in failed: ' + (e.message || e.code)); });
  }
  function note(html) {
    var n = document.getElementById('tgNote');
    if (n) n.innerHTML = '<div style="margin-top:16px;text-align:left;font-size:.85rem;line-height:1.55;color:#9a3412;background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:12px 14px">' + html + '</div>';
  }
  function blocked() {
    note('<b>Your browser blocked the Google sign-in window.</b><br>' +
      '• Click the pop-up icon at the right of the address bar and choose <b>Always allow pop-ups</b> for this site, then press Sign in again.<br>' +
      '• If you use an ad-blocker, turn it off for this site.<br>' +
      '<div style="text-align:center;margin-top:10px"><button id="tgRedir" style="' + BTN + 'background:#ede9fe;color:#6d28d9;padding:9px 18px">Sign in on a full page instead</button></div>');
    var r = document.getElementById('tgRedir'); if (r) r.onclick = redirect;
  }

  function go() {
    if (typeof firebase === 'undefined' || !firebase.auth) {
      // Firebase not present — fail safe: block.
      showGate('<h2 style="color:#b91c1c;margin:0 0 8px">Security error</h2><p style="color:#6b7280;font-size:.9rem">This page could not verify access. Please contact the administrator.</p>');
      return;
    }
    var redirectNote = '';
    try { firebase.auth().getRedirectResult().catch(function (e) { redirectNote = 'Full-page sign-in failed: ' + (e.message || e.code); note(redirectNote); }); } catch (e) {}
    firebase.auth().onAuthStateChanged(function (user) {
      if (!user) {
        var tried = false; try { tried = sessionStorage.getItem('tgRedirectTried') === '1'; sessionStorage.removeItem('tgRedirectTried'); } catch (e) {}
        signInBox();
        if (redirectNote) note(redirectNote);
        else if (tried) note('The full-page sign-in did not finish in this browser. Allow pop-ups for this site (icon at the right of the address bar) and press Sign in with Google again.');
      } else if (user.uid !== TEACHER_UID) {
        // Unauthorized: log the attempt, then redirect away.
        showGate('<h2 style="color:#b91c1c;margin:0 0 8px">⛔ Not authorized</h2>' +
          '<p style="color:#6b7280;font-size:.9rem">Redirecting…</p>');
        logAttempt(user, function () {
          firebase.auth().signOut().finally(function () {
            location.replace('index.html');
          });
        });
      } else {
        // Authorized teacher.
        reveal();
        if (typeof window.tgOnAuthorized === 'function') { try { window.tgOnAuthorized(); } catch (e) {} }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', go);
  } else {
    go();
  }
})();
