/* ==========================================================================
   myp-builder.js · MYP Test Builder (Atul Soral Physicism)
   Works like the DP assignment flow:
   library / your own questions → build a test → assign to chosen students →
   draft an email with the link → track submissions → grade in MYP Assignments.
   ========================================================================== */
(function () {
'use strict';
var B = window.MYP_BANK;
var $ = function (id) { return document.getElementById(id); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function toast(m) { var t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3600); }
if (!B) { document.body.innerHTML = '<div style="padding:60px;text-align:center;font-family:Segoe UI">The question bank file (js/myp-bank.js) did not load.</div>'; return; }

var SITE = 'https://soralatul16.github.io/atul-soral-physicism/';
var STUDENT_LINK = SITE + 'myp-practice.html';
var CR = B.criteria, TOP = B.topics, TN = {};
TOP.forEach(function (t) { TN[t.id] = t; });
TN.other = { id: 'other', name: 'Other / mixed', ic: '📄' };
var DR = { Easy: 0, Medium: 1, Hard: 2 };
var BANDS = ['1-2', '3-4', '5-6', '7-8'];
var PATTERNS = [
  { id: 'ss', ic: '1 × 1', t: 'One criterion · one topic', d: 'e.g. Criterion A on Forces', cm: false, tm: false },
  { id: 'sm', ic: '1 × N', t: 'One criterion · several topics', d: 'e.g. Criterion C across a unit', cm: false, tm: true },
  { id: 'ms', ic: 'N × 1', t: 'Several criteria · one topic', d: 'e.g. A + B + C on Electricity', cm: true, tm: false },
  { id: 'mm', ic: 'N × N', t: 'Several criteria · several topics', d: 'e.g. A + C on Forces and Energy', cm: true, tm: true },
  { id: 'full', ic: 'ALL', t: 'Full mixed paper', d: 'A–D across every topic, like an end-of-year exam', cm: true, tm: true, all: true }
];
var PROFILES = {
  ladder: { n: 'Level ladder', Easy: 30, Medium: 40, Hard: 30, top: true, h: 'Recommended. Each criterion climbs from 1–2 tasks to a 7–8 task, so every student can start and the strongest can reach level 8.' },
  foundation: { n: 'Foundation', Easy: 60, Medium: 40, Hard: 0, top: false, h: 'Mostly 1–4 band tasks. Good for a first check after teaching. Students cannot reach 7–8 on this test.' },
  standard: { n: 'Standard', Easy: 35, Medium: 45, Hard: 20, top: true, h: 'A typical unit test with one top-band task per criterion.' },
  challenge: { n: 'Challenge', Easy: 15, Medium: 35, Hard: 50, top: true, h: 'Mostly 5–8 band tasks in unfamiliar contexts. Best for strong groups or exam preparation.' },
  custom: { n: 'Custom mix', h: 'Set your own share of marks for each difficulty.' }
};
var S = { pattern: 'mm', crits: ['A', 'C'], topics: ['frc', 'nrg'], diff: 'ladder', mix: { Easy: 30, Medium: 40, Hard: 30 }, marks: 40, grade: 'all', mcq: true, diag: false, useDb: false, seed: 7, paper: [], showMS: false, title: '', titleEdited: false };
var LIVE = false, STUDENTS = [], STU_BY = {}, CHOSEN = {}, DBG = [], MINE = [], BY = {}, LAST_PUB = null;

/* ---------------- groups from every source ---------------- */
B.groups.forEach(function (g) { g.src = 'bank'; });
function ALL() { return B.groups.concat(MINE, DBG); }
function reindex() { BY = {}; ALL().forEach(function (g) { BY[g.id] = g; }); }
reindex();
function finalize(g) {
  var marks = 0, maxL = 0, minL = 9, img = /<svg|<img/i.test(g.stem || '');
  g.parts.forEach(function (p) { marks += +p.m || 0; var b = String(p.b || '3-4').split('-'); maxL = Math.max(maxL, +b[1] || 4); minL = Math.min(minL, +b[0] || 3); if (p.img || /<svg|<img/i.test(p.t || '')) img = true; });
  g.marks = marks; g.maxLevel = maxL || 4; g.minLevel = minL === 9 ? 3 : minL; g.hasImage = img;
  g.topicName = (TN[g.topic] || TN.other).name; g.preview = B.plain((g.stem || '') + ' ' + (g.parts[0] ? g.parts[0].t : '')).slice(0, 160);
  return g;
}
function bandFrom(d) { var ml = +d.maxLevel; if (ml >= 7) return '7-8'; if (ml >= 5) return '5-6'; if (ml >= 3) return '3-4'; if (ml >= 1) return '1-2'; return d.difficulty === 'Hard' ? '7-8' : d.difficulty === 'Easy' ? '1-2' : '5-6'; }
function topicFor(d) {
  if (d.topicId && TN[d.topicId]) return d.topicId;
  var s = String((d.topic || '') + ' ' + (d.topicName || '') + ' ' + (d.unit || '') + ' ' + (d.stem || '').slice(0, 300) + ' ' + (d.text || '')).toLowerCase();
  var rules = [['mot', /speed|velocity|acceleration|motion|distance.time|kinematic/], ['frc', /force|newton|friction|moment|pressure|weight|spring/], ['nrg', /energy|power|efficien|work done|sankey/], ['wav', /wave|sound|frequency|wavelength|echo|ultrasound/], ['lgt', /light|reflect|refract|lens|mirror|optic/], ['ele', /circuit|current|voltage|resist|charge|electric/], ['mag', /magnet|electromagnet|induction|transformer|motor|generator/], ['thm', /heat|thermal|temperature|conduct|convect|radiat|insulat|melting|boil/], ['nuc', /atom|nucle|radioact|isotope|half-life|alpha|beta|gamma|fission|fusion/]];
  for (var i = 0; i < rules.length; i++) if (rules[i][1].test(s)) return rules[i][0];
  return 'other';
}
function fromDocs(list, src) {
  var by = {};
  list.forEach(function (d) { var gid = d.questionGroup || d.id; (by[gid] = by[gid] || []).push(d); });
  return Object.keys(by).map(function (gid) {
    var ps = by[gid].sort(function (a, b) { return String(a.qNum || a.id).localeCompare(String(b.qNum || b.id)); }), f = ps[0], mcq = (f.type || '') === 'MCQ';
    var stem = f.stem || '';
    if (mcq && f.image && String(f.image).length > 10) stem += f.image;
    return finalize({
      id: gid, code: f.code || gid, src: src, fromDb: true, source: f.source || '', topic: f.topicId && TN[f.topicId] ? f.topicId : topicFor(f), criterion: f.criterion || 'A', difficulty: f.difficulty || 'Medium', grade: +f.grade || 10, type: f.type || 'Structured', stem: stem,
      parts: ps.map(function (d) { return { t: String(d.text || '').replace(/^\([a-z]+\)\s*/, ''), m: +d.marks || 1, s: d.strand || ((d.criterion || 'A') + '(i)'), b: d.band || bandFrom(d), ms: d.markScheme || d.markscheme || d.ms || '', o: d.options, c: d.correct, img: (!mcq && d.image && String(d.image).length > 10) ? d.image : undefined }; })
    });
  });
}

/* ---------------- helpers ---------------- */
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuffle(arr, rng) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function gradeOK(g) { return S.grade === 'all' || g.grade === +S.grade; }
function genSource() { return B.groups.concat(MINE, S.useDb ? DBG : []); }
function inScope(g) { return S.crits.indexOf(g.criterion) > -1 && S.topics.indexOf(g.topic) > -1 && gradeOK(g) && (S.mcq || g.type !== 'MCQ'); }
function pat() { return PATTERNS.filter(function (p) { return p.id === S.pattern; })[0]; }
function paperGroups() { return S.paper.map(function (id) { return BY[id]; }).filter(Boolean); }
function totalMarks(gs) { return gs.reduce(function (s, g) { return s + g.marks; }, 0); }
function copyText(t) { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return legacyCopy(t); }); return Promise.resolve(legacyCopy(t)); }
function legacyCopy(t) { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok; }
function saveDraft() { try { localStorage.setItem('mypBuilder.v1', JSON.stringify({ paper: S.paper, title: S.title, titleEdited: S.titleEdited, pattern: S.pattern, crits: S.crits, topics: S.topics, diff: S.diff, mix: S.mix, marks: S.marks, grade: S.grade, mcq: S.mcq, diag: S.diag, useDb: S.useDb })); } catch (e) {} }
function loadDraft() { try { var d = JSON.parse(localStorage.getItem('mypBuilder.v1') || 'null'); if (d && d.paper && d.paper.length) { Object.keys(d).forEach(function (k) { S[k] = d[k]; }); return true; } } catch (e) {} return false; }
function clearDraft() { try { localStorage.removeItem('mypBuilder.v1'); } catch (e) {} }

