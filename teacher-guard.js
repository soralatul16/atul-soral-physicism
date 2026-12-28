/* ============================================================
   teacher-guard.js  —  shared teacher-access gate
   Load this AFTER firebase-config.js (and after firebase-auth-compat.js).
   Behaviour:
     • no user            → show a "Sign in with Google" box
     • signed in, not me  → log the attempt to 'security_log', redirect to index.html
     • signed in as me    → reveal the page (undo the pre-hide) and run any init
   If the browser blocks the Google sign-in window, the box explains how to
   allow it, with the exact error code so the cause is clear.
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
  var TIPS = '<br><br><b>Fix for Chrome:</b><br>' +
    '1. Paste <b>chrome://settings/cookies</b> into the address bar. Under <b>Allowed to use third-party cookies</b> press <b>Add</b> and enter <b>soralatul16.github.io</b>.<br>' +
    '2. Paste <b>chrome://extensions</b> and switch <b>Bitdefender</b> (and any ad-blocker) off, then reload this page.<br>' +
    '3. Press <b>Sign in with Google</b> again.';
  function popup() {
    var p = new firebase.auth.GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    note('Opening the Google sign-in window…');
    firebase.auth().signInWithPopup(p).then(function () { note(''); }).catch(function (e) {
      var c = e.code || '';
      if (c === 'auth/cancelled-popup-request') return;
      if (c === 'auth/popup-closed-by-user') return note('<b>The Google window closed before sign-in finished.</b> If you did not close it yourself, Chrome or an extension closed it.' + TIPS + '<br><small>(' + c + ')</small>');
      if (c === 'auth/popup-blocked') return note('<b>Chrome blocked the Google sign-in window.</b> Click the pop-up icon at the right of the address bar, choose <b>Always allow pop-ups</b> for this site, and press Sign in again.' + TIPS + '<br><small>(' + c + ')</small>');
      note('<b>Sign-in failed.</b> ' + (e.message || c) + TIPS + '<br><small>(' + c + ')</small>');
    });
  }
  function note(html) {
    var n = document.getElementById('tgNote');
    if (n) n.innerHTML = html ? '<div style="margin-top:16px;text-align:left;font-size:.85rem;line-height:1.55;color:#9a3412;background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:12px 14px">' + html + '</div>' : '';
  }

  function go() {
    if (typeof firebase === 'undefined' || !firebase.auth) {
      // Firebase not present — fail safe: block.
      showGate('<h2 style="color:#b91c1c;margin:0 0 8px">Security error</h2><p style="color:#6b7280;font-size:.9rem">This page could not verify access. Please contact the administrator.</p>');
      return;
    }
    try { sessionStorage.removeItem('tgRedirectTried'); } catch (e) {}
    firebase.auth().onAuthStateChanged(function (user) {
      if (!user) {
        signInBox();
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
