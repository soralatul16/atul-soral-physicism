/* studio-newtab.js · Teacher Studio
   The Studio's own function is called open(), which hides the browser's
   window.open. So anything that tried to open a new tab ended up back on the
   dashboard. This file:
     • turns tools marked newtab:true (the Whiteboard) into real links that
       open in a new tab
     • makes the "↗ New tab" button at the top work for every tool */
(function () {
  'use strict';
  if (window.__studioNewTab) return; window.__studioNewTab = true;
  function newTab(url) {
    var a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }
  window.studioNewTab = newTab;
  function fix() {
    if (typeof byId === 'undefined') return;
    document.querySelectorAll('button.item[data-id], button.qa[data-id]').forEach(function (b) {
      var t = byId[b.dataset.id]; if (!t || !t.newtab) return;
      var a = document.createElement('a');
      a.className = b.className; a.setAttribute('style', (b.getAttribute('style') || '') + ';display:' + getComputedStyle(b).display + ';text-decoration:none');
      a.dataset.id = b.dataset.id; a.innerHTML = b.innerHTML + ' <span style="margin-left:auto;font-size:11px;opacity:.6">↗</span>';
      a.href = t.f; a.target = '_blank'; a.rel = 'noopener'; a.title = 'Opens in a new tab';
      a.addEventListener('click', function () { try { bump(t.id); } catch (e) {} });
      b.replaceWith(a);
    });
    var pop = document.getElementById('popout');
    if (pop && !pop.__nt) {
      pop.__nt = true;
      pop.onclick = function () { var t = byId[current]; if (t && t.f) newTab(t.f); };
    }
  }
  fix();
  new MutationObserver(fix).observe(document.body, { childList: true, subtree: true });
})();