/* ---------------- left panel ---------------- */
function renderPatterns() {
  $('pats').innerHTML = PATTERNS.map(function (p) { return '<button class="pat' + (p.id === S.pattern ? ' on' : '') + '" onclick="setPattern(\'' + p.id + '\')"><i>' + p.ic + '</i><div><strong>' + p.t + '</strong><small>' + p.d + '</small></div></button>'; }).join('');
}
window.setPattern = function (id) {
  S.pattern = id; var p = pat();
  if (p.all) { S.crits = ['A', 'B', 'C', 'D']; S.topics = TOP.map(function (t) { return t.id; }); }
  if (!p.cm && S.crits.length > 1) S.crits = [S.crits[0]];
  if (!p.tm && S.topics.length > 1) S.topics = [S.topics[0]];
  if (p.cm && !p.all && S.crits.length < 2) S.crits = S.crits[0] === 'A' ? ['A', 'C'] : ['A', S.crits[0]];
  if (p.tm && !p.all && S.topics.length < 2) S.topics = [S.topics[0], TOP.filter(function (t) { return t.id !== S.topics[0]; })[0].id];
  S.titleEdited = false; renderLeft(); generate(false);
};
function countSets(crit, topic) { return genSource().filter(function (g) { return (!crit || g.criterion === crit) && (!topic || g.topic === topic) && gradeOK(g) && (S.mcq || g.type !== 'MCQ'); }).length; }
function renderLeft() {
  renderPatterns(); var p = pat();
  $('critMode').textContent = p.cm ? 'pick two or more' : 'pick one';
  $('topMode').textContent = p.tm ? 'pick two or more' : 'pick one';
  $('crits').innerHTML = ['A', 'B', 'C', 'D'].map(function (c) {
    var n = S.topics.reduce(function (s, t) { return s + countSets(c, t); }, 0), on = S.crits.indexOf(c) > -1;
    return '<button class="chip crit' + (on ? ' on' : '') + (n ? '' : ' off') + '" onclick="pickCrit(\'' + c + '\')"><span class="cl"><span class="dot" style="background:' + CR[c].c + '"></span>Criterion ' + c + '<span class="n" style="margin-left:auto">' + n + '</span></span><small>' + CR[c].name + '</small></button>';
  }).join('');
  $('topics').innerHTML = TOP.map(function (t) {
    var n = S.crits.reduce(function (s, c) { return s + countSets(c, t.id); }, 0), on = S.topics.indexOf(t.id) > -1;
    return '<button class="chip' + (on ? ' on' : '') + (n ? '' : ' off') + '" onclick="pickTopic(\'' + t.id + '\')">' + t.ic + ' ' + t.name + ' <span class="n">' + n + '</span></button>';
  }).join('');
  $('diffSeg').innerHTML = Object.keys(PROFILES).map(function (k) { return '<button class="' + (S.diff === k ? 'on' : '') + '" onclick="setDiff(\'' + k + '\')">' + PROFILES[k].n + '</button>'; }).join('');
  $('diffHint').textContent = PROFILES[S.diff].h;
  $('customMix').style.display = S.diff === 'custom' ? 'block' : 'none';
  ['E', 'M', 'H'].forEach(function (k) { var key = { E: 'Easy', M: 'Medium', H: 'Hard' }[k]; $('mix' + k).value = S.mix[key]; $('mix' + k + 'o').textContent = S.mix[key] + '%'; });
  $('marks').value = S.marks; $('marksO').textContent = S.marks + ' marks';
  $('gradeSeg').innerHTML = [['all', 'MYP 4 + 5'], ['9', 'MYP 4'], ['10', 'MYP 5']].map(function (g) { return '<button class="' + (S.grade === g[0] ? 'on' : '') + '" onclick="setGrade(\'' + g[0] + '\')">' + g[1] + '</button>'; }).join('');
  $('mcq').checked = S.mcq; $('diag').checked = S.diag; $('useDb').checked = S.useDb;
  $('useDbN').textContent = DBG.length ? '(' + DBG.length + ' sets)' : (LIVE ? '(loading…)' : '(after sign-in)');
}
window.pickCrit = function (c) {
  var p = pat(), i = S.crits.indexOf(c);
  if (!p.cm) S.crits = [c];
  else if (i > -1) { if (S.crits.length > 1) S.crits.splice(i, 1); else return toast('Keep at least one criterion'); }
  else S.crits.push(c);
  S.crits.sort(); if (p.all && S.crits.length < 4) S.pattern = 'mm';
  S.titleEdited = false; renderLeft(); generate(false);
};
window.pickTopic = function (t) {
  var p = pat(), i = S.topics.indexOf(t);
  if (!p.tm) S.topics = [t];
  else if (i > -1) { if (S.topics.length > 1) S.topics.splice(i, 1); else return toast('Keep at least one topic'); }
  else S.topics.push(t);
  if (p.all && S.topics.length < TOP.length) S.pattern = 'mm';
  S.titleEdited = false; renderLeft(); generate(false);
};
window.setDiff = function (k) { S.diff = k; renderLeft(); generate(false); };
window.setGrade = function (g) { S.grade = g; renderLeft(); generate(false); };
$('marks').oninput = function () { S.marks = +this.value; $('marksO').textContent = S.marks + ' marks'; };
$('marks').onchange = function () { generate(false); };
['E', 'M', 'H'].forEach(function (k) { $('mix' + k).oninput = function () { S.mix[{ E: 'Easy', M: 'Medium', H: 'Hard' }[k]] = +this.value; $('mix' + k + 'o').textContent = this.value + '%'; }; $('mix' + k).onchange = function () { generate(false); }; });
$('mcq').onchange = function () { S.mcq = this.checked; renderLeft(); generate(false); };
$('diag').onchange = function () { S.diag = this.checked; generate(false); };
$('useDb').onchange = function () { S.useDb = this.checked; if (S.useDb && !DBG.length) toast(LIVE ? 'Your existing MYP questions are still loading' : 'Sign in on your website to use your existing MYP Question Bank'); renderLeft(); generate(false); };

/* ---------------- generator ---------------- */
function profile() { if (S.diff === 'custom') return { Easy: S.mix.Easy, Medium: S.mix.Medium, Hard: S.mix.Hard, top: S.mix.Hard > 0 }; return PROFILES[S.diff]; }
function order(a, b) { return a.criterion.localeCompare(b.criterion) || ((a.type === 'MCQ' ? 0 : 1) - (b.type === 'MCQ' ? 0 : 1)) || (DR[a.difficulty] - DR[b.difficulty]) || (a.maxLevel - b.maxLevel) || (a.marks - b.marks); }
window.generate = function (newVersion) {
  S.restored = false; if (newVersion) S.seed = Math.floor(Math.random() * 1e9);
  var rng = mulberry(S.seed), pool = genSource().filter(inScope), prof = profile(), tot = (prof.Easy + prof.Medium + prof.Hard) || 1;
  var crits = S.crits.filter(function (c) { return pool.some(function (g) { return g.criterion === c; }); });
  var per = S.marks / Math.max(1, crits.length), out = [];
  crits.forEach(function (c) {
    var cand = shuffle(pool.filter(function (g) { return g.criterion === c; }), rng);
    if (S.diag) cand.sort(function (a, b) { return (b.hasImage ? 1 : 0) - (a.hasImage ? 1 : 0); });
    var sel = [], sum = 0, got = { Easy: 0, Medium: 0, Hard: 0 }, usedT = {};
    function take(g) { sel.push(g); sum += g.marks; got[g.difficulty] = (got[g.difficulty] || 0) + g.marks; usedT[g.topic] = (usedT[g.topic] || 0) + 1; cand.splice(cand.indexOf(g), 1); }
    if (prof.top) { var tops = cand.filter(function (g) { return g.maxLevel === 8; }).sort(function (a, b) { return (a.marks <= per * 0.65 ? 0 : 1) - (b.marks <= per * 0.65 ? 0 : 1); }); if (tops.length) take(tops[0]); }
    if (prof.Easy > 0) { var ez = cand.filter(function (g) { return g.difficulty === 'Easy' && g.minLevel === 1; }).sort(function (a, b) { return Math.abs(a.marks - per * 0.3) - Math.abs(b.marks - per * 0.3); }); if (ez.length && sum + ez[0].marks <= per * 1.3) take(ez[0]); }
    var guard = 0;
    while (sum < per - 0.5 && cand.length && guard++ < 300) {
      var best = null, bs = -1e9, left = per - sum;
      cand.forEach(function (g) {
        var share = (prof[g.difficulty] || 0) / tot, def = (per * share - (got[g.difficulty] || 0)) / Math.max(1, per);
        var over = Math.max(0, g.marks - left - per * 0.12) / Math.max(1, per);
        var sc = def * 10 - over * 14 - (usedT[g.topic] || 0) * 1.6 + rng() * 1.2 + (S.diag && g.hasImage ? 1.5 : 0) + (g.src === 'mine' ? 0.8 : 0);
        if (share === 0) sc -= 100;
        if (sc > bs) { bs = sc; best = g; }
      });
      if (!best) break;
      if (!prof[best.difficulty] && sum >= per * 0.5) break;
      if (sum + best.marks > per * 1.3 && sum >= per * 0.7) break;
      take(best);
    }
    out = out.concat(sel);
  });
  S.paper = out.sort(order).map(function (g) { return g.id; });
  var got = totalMarks(out);
  S.genNote = !out.length ? 'none' : (got < S.marks * 0.85 ? 'short' : '');
  renderAll();
};
window.ladderSort = function () { S.paper = paperGroups().sort(order).map(function (g) { return g.id; }); renderAll(); toast('Ordered by criterion, then from the easiest band to the hardest'); };

/* ---------------- paper ---------------- */
function autoTitle() {
  var gs = paperGroups(), tps = {}, cs = {};
  gs.forEach(function (g) { tps[g.topic] = 1; cs[g.criterion] = 1; });
  var tl = Object.keys(tps), cl = Object.keys(cs).sort();
  var tpart = tl.length === 0 ? 'Physics' : tl.length <= 2 ? tl.map(function (t) { return (TN[t] || TN.other).name; }).join(' & ') : (tl.length >= TOP.length - 1 ? 'Mixed topics' : tl.length + ' topics');
  var yr = S.grade === 'all' ? 'MYP' : (S.grade === '9' ? 'MYP 4' : 'MYP 5');
  return yr + ' Physics · ' + tpart + ' · Criteri' + (cl.length > 1 ? 'a ' + cl.join(' + ') : 'on ' + (cl[0] || ''));
}
function srcPill(g) { return g.src === 'mine' ? '<span class="pill src-m">✍️ Yours</span>' : g.src === 'db' ? '<span class="pill src-d">📗 Earlier bank</span>' : ''; }
function partHtml(g, p, i) {
  var many = g.parts.length > 1, lab = many ? '<b>(' + 'abcdefghij'[i] + ')</b> ' : '';
  var h = '<div class="part"><div class="tx">' + lab + p.t + '<div class="meta"><span>' + esc(p.s) + '</span><span class="bd">band ' + String(p.b).replace('-', '–') + '</span></div>';
  if (p.o) h += '<div class="opts">' + p.o.map(function (o, k) { return '<div class="opt' + (S.showMS && k === +p.c ? ' ok' : '') + '"><b>' + 'ABCDEF'[k] + '</b>' + esc(o) + '</div>'; }).join('') + '</div>';
  if (p.img) h += '<div class="img-note">✏️ Students get a grid / drawing area for this part</div>';
  if (S.showMS) h += '<div class="ms"><b>Mark scheme · </b>' + (p.ms ? esc(p.ms) : '<i>No mark scheme saved for this part.</i>') + '</div>';
  return h + '</div><span class="mk">' + p.m + '</span></div>';
}
function qCard(g, n, mode) {
  var c = CR[g.criterion] || CR.A, t = TN[g.topic] || TN.other, inP = S.paper.indexOf(g.id) > -1;
  var actions = mode === 'paper'
    ? '<button class="ic" title="Move up" onclick="mv(\'' + g.id + '\',-1)">↑</button><button class="ic" title="Move down" onclick="mv(\'' + g.id + '\',1)">↓</button><button class="ic swap" title="Swap for a similar set" onclick="swapQ(\'' + g.id + '\')">🔁 Swap</button><button class="ic" title="Edit a copy" onclick="editCopy(\'' + g.id + '\')">✏️</button><button class="ic" title="Remove" onclick="rmQ(\'' + g.id + '\')">✕</button>'
    : '<button class="ic" title="Edit a copy" onclick="editCopy(\'' + g.id + '\')">✏️</button><button class="addb' + (inP ? ' in' : '') + '" onclick="addQ(\'' + g.id + '\')">' + (inP ? '✓ In the test' : '+ Add to test') + '</button>';
  return '<article class="qc" id="qc-' + g.id + '"><span class="bar" style="background:' + c.c + '"></span><div class="qh">' + (n ? '<span class="qn">' + n + '</span>' : '') +
    '<span class="pill c' + g.criterion + '">Crit ' + g.criterion + '</span><span class="pill">' + t.ic + ' ' + t.name + '</span><span class="pill">' + g.difficulty + '</span><span class="pill">' + esc(g.type) + '</span><span class="pill v">' + g.marks + ' marks</span><span class="pill t">up to ' + (g.maxLevel - 1) + '–' + g.maxLevel + '</span>' + srcPill(g) + '<span class="sp"></span>' + actions + '</div>' +
    (g.stem ? '<div class="stem">' + g.stem + '</div>' : '') + g.parts.map(function (p, i) { return partHtml(g, p, i); }).join('') + '</article>';
}
function renderPaper() {
  var gs = paperGroups(), tm = totalMarks(gs);
  if (!S.titleEdited) S.title = autoTitle();
  $('title').value = S.title;
  var mins = Math.max(10, Math.ceil(tm * 1.1 / 5) * 5);
  if (!$('pTime').dataset.edited) $('pTime').value = mins;
  var cs = {}; gs.forEach(function (g) { cs[g.criterion] = (cs[g.criterion] || 0) + g.marks; });
  $('sum').innerHTML = '<span class="pill v">📝 ' + gs.length + ' question set' + (gs.length === 1 ? '' : 's') + '</span><span class="pill v">' + tm + ' marks</span><span class="pill t">⏱ about ' + mins + ' min</span>' +
    Object.keys(cs).sort().map(function (c) { return '<span class="pill c' + c + '">' + c + ': ' + cs[c] + ' marks</span>'; }).join('') +
    '<span class="pill">🖼 ' + gs.filter(function (g) { return g.hasImage; }).length + ' with diagrams</span>';
  var n = '';
  if (S.restored) n = '<div class="note info">↩️ Your last unsaved test was restored. <a href="#" onclick="S_fresh();return false" style="color:#1e40af;font-weight:800">Start a fresh one</a></div>';
  if (S.genNote === 'none') n += '<div class="note warn">⚠️ No question sets match this choice. Add a topic or criterion, switch the year to “MYP 4 + 5”, or write your own with ✍️ New question.</div>';
  else if (S.genNote === 'short') n += '<div class="note info">ℹ️ There are ' + tm + ' marks of matching questions, which is less than your target of ' + S.marks + '. Add a topic or criterion, tick “also use my earlier MYP bank”, or write your own.</div>';
  $('genNote').innerHTML = n;
  $('qlist').innerHTML = gs.length ? gs.map(function (g, i) { return qCard(g, i + 1, 'paper'); }).join('') :
    '<div class="card empty"><div class="big">🧪</div><h3>No questions yet</h3><p>Choose a pattern, criteria and topics on the left and press <b>Generate test</b>, pick sets from the <b>Question library</b>, or write your own with <b>✍️ New question</b>.</p></div>';
  $('msBtn').textContent = S.showMS ? '🙈 Hide mark scheme' : '🔑 Show mark scheme';
}
window.S_fresh = function () { S.restored = false; clearDraft(); S.titleEdited = false; generate(true); };
window.toggleMS = function () { S.showMS = !S.showMS; renderPaper(); };
window.mv = function (id, d) { var i = S.paper.indexOf(id), j = i + d; if (j < 0 || j >= S.paper.length) return; S.paper.splice(i, 1); S.paper.splice(j, 0, id); renderAll(); flash(id); };
window.rmQ = function (id) { S.paper = S.paper.filter(function (x) { return x !== id; }); renderAll(); toast('Removed. Add another from the Question library.'); };
window.swapQ = function (id) {
  var g = BY[id], rng = mulberry(Math.floor(Math.random() * 1e9));
  var c = genSource().concat(S.useDb ? [] : []).filter(function (x) { return x.criterion === g.criterion && S.paper.indexOf(x.id) < 0 && gradeOK(x) && (S.mcq || x.type !== 'MCQ') && (g.type === 'MCQ') === (x.type === 'MCQ'); });
  if (!c.length) return toast('No other Criterion ' + g.criterion + ' set of this kind yet. Write one with ✍️ New question.');
  var best = null, bs = -1e9;
  c.forEach(function (x) { var sc = (S.topics.indexOf(x.topic) > -1 ? 4 : 0) + (x.topic === g.topic ? 2 : 0) + (x.difficulty === g.difficulty ? 3 : 0) - Math.abs(x.marks - g.marks) * 0.4 + rng() * 2.5; if (sc > bs) { bs = sc; best = x; } });
  S.paper[S.paper.indexOf(id)] = best.id; renderAll(); flash(best.id);
  toast('Swapped for a ' + (TN[best.topic] || TN.other).name + ' set (' + best.difficulty + ', ' + best.marks + ' marks)');
};
window.addQ = function (id) { if (S.paper.indexOf(id) > -1) S.paper = S.paper.filter(function (x) { return x !== id; }); else S.paper.push(id); renderAll(); renderBrowse(); };
function flash(id) { var el = $('qc-' + id); if (el) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }

/* ---------------- coverage ---------------- */
function renderCoverage() {
  var gs = paperGroups(), tm = totalMarks(gs) || 1, h = '<h4>Criteria and bands</h4>';
  var crits = ['A', 'B', 'C', 'D'].filter(function (c) { return S.crits.indexOf(c) > -1 || gs.some(function (g) { return g.criterion === c; }); }), warn = [];
  crits.forEach(function (c) {
    var cg = gs.filter(function (g) { return g.criterion === c; }), m = totalMarks(cg), bands = {};
    cg.forEach(function (g) { g.parts.forEach(function (p) { bands[p.b] = 1; }); });
    h += '<div class="crow"><span class="cbadge" style="background:' + CR[c].c + '">' + c + '</span><div class="ladder">' + BANDS.map(function (b) { return '<span class="' + (bands[b] ? 'y' : '') + '" style="' + (bands[b] ? 'background:' + CR[c].c : '') + '">' + b.replace('-', '–') + '</span>'; }).join('') + '</div><span class="cm">' + m + ' mk</span></div>';
    if (!cg.length) warn.push('Criterion ' + c + ': no questions in the test yet.');
    else if (!bands['7-8'] && S.diff !== 'foundation') warn.push('Criterion ' + c + ' has no 7–8 task, so students cannot reach level 7–8.');
    else if (!bands['1-2'] && !bands['3-4']) warn.push('Criterion ' + c + ' has no easy entry task. Weaker students may score 0.');
  });
  h += '<div class="hint">Filled boxes are the MYP bands that this test lets students show.</div>';
  var dm = { Easy: 0, Medium: 0, Hard: 0 }; gs.forEach(function (g) { dm[g.difficulty] = (dm[g.difficulty] || 0) + g.marks; });
  h += '<h4>Difficulty</h4><div class="hbar"><i style="width:' + dm.Easy / tm * 100 + '%;background:#34d399"></i><i style="width:' + dm.Medium / tm * 100 + '%;background:#a78bfa"></i><i style="width:' + dm.Hard / tm * 100 + '%;background:#f472b6"></i></div>' +
    '<div class="legend"><span><i style="background:#34d399"></i>Easy ' + Math.round(dm.Easy / tm * 100) + '%</span><span><i style="background:#a78bfa"></i>Medium ' + Math.round(dm.Medium / tm * 100) + '%</span><span><i style="background:#f472b6"></i>Hard ' + Math.round(dm.Hard / tm * 100) + '%</span></div>';
  var tmk = {}; gs.forEach(function (g) { tmk[g.topic] = (tmk[g.topic] || 0) + g.marks; });
  var mx = Math.max.apply(null, Object.keys(tmk).map(function (k) { return tmk[k]; }).concat([1]));
  h += '<h4>Topics</h4>' + (Object.keys(tmk).length ? Object.keys(tmk).map(function (k) { var t = TN[k] || TN.other; return '<div class="trow"><span>' + t.ic + ' ' + t.name + '</span><div class="hbar"><i style="width:' + tmk[k] / mx * 100 + '%;background:linear-gradient(90deg,#8b5cf6,#3b82f6)"></i></div><b>' + tmk[k] + '</b></div>'; }).join('') : '<div class="hint">—</div>');
  if (gs.length) h += warn.length ? warn.map(function (w) { return '<div class="note warn">⚠️ ' + w + '</div>'; }).join('') : '<div class="note ok">✅ Balanced: every criterion has an entry task and a 7–8 task.</div>';
  $('cov').innerHTML = h;
}

/* ---------------- question library ---------------- */
window.openBrowse = function () { $('browseOv').classList.add('open'); renderBrowse(); };
window.closeBrowse = function () { $('browseOv').classList.remove('open'); };
$('bTopic').innerHTML = '<option value="">All topics</option>' + TOP.concat([TN.other]).map(function (t) { return '<option value="' + t.id + '">' + t.ic + ' ' + t.name + '</option>'; }).join('');
window.renderBrowse = function () {
  if (!$('browseOv').classList.contains('open')) return;
  var so = $('bSrc').value, c = $('bCrit').value, t = $('bTopic').value, d = $('bDiff').value, ty = $('bType').value, q = $('bQ').value.toLowerCase();
  var base = so === 'bank' ? B.groups : so === 'mine' ? MINE : so === 'db' ? DBG : ALL();
  var list = base.filter(function (g) { return (!c || g.criterion === c) && (!t || g.topic === t) && (!d || g.difficulty === d) && (!ty || g.type === ty) && (!q || (g.preview + ' ' + g.parts.map(function (p) { return p.t; }).join(' ')).toLowerCase().indexOf(q) > -1); });
  $('bCount').textContent = list.length + ' sets';
  $('bSrcInfo').textContent = 'New bank ' + B.groups.length + ' · Yours ' + MINE.length + ' · Earlier MYP bank ' + (DBG.length || (LIVE ? 'loading' : 'sign in to load'));
  var shown = list.slice(0, 80);
  $('bList').innerHTML = (shown.map(function (g) { return qCard(g, 0, 'browse'); }).join('') || '<div class="empty">' + (so === 'mine' ? 'You have not written any sets yet. Press ✍️ New question.' : so === 'db' && !LIVE ? 'Sign in on your website to see your earlier MYP Question Bank here.' : 'Nothing matches these filters.') + '</div>') +
    (list.length > 80 ? '<div class="hint" style="text-align:center">Showing 80 of ' + list.length + '. Use the filters to narrow down.</div>' : '');
};

/* ---------------- editor: write a new set or edit a copy ---------------- */
var ED = null, edFocus = null;
function blankPart(crit) { return { t: '', m: 2, s: crit + '(i)', b: '3-4', ms: '', o: ['', '', '', ''], c: 0, grid: '' }; }
function strandsFor(c) { return Object.keys(B.strands).filter(function (k) { return k.charAt(0) === c; }); }
var MEDIA_RE = /<svg[\s\S]*?<\/svg>|<table[\s\S]*?<\/table>|<img[^>]*>/gi;
function toPlain(h) { var d = document.createElement('div'); d.innerHTML = String(h || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|tr)>/gi, '\n'); return d.textContent.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(); }
function splitStem(h) { h = String(h || ''); var media = h.match(MEDIA_RE) || []; return { text: toPlain(h.replace(MEDIA_RE, ' ')), media: media, ctx: /mq-ctx/.test(h) }; }
window.newQuestion = function () { ED = { crit: S.crits[0] || 'A', topic: S.topics[0] || 'mot', diff: 'Medium', grade: S.grade === '9' ? 9 : 10, type: 'Structured', stem: '', media: [], ctx: false, parts: [blankPart(S.crits[0] || 'A')], replaceId: null }; openEd('✍️ New question set'); };
window.editCopy = function (id) {
  var g = BY[id]; if (!g) return; var sp = splitStem(g.stem);
  ED = { crit: g.criterion, topic: TN[g.topic] ? g.topic : 'other', diff: g.difficulty, grade: g.grade, type: g.type === 'MCQ' ? 'MCQ' : (g.type === 'Extended' ? 'Extended' : 'Structured'), stem: sp.text, media: sp.media, ctx: sp.ctx, replaceId: S.paper.indexOf(id) > -1 ? id : null,
    parts: g.parts.map(function (p) { return { t: toPlain(p.t), m: p.m, s: p.s, b: p.b, ms: p.ms || '', o: p.o ? p.o.slice() : ['', '', '', ''], c: +p.c || 0, grid: p.img ? 'keep' : '', img: p.img }; }) };
  openEd('✏️ Edit a copy of this set');
};
function renderMedia() {
  $('edMedia').innerHTML = (ED.media || []).map(function (m, i) { return '<div class="mchip"><div class="mthumb"><div>' + m + '</div></div><button class="mini" onclick="edRmMedia(' + i + ')">✕ Remove</button></div>'; }).join('');
}
window.edRmMedia = function (i) { ED.media.splice(i, 1); renderMedia(); edPreview(); };
function openEd(title) { closeBrowse(); $('edTitle').textContent = title; $('edOv').classList.add('open'); renderEd(); }
window.closeEd = function () { $('edOv').classList.remove('open'); };
function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + label + '</option>'; }
function renderEd() {
  var e = ED;
  $('edMeta').innerHTML =
    '<div class="fld"><label>Criterion</label><select onchange="edMeta(\'crit\',this.value)">' + ['A', 'B', 'C', 'D'].map(function (c) { return opt(c, c + ' · ' + CR[c].name, e.crit); }).join('') + '</select></div>' +
    '<div class="fld"><label>Topic</label><select onchange="edMeta(\'topic\',this.value)">' + TOP.concat([TN.other]).map(function (t) { return opt(t.id, t.ic + ' ' + t.name, e.topic); }).join('') + '</select></div>' +
    '<div class="fld"><label>Difficulty</label><select onchange="edMeta(\'diff\',this.value)">' + ['Easy', 'Medium', 'Hard'].map(function (d) { return opt(d, d, e.diff); }).join('') + '</select></div>' +
    '<div class="fld"><label>Year</label><select onchange="edMeta(\'grade\',+this.value)">' + opt(9, 'MYP 4', e.grade) + opt(10, 'MYP 5', e.grade) + '</select></div>' +
    '<div class="fld"><label>Type</label><select onchange="edMeta(\'type\',this.value)">' + ['Structured', 'Extended', 'MCQ'].map(function (t) { return opt(t, t === 'MCQ' ? 'Multiple choice' : t, e.type); }).join('') + '</select></div>';
  $('edStem').value = e.stem || ''; renderMedia();
  var mcq = e.type === 'MCQ'; if (mcq && e.parts.length > 1) e.parts = [e.parts[0]];
  $('edParts').innerHTML = e.parts.map(function (p, i) {
    return '<div class="edp"><div class="edp-h"><b>' + (mcq ? 'Question' : 'Part (' + 'abcdefghij'[i] + ')') + '</b><span class="sp"></span>' + (!mcq && e.parts.length > 1 ? '<button class="ic" onclick="edMove(' + i + ',-1)">↑</button><button class="ic" onclick="edMove(' + i + ',1)">↓</button><button class="ic" onclick="edDel(' + i + ')">✕</button>' : '') + '</div>' +
      '<textarea rows="2" placeholder="' + (mcq ? 'Question text, e.g. What is the wavelength…?' : 'e.g. Calculate the acceleration of the trolley.') + '" oninput="edSet(' + i + ',\'t\',this.value)" onfocus="edF(this)">' + esc(p.t) + '</textarea>' +
      '<div class="edrow"><label>Marks<input type="number" min="1" max="20" value="' + p.m + '" oninput="edSet(' + i + ',\'m\',+this.value)"></label>' +
      '<label>Strand<select onchange="edSet(' + i + ',\'s\',this.value)">' + strandsFor(e.crit).map(function (s) { return opt(s, s + ' · ' + B.strands[s].slice(0, 34) + (B.strands[s].length > 34 ? '…' : ''), p.s); }).join('') + '</select></label>' +
      '<label>Band<select onchange="edSet(' + i + ',\'b\',this.value)">' + BANDS.map(function (b) { return opt(b, b.replace('-', '–'), p.b); }).join('') + '</select></label>' +
      (mcq ? '' : '<label>Answer space<select onchange="edSet(' + i + ',\'grid\',this.value)">' + opt('', 'Text box only', p.grid) + opt('grid', '+ graph grid', p.grid) + opt('draw', '+ drawing box', p.grid) + (p.img ? opt('keep', '+ keep current grid', p.grid) : '') + '</select></label>') + '</div>' +
      (mcq ? '<div class="edopts">' + p.o.map(function (o, k) { return '<label class="edopt"><input type="radio" name="edc" ' + (+p.c === k ? 'checked' : '') + ' onchange="edSet(' + i + ',\'c\',' + k + ')" title="Correct answer"><b>' + 'ABCD'[k] + '</b><input value="' + esc(o) + '" placeholder="Option ' + 'ABCD'[k] + '" oninput="edOpt(' + i + ',' + k + ',this.value)" onfocus="edF(this)"></label>'; }).join('') + '<div class="hint">Tick the correct answer.</div></div>' : '') +
      '<textarea rows="2" class="msin" placeholder="Mark scheme: one point per mark, e.g. a = F ÷ m (1) = 2.5 m/s² (1)" oninput="edSet(' + i + ',\'ms\',this.value)" onfocus="edF(this)">' + esc(p.ms) + '</textarea></div>';
  }).join('') + (mcq ? '' : '<button class="sec" onclick="edAdd()">+ Add another part</button>');
  edPreview();
}
window.edMeta = function (k, v) { ED[k] = v; if (k === 'crit') ED.parts.forEach(function (p) { if (p.s.charAt(0) !== v) p.s = v + '(i)'; }); renderEd(); };
window.edSet = function (i, k, v) { ED.parts[i][k] = v; edPreview(); };
window.edOpt = function (i, k, v) { ED.parts[i].o[k] = v; edPreview(); };
window.edAdd = function () { var last = ED.parts[ED.parts.length - 1]; var p = blankPart(ED.crit); if (last) { p.s = last.s; p.b = BANDS[Math.min(3, BANDS.indexOf(last.b) + 1)]; } ED.parts.push(p); renderEd(); };
window.edDel = function (i) { ED.parts.splice(i, 1); renderEd(); };
window.edMove = function (i, d) { var j = i + d; if (j < 0 || j >= ED.parts.length) return; var t = ED.parts[i]; ED.parts[i] = ED.parts[j]; ED.parts[j] = t; renderEd(); };
window.edF = function (el) { edFocus = el; };
$('edStem').oninput = function () { ED.stem = this.value; edPreview(); };
$('edStem').onfocus = function () { edFocus = this; };
window.edSym = function (s) {
  var el = edFocus || $('edStem'); var a = el.selectionStart || el.value.length, b = el.selectionEnd || el.value.length;
  el.value = el.value.slice(0, a) + s + el.value.slice(b); el.focus(); el.selectionStart = el.selectionEnd = a + s.length;
  el.dispatchEvent(new Event('input'));
};
function textHtml(s) { s = String(s || ''); return /<[a-z][\s\S]*>/i.test(s) ? s : esc(s).replace(/\n/g, '<br>'); }
function gridFor(p) { if (p.grid === 'grid') return B.blank('', ''); if (p.grid === 'draw') return B.drawBox('Draw or plot here'); if (p.grid === 'keep') return p.img; return undefined; }
function stemHtml(e) {
  var t = String(e.stem || '').trim(), body = t ? esc(t).replace(/\n/g, '<br>') : '';
  if (body && e.ctx) body = '<div class="mq-ctx" style="background:#f5f3ff;border:1px solid #e0e7ff;border-radius:14px;padding:12px 16px;margin:6px 0 12px;line-height:1.65">' + body + '</div>';
  return body + (e.media || []).join('');
}
function edGroup() {
  var e = ED, mcq = e.type === 'MCQ';
  return finalize({ id: '', code: '', src: 'mine', source: 'builder-custom', topic: e.topic, criterion: e.crit, difficulty: e.diff, grade: +e.grade, type: e.type, stem: stemHtml(e),
    parts: e.parts.map(function (p) { return { t: textHtml(p.t), m: Math.max(1, +p.m || 1), s: p.s, b: p.b, ms: String(p.ms || '').trim(), o: mcq ? p.o.map(function (x) { return String(x).trim(); }) : undefined, c: mcq ? +p.c : undefined, img: mcq ? undefined : gridFor(p) }; }) });
}
function edPreview() { var g = edGroup(); var keep = S.showMS; S.showMS = true; $('edPrev').innerHTML = qCard(g, 1, 'preview').replace(/<span class="sp"><\/span>[\s\S]*?<\/div>/, '</div>'); S.showMS = keep; }
$('edFile').onchange = function () {
  var f = this.files && this.files[0]; this.value = ''; if (!f) return;
  var rd = new FileReader();
  rd.onload = function () {
    var im = new Image();
    im.onload = function () {
      var w = Math.min(900, im.width), h = Math.round(im.height * w / im.width), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0, w, h);
      var q = 0.82, url = cv.toDataURL('image/jpeg', q); while (url.length > 450000 && q > 0.4) { q -= 0.1; url = cv.toDataURL('image/jpeg', q); }
      var tag = '<img src="' + url + '" alt="diagram" style="display:block;max-width:100%;margin:12px auto;border-radius:12px">';
      ED.media = (ED.media || []).concat([tag]); renderMedia(); edPreview(); toast('Picture added to the question');
    };
    im.src = rd.result;
  };
  rd.readAsDataURL(f);
};
window.edSave = function () {
  var e = ED, mcq = e.type === 'MCQ';
  for (var i = 0; i < e.parts.length; i++) {
    var p = e.parts[i];
    if (!String(p.t).trim()) return toast('Part ' + (i + 1) + ' has no question text');
    if (mcq && p.o.some(function (x) { return !String(x).trim(); })) return toast('Fill in all four options');
    if (!String(p.ms).trim()) { if (!confirm('Part ' + (i + 1) + ' has no mark scheme. Save anyway?')) return; }
  }
  var g = edGroup(), id = 'mc-' + Date.now().toString(36);
  g.id = id; g.code = 'MINE-' + id.slice(3).toUpperCase(); MINE.unshift(g); reindex();
  if (e.replaceId && S.paper.indexOf(e.replaceId) > -1) S.paper[S.paper.indexOf(e.replaceId)] = id; else S.paper.push(id);
  closeEd(); renderAll(); renderLeft(); flash(id);
  if (LIVE) writeDocs([g]).then(function () { toast('✅ Saved to your MYP Question Bank and added to the test'); }).catch(function (er) { toast('Added to the test, but saving to the bank failed: ' + er.message); });
  else toast('Added to the test (preview mode: on your website it is also saved to the MYP Question Bank)');
};

/* ---------------- print ---------------- */
function levelGuide(T) { var b = function (f) { return Math.floor(T * f); }; return [['0', '0'], ['1–2', '1 – ' + b(.25)], ['3–4', (b(.25) + 1) + ' – ' + b(.5)], ['5–6', (b(.5) + 1) + ' – ' + b(.75)], ['7–8', (b(.75) + 1) + ' – ' + T]]; }
window.printView = function (ms) {
  var gs = paperGroups(); if (!gs.length) return toast('Build a test first');
  var tm = totalMarks(gs), mins = $('pTime').value || Math.ceil(tm * 1.1 / 5) * 5, cs = {};
  gs.forEach(function (g) { cs[g.criterion] = (cs[g.criterion] || 0) + g.marks; });
  var h = '<h1>' + esc(S.title) + (ms ? ' · Mark scheme' : '') + '</h1><div class="ph-sub">Atul Soral Physicism · ' + tm + ' marks · ' + mins + ' minutes · Criteria assessed: ' + Object.keys(cs).sort().join(', ') + '</div>';
  if (!ms) h += '<div class="cand"><div>Name:</div><div>Class:</div><div>Date:</div><div>Teacher: Mr Atul Soral</div></div><div class="instr"><b>Instructions.</b> Answer all questions. Show your working in calculations and give units. The marks for each part are shown in brackets. Use correct scientific vocabulary.</div>';
  gs.forEach(function (g, i) {
    h += '<div class="pq"><div class="pq-h"><span>Question ' + (i + 1) + ' · Criterion ' + g.criterion + ' · ' + (TN[g.topic] || TN.other).name + '</span><span>[' + g.marks + ']</span></div>' + (g.stem || '');
    g.parts.forEach(function (p, k) {
      var lab = g.parts.length > 1 ? '(' + 'abcdefghij'[k] + ') ' : '';
      h += '<div class="pp"><div class="tx">' + lab + p.t;
      if (p.o) h += '<ul class="mcq">' + p.o.map(function (o, j) { return '<li>' + (ms && j === +p.c ? '<b>✔ ' : '') + 'ABCDEF'[j] + '. ' + esc(o) + (ms && j === +p.c ? '</b>' : '') + '</li>'; }).join('') + '</ul>';
      if (ms) h += '<div class="msb"><b>' + esc(p.s) + ' · band ' + String(p.b).replace('-', '–') + ':</b> ' + esc(p.ms || '—') + '</div>';
      else if (p.img) h += p.img;
      else if (!p.o) { var n = Math.min(14, Math.max(2, p.m * 2)); h += '<div class="lines">' + new Array(n + 1).join('<div></div>') + '</div>'; }
      h += '</div><span class="mk">[' + p.m + ']</span></div>';
    });
    h += '</div>';
  });
  if (ms) {
    h += '<h2 style="margin-top:30px;font-size:1.1rem">Suggested marks → MYP level (best-fit guide)</h2><p style="font-size:.85rem;color:#555">Use the criterion descriptors for the final best-fit judgement. A student can only reach 7–8 if they succeed on the 7–8 band parts.</p>';
    Object.keys(cs).sort().forEach(function (c) { h += '<b>Criterion ' + c + ': ' + CR[c].name + ' (' + cs[c] + ' marks)</b><table class="lv"><tr><th>Level</th>' + levelGuide(cs[c]).map(function (r) { return '<td>' + r[0] + '</td>'; }).join('') + '</tr><tr><th>Marks</th>' + levelGuide(cs[c]).map(function (r) { return '<td>' + r[1] + '</td>'; }).join('') + '</tr></table>'; });
  }
  $('printArea').innerHTML = h; $('printOv').classList.add('open'); $('printOv').scrollTop = 0;
};
window.closePrint = function () { $('printOv').classList.remove('open'); };

/* ---------------- students ---------------- */
function demoStudents() { return [['Aarav Mehta', 'MYP 5', ['MYP5-A']], ['Sofia Rossi', 'MYP 5', ['MYP5-A']], ['Kenji Tanaka', 'MYP 5', ['MYP5-B']], ['Zara Khan', 'MYP 4', ['MYP4']], ['Liam Chen', 'MYP 4', ['MYP4']], ['Noor Haddad', 'MYP 5', ['MYP5-B']]].map(function (s, i) { return { id: 'demo' + i, name: s[0], level: s[1], tags: s[2], email: 'student' + (i + 1) + '@school.example', studentId: 'MYP-00' + (i + 1) }; }); }
function stuText(s) { return ((s.name || '') + ' ' + (s.email || '') + ' ' + (s.studentId || '') + ' ' + (s.level || '') + ' ' + (s.tags || []).join(' ')).toLowerCase(); }
function groupsOf() { var g = {}; STUDENTS.forEach(function (s) { (s.tags || []).concat(s.level ? [s.level] : []).forEach(function (t) { t = String(t).trim(); if (t) g[t] = (g[t] || 0) + 1; }); }); return g; }
window.renderStudents = function () {
  var q = ($('stuQ').value || '').toLowerCase(), list = STUDENTS.filter(function (s) { return !q || stuText(s).indexOf(q) > -1; });
  var gr = groupsOf();
  $('stuTags').innerHTML = Object.keys(gr).sort().map(function (t) { var all = STUDENTS.filter(function (s) { return (s.tags || []).concat([s.level]).indexOf(t) > -1; }), on = all.length && all.every(function (s) { return CHOSEN[s.id]; }); return '<button class="tagc' + (on ? ' on' : '') + '" onclick="pickTag(\'' + esc(t).replace(/'/g, '') + '\')">' + esc(t) + ' <span>' + gr[t] + '</span></button>'; }).join('');
  $('stuList').innerHTML = list.length ? list.map(function (s) { return '<label><input type="checkbox" ' + (CHOSEN[s.id] ? 'checked' : '') + ' onchange="pick(\'' + s.id + '\',this.checked)"><span>' + esc(s.name || s.email || s.id) + '</span><small>' + esc(s.level || '') + (s.tags && s.tags.length ? ' · ' + esc(s.tags.join(', ')) : '') + (s.email ? '' : ' · ⚠️ no email') + '</small></label>'; }).join('') : '<div class="hint" style="padding:12px">' + (LIVE ? 'No MYP students found. Students appear here when their level or tags include “MYP”.' : 'Loading…') + '</div>';
  var n = Object.keys(CHOSEN).filter(function (k) { return CHOSEN[k]; }).length;
  $('pubBtn').textContent = '🚀 Assign to ' + n + ' student' + (n === 1 ? '' : 's');
};
window.pick = function (id, on) { CHOSEN[id] = on; renderStudents(); };
window.pickTag = function (t) { var all = STUDENTS.filter(function (s) { return (s.tags || []).concat([s.level]).indexOf(t) > -1; }), on = all.every(function (s) { return CHOSEN[s.id]; }); all.forEach(function (s) { CHOSEN[s.id] = !on; }); renderStudents(); };
window.selAll = function (on) { var q = ($('stuQ').value || '').toLowerCase(); STUDENTS.forEach(function (s) { if (!q || stuText(s).indexOf(q) > -1) CHOSEN[s.id] = on; }); renderStudents(); };
function loadStudents() {
  return firebase.firestore().collection('students').get().then(function (snap) {
    STUDENTS = []; STU_BY = {};
    snap.forEach(function (d) { var s = Object.assign({ id: d.id }, d.data()); STU_BY[s.id] = s; var lv = ((s.level || '') + ' ' + (s.tags || []).join(' ')).toUpperCase(); if (lv.indexOf('MYP') > -1) STUDENTS.push(s); });
    STUDENTS.sort(function (a, b) { return String(a.name || '').localeCompare(String(b.name || '')); });
    renderStudents();
  }).catch(function (e) { $('stuList').innerHTML = '<div class="note warn" style="margin:8px">Could not load students: ' + esc(e.message) + '</div>'; });
}
function loadExisting() {
  return firebase.firestore().collection('mypQuestions').get().then(function (snap) {
    var mine = [], old = [];
    snap.forEach(function (d) { var x = Object.assign({}, d.data()); x.id = d.id; if (x.source === 'myp-bank-v1') return; if (x.source === 'builder-custom') mine.push(x); else old.push(x); });
    var known = {}; MINE.forEach(function (g) { known[g.id] = 1; });
    MINE = MINE.concat(fromDocs(mine, 'mine').filter(function (g) { return !known[g.id]; }));
    DBG = fromDocs(old, 'db'); reindex(); renderLeft(); renderAll(); renderBrowse();
  }).catch(function (e) { console.warn('Could not load the existing MYP bank:', e.message); });
}

/* ---------------- publishing & email ---------------- */
function cleanDoc(d) { var o = {}; Object.keys(d).forEach(function (k) { if (d[k] !== undefined) o[k] = d[k]; }); return o; }
function writeDocs(groups) {
  var db = firebase.firestore(), docs = [];
  groups.filter(function (g) { return g.src !== 'db'; }).forEach(function (g) { docs = docs.concat(B.docsFor(g)); });
  var chain = Promise.resolve();
  for (var i = 0; i < docs.length; i += 400) (function (chunk) {
    chain = chain.then(function () { var b = db.batch(); chunk.forEach(function (d) { var o = cleanDoc(d); o.updatedAt = firebase.firestore.FieldValue.serverTimestamp(); b.set(db.collection('mypQuestions').doc(d.id), o, { merge: true }); }); return b.commit(); });
  })(docs.slice(i, i + 400));
  return chain.then(function () { return docs.length; });
}
window.saveToBank = function (all) {
  var gs = all ? B.groups : paperGroups();
  if (!gs.length) return toast('Build a test first');
  if (!LIVE) return toast('Preview mode: on your website this saves ' + gs.length + ' sets to the MYP Question Bank');
  if (!confirm('Save ' + gs.length + ' question sets to the MYP Question Bank? Existing copies of these sets are updated, nothing else is changed.')) return;
  writeDocs(gs).then(function (n) { toast('✅ Saved ' + n + ' question parts to the MYP Question Bank'); }).catch(function (e) { toast('Could not save: ' + e.message); });
};
var TYPE_SETTINGS = { hw: { lockScreen: false, maxFocusLoss: 0, timer: false, allowDownload: true, aiDetect: true }, formative: { lockScreen: true, maxFocusLoss: 3, timer: true, allowDownload: false, aiDetect: false }, summative: { lockScreen: true, maxFocusLoss: 3, timer: true, allowDownload: false, aiDetect: false } };
function mailFor(a, reminder) {
  var cs = a.criteriaMarks ? Object.keys(a.criteriaMarks).sort().join(', ') : '';
  var due = a.dueDate ? new Date(a.dueDate).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'No deadline';
  var kind = a.type === 'hw' ? 'homework' : (a.type === 'summative' ? 'summative test' : 'formative test');
  var subject = (reminder ? 'Reminder: ' : 'New MYP Physics ' + kind + ': ') + a.title;
  var body = 'Dear Student,\n\n' + (reminder ? 'This is a reminder that you have not yet submitted the task below.' : 'A new MYP Physics ' + kind + ' has been set for you.') +
    '\n\nTitle: ' + a.title + (cs ? '\nCriteria assessed: ' + cs : '') + '\nTotal marks: ' + (a.totalMarks || 0) + (a.timeLimit ? '\nTime allowed: ' + a.timeLimit + ' minutes' : '') + '\nDeadline: ' + due +
    '\n\nHow to start:\n1. Open ' + STUDENT_LINK + '\n2. Sign in with your school Google account.\n3. Find it under "My Assignments" and press Start.' +
    (a.type === 'hw' ? '' : '\n\nThis is a timed test in exam mode: it opens in full screen, and copying and pasting are turned off. Leaving the test window counts as a warning, and after 3 warnings the test is submitted automatically. Have a calculator ready and start only when you can finish in one sitting.') +
    '\n\nYour results will appear on the same page once I have marked and released them.\n\nRegards,\nMr Atul Soral';
  return { subject: subject, body: body };
}
function emailsFor(ids) { var out = []; ids.forEach(function (id) { var s = STU_BY[id] || STUDENTS.filter(function (x) { return x.id === id; })[0]; if (s && s.email) out.push(s.email); }); return out; }
function openMail(emails, m) {
  if (!emails.length) return toast('None of these students has an email address saved');
  var url = 'mailto:?bcc=' + encodeURIComponent(emails.join(',')) + '&subject=' + encodeURIComponent(m.subject) + '&body=' + encodeURIComponent(m.body);
  if (url.length > 1900) { copyText(emails.join(', ')); url = 'mailto:?subject=' + encodeURIComponent(m.subject) + '&body=' + encodeURIComponent(m.body); toast('Many addresses: the email list is copied. Paste it into BCC.'); }
  var a = document.createElement('a'); a.href = url; a.target = '_top'; document.body.appendChild(a); a.click(); a.remove();
}
window.emailLast = function () { if (LAST_PUB) openMail(emailsFor(LAST_PUB.studentIds), mailFor(LAST_PUB, false)); };
window.copyLast = function () { if (!LAST_PUB) return; var m = mailFor(LAST_PUB, false); copyText(m.subject + '\n\n' + m.body).then(function () { toast('Message copied. Paste it into WhatsApp, Teams or Classroom.'); }); };
function afterPublish(doc, live) {
  LAST_PUB = doc; var em = emailsFor(doc.studentIds), missing = doc.studentIds.length - em.length;
  $('pubNote').innerHTML = '<div class="note ok" style="flex-direction:column;gap:8px"><div>✅ ' + (live ? 'Assigned' : 'Preview: this would assign') + ' “' + esc(doc.title) + '” to ' + doc.studentIds.length + ' student' + (doc.studentIds.length === 1 ? '' : 's') + '. It appears under <b>My Assignments</b> on their MYP page' + (live ? ' now.' : '.') + '</div>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="mini" onclick="emailLast()">✉️ Email the students</button><button class="mini" onclick="copyLast()">📋 Copy message</button><button class="mini" onclick="openTests()">📊 Track this test</button></div>' +
    (missing ? '<div style="color:#9a3412">⚠️ ' + missing + ' student' + (missing === 1 ? ' has' : 's have') + ' no email saved. Copy the message for them.</div>' : '') + '</div>';
  if (live && em.length) setTimeout(function () { openMail(em, mailFor(doc, false)); }, 400);
}
window.publish = function () {
  var gs = paperGroups(), ids = Object.keys(CHOSEN).filter(function (k) { return CHOSEN[k]; });
  if (!gs.length) return toast('Build a test first');
  if (!ids.length) return toast('Choose at least one student');
  var type = $('pType').value, time = +$('pTime').value || 0, due = $('pDue').value || null, tm = totalMarks(gs), cs = {};
  gs.forEach(function (g) { cs[g.criterion] = (cs[g.criterion] || 0) + g.marks; });
  var gids = gs.map(function (g) { return g.id; });
  var doc = {
    title: S.title, type: type, questionIds: gids, orderedQuestionGroups: gids, excludedQuestionIds: [], customQuestionMarks: {}, studentIds: ids,
    totalMarks: tm, timeLimit: type === 'hw' ? 0 : time, dueDate: due, status: 'active', settings: TYPE_SETTINGS[type], allowRetest: $('pRetest').checked, maxAttempts: $('pRetest').checked ? (+$('pMax').value || null) : null,
    submittedCount: 0, programme: 'myp', criteriaMarks: cs, levelGuide: Object.keys(cs).reduce(function (o, c) { o[c] = levelGuide(cs[c]).map(function (r) { return r[0] + ': ' + r[1]; }); return o; }, {}),
    builder: { pattern: S.pattern, criteria: S.crits, topics: S.topics, difficulty: S.diff, seed: S.seed, bank: B.version }
  };
  if (!LIVE) { afterPublish(doc, false); return; }
  if (!confirm('Assign “' + S.title + '” to ' + ids.length + ' MYP student(s)?\n\n' + gs.length + ' question sets · ' + tm + ' marks · ' + (type === 'hw' ? 'homework' : time + ' min, exam mode') + '\n\nAfter this, your email app opens with a ready-to-send message.')) return;
  var btn = $('pubBtn'); btn.disabled = true; btn.textContent = 'Assigning…';
  doc.createdAt = firebase.firestore.FieldValue.serverTimestamp();
  writeDocs(gs).then(function () { return firebase.firestore().collection('mypAssignments').add(doc); }).then(function (ref) {
    doc.id = ref.id; btn.disabled = false; renderStudents(); clearDraft(); afterPublish(doc, true); toast('✅ Test assigned');
  }).catch(function (e) { btn.disabled = false; renderStudents(); $('pubNote').innerHTML = '<div class="note warn">Could not assign: ' + esc(e.message) + '</div>'; });
};

/* ---------------- tracking: my MYP tests ---------------- */
var TESTS = null;
window.openTests = function () { $('testsOv').classList.add('open'); loadTests(); };
window.closeTests = function () { $('testsOv').classList.remove('open'); };
function tsOf(x) { if (!x) return 0; if (x.toDate) return x.toDate().getTime(); var t = new Date(x).getTime(); return isNaN(t) ? 0 : t; }
function loadTests() {
  if (!LIVE) {
    var now = Date.now();
    TESTS = [{ id: 'd1', title: 'MYP 5 Physics · Forces & Energy · Criteria A + C', type: 'formative', totalMarks: 44, timeLimit: 50, dueDate: new Date(now + 2 * 864e5).toISOString(), createdAt: now - 864e5, studentIds: ['demo0', 'demo1', 'demo2', 'demo5'], orderedQuestionGroups: S.paper.slice(), subs: [{ s: 'demo0', st: 'submitted' }, { s: 'demo1', st: 'released' }] },
      { id: 'd2', title: 'MYP 4 Physics · Electricity · Criterion B', type: 'hw', totalMarks: 11, dueDate: new Date(now - 3 * 864e5).toISOString(), createdAt: now - 9 * 864e5, studentIds: ['demo3', 'demo4'], orderedQuestionGroups: ['mb-ELE-B01'], subs: [{ s: 'demo3', st: 'released' }, { s: 'demo4', st: 'released' }] }];
    renderTests(); return;
  }
  $('testsList').innerHTML = '<div class="empty">Loading your MYP tests…</div>';
  var db = firebase.firestore();
  Promise.all([db.collection('mypAssignments').get(), db.collection('mypSubmissions').get()]).then(function (r) {
    var subsBy = {};
    r[1].forEach(function (d) { var s = d.data(); (subsBy[s.assignmentId] = subsBy[s.assignmentId] || []).push({ s: s.studentId, doc: s.studentDocId || s.uid || '', st: s.status || 'submitted', score: s.totalScore, lv: s.criterionLevels }); });
    TESTS = []; r[0].forEach(function (d) { var a = Object.assign({ id: d.id }, d.data()); a.subs = subsBy[d.id] || []; TESTS.push(a); });
    TESTS.sort(function (a, b) { return tsOf(b.createdAt) - tsOf(a.createdAt); });
    renderTests();
  }).catch(function (e) { $('testsList').innerHTML = '<div class="note warn">Could not load tests: ' + esc(e.message) + '</div>'; });
}
function subFor(a, sid) { var st = STU_BY[sid] || {}; return a.subs.filter(function (x) { return x.s === sid || x.doc === sid || (st.studentId && x.s === st.studentId); })[0]; }
function renderTests() {
  var q = ($('tQ').value || '').toLowerCase();
  var list = (TESTS || []).filter(function (a) { return !q || String(a.title || '').toLowerCase().indexOf(q) > -1; });
  if (!list.length) { $('testsList').innerHTML = '<div class="empty">No MYP tests yet.</div>'; return; }
  $('testsList').innerHTML = list.map(function (a) {
    var ids = a.studentIds || [], done = 0, rel = 0, pend = [];
    ids.forEach(function (sid) { var s = subFor(a, sid); if (s && s.st !== 'draft') { done++; if (s.st === 'released') rel++; } else pend.push(sid); });
    var n = ids.length || 1, overdue = a.dueDate && tsOf(a.dueDate) < Date.now() && pend.length;
    var names = ids.map(function (sid) { var st = STU_BY[sid] || STUDENTS.filter(function (x) { return x.id === sid; })[0] || {}; var s = subFor(a, sid); var cls = !s || s.st === 'draft' ? 'p' : s.st === 'released' ? 'r' : 'd'; return '<span class="sn ' + cls + '" title="' + (cls === 'p' ? 'Not submitted' : cls === 'r' ? 'Results released' : 'Submitted, waiting for marking') + '">' + esc((st.name || st.email || sid).split(' ')[0]) + '</span>'; }).join('');
    return '<div class="tcard"><div class="tc-h"><div><b>' + esc(a.title || 'Untitled') + '</b><div class="hint">' + (a.type === 'hw' ? 'Homework' : a.type === 'summative' ? 'Summative test' : 'Formative test') + ' · ' + (a.totalMarks || 0) + ' marks' + (a.timeLimit ? ' · ' + a.timeLimit + ' min' : '') + ' · due ' + (a.dueDate ? new Date(a.dueDate).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—') + (a.status && a.status !== 'active' ? ' · ' + esc(a.status) : '') + '</div></div>' + (overdue ? '<span class="pill" style="background:#ffe4e6;color:#be123c">⏰ ' + pend.length + ' overdue</span>' : '') + '</div>' +
      '<div class="tbar"><i style="width:' + rel / n * 100 + '%;background:#10b981"></i><i style="width:' + (done - rel) / n * 100 + '%;background:#8b5cf6"></i></div>' +
      '<div class="legend"><span><i style="background:#10b981"></i>' + rel + ' released</span><span><i style="background:#8b5cf6"></i>' + (done - rel) + ' to mark</span><span><i style="background:#e5e7eb"></i>' + pend.length + ' not submitted</span></div>' +
      '<div class="snames">' + names + '</div>' +
      '<div class="tc-a">' + (pend.length ? '<button class="mini" onclick="remind(\'' + a.id + '\')">🔔 Remind ' + pend.length + '</button>' : '') + '<button class="mini" onclick="reuse(\'' + a.id + '\')">♻️ Reuse in builder</button><a class="mini" href="marking-centre.html#tests">✅ Mark &amp; release</a></div></div>';
  }).join('') + '<div class="hint" style="text-align:center;margin-top:6px">Mark and release everything in <a href="marking-centre.html" style="color:#6d28d9;font-weight:800">Marking &amp; Progress</a>. Results stay hidden until you release them.</div>';
}
window.remind = function (id) {
  var a = (TESTS || []).filter(function (x) { return x.id === id; })[0]; if (!a) return;
  var pend = (a.studentIds || []).filter(function (sid) { var s = subFor(a, sid); return !s || s.st === 'draft'; });
  openMail(emailsFor(pend), mailFor(a, true));
};
window.reuse = function (id) {
  var a = (TESTS || []).filter(function (x) { return x.id === id; })[0]; if (!a) return;
  var ids = (a.orderedQuestionGroups || a.questionIds || []).filter(function (g) { return BY[g]; });
  if (!ids.length) return toast('These questions are not loaded yet. Try again in a moment.');
  S.paper = ids; S.title = (a.title || 'MYP test') + ' (copy)'; S.titleEdited = true; closeTests(); renderAll(); toast('Loaded ' + ids.length + ' question sets. Edit, then assign to another group.');
};

/* ---------------- start ---------------- */
function renderAll() { renderPaper(); renderCoverage(); saveDraft(); }
$('pTime').oninput = function () { this.dataset.edited = '1'; };
$('title').oninput = function () { S.titleEdited = true; S.title = this.value; saveDraft(); };
$('pRetest').onchange = function () { $('pMaxWrap').style.display = this.checked ? 'flex' : 'none'; };
(function () { var d = new Date(Date.now() + 7 * 864e5); var p = function (n) { return (n < 10 ? '0' : '') + n; }; $('pDue').value = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T09:00'; })();
var parts = B.groups.reduce(function (s, g) { return s + g.parts.length; }, 0), imgs = B.groups.filter(function (g) { return g.hasImage; }).length;
$('bankStats').textContent = B.groups.length + ' new question sets · ' + parts + ' parts · ' + imgs + ' with diagrams · plus your own and your earlier MYP bank';
window.tgOnAuthorized = function () { LIVE = true; $('modeChip').className = 'mode live'; $('modeChip').textContent = '● Signed in'; renderLeft(); loadStudents(); loadExisting(); };
if (typeof firebase === 'undefined') { STUDENTS = demoStudents(); STUDENTS.forEach(function (s) { STU_BY[s.id] = s; }); }
S.restored = loadDraft();
renderLeft();
if (S.restored) renderAll(); else generate(false);
renderStudents();
})();
