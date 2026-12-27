/* ==========================================================================
   myp-bank.js · Atul Soral Physicism · MYP Physics question bank (v1)
   --------------------------------------------------------------------------
   Hand-written question sets for MYP 4–5 Physics.
   • Every set belongs to ONE criterion (A, B, C or D) and ONE topic, so a
     test can be built as single/multiple criteria × single/multiple topics.
   • Parts climb the MYP bands (1–2, 3–4, 5–6, 7–8) so students can reach
     the top level only by answering the most demanding parts.
   • Diagrams are drawn as SVG inside the question text, so they always show
     on the student test screen, in the question bank and on printed papers.
   • Mark schemes are stored in "markScheme" (hidden from students until the
     teacher releases results).
   ========================================================================== */
(function () {
'use strict';
var FONT = 'Segoe UI,Roboto,Helvetica,Arial,sans-serif';
var C = { ink: '#1e2547', mut: '#64748b', grid: '#dfe3f1', grid2: '#f1f3fa', v: '#7c3aed', t: '#0d9488', b: '#2563eb', r: '#e11d48', o: '#ea580c', g: '#16a34a', y: '#ca8a04', sky: '#e0f2fe', lil: '#ede9fe' };
function r1(n) { return Math.round(n * 10) / 10; }
function svg(w, h, body) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="max-width:100%;height:auto;display:block;margin:12px auto" font-family="' + FONT + '" font-size="13">' + body + '</svg>'; }
function T(x, y, s, o) { o = o || {}; var a = '<text x="' + r1(x) + '" y="' + r1(y) + '" fill="' + (o.c || C.ink) + '"'; if (o.a) a += ' text-anchor="' + o.a + '"'; if (o.s) a += ' font-size="' + o.s + '"'; if (o.w) a += ' font-weight="' + o.w + '"'; if (o.i) a += ' font-style="italic"'; if (o.r != null) a += ' transform="rotate(' + o.r + ' ' + r1(x) + ' ' + r1(y) + ')"'; return a + '>' + s + '</text>'; }
function L(x1, y1, x2, y2, o) { o = o || {}; return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + (o.c || C.ink) + '" stroke-width="' + (o.w || 2) + '"' + (o.d ? ' stroke-dasharray="' + o.d + '"' : '') + ' stroke-linecap="round"/>'; }
function A(x1, y1, x2, y2, o) {
  o = o || {}; var c = o.c || C.ink, w = o.w || 3, ang = Math.atan2(y2 - y1, x2 - x1), h = o.h || 11;
  var p1 = [x2 - h * Math.cos(ang - 0.42), y2 - h * Math.sin(ang - 0.42)], p2 = [x2 - h * Math.cos(ang + 0.42), y2 - h * Math.sin(ang + 0.42)];
  var bx = x2 - h * 0.8 * Math.cos(ang), by = y2 - h * 0.8 * Math.sin(ang);
  return L(x1, y1, bx, by, { c: c, w: w, d: o.d }) + '<polygon points="' + r1(x2) + ',' + r1(y2) + ' ' + r1(p1[0]) + ',' + r1(p1[1]) + ' ' + r1(p2[0]) + ',' + r1(p2[1]) + '" fill="' + c + '"/>' +
    (o.t ? T(o.tx != null ? o.tx : x2, o.ty != null ? o.ty : y2, o.t, { c: c, a: o.ta || 'middle', w: 700 }) : '');
}
function AA(x1, y1, x2, y2, o) { o = o || {}; var mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return A(mx, my, x1, y1, { c: o.c, w: o.w || 1.6, h: 8 }) + A(mx, my, x2, y2, { c: o.c, w: o.w || 1.6, h: 8 }); }
function R(x, y, w, h, o) { o = o || {}; return '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + (o.rx || 0) + '" fill="' + (o.f || 'none') + '" stroke="' + (o.c || C.ink) + '" stroke-width="' + (o.w == null ? 2 : o.w) + '"' + (o.d ? ' stroke-dasharray="' + o.d + '"' : '') + '/>'; }
function Ci(x, y, r, o) { o = o || {}; return '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r + '" fill="' + (o.f || 'none') + '" stroke="' + (o.c || C.ink) + '" stroke-width="' + (o.w == null ? 2 : o.w) + '"/>'; }
function P(d, o) { o = o || {}; return '<path d="' + d + '" fill="' + (o.f || 'none') + '" stroke="' + (o.c || C.ink) + '" stroke-width="' + (o.w == null ? 2 : o.w) + '"' + (o.d ? ' stroke-dasharray="' + o.d + '"' : '') + ' stroke-linejoin="round" stroke-linecap="round"/>'; }
function fmt(v) { return String(Math.round(v * 1000) / 1000).replace('-', '−'); }
function zig(x, y1, y2, n, amp) { var d = 'M' + x + ' ' + y1, step = (y2 - y1) / n; for (var i = 1; i <= n; i++) d += ' L' + (i === n ? x : x + (i % 2 ? amp : -amp)) + ' ' + r1(y1 + step * i); return d; }

/* line graph · o: {x:[min,max,step], y:[min,max,step], xl, yl, series:[{pts|fn, c, dots, line, d}], notes:[[x,y,text,colour,anchor]], draw:fn(X,Y), noTicks} */
function graph(o) {
  var w = o.w || 540, h = o.h || 330, l = o.l || 70, rt = 24, tp = 18, bt = 54, pw = w - l - rt, ph = h - tp - bt;
  var x0 = o.x[0], x1 = o.x[1], xs = o.x[2], y0 = o.y[0], y1 = o.y[1], ys = o.y[2];
  function X(v) { return l + (v - x0) / (x1 - x0) * pw; } function Y(v) { return tp + ph - (v - y0) / (y1 - y0) * ph; }
  var s = '<rect x="' + l + '" y="' + tp + '" width="' + pw + '" height="' + ph + '" fill="#fff"/>', v, mx = o.minor === false ? 0 : (o.minor || 5);
  if (mx) { for (v = x0; v <= x1 + 1e-9; v += xs / mx) s += L(X(v), tp, X(v), tp + ph, { c: C.grid2, w: 1 }); for (v = y0; v <= y1 + 1e-9; v += ys / mx) s += L(l, Y(v), l + pw, Y(v), { c: C.grid2, w: 1 }); }
  for (v = x0; v <= x1 + 1e-9; v += xs) { s += L(X(v), tp, X(v), tp + ph, { c: C.grid, w: 1 }); if (!o.noTicks) s += T(X(v), tp + ph + 18, fmt(v), { a: 'middle', c: C.mut, s: 12 }); }
  for (v = y0; v <= y1 + 1e-9; v += ys) { s += L(l, Y(v), l + pw, Y(v), { c: C.grid, w: 1 }); if (!o.noTicks) s += T(l - 8, Y(v) + 4, fmt(v), { a: 'end', c: C.mut, s: 12 }); }
  var axY = (y0 < 0 && y1 > 0) ? Y(0) : tp + ph;
  s += L(l, axY, l + pw, axY, { w: 2 }) + L(l, tp, l, tp + ph, { w: 2 });
  s += T(l + pw / 2, h - 10, o.xl || '', { a: 'middle', w: 600 }) + T(18, tp + ph / 2, o.yl || '', { a: 'middle', w: 600, r: -90 });
  (o.series || []).forEach(function (se) {
    var pts = se.pts, c = se.c || C.v;
    if (se.fn) { pts = []; var a = se.from != null ? se.from : x0, b = se.to != null ? se.to : x1; for (var i = 0; i <= 200; i++) { var xx = a + (b - a) * i / 200; pts.push([xx, se.fn(xx)]); } }
    if (se.line !== false && pts.length > 1) s += '<polyline points="' + pts.map(function (p) { return r1(X(p[0])) + ',' + r1(Y(p[1])); }).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + (se.w || 2.6) + '" stroke-linejoin="round"' + (se.d ? ' stroke-dasharray="' + se.d + '"' : '') + '/>';
    if (se.dots) pts.forEach(function (p) { s += Ci(X(p[0]), Y(p[1]), 4, { f: c, c: '#fff', w: 1.5 }); });
  });
  (o.notes || []).forEach(function (n) { s += T(X(n[0]), Y(n[1]), n[2], { c: n[3] || C.ink, a: n[4] || 'middle', w: 700, s: 13 }); });
  if (o.draw) s += o.draw(X, Y);
  return svg(w, h, s);
}
/* empty grid for students to plot on (they choose the scale) */
function blank(xl, yl) { return graph({ x: [0, 10, 1], y: [0, 8, 1], xl: xl, yl: yl, noTicks: true, h: 340 }); }
function drawBox(label) { return svg(540, 300, R(10, 10, 520, 280, { rx: 16, f: '#fff', c: '#c7d2fe', d: '6 6' }) + T(270, 155, label || 'Draw here', { a: 'middle', c: '#a5b4fc', s: 15, w: 600 })); }
/* bar chart */
function bars(o) {
  var w = o.w || 540, h = o.h || 300, l = 64, tp = 18, bt = 58, rt = 16, pw = w - l - rt, ph = h - tp - bt, n = o.cats.length, bw = pw / n;
  function Y(v) { return tp + ph - v / o.max * ph; }
  var s = '', v, cols = o.colors || [C.v, C.t, C.b, C.o, C.r, C.g, C.y];
  for (v = 0; v <= o.max + 1e-9; v += o.step) s += L(l, Y(v), l + pw, Y(v), { c: C.grid, w: 1 }) + T(l - 8, Y(v) + 4, fmt(v), { a: 'end', c: C.mut, s: 12 });
  o.cats.forEach(function (c, i) { var x = l + i * bw + bw * 0.18, bwid = bw * 0.64, val = o.vals[i]; s += '<rect x="' + r1(x) + '" y="' + r1(Y(val)) + '" width="' + r1(bwid) + '" height="' + r1(Y(0) - Y(val)) + '" rx="6" fill="' + cols[i % cols.length] + '"/>' + T(x + bwid / 2, Y(val) - 6, fmt(val), { a: 'middle', s: 12, w: 700 }) + T(x + bwid / 2, tp + ph + 18, c, { a: 'middle', s: 12 }); });
  s += L(l, tp + ph, l + pw, tp + ph) + L(l, tp, l, tp + ph) + T(18, tp + ph / 2, o.yl || '', { a: 'middle', w: 600, r: -90 }) + (o.xl ? T(l + pw / 2, h - 10, o.xl, { a: 'middle', w: 600 }) : '');
  return svg(w, h, s);
}
/* table, context box and source line (inline styles so they look right everywhere) */
function tbl(head, rows, cap) {
  var th = 'padding:7px 14px;background:#f3f0ff;color:#4c1d95;font-weight:700;border:1px solid #e6e8f2;text-align:center', td = 'padding:7px 14px;border:1px solid #eef0f6;text-align:center';
  return '<table style="border-collapse:collapse;margin:12px auto;font-size:14px">' + (cap ? '<caption style="caption-side:top;font-weight:700;padding:6px;color:#1e2547">' + cap + '</caption>' : '') +
    '<tr>' + head.map(function (x) { return '<th style="' + th + '">' + x + '</th>'; }).join('') + '</tr>' +
    rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td style="' + td + '">' + x + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
}
function ctx(h) { return '<div class="mq-ctx" style="background:#f5f3ff;border:1px solid #e0e7ff;border-radius:14px;padding:12px 16px;margin:6px 0 12px;line-height:1.65">' + h + '</div>'; }
function src(s) { return '<div style="font-size:12px;color:#64748b;margin:4px 0 8px;text-align:center">Source: ' + s + '</div>'; }
/* circuit symbols (draw the wires first, then these on top) */
var K = {
  cell: function (x, y, lab) { return '<rect x="' + (x - 4) + '" y="' + (y - 4) + '" width="8" height="8" fill="#fff"/>' + L(x - 4, y - 16, x - 4, y + 16, { w: 2 }) + L(x + 4, y - 8, x + 4, y + 8, { w: 4 }) + (lab ? T(x, y - 22, lab, { a: 'middle', s: 12, w: 700 }) : ''); },
  res: function (x, y, lab, vert) { return vert ? R(x - 8, y - 22, 16, 44, { f: '#fff' }) + (lab ? T(x + 16, y + 4, lab, { s: 12, w: 700 }) : '') : R(x - 22, y - 8, 44, 16, { f: '#fff' }) + (lab ? T(x, y - 14, lab, { a: 'middle', s: 12, w: 700 }) : ''); },
  lamp: function (x, y, lab) { return Ci(x, y, 12, { f: '#fff' }) + L(x - 8.5, y - 8.5, x + 8.5, y + 8.5) + L(x - 8.5, y + 8.5, x + 8.5, y - 8.5) + (lab ? T(x, y - 18, lab, { a: 'middle', s: 12, w: 700 }) : ''); },
  meter: function (x, y, l, lab) { return Ci(x, y, 13, { f: '#fff' }) + T(x, y + 5, l, { a: 'middle', w: 800, s: 14 }) + (lab ? T(x, y - 20, lab, { a: 'middle', s: 12, w: 700 }) : ''); },
  dot: function (x, y) { return Ci(x, y, 3.5, { f: C.ink, w: 0 }); }
};
var G = [];
function Q(o) { G.push(o); }
/* ============================== MOTION ============================== */
var vtCar = graph({ x: [0, 14, 2], y: [0, 14, 2], xl: 'Time / s', yl: 'Velocity / m s⁻¹', series: [{ pts: [[0, 0], [4, 12], [10, 12], [14, 0]], c: C.v }] });

Q({ id: 'MOT-A01', tp: 'mot', cr: 'A', df: 'Easy', gr: 9, ty: 'MCQ', st: '', p: [
  { t: 'A cyclist travels 600 m in 2.0 minutes. What is the cyclist’s average speed?', m: 1, s: 'A(i)', b: '1-2',
    o: ['300 m/s', '5.0 m/s', '10 m/s', '1200 m/s'], c: 1, ms: 'B. Convert the time first: 2.0 min = 120 s. Speed = 600 m ÷ 120 s = 5.0 m/s.' }] });

Q({ id: 'MOT-A02', tp: 'mot', cr: 'A', df: 'Medium', gr: 9, ty: 'MCQ', st: 'The velocity–time graph shows a car moving along a straight road.' + vtCar, p: [
  { t: 'What is the car’s acceleration during the first 4 s?', m: 1, s: 'A(ii)', b: '3-4',
    o: ['3.0 m/s²', '48 m/s²', '0.33 m/s²', '12 m/s²'], c: 0, ms: 'A. Acceleration = gradient = change in velocity ÷ time = 12 ÷ 4 = 3.0 m/s².' }] });

Q({ id: 'MOT-A03', tp: 'mot', cr: 'A', df: 'Medium', gr: 9, ty: 'MCQ', st: 'The velocity–time graph shows a car moving along a straight road.' + vtCar, p: [
  { t: 'What distance does the car travel in the first 10 s?', m: 1, s: 'A(ii)', b: '3-4',
    o: ['72 m', '96 m', '120 m', '144 m'], c: 1, ms: 'B. Distance = area under the graph = (½ × 4 × 12) + (6 × 12) = 24 + 72 = 96 m.' }] });

Q({ id: 'MOT-A04', tp: 'mot', cr: 'A', df: 'Easy', gr: 9, ty: 'Structured',
  st: 'Maya walks to a bus stop. The distance–time graph shows her journey in three sections, A, B and C.' +
    graph({ x: [0, 60, 10], y: [0, 100, 20], xl: 'Time / s', yl: 'Distance / m', series: [{ pts: [[0, 0], [20, 40], [40, 40], [60, 100]], c: C.t, dots: true }], notes: [[8, 30, 'A', C.t], [30, 47, 'B', C.t], [47, 80, 'C', C.t]] }), p: [
  { t: 'State what Maya is doing in section B.', m: 1, s: 'A(i)', b: '1-2', ms: 'She is stationary / not moving / waiting (accept: stopped). The line is horizontal so distance does not change.' },
  { t: 'Calculate her speed in section A.', m: 2, s: 'A(ii)', b: '3-4', ms: 'Speed = distance ÷ time = 40 m ÷ 20 s (1) = 2.0 m/s (1). Correct unit needed for the second mark.' },
  { t: 'Explain, using the graph, in which section Maya moves fastest.', m: 2, s: 'A(i)', b: '3-4', ms: 'Section C (1) because the line is steepest / has the greatest gradient: 60 m in 20 s = 3.0 m/s compared with 2.0 m/s in A (1).' }] });

Q({ id: 'MOT-A05', tp: 'mot', cr: 'A', df: 'Hard', gr: 10, ty: 'Structured',
  st: ctx('<b>Stopping a car.</b> The <b>stopping distance</b> of a car is the <i>thinking distance</i> (travelled during the driver’s reaction time) plus the <i>braking distance</i> (travelled while the brakes slow the car to rest).<br>A driver has a reaction time of <b>0.70 s</b>. On a dry road the brakes give a deceleration of <b>5.0 m/s²</b>.'), p: [
  { t: 'The car is travelling at 20 m/s. Calculate the thinking distance.', m: 2, s: 'A(ii)', b: '3-4', ms: 'Distance = speed × time = 20 × 0.70 (1) = 14 m (1).' },
  { t: 'Calculate the braking distance at 20 m/s. Show your working.', m: 3, s: 'A(ii)', b: '5-6', ms: 'Time to stop = 20 ÷ 5.0 = 4.0 s (1). Average speed while braking = (20 + 0) ÷ 2 = 10 m/s (1). Braking distance = 10 × 4.0 = 40 m (1). Accept v² = 2as → 400 ÷ 10 = 40 m.' },
  { t: 'On a wet road the deceleration is halved. Predict the new braking distance at 20 m/s and explain your answer.', m: 2, s: 'A(ii)', b: '5-6', ms: '80 m / it doubles (1). Half the deceleration means it takes twice as long (8.0 s) to stop at the same average speed (10 m/s) (1).' },
  { t: 'A town is deciding whether to lower the speed limit outside a school from 50 km/h (13.9 m/s) to 30 km/h (8.3 m/s). Analyse the stopping distances at both speeds on a dry road and use them to make a scientifically supported judgement about the proposal.', m: 4, s: 'A(iii)', b: '7-8',
    ms: '30 km/h: thinking 8.3 × 0.70 ≈ 5.8 m; braking: t = 1.66 s, s = 4.15 × 1.66 ≈ 6.9 m; total ≈ 12.7 m (1). 50 km/h: thinking ≈ 9.7 m; braking ≈ 19.3 m; total ≈ 29 m (1). Analysis: speed increases by about 1.7 times but stopping distance more than doubles (≈ 2.3 times) because braking distance depends on speed squared (1). Judgement supported by the numbers, e.g. the lower limit is justified because a car could stop in less than half the distance; mentions a limitation, e.g. reaction times vary / wet roads make both longer (1).' }] });

Q({ id: 'MOT-B01', tp: 'mot', cr: 'B', df: 'Medium', gr: 9, ty: 'Structured',
  st: 'A class wants to find out how the <b>height of a ramp</b> affects the <b>speed of a trolley</b> at the bottom of the ramp. They have a ramp, wooden blocks, a trolley with a card on top, a light gate connected to a data logger, and a metre rule.' +
    svg(540, 260, L(20, 236, 520, 236, { w: 2, c: C.mut }) + R(46, 98, 26, 138, { f: '#f1f5f9' }) + L(60, 100, 420, 232, { w: 8, c: '#a78bfa' }) +
      '<g transform="translate(118,114) rotate(20.1)">' + R(-30, -28, 60, 18, { rx: 4, f: '#ddd6fe', c: C.v }) + Ci(-18, -6, 6, { f: '#fff', c: C.v }) + Ci(18, -6, 6, { f: '#fff', c: C.v }) + R(-4, -48, 8, 20, { f: C.v, c: C.v, w: 1 }) + '</g>' +
      P('M368 236 V168 H400 V236', { w: 4, c: C.b }) + L(372, 190, 396, 190, { c: C.r, w: 2, d: '4 3' }) + T(384, 160, 'light gate', { a: 'middle', s: 12, c: C.b, w: 700 }) +
      R(430, 128, 92, 40, { rx: 8, f: '#eff6ff', c: C.b }) + T(476, 153, 'data logger', { a: 'middle', s: 12, c: C.b, w: 700 }) + P('M400 176 H430 V168', { c: C.b }) +
      AA(26, 100, 26, 234, { c: C.ink }) + T(16, 172, 'h', { a: 'middle', w: 700, i: true }) + T(150, 72, 'trolley with card', { a: 'middle', s: 12, c: C.v, w: 700 })), p: [
  { t: 'State a focused research question for this investigation.', m: 2, s: 'B(i)', b: '3-4', ms: 'Names both variables with units/measurable form (1) and is testable (1), e.g. “How does the height of the ramp (cm) affect the speed (m/s) of the trolley at the bottom?”' },
  { t: 'Formulate a testable hypothesis and explain it using scientific reasoning.', m: 3, s: 'B(ii)', b: '5-6', ms: 'Prediction with direction, e.g. “If the height increases, the speed at the bottom increases” (1). Reasoning: a higher start gives more gravitational potential energy (GPE = mgh) (1), which is transferred to kinetic energy (½mv²) as the trolley rolls down, so speed is greater; may note speed does not increase in direct proportion (1).' },
  { t: 'Identify the independent variable, the dependent variable and two control variables.', m: 3, s: 'B(iii)', b: '3-4', ms: 'IV: height of ramp (1). DV: speed at the bottom (1). Two CVs (1), e.g. same trolley/mass, same ramp surface, same release point, same card length, release from rest (not pushed).' },
  { t: 'Explain how the speed will be measured and how you will collect enough data to reach a valid conclusion.', m: 3, s: 'B(iii)', b: '5-6', ms: 'Light gate times how long the card blocks the beam; speed = card length ÷ time (1). At least 5 different heights over a wide range, e.g. 10–50 cm (1). Repeat each height 3 times and calculate a mean / identify anomalies (1).' }] });

Q({ id: 'MOT-B02', tp: 'mot', cr: 'B', df: 'Hard', gr: 9, ty: 'Extended',
  st: ctx('<b>Reaction times.</b> Reaction time can be measured with the <b>ruler-drop test</b>. One person holds a metre rule above a partner’s open fingers and releases it without warning. The partner catches it as quickly as possible. The distance <i>d</i> the ruler falls is converted to a reaction time using <b><i>t</i> = √(2<i>d</i> / <i>g</i>)</b>, where <i>g</i> = 9.8 m/s².') +
    svg(540, 230, R(255, 20, 30, 170, { f: '#fef9c3', c: C.y }) + (function () { var s = ''; for (var i = 0; i <= 16; i++) s += L(255, 28 + i * 10, i % 5 ? 263 : 270, 28 + i * 10, { w: 1.2, c: C.y }); return s; })() +
      '<ellipse cx="270" cy="18" rx="34" ry="12" fill="#fde68a" stroke="' + C.ink + '" stroke-width="1.5"/>' + T(340, 22, 'released without warning', { s: 12, w: 600 }) +
      '<ellipse cx="236" cy="206" rx="20" ry="9" fill="#fde68a" stroke="' + C.ink + '" stroke-width="1.5"/><ellipse cx="304" cy="206" rx="20" ry="9" fill="#fde68a" stroke="' + C.ink + '" stroke-width="1.5"/>' +
      T(340, 210, 'partner’s fingers ready to catch', { s: 12, w: 600 }) + A(180, 60, 180, 170, { c: C.r, w: 2.5, t: 'falls d', tx: 150, ty: 120 })), p: [
  { t: 'A student wants to find out whether <b>using a mobile phone</b> affects reaction time. Write a research question and a testable hypothesis, explaining your hypothesis with scientific reasoning.', m: 4, s: 'B(ii)', b: '5-6', ms: 'Research question names IV (using a phone or not / type of distraction) and DV (reaction time in s, from ruler-drop distance) (1). Hypothesis with direction, e.g. “If a person is using a phone, their reaction time will be longer” (1). Reasoning: attention is divided, so the brain takes longer to process the visual signal and send a signal to the hand muscles (1); a longer time means the ruler falls further since d increases with t (1).' },
  { t: 'Design a complete, safe and ethical method for this investigation. Include: the variables and how they will be controlled, the equipment, how data will be recorded and processed, the number of trials, and any safety or ethical points.', m: 7, s: 'B(iv)', b: '7-8',
    ms: 'Level 7–8 response includes most of: (1) clear IV with at least two conditions (no phone / texting / talking on phone); (2) DV measured as d from zero mark at fingers, converted using t = √(2d/g); (3) at least three control variables with how they are controlled: same hand (dominant), same person releasing, same starting height of fingers at 0 cm mark, same rule, random release time, same seated position; (4) sufficient trials: e.g. 10 drops per condition per person, several participants, practice drops first; (5) results table with units and processing (mean, range, compare conditions, bar chart); (6) fair order: alternate or randomise conditions to avoid fatigue/learning; (7) safety/ethics: informed consent, no one forced to take part, data anonymous, rule is light and dropped from low height. 7 marks = logical, fully reproducible plan; 5–6 = mostly complete with one gap; 3–4 = partial method, few controls; 1–2 = a list of steps only.' }] });

Q({ id: 'MOT-C01', tp: 'mot', cr: 'C', df: 'Medium', gr: 9, ty: 'Structured',
  st: 'The class from the ramp investigation collected these results. The speed was measured three times at each height.' +
    tbl(['Height <i>h</i> / cm', 'Trial 1 / m s⁻¹', 'Trial 2 / m s⁻¹', 'Trial 3 / m s⁻¹', 'Mean / m s⁻¹'], [['10', '1.24', '1.27', '1.27', '1.26'], ['20', '1.79', '1.76', '1.80', '1.78'], ['30', '2.17', '1.62', '2.19', ''], ['40', '2.50', '2.53', '2.53', ''], ['50', '2.83', '2.80', '2.82', '2.82']]), p: [
  { t: 'Calculate the mean speeds for 30 cm and 40 cm. Explain how you dealt with any anomalous result.', m: 3, s: 'C(i)', b: '3-4', ms: '1.62 m/s is anomalous and is left out (1). 30 cm mean = (2.17 + 2.19) ÷ 2 = 2.18 m/s (1). 40 cm mean = 2.52 m/s (1).' },
  { t: 'Plot a graph of mean speed (y-axis) against height (x-axis) and draw a line or curve of best fit.', m: 4, s: 'C(i)', b: '5-6', img: blank('Height h / cm', 'Mean speed v / m s⁻¹'), ms: 'Axes labelled with quantity and unit (1). Sensible linear scales using more than half the grid (1). All 5 points plotted correctly to ± half a small square (1). Smooth curve of best fit (not dot-to-dot, not forced straight) (1).' },
  { t: 'Describe the trend shown by your graph.', m: 2, s: 'C(ii)', b: '3-4', ms: 'As height increases, speed increases (1); the increase gets smaller at greater heights / the graph curves (1).' },
  { t: 'Another group hypothesised that “the speed is directly proportional to the height”. Evaluate this hypothesis using the data.', m: 3, s: 'C(iii)', b: '7-8', ms: 'Not supported (1). Direct proportion would give a straight line through the origin, but the graph is a curve (1). Evidence: doubling the height from 10 cm to 20 cm only increases the speed from 1.26 to 1.78 m/s (×1.4, not ×2); this fits energy ideas (v depends on √h) (1).' }] });

Q({ id: 'MOT-C02', tp: 'mot', cr: 'C', df: 'Hard', gr: 9, ty: 'Structured',
  st: ctx('<b>Method used by a student:</b> “I pushed a ball along the floor and started a stopwatch when I let go. I stopped the stopwatch when the ball passed a line 1.0 m away. I did this five times.”') +
    tbl(['Trial', '1', '2', '3', '4', '5'], [['Time / s', '1.32', '1.58', '1.21', '1.45', '1.66']]), p: [
  { t: 'Calculate the mean time and the mean speed of the ball.', m: 2, s: 'C(ii)', b: '3-4', ms: 'Mean time = 7.22 ÷ 5 = 1.44 s (1). Speed = 1.0 ÷ 1.44 = 0.69 m/s (1).' },
  { t: 'Evaluate the validity of this method. Identify three weaknesses and explain how each one affects the results.', m: 4, s: 'C(iv)', b: '7-8', ms: 'Up to 4 marks for weaknesses explained: the push is not controlled, so the starting speed differs each time — this explains the large range of 0.45 s (1); human reaction time (≈ 0.2 s) at start and stop is a large fraction of a time of only about 1.4 s, so random error is large (1); the ball slows down because of friction, so this is an average speed only (1); judging when the ball crosses the line is subjective / parallax (1).' },
  { t: 'Explain three improvements to the method.', m: 3, s: 'C(v)', b: '5-6', ms: 'Release the ball from rest from the same height on a ramp, so the start speed is the same (1); use light gates or slow-motion video to time it, which removes reaction time (1); use a longer distance or more repeats to reduce the effect of random error (1).' },
  { t: 'Suggest an extension to this investigation and explain why it would be useful.', m: 2, s: 'C(v)', b: '7-8', ms: 'A suitable new variable, e.g. surface type, ball mass or ramp angle (1), with a reason linked to physics, e.g. to see how friction affects deceleration (1).' }] });

Q({ id: 'MOT-D01', tp: 'mot', cr: 'D', df: 'Hard', gr: 10, ty: 'Extended',
  st: ctx('A council installed <b>average speed cameras</b> along a <b>4.0 km</b> stretch of road with a 60 km/h limit. Cameras at each end read number plates and record the exact time every car passes.') +
    tbl(['', 'Before cameras', '3 years after'], [['Collisions per year', '52', '31'], ['Mean speed of traffic / km h⁻¹', '71', '58'], ['Running cost per year', '—', '$180 000']]) + src('Council road-safety review, 2025 (illustrative data written for this question)'), p: [
  { t: 'Explain how the system works out a car’s average speed. A car passes the two cameras 3 min 12 s apart. Determine whether it broke the speed limit.', m: 3, s: 'D(i)', b: '5-6', ms: 'Speed = distance between cameras ÷ time between the two readings (1). 4000 m ÷ 192 s = 20.8 m/s (1). 20.8 × 3.6 = 75 km/h, which is above 60 km/h, so the car broke the limit (1).' },
  { t: 'Discuss and evaluate the use of average speed cameras on this road. Consider social, economic, ethical and environmental implications and finish with a justified conclusion.', m: 6, s: 'D(ii)', b: '7-8', ms: '5–6: balanced discussion of at least three kinds of implication, using the data (e.g. 40% fewer collisions, mean speed down 13 km/h), with a conclusion justified by weighing them. Possible points: fewer injuries and deaths, lower healthcare costs (social/economic); the running cost of $180 000 per year compared with the cost of collisions (economic); privacy concerns as every number plate is stored (ethical); smoother traffic, less hard braking, lower fuel use and emissions (environmental); drivers may speed elsewhere. 3–4: some implications with limited use of data. 1–2: one-sided list.' },
  { t: 'Calculate the percentage reduction in collisions. State the source of the data you used in a consistent format.', m: 2, s: 'D(iv)', b: '3-4', ms: '(52 − 31) ÷ 52 × 100 = 40% (1). Source given clearly, e.g. “Council road-safety review (2025)” (1).' }] });

/* ============================== FORCES ============================== */
Q({ id: 'FRC-A01', tp: 'frc', cr: 'A', df: 'Easy', gr: 9, ty: 'MCQ',
  st: 'The diagram shows the forces acting on a box on a floor.' + svg(540, 270, L(80, 180, 460, 180, { c: C.mut, w: 2 }) + R(210, 100, 120, 80, { rx: 6, f: '#fde68a' }) +
    A(330, 140, 450, 140, { c: C.b, w: 4, t: '30 N', tx: 455, ty: 128, ta: 'end' }) + A(210, 140, 162, 140, { c: C.r, w: 4, t: '12 N', tx: 140, ty: 128, ta: 'start' }) +
    A(270, 140, 270, 248, { c: C.ink, w: 3, t: 'weight 50 N', tx: 285, ty: 250, ta: 'start' }) + A(270, 100, 270, 26, { c: C.t, w: 3, t: 'normal force 50 N', tx: 285, ty: 34, ta: 'start' })), p: [
  { t: 'What is the resultant force on the box?', m: 1, s: 'A(i)', b: '1-2', o: ['42 N to the right', '18 N to the left', '18 N to the right', '0 N'], c: 2, ms: 'C. Vertical forces balance. Horizontal: 30 − 12 = 18 N in the direction of the larger force (right).' }] });

Q({ id: 'FRC-A02', tp: 'frc', cr: 'A', df: 'Medium', gr: 9, ty: 'MCQ', st: '', p: [
  { t: 'An astronaut has a mass of 80 kg on Earth. On the Moon the gravitational field strength is 1.6 N/kg. What are the astronaut’s mass and weight on the Moon?', m: 1, s: 'A(ii)', b: '3-4',
    o: ['mass 80 kg, weight 128 N', 'mass 13 kg, weight 128 N', 'mass 80 kg, weight 784 N', 'mass 128 kg, weight 80 N'], c: 0, ms: 'A. Mass does not change. Weight = mg = 80 × 1.6 = 128 N.' }] });

Q({ id: 'FRC-A03', tp: 'frc', cr: 'A', df: 'Easy', gr: 9, ty: 'Structured',
  st: 'A 2.0 kg trolley is pulled along a bench with a force of 6.0 N. Friction acting on the trolley is 1.0 N.' + svg(540, 150, L(60, 110, 480, 110, { c: C.mut }) + R(210, 60, 120, 40, { rx: 6, f: '#ddd6fe', c: C.v }) + Ci(235, 104, 7, { f: '#fff', c: C.v }) + Ci(305, 104, 7, { f: '#fff', c: C.v }) +
    A(330, 80, 450, 80, { c: C.b, w: 4, t: '6.0 N pull', tx: 455, ty: 70, ta: 'end' }) + A(210, 80, 170, 80, { c: C.r, w: 4, t: '1.0 N friction', tx: 90, ty: 70, ta: 'start' })), p: [
  { t: 'State the resultant force on the trolley.', m: 1, s: 'A(i)', b: '1-2', ms: '5.0 N (forwards / in the direction of the pull).' },
  { t: 'Calculate the acceleration of the trolley.', m: 2, s: 'A(ii)', b: '3-4', ms: 'a = F ÷ m = 5.0 ÷ 2.0 (1) = 2.5 m/s² (1).' },
  { t: 'The friction force increases until it is 6.0 N. Describe and explain the motion of the trolley now.', m: 2, s: 'A(i)', b: '3-4', ms: 'The forces are balanced / resultant force is zero (1), so the trolley moves at a constant velocity — it does not stop (Newton’s first law) (1).' }] });

Q({ id: 'FRC-A04', tp: 'frc', cr: 'A', df: 'Medium', gr: 9, ty: 'Structured',
  st: 'Two children sit on a balanced seesaw. The seesaw is pivoted at its centre.' + svg(540, 250, '<polygon points="270,196 245,236 295,236" fill="#cbd5e1" stroke="' + C.ink + '" stroke-width="2"/>' + L(40, 236, 500, 236, { c: C.mut }) + L(60, 190, 480, 190, { w: 10, c: '#b45309' }) +
    Ci(120, 150, 14, { f: '#bfdbfe', c: C.b }) + R(106, 164, 28, 20, { rx: 6, f: '#bfdbfe', c: C.b }) + Ci(370, 146, 16, { f: '#fecdd3', c: C.r }) + R(354, 162, 32, 22, { rx: 6, f: '#fecdd3', c: C.r }) +
    A(120, 196, 120, 232, { c: C.b, w: 3, t: '300 N', tx: 128, ty: 226, ta: 'start' }) + A(370, 196, 370, 232, { c: C.r, w: 3, t: '450 N', tx: 378, ty: 226, ta: 'start' }) +
    AA(120, 120, 270, 120, { c: C.ink }) + T(195, 112, '1.5 m', { a: 'middle', w: 700 }) + AA(270, 120, 370, 120, { c: C.ink }) + T(320, 112, 'd = ?', { a: 'middle', w: 700 }) + L(270, 116, 270, 186, { d: '4 4', c: C.mut, w: 1.5 })), p: [
  { t: 'Define the moment of a force.', m: 1, s: 'A(i)', b: '1-2', ms: 'Force × perpendicular distance from the pivot (to the line of action of the force).' },
  { t: 'Calculate the distance d of the heavier child from the pivot.', m: 3, s: 'A(ii)', b: '5-6', ms: 'Principle of moments: clockwise moment = anticlockwise moment (1). 300 × 1.5 = 450 × d (1). d = 1.0 m (1).' },
  { t: 'Explain why a long spanner makes it easier to undo a tight nut.', m: 2, s: 'A(ii)', b: '5-6', ms: 'A longer spanner increases the distance from the pivot (nut) (1), so the same moment is produced with a smaller force (moment = F × d) (1).' }] });

Q({ id: 'FRC-A05', tp: 'frc', cr: 'A', df: 'Hard', gr: 10, ty: 'Structured',
  st: 'The graph shows how the velocity of a skydiver changes after she jumps from a plane. She opens her parachute at 30 s.' +
    graph({ x: [0, 45, 5], y: [0, 60, 10], xl: 'Time / s', yl: 'Velocity / m s⁻¹', series: [{ fn: function (t) { return t <= 30 ? 55 * Math.tanh(t / 7) : 6 + 49 * Math.exp(-(t - 30) / 0.9); }, c: C.v }], notes: [[33, 52, 'parachute opens', C.r, 'start']] }), p: [
  { t: 'Explain, in terms of the forces acting, why her velocity increases at a decreasing rate during the first 20 s.', m: 3, s: 'A(i)', b: '5-6', ms: 'Weight stays the same (1). Air resistance increases as her speed increases (1), so the resultant force (and so the acceleration) decreases (1).' },
  { t: 'Explain why her velocity is constant between 20 s and 30 s.', m: 2, s: 'A(i)', b: '3-4', ms: 'Air resistance equals weight / forces are balanced (1), so the resultant force is zero and she falls at terminal velocity (1).' },
  { t: 'Explain why opening the parachute makes her slow down, and why she then reaches a new, lower constant velocity.', m: 3, s: 'A(ii)', b: '5-6', ms: 'Larger surface area so air resistance becomes much greater than weight (1); the resultant force is upwards so she decelerates (1); as she slows, air resistance decreases until it equals weight again, giving a lower terminal velocity (1).' },
  { t: 'A second skydiver has the same body shape and parachute but carries heavier equipment. Predict how his terminal velocity before opening the parachute compares, and justify your prediction.', m: 3, s: 'A(iii)', b: '7-8', ms: 'Higher terminal velocity (1). His weight is greater, so a larger air resistance is needed to balance it (1); air resistance increases with speed, so he must fall faster before the forces balance (1).' }] });

Q({ id: 'FRC-B01', tp: 'frc', cr: 'B', df: 'Medium', gr: 9, ty: 'Structured',
  st: 'You are asked to investigate how the <b>load</b> on a spring affects its <b>extension</b>. The equipment is shown.' +
    svg(540, 280, R(50, 252, 180, 12, { f: '#e2e8f0' }) + L(90, 252, 90, 36, { w: 6 }) + L(84, 48, 236, 48, { w: 6 }) + P(zig(222, 52, 150, 12, 10), { c: C.v, w: 2.5 }) + L(222, 150, 222, 162, { w: 2 }) +
      R(206, 162, 32, 12, { f: '#94a3b8' }) + R(206, 176, 32, 12, { f: '#94a3b8' }) + R(206, 190, 32, 12, { f: '#94a3b8' }) + R(290, 40, 24, 212, { f: '#fef9c3', c: C.y }) +
      (function () { var s = ''; for (var i = 0; i <= 20; i++) s += L(290, 44 + i * 10, i % 5 ? 297 : 303, 44 + i * 10, { w: 1.2, c: C.y }); return s; })() + L(238, 150, 290, 150, { d: '4 3', c: C.r, w: 2 }) +
      T(360, 90, 'spring', { s: 12, w: 700, c: C.v }) + L(356, 86, 234, 96, { w: 1, c: C.mut }) + T(360, 200, 'slotted masses', { s: 12, w: 700 }) + L(356, 196, 240, 190, { w: 1, c: C.mut }) + T(360, 150, 'pointer', { s: 12, w: 700, c: C.r }) + T(360, 240, 'metre rule', { s: 12, w: 700, c: C.y })), p: [
  { t: 'State a research question for this investigation.', m: 2, s: 'B(i)', b: '3-4', ms: 'Includes IV (load / force in N) and DV (extension in cm) (1) in a testable form (1).' },
  { t: 'Formulate a hypothesis and explain it using scientific reasoning.', m: 3, s: 'B(ii)', b: '5-6', ms: 'e.g. “If the load is doubled, the extension will double” (1). Reasoning: a larger force stretches the spring more; the force needed to stretch the coils is proportional to the extension (Hooke’s law, F = kx) (1), up to the limit of proportionality (1).' },
  { t: 'Identify the variables (independent, dependent and two control variables).', m: 3, s: 'B(iii)', b: '3-4', ms: 'IV: load / weight added (1). DV: extension (1). CVs: same spring, same temperature, same starting length, read the rule at eye level, keep the pointer position the same (any two) (1).' },
  { t: 'Explain how to measure the extension accurately and how much data you would collect.', m: 3, s: 'B(iii)', b: '5-6', ms: 'Measure original length first, then extension = new length − original length (1). Read the pointer at eye level to avoid parallax / use a fiducial marker (1). At least 6 loads, e.g. 0–6 N in 1 N steps, repeat (load and unload) and take means (1).' }] });

Q({ id: 'FRC-B02', tp: 'frc', cr: 'B', df: 'Hard', gr: 9, ty: 'Extended',
  st: ctx('A company makes paper parachutes for a school science fair. They want to know how the <b>area of the canopy</b> affects the <b>time taken to fall</b> from a fixed height.'), p: [
  { t: 'Explain the problem to be investigated and formulate a testable hypothesis with scientific reasoning.', m: 4, s: 'B(ii)', b: '5-6', ms: 'Problem stated in terms of variables (1). Hypothesis with direction, e.g. larger area → longer fall time (1). Reasoning: larger area → more air resistance at a given speed (1) → terminal velocity reached at a lower speed so it takes longer to fall (1).' },
  { t: 'Design a complete, safe investigation to test your hypothesis. Include the variables and how they are controlled, equipment, the range and number of measurements, how the data will be recorded and presented, and safety.', m: 7, s: 'B(iv)', b: '7-8', ms: '7 marks: logical and reproducible method with: at least 5 canopy areas over a wide range (e.g. 100–900 cm²) (1); fall time measured with a stopwatch or video from a fixed height ≥ 2 m (1); at least 3 controls with how: same load (paperclip mass), same string length, same paper type, same release method, indoors to avoid wind (2); 3+ repeats and means (1); results table with units and a plan to plot time against area (1); safety: stand on a stable step / do not lean out of windows / clear landing area (1).' }] });

Q({ id: 'FRC-C01', tp: 'frc', cr: 'C', df: 'Medium', gr: 9, ty: 'Structured',
  st: 'A student added loads to a spring and measured the extension.' + tbl(['Load / N', '0', '1.0', '2.0', '3.0', '4.0', '5.0', '6.0'], [['Extension / cm', '0', '2.0', '4.1', '5.9', '8.0', '10.1', '13.6']]), p: [
  { t: 'Plot a graph of extension (y-axis) against load (x-axis) and draw a line of best fit.', m: 4, s: 'C(i)', b: '5-6', img: blank('Load / N', 'Extension / cm'), ms: 'Labelled axes with units (1); suitable scales (1); points correct (1); straight line through origin for 0–5 N, curving or separate point at 6 N (1).' },
  { t: 'Describe the relationship shown by the graph.', m: 2, s: 'C(ii)', b: '3-4', ms: 'Extension is directly proportional to load (straight line through the origin) (1) up to about 5 N, then it increases more steeply (1).' },
  { t: 'Use the straight part of the graph to determine the spring constant k in N/m.', m: 3, s: 'C(ii)', b: '5-6', ms: 'Uses gradient or a pair of values from the linear region, e.g. 5.0 N and 10.1 cm (1). Converts cm to m: 0.101 m (1). k = F ÷ x ≈ 50 N/m (accept 49–51) (1).' },
  { t: 'A student hypothesised: “the extension of the spring is always directly proportional to the load”. Evaluate this hypothesis.', m: 3, s: 'C(iii)', b: '7-8', ms: 'Partly supported (1): true up to 5 N, as extension doubles when load doubles, e.g. 2.0 → 4.1 cm (1); at 6 N the extension (13.6 cm) is much larger than the 12 cm predicted, so the limit of proportionality was passed — hypothesis not true for all loads (1).' }] });

Q({ id: 'FRC-D01', tp: 'frc', cr: 'D', df: 'Hard', gr: 10, ty: 'Extended',
  st: ctx('<b>Car safety.</b> Modern cars have crumple zones, seat belts and airbags. They all increase the <b>time</b> it takes for a passenger to stop in a collision. The force on a passenger can be found from <b>force = mass × change in velocity ÷ time</b>.') +
    tbl(['Safety feature', 'Typical stopping time for passenger / s'], [['None (hits dashboard)', '0.02'], ['Seat belt', '0.10'], ['Seat belt + airbag', '0.15']]) + src('Illustrative values written for this question'), p: [
  { t: 'A 70 kg passenger is travelling at 15 m/s. Calculate the force on the passenger with no safety features and with a seat belt only. Use your answer to explain how a seat belt reduces injuries.', m: 4, s: 'D(i)', b: '5-6', ms: 'No features: 70 × 15 ÷ 0.02 = 52 500 N (1). Seat belt: 70 × 15 ÷ 0.10 = 10 500 N (1). Same change in velocity (momentum) but over a longer time (1), so a smaller force acts — five times smaller here (1).' },
  { t: 'Some governments are considering making airbags compulsory in all new cars, including the cheapest models. Discuss and evaluate this proposal.', m: 6, s: 'D(ii)', b: '7-8', ms: '5–6: balanced, uses physics and data, considers several of: lives saved/fewer serious injuries (social); higher car prices may put cars out of reach of low-income families (economic/ethical); lower healthcare and insurance costs (economic); manufacturing and disposal of airbag chemicals (environmental); airbags can injure small children in front seats (ethical/safety); concluded with a justified judgement. 3–4: some implications with limited evaluation. 1–2: simple statements.' },
  { t: 'Use correct scientific terms in your answers and state the source of the data in the table.', m: 1, s: 'D(iii)', b: '3-4', ms: 'Uses terms such as force, momentum/velocity, time and newtons correctly, and names the source.' }] });
/* ============================== ENERGY ============================== */
Q({ id: 'NRG-A01', tp: 'nrg', cr: 'A', df: 'Easy', gr: 9, ty: 'MCQ', st: '', p: [
  { t: 'A book is lifted from the floor onto a high shelf. Which energy store of the book increases?', m: 1, s: 'A(i)', b: '1-2',
    o: ['kinetic', 'gravitational potential', 'elastic potential', 'chemical'], c: 1, ms: 'B. Its height above the ground increases, so its gravitational potential energy store increases.' }] });

Q({ id: 'NRG-A02', tp: 'nrg', cr: 'A', df: 'Medium', gr: 9, ty: 'MCQ',
  st: 'The Sankey diagram shows the energy transfers in a filament lamp every second.' +
    svg(540, 310, P('M40 60 L220 60 L220 160 L40 160 Z', { f: '#ede9fe', c: C.v }) + T(130, 115, '100 J electrical', { a: 'middle', w: 700, c: '#4c1d95' }) +
      P('M220 60 L450 60 L450 50 L486 67.5 L450 85 L450 75 L220 75 Z', { f: '#fef08a', c: C.y }) + T(460, 40, '15 J light', { a: 'middle', w: 700, c: '#854d0e' }) +
      P('M220 75 C 300 75, 345 110, 345 180 L 345 250 L 362 250 L 302.5 298 L 243 250 L 260 250 L 260 185 C 260 168, 245 160, 220 160 Z', { f: '#fecaca', c: C.r }) + T(372, 284, '85 J thermal (heats the surroundings)', { w: 700, c: '#9f1239' })), p: [
  { t: 'What is the efficiency of the lamp?', m: 1, s: 'A(ii)', b: '3-4', o: ['15%', '85%', '0.85%', '115%'], c: 0, ms: 'A. Efficiency = useful output ÷ total input × 100 = 15 ÷ 100 × 100 = 15%.' }] });

Q({ id: 'NRG-A03', tp: 'nrg', cr: 'A', df: 'Medium', gr: 9, ty: 'Structured',
  st: 'A roller-coaster car of mass 500 kg starts from rest at the top of a 20 m drop. Take <i>g</i> = 10 N/kg.' +
    svg(540, 270, L(20, 252, 520, 252, { c: C.mut }) + P('M40 62 C 130 62, 160 250, 270 250 S 430 150, 510 160', { c: C.v, w: 5 }) + R(34, 40, 34, 18, { rx: 5, f: '#fecdd3', c: C.r }) + Ci(42, 60, 4, { f: C.ink }) + Ci(60, 60, 4, { f: C.ink }) +
      AA(24, 64, 24, 250, { c: C.ink }) + T(14, 160, '20 m', { a: 'middle', w: 700, r: -90 }) + T(280, 240, 'bottom of the drop', { a: 'middle', s: 12, c: C.mut })), p: [
  { t: 'Calculate the gravitational potential energy lost by the car as it falls 20 m.', m: 2, s: 'A(ii)', b: '3-4', ms: 'GPE = mgh = 500 × 10 × 20 (1) = 100 000 J (1).' },
  { t: 'Assuming no energy is wasted, calculate the speed of the car at the bottom of the drop.', m: 3, s: 'A(ii)', b: '5-6', ms: 'KE at bottom = 100 000 J (1). ½ × 500 × v² = 100 000 so v² = 400 (1). v = 20 m/s (1).' },
  { t: 'The car’s actual speed at the bottom is 18 m/s. Calculate the efficiency of the energy transfer.', m: 3, s: 'A(ii)', b: '5-6', ms: 'Actual KE = ½ × 500 × 18² = 81 000 J (1). Efficiency = 81 000 ÷ 100 000 (1) = 0.81 = 81% (1).' },
  { t: 'Explain what has happened to the rest of the energy.', m: 2, s: 'A(i)', b: '3-4', ms: 'Work done against friction (wheels/track) and air resistance (1) transfers energy to the thermal store of the car, track and surroundings (and some sound) (1).' }] });

Q({ id: 'NRG-A04', tp: 'nrg', cr: 'A', df: 'Hard', gr: 10, ty: 'Structured',
  st: ctx('A lift motor raises a lift of total mass <b>600 kg</b> through a height of <b>12 m</b> in <b>15 s</b>. The electrical power supplied to the motor is <b>6.0 kW</b>. Take <i>g</i> = 10 N/kg.'), p: [
  { t: 'Calculate the useful work done on the lift.', m: 2, s: 'A(ii)', b: '3-4', ms: 'Work = force × distance = mgh = 600 × 10 × 12 (1) = 72 000 J (1).' },
  { t: 'Calculate the useful power output of the motor.', m: 2, s: 'A(ii)', b: '5-6', ms: 'P = W ÷ t = 72 000 ÷ 15 (1) = 4800 W (1).' },
  { t: 'Calculate the efficiency of the motor.', m: 2, s: 'A(ii)', b: '5-6', ms: '4800 ÷ 6000 (1) = 0.80 = 80% (1).' },
  { t: 'An engineer claims a new lift motor is “120% efficient” because it lifted the same lift using only 4.0 kW of electrical power. Analyse this claim and make a scientifically supported judgement about it.', m: 4, s: 'A(iii)', b: '7-8', ms: 'Efficiency cannot be more than 100% because energy cannot be created (conservation of energy) (1). So some other energy input must have been ignored (1), e.g. a counterweight falling on the other side gives energy to the system, or energy recovered from a lift going down (1). Judgement: the measurement is not of the motor alone, so the claim is invalid as stated; the input should include all energy sources (1).' }] });

Q({ id: 'NRG-B01', tp: 'nrg', cr: 'B', df: 'Hard', gr: 9, ty: 'Extended',
  st: ctx('When a ball is dropped, it bounces back to a lower height. A sports company wants to know how the <b>drop height</b> affects the <b>bounce height</b> of a tennis ball.'), p: [
  { t: 'Write a research question for this investigation.', m: 2, s: 'B(i)', b: '3-4', ms: 'States IV (drop height in cm) and DV (bounce height in cm) (1) in a focused, testable question (1).' },
  { t: 'Formulate a hypothesis and explain it using ideas about energy.', m: 3, s: 'B(ii)', b: '5-6', ms: 'e.g. “If drop height increases, bounce height increases in proportion” (1). Greater height → more GPE → more KE on impact (1). A roughly fixed fraction of energy is transferred to thermal and sound energy on each bounce, so the bounce height is a fixed fraction of the drop height (1).' },
  { t: 'Design a method that would produce valid data. Include variables, equipment, how you will measure the bounce height accurately, the number of measurements and how you will process the data.', m: 6, s: 'B(iv)', b: '7-8', ms: '6 marks: at least 5 drop heights, e.g. 50–250 cm (1); bounce height measured to the bottom of the ball against a vertical metre rule, ideally from slow-motion video to avoid parallax (1); controls: same ball, same floor surface, same temperature/pressure of ball, drop not throw (any two with how) (1); 3+ repeats and means; anomalies repeated (1); table with units and a graph of bounce height against drop height (1); safety/organisation (1).' }] });

Q({ id: 'NRG-C01', tp: 'nrg', cr: 'C', df: 'Medium', gr: 9, ty: 'Structured',
  st: 'A group dropped a tennis ball from different heights and recorded the bounce height.' +
    tbl(['Drop height / cm', 'Bounce 1 / cm', 'Bounce 2 / cm', 'Bounce 3 / cm', 'Mean / cm'], [['50', '37', '38', '36', '37.0'], ['100', '74', '73', '75', '74.0'], ['150', '110', '109', '111', ''], ['200', '147', '149', '148', '148.0'], ['250', '186', '183', '186', '']]), p: [
  { t: 'Calculate the missing mean values.', m: 2, s: 'C(i)', b: '1-2', ms: '150 cm: 110.0 cm (1). 250 cm: 185.0 cm (1).' },
  { t: 'Plot a graph of mean bounce height against drop height and draw a line of best fit.', m: 4, s: 'C(i)', b: '5-6', img: blank('Drop height / cm', 'Mean bounce height / cm'), ms: 'Labels and units (1); scales (1); accurate points (1); straight line of best fit through (or close to) the origin (1).' },
  { t: 'For a drop height of 200 cm, calculate the percentage of the ball’s gravitational potential energy that is still there at the top of the bounce. Interpret what this tells you.', m: 3, s: 'C(ii)', b: '5-6', ms: 'GPE is proportional to height, so 148 ÷ 200 × 100 = 74% (1). About 26% is transferred away on each bounce (1), mostly to the thermal store of the ball and floor and as sound (1).' },
  { t: 'A student hypothesised: “the ball loses the same amount of energy on every bounce, whatever the drop height.” Evaluate this hypothesis using your graph and calculations.', m: 3, s: 'C(iii)', b: '7-8', ms: 'Not supported (1). The ball keeps the same fraction (≈ 74%) at every height, e.g. 37/50 = 0.74 and 185/250 = 0.74 (1), so the amount lost increases with drop height: 13 cm’s worth at 50 cm but 65 cm’s worth at 250 cm (1).' }] });

Q({ id: 'NRG-D01', tp: 'nrg', cr: 'D', df: 'Hard', gr: 10, ty: 'Extended',
  st: ctx('An island town needs a new electricity supply. It must choose between a <b>gas-fired power station</b> and an <b>onshore wind farm</b>. The chart shows lifecycle greenhouse-gas emissions for different energy resources.') +
    bars({ cats: ['Coal', 'Gas', 'Solar PV', 'Hydro', 'Nuclear', 'Wind'], vals: [820, 490, 48, 24, 12, 11], max: 900, step: 100, yl: 'g CO₂e per kWh', colors: ['#475569', '#ea580c', '#ca8a04', '#2563eb', '#7c3aed', '#16a34a'] }) +
    src('IPCC (2014) Fifth Assessment Report, Working Group III, Annex III — median lifecycle values'), p: [
  { t: 'Explain how a wind turbine transfers energy to generate electricity.', m: 3, s: 'D(i)', b: '5-6', ms: 'Kinetic energy of the moving air turns the blades (1). The blades turn a generator, where a coil rotates in a magnetic field (1), inducing a potential difference so energy is transferred electrically (1).' },
  { t: 'How many times more greenhouse gas per kWh does gas produce compared with wind?', m: 1, s: 'D(i)', b: '3-4', ms: '490 ÷ 11 ≈ 45 times.' },
  { t: 'Discuss and evaluate the two options for the island. Consider environmental, economic, social and reliability implications and give a justified recommendation.', m: 6, s: 'D(ii)', b: '7-8', ms: '5–6: uses the chart and balances several of: much lower emissions from wind (environmental); wind is intermittent, gas can be turned on when needed (reliability) — storage or backup needed; fuel must be shipped to the island for gas, wind has no fuel cost (economic/energy security); landscape, noise and birds (social/environmental); jobs in construction and maintenance; recommendation justified, e.g. wind with battery storage plus small backup. 3–4: some implications with partial evaluation. 1–2: simple one-sided points.' },
  { t: 'Use scientific vocabulary correctly in your answer and cite the source of the chart.', m: 1, s: 'D(iv)', b: '3-4', ms: 'Cites IPCC (2014) or equivalent consistent format.' }] });

/* ============================== WAVES & SOUND ============================== */
Q({ id: 'WAV-A01', tp: 'wav', cr: 'A', df: 'Easy', gr: 9, ty: 'MCQ',
  st: 'The graph shows a transverse wave at one instant.' + graph({ x: [0, 10, 1], y: [-3, 3, 1], xl: 'Distance / m', yl: 'Displacement / cm', minor: false, series: [{ fn: function (x) { return 2 * Math.sin(2 * Math.PI * x / 4); }, c: C.t }],
    draw: function (X, Y) { return AA(X(9), Y(2), X(9), Y(-2), { c: C.r }) + T(X(9) + 12, Y(0.2), 'P', { w: 800, c: C.r }) + AA(X(1), Y(2.6), X(5), Y(2.6), { c: C.b }) + T(X(3), Y(2.6) - 6, 'Q', { a: 'middle', w: 800, c: C.b }) +
      AA(X(1), Y(-2.6), X(3), Y(-2.6), { c: C.o }) + T(X(2), Y(-2.6) + 16, 'R', { a: 'middle', w: 800, c: C.o }) + AA(X(5), Y(0), X(5), Y(2), { c: C.v }) + T(X(5) + 10, Y(1), 'S', { w: 800, c: C.v }); } }), p: [
  { t: 'Which labelled distance is the wavelength of the wave?', m: 1, s: 'A(i)', b: '1-2', o: ['P', 'Q', 'R', 'S'], c: 1, ms: 'B (Q): the distance from one crest to the next crest. S is the amplitude; P is twice the amplitude; R is half a wavelength.' }] });

Q({ id: 'WAV-A02', tp: 'wav', cr: 'A', df: 'Medium', gr: 9, ty: 'MCQ', st: '', p: [
  { t: 'A sound wave in air has a frequency of 680 Hz. The speed of sound in air is 340 m/s. What is the wavelength?', m: 1, s: 'A(ii)', b: '3-4', o: ['0.50 m', '2.0 m', '231 200 m', '1020 m'], c: 0, ms: 'A. λ = v ÷ f = 340 ÷ 680 = 0.50 m.' }] });

Q({ id: 'WAV-A03', tp: 'wav', cr: 'A', df: 'Easy', gr: 9, ty: 'Structured',
  st: 'A slinky spring is pushed and pulled at one end to make a wave.' + svg(540, 190, (function () { var s = ''; for (var i = 0; i < 48; i++) { var x = 30 + i * 10 + 6 * Math.sin(2 * Math.PI * i / 16); s += L(x, 50, x, 130, { c: C.t, w: 2 }); } return s; })() +
    A(110, 30, 110, 46, { c: C.r, w: 2 }) + T(110, 24, 'P', { a: 'middle', w: 800, c: C.r }) + A(190, 30, 190, 46, { c: C.b, w: 2 }) + T(190, 24, 'Q', { a: 'middle', w: 800, c: C.b }) +
    A(200, 160, 360, 160, { c: C.ink, w: 2.5 }) + T(370, 165, 'direction the wave travels', { s: 12, w: 600 })), p: [
  { t: 'Name the regions labelled P and Q.', m: 2, s: 'A(i)', b: '1-2', ms: 'P: compression (1). Q: rarefaction (1).' },
  { t: 'State one difference between a transverse wave and a longitudinal wave.', m: 2, s: 'A(i)', b: '3-4', ms: 'In a longitudinal wave the particles vibrate parallel to the direction of energy transfer (1); in a transverse wave they vibrate at right angles (perpendicular) to it (1).' },
  { t: 'Explain why sound cannot travel through outer space.', m: 2, s: 'A(i)', b: '3-4', ms: 'Sound needs a medium / particles to vibrate (1); space is (almost) a vacuum, so there are no particles to pass the vibrations on (1).' }] });

Q({ id: 'WAV-A04', tp: 'wav', cr: 'A', df: 'Hard', gr: 10, ty: 'Structured',
  st: 'A fishing boat uses sonar to find the depth of the sea. A pulse of ultrasound is sent down and its echo from the sea bed is detected <b>0.80 s</b> later. The speed of sound in sea water is <b>1500 m/s</b>.' +
    svg(540, 250, R(0, 60, 540, 190, { f: '#e0f2fe', w: 0 }) + L(0, 60, 540, 60, { c: C.b, w: 2 }) + P('M180 60 L200 36 L320 36 L340 60 Z', { f: '#fde68a' }) + R(240, 18, 40, 18, { f: '#fff' }) +
      P('M0 228 Q 70 214 140 226 T 280 222 T 420 230 T 540 220 L540 250 L0 250 Z', { f: '#d6b48a', c: '#a16207' }) + A(250, 64, 250, 214, { c: C.r, w: 2, d: '6 4' }) + A(276, 214, 276, 64, { c: C.v, w: 2, d: '6 4' }) +
      T(236, 140, 'pulse', { a: 'end', s: 12, w: 700, c: C.r }) + T(290, 140, 'echo', { s: 12, w: 700, c: C.v }) + T(420, 245, 'sea bed', { s: 12, w: 700, c: '#713f12' }) + T(470, 52, 'sea surface', { a: 'middle', s: 12, w: 700, c: C.b })), p: [
  { t: 'Calculate the depth of the sea below the boat.', m: 3, s: 'A(ii)', b: '5-6', ms: 'Distance travelled = 1500 × 0.80 = 1200 m (1). The pulse travels down and back, so halve it (1). Depth = 600 m (1).' },
  { t: 'The ultrasound has a wavelength of 1.5 cm in sea water. Calculate its frequency.', m: 2, s: 'A(ii)', b: '3-4', ms: 'f = v ÷ λ = 1500 ÷ 0.015 (1) = 100 000 Hz = 100 kHz (1).' },
  { t: 'Explain why ultrasound is used for sonar rather than audible sound.', m: 2, s: 'A(i)', b: '5-6', ms: 'Higher frequency means shorter wavelength (1), so it can detect small objects and gives more detail / spreads out less (diffracts less) (1). Accept: it does not disturb people on board.' },
  { t: 'The crew also notices a faint echo at 0.30 s that appears and disappears. Suggest what causes it and evaluate whether the depth reading can still be trusted.', m: 3, s: 'A(iii)', b: '7-8', ms: 'A shoal of fish (moving objects) about 225 m down (1). The 0.80 s echo is constant, so it comes from the fixed sea bed and the depth reading is reliable (1). Limitation: the speed of sound depends on temperature and salt content, so the depth has some uncertainty (1).' }] });

Q({ id: 'WAV-B01', tp: 'wav', cr: 'B', df: 'Medium', gr: 9, ty: 'Structured',
  st: 'A guitar maker wants to know how the <b>vibrating length of a string</b> affects the <b>frequency</b> of the note it plays. You have a sonometer (a string stretched over two bridges by a hanging mass), a metre rule and a frequency-meter app on a phone.' +
    svg(540, 210, R(40, 110, 420, 50, { rx: 6, f: '#fde68a', c: '#a16207' }) + L(60, 100, 440, 100, { c: C.ink, w: 2 }) + '<polygon points="120,100 110,110 130,110" fill="' + C.ink + '"/><polygon points="360,100 350,110 370,110" fill="' + C.ink + '"/>' +
      Ci(460, 100, 10, { f: '#fff' }) + L(470, 100, 470, 170) + R(458, 170, 24, 28, { f: '#94a3b8' }) + AA(120, 80, 360, 80, { c: C.r }) + T(240, 72, 'vibrating length L', { a: 'middle', w: 700, c: C.r }) + T(500, 190, 'mass', { s: 12, w: 700 })), p: [
  { t: 'State a focused research question.', m: 2, s: 'B(i)', b: '3-4', ms: 'IV: vibrating length (cm) and DV: frequency (Hz) (1) in a testable question (1).' },
  { t: 'Formulate a hypothesis and explain it with scientific reasoning.', m: 3, s: 'B(ii)', b: '5-6', ms: '“If the length is halved, the frequency will double” / shorter → higher frequency (1). The wavelength of the vibration is twice the vibrating length (1), and with the same tension the wave speed is constant, so f = v ÷ λ means f is inversely proportional to length (1).' },
  { t: 'Identify the independent, dependent and two control variables.', m: 3, s: 'B(iii)', b: '3-4', ms: 'IV: length between bridges (1). DV: frequency (1). CVs: same string (thickness/material), same tension / hanging mass, same plucking point, quiet room (1).' },
  { t: 'Explain how you will collect enough reliable data.', m: 3, s: 'B(iii)', b: '5-6', ms: 'At least 5 lengths over a wide range, e.g. 20–60 cm (1). Read the app value 3 times per length and find the mean (1). Keep the phone the same distance from the string; check the app with a tuning fork of known frequency (1).' }] });

Q({ id: 'WAV-C01', tp: 'wav', cr: 'C', df: 'Medium', gr: 9, ty: 'Structured',
  st: 'Results from the sonometer investigation:' + tbl(['Length L / cm', '20', '30', '40', '50', '60'], [['Frequency f / Hz', '598', '402', '301', '238', '200']]), p: [
  { t: 'Plot a graph of frequency against length and draw a curve of best fit.', m: 4, s: 'C(i)', b: '5-6', img: blank('Length L / cm', 'Frequency f / Hz'), ms: 'Labels/units (1); scales (1); points (1); smooth curve (1).' },
  { t: 'Describe the relationship shown.', m: 2, s: 'C(ii)', b: '3-4', ms: 'As length increases, frequency decreases (1), by smaller amounts each time / curve (1).' },
  { t: 'The student hypothesised that “frequency is inversely proportional to length”. Calculate f × L for each result and use these values to evaluate the hypothesis.', m: 3, s: 'C(iii)', b: '7-8', ms: 'Values: 11 960, 12 060, 12 040, 11 900, 12 000 (1). They are all about 12 000 (within about 1%), so the product is constant (1). This supports the hypothesis: f ∝ 1/L (1).' },
  { t: 'Suggest one improvement that would make the conclusion more convincing, and explain why.', m: 2, s: 'C(v)', b: '5-6', ms: 'e.g. plot f against 1/L to test for a straight line through the origin / more lengths over a wider range / repeat readings (1) with a reason (1).' }] });

Q({ id: 'WAV-D01', tp: 'wav', cr: 'D', df: 'Hard', gr: 10, ty: 'Extended',
  st: ctx('An airport wants to build a <b>new runway</b> 2 km from a town. Residents are worried about noise, especially at night.') +
    tbl(['Sound', 'Typical level / dB'], [['Quiet bedroom at night', '30'], ['Busy road nearby', '70'], ['Jet take-off at 300 m', '105'], ['Recommended night limit for aircraft noise outside homes', '40']]) + src('Illustrative values based on published environmental-noise guidance'), p: [
  { t: 'Explain how sound insulation in a house and a noise barrier by the runway reduce the sound reaching residents.', m: 3, s: 'D(i)', b: '5-6', ms: 'A barrier reflects / blocks sound waves travelling towards the town (1). Double glazing or insulation absorbs sound energy / the gap stops vibrations passing through (1), so the amplitude (loudness) of sound in the home is lower (1).' },
  { t: 'Discuss and evaluate whether the runway should be built. Consider social, economic, environmental and health implications and give a justified conclusion.', m: 6, s: 'D(ii)', b: '7-8', ms: '5–6: balanced discussion using the data (e.g. 105 dB is far above the 40 dB night guideline); jobs and tourism (economic); disturbed sleep, stress, children’s learning (health/social); more flights → more CO₂ (environmental); possible compromises, e.g. no night flights, insulation grants; conclusion justified. 3–4: partial. 1–2: simple statements.' },
  { t: 'State the source of the data you used, in a consistent format.', m: 1, s: 'D(iv)', b: '3-4', ms: 'Clear reference to the table source.' }] });
/* ============================== LIGHT ============================== */
Q({ id: 'LGT-A01', tp: 'lgt', cr: 'A', df: 'Easy', gr: 9, ty: 'MCQ',
  st: 'A ray of light hits a plane mirror.' + svg(540, 240, L(120, 200, 420, 200, { w: 4 }) + (function () { var s = ''; for (var x = 126; x < 420; x += 14) s += L(x, 202, x - 10, 214, { w: 1.2, c: C.mut }); return s; })() +
    L(270, 200, 270, 60, { d: '6 5', c: C.mut, w: 1.5 }) + T(270, 50, 'normal', { a: 'middle', s: 12, c: C.mut, w: 600 }) +
    A(189.7, 85.3, 238, 154, { c: C.r, w: 2.5 }) + L(236, 151, 270, 200, { c: C.r, w: 2.5 }) + A(270, 200, 350.3, 85.3, { c: C.r, w: 2.5 }) +
    P('M258.5 183.6 A 20 20 0 0 1 270 180', { c: C.ink, w: 1.5 }) + T(250, 172, '35°', { a: 'end', w: 700 }) + T(296, 172, '?', { w: 800, c: C.v })), p: [
  { t: 'What is the angle of reflection?', m: 1, s: 'A(i)', b: '1-2', o: ['35°', '55°', '70°', '145°'], c: 0, ms: 'A. The angle of reflection equals the angle of incidence, both measured from the normal.' }] });

Q({ id: 'LGT-A02', tp: 'lgt', cr: 'A', df: 'Medium', gr: 9, ty: 'MCQ', st: '', p: [
  { t: 'A ray of light travels from air into a glass block at an angle. Which statement is correct?', m: 1, s: 'A(i)', b: '3-4',
    o: ['It speeds up and bends away from the normal', 'It slows down and bends towards the normal', 'It slows down and bends away from the normal', 'Its frequency decreases and it bends towards the normal'], c: 1, ms: 'B. Glass is optically denser, so light slows down and bends towards the normal. Frequency does not change.' }] });

Q({ id: 'LGT-A03', tp: 'lgt', cr: 'A', df: 'Medium', gr: 10, ty: 'Structured',
  st: 'A ray of light passes through a rectangular glass block.' + svg(540, 320, R(170, 110, 200, 130, { f: 'rgba(186,230,253,.55)', c: C.b }) +
    L(250, 50, 250, 170, { d: '6 5', c: C.mut, w: 1.5 }) + L(328.1, 180, 328.1, 300, { d: '6 5', c: C.mut, w: 1.5 }) +
    A(165.7, 39.3, 212, 77, { c: C.r, w: 2.5 }) + L(210, 75, 250, 110, { c: C.r, w: 2.5 }) + L(250, 110, 328.1, 240, { c: C.r, w: 2.5 }) + A(328.1, 240, 412.4, 310.7, { c: C.r, w: 2.5 }) +
    T(232, 70, 'i = 50°', { a: 'end', w: 700 }) + T(258, 160, 'r = 31°', { w: 700 }) + T(380, 128, 'glass', { w: 700, c: C.b }) + T(120, 100, 'air', { w: 700, c: C.mut })), p: [
  { t: 'State what is meant by refraction.', m: 1, s: 'A(i)', b: '1-2', ms: 'The change in direction (bending) of light as it passes from one medium into another, because its speed changes.' },
  { t: 'Calculate the refractive index of the glass.', m: 3, s: 'A(ii)', b: '5-6', ms: 'n = sin i ÷ sin r (1) = sin 50° ÷ sin 31° = 0.766 ÷ 0.515 (1) = 1.49 (1).' },
  { t: 'Explain why the ray leaves the block parallel to the ray that entered it.', m: 2, s: 'A(i)', b: '5-6', ms: 'The two faces are parallel, so the ray meets the second face at 31° (1); it refracts away from the normal by the same amount and leaves at 50°, which is the same direction as it entered (1).' }] });

Q({ id: 'LGT-A04', tp: 'lgt', cr: 'A', df: 'Hard', gr: 10, ty: 'Structured',
  st: 'Light can be carried along a glass optical fibre by total internal reflection.' + svg(540, 200, R(30, 70, 480, 80, { rx: 40, f: '#e0f2fe', c: C.b }) + R(30, 90, 480, 40, { rx: 20, f: '#bae6fd', c: C.b, w: 1 }) +
    P('M30 110 L110 90 L190 130 L270 90 L350 130 L430 90 L510 110', { c: C.r, w: 2.5 }) + T(270, 60, 'cladding', { a: 'middle', s: 12, w: 700, c: C.b }) + T(270, 176, 'glass core', { a: 'middle', s: 12, w: 700, c: C.b })), p: [
  { t: 'State the two conditions needed for total internal reflection.', m: 2, s: 'A(i)', b: '3-4', ms: 'Light travels from a denser to a less dense medium (1); the angle of incidence is greater than the critical angle (1).' },
  { t: 'The glass has a refractive index of 1.5. Calculate its critical angle.', m: 2, s: 'A(ii)', b: '5-6', ms: 'sin c = 1 ÷ n = 1 ÷ 1.5 = 0.667 (1). c = 41.8° (1).' },
  { t: 'When the fibre is bent sharply, some light escapes. Explain why.', m: 2, s: 'A(ii)', b: '7-8', ms: 'At a sharp bend the ray meets the boundary at a smaller angle of incidence (1); if this is less than the critical angle, the light refracts out instead of totally internally reflecting (1).' },
  { t: 'Diamond has a critical angle of 24°. Analyse why a cut diamond sparkles much more than a glass copy of the same shape.', m: 3, s: 'A(iii)', b: '7-8', ms: 'Smaller critical angle means more rays inside have an angle of incidence above it (1), so light is totally internally reflected many times before escaping (1); it leaves from the top faces in many directions and colours, which we see as sparkle (1).' }] });

Q({ id: 'LGT-B01', tp: 'lgt', cr: 'B', df: 'Hard', gr: 10, ty: 'Extended',
  st: ctx('A soft-drinks company measures sugar content using light. You will investigate how the <b>concentration of a sugar solution</b> affects how much a ray of light <b>refracts</b> as it enters the solution. You can use a ray box, a protractor, a transparent semicircular tank, sugar, water and a balance.'), p: [
  { t: 'Explain the problem and formulate a hypothesis with scientific reasoning.', m: 4, s: 'B(ii)', b: '5-6', ms: 'Problem in terms of IV (concentration, g per 100 cm³) and DV (angle of refraction or refractive index) (1). Hypothesis with direction (1). Reasoning: more dissolved sugar makes the solution optically denser (1), so light slows down more and bends more towards the normal — larger refractive index (1).' },
  { t: 'Design a complete investigation, including how to make the solutions, the variables and how they are controlled, the measurements and their range, how data will be processed, and safety.', m: 7, s: 'B(iv)', b: '7-8', ms: '7 marks: solutions made by dissolving measured masses in a fixed volume, at least 5 concentrations, e.g. 0–40 g per 100 cm³ (1); ray aimed at the centre of the flat face so it is not bent at the curved face (1); fixed angle of incidence, e.g. 40°, measured with protractor from the normal (1); controls: same temperature, same tank, same ray box/colour, darkened room (1); repeats and means; calculate n = sin i ÷ sin r (1); table and graph of n against concentration (1); safety: water near the ray box mains supply, hot bulb, spills (1).' }] });

Q({ id: 'LGT-C01', tp: 'lgt', cr: 'C', df: 'Medium', gr: 10, ty: 'Structured',
  st: 'A student measured the angle of refraction r for different angles of incidence i when light entered a perspex block.' +
    tbl(['i / °', '10', '20', '30', '40', '50', '60', '70'], [['r / °', '7', '13', '20', '25', '31', '35', '39']]), p: [
  { t: 'Plot a graph of r against i and draw a line or curve of best fit.', m: 4, s: 'C(i)', b: '5-6', img: blank('Angle of incidence i / °', 'Angle of refraction r / °'), ms: 'Labels (1); scales (1); points (1); smooth curve that flattens at large angles (1).' },
  { t: 'Calculate sin i ÷ sin r for i = 30° and i = 70°.', m: 2, s: 'C(ii)', b: '5-6', ms: 'i = 30°: 0.500 ÷ 0.342 = 1.46 (1). i = 70°: 0.940 ÷ 0.629 = 1.49 (1).' },
  { t: 'The student’s hypothesis was “the angle of refraction is directly proportional to the angle of incidence”. Evaluate this hypothesis using the graph and your calculations.', m: 3, s: 'C(iii)', b: '7-8', ms: 'Not supported for all angles (1). At small angles r/i is about 0.65, but at 70° it is 0.56, so the graph curves (1). Instead sin i ÷ sin r is roughly constant (about 1.5), which is Snell’s law (1).' },
  { t: 'Explain one way to improve the accuracy of the angle measurements.', m: 2, s: 'C(v)', b: '5-6', ms: 'e.g. use a narrow ray / mark the ray with crosses far apart / use a larger protractor / repeat and take means (1) with reason (1).' }] });

Q({ id: 'LGT-D01', tp: 'lgt', cr: 'D', df: 'Medium', gr: 9, ty: 'Extended',
  st: ctx('A city plans to replace all its old street lamps with bright <b>white LED lamps</b>.') +
    tbl(['', 'Old lamp', 'LED lamp'], [['Electrical power / W', '150', '40'], ['Expected lifetime / hours', '12 000', '50 000'], ['Cost of one lamp', '$40', '$160']]) + src('Illustrative data written for this question'), p: [
  { t: 'Each lamp is on for 4000 hours a year. Calculate the energy saved per lamp per year in kWh, and explain why LEDs waste less energy.', m: 3, s: 'D(i)', b: '5-6', ms: 'Power saved = 110 W = 0.110 kW (1). 0.110 × 4000 = 440 kWh per year (1). LEDs transfer a larger fraction of electrical energy to light and less to thermal energy (1).' },
  { t: 'Discuss and evaluate the city’s plan. Consider economic, environmental, social and health implications and reach a justified conclusion.', m: 6, s: 'D(ii)', b: '7-8', ms: '5–6: higher cost per lamp but energy and replacement savings (economic, with numbers); fewer power-station emissions (environmental); bright blue-rich light increases sky glow and light pollution, affecting wildlife and sleep (environmental/health); safer streets (social); solutions such as warmer colour, shielding, dimming late at night; justified conclusion. 3–4: partial. 1–2: simple.' },
  { t: 'State the source of the data in a consistent format.', m: 1, s: 'D(iv)', b: '3-4', ms: 'Reference given.' }] });

/* ============================== ELECTRICITY ============================== */
Q({ id: 'ELE-A01', tp: 'ele', cr: 'A', df: 'Easy', gr: 9, ty: 'MCQ', st: '', p: [
  { t: 'Which meter measures the potential difference across a lamp, and how is it connected?', m: 1, s: 'A(i)', b: '1-2', o: ['ammeter, in series with the lamp', 'voltmeter, in parallel with the lamp', 'voltmeter, in series with the lamp', 'ammeter, in parallel with the lamp'], c: 1, ms: 'B. A voltmeter is connected across (in parallel with) the component.' }] });

Q({ id: 'ELE-A02', tp: 'ele', cr: 'A', df: 'Medium', gr: 9, ty: 'MCQ',
  st: 'The circuit contains a 12 V battery and two resistors in series.' + svg(540, 240, R(100, 60, 340, 140, { w: 2 }) + K.cell(270, 60, '12 V') + K.res(200, 200, '2.0 Ω') + K.res(340, 200, '4.0 Ω') + K.meter(440, 130, 'A')), p: [
  { t: 'What is the reading on the ammeter?', m: 1, s: 'A(ii)', b: '3-4', o: ['2.0 A', '6.0 A', '9.0 A', '0.50 A'], c: 0, ms: 'A. Total resistance = 2.0 + 4.0 = 6.0 Ω. I = V ÷ R = 12 ÷ 6.0 = 2.0 A.' }] });

Q({ id: 'ELE-A03', tp: 'ele', cr: 'A', df: 'Easy', gr: 9, ty: 'Structured',
  st: 'Two lamps are connected in parallel to a 6.0 V battery.' + svg(540, 270, L(80, 50, 460, 50) + L(80, 50, 80, 230) + L(460, 50, 460, 230) + L(80, 140, 460, 140) + L(80, 230, 460, 230) +
    K.cell(200, 50, '6.0 V') + K.meter(360, 50, 'A', 'A = ?') + K.lamp(220, 140, 'lamp 1') + K.meter(360, 140, 'A', 'A₁ = 0.30 A') + K.lamp(220, 230, 'lamp 2') + K.meter(360, 230, 'A', 'A₂ = 0.20 A') + K.dot(80, 140) + K.dot(460, 140)), p: [
  { t: 'State the reading on ammeter A.', m: 1, s: 'A(i)', b: '1-2', ms: '0.50 A (current splits and recombines: 0.30 + 0.20).' },
  { t: 'State the potential difference across lamp 2.', m: 1, s: 'A(i)', b: '1-2', ms: '6.0 V (components in parallel have the same p.d. as the supply).' },
  { t: 'Calculate the resistance of lamp 1.', m: 2, s: 'A(ii)', b: '3-4', ms: 'R = V ÷ I = 6.0 ÷ 0.30 (1) = 20 Ω (1).' },
  { t: 'Explain why lights in a house are connected in parallel rather than in series.', m: 2, s: 'A(ii)', b: '3-4', ms: 'Each light gets the full mains voltage (1) and can be switched on/off independently; if one fails the others still work (1).' }] });

Q({ id: 'ELE-A04', tp: 'ele', cr: 'A', df: 'Hard', gr: 10, ty: 'Structured',
  st: ctx('An electric car has a <b>60 kWh</b> battery and uses <b>18 kWh per 100 km</b>. It is charged at home with a <b>7.4 kW</b> charger that is <b>90% efficient</b>. Electricity costs <b>$0.25 per kWh</b>. A similar petrol car uses <b>6.0 litres per 100 km</b>, and petrol costs <b>$1.60 per litre</b>.'), p: [
  { t: 'The battery is charged from 20% to 80%. Calculate the energy stored in the battery during charging.', m: 1, s: 'A(ii)', b: '3-4', ms: '60% of 60 kWh = 36 kWh.' },
  { t: 'Calculate the time this takes, in hours.', m: 2, s: 'A(ii)', b: '3-4', ms: 'Energy taken from the mains = 36 ÷ 0.90 = 40 kWh (1); time = 40 ÷ 7.4 ≈ 5.4 h (1). Allow 4.9 h if efficiency ignored for 1 mark.' },
  { t: 'Calculate the cost of this charge and the distance the car can travel with it.', m: 2, s: 'A(ii)', b: '5-6', ms: 'Cost = 40 × 0.25 = $10.00 (1). Distance = 36 ÷ 18 × 100 = 200 km (1).' },
  { t: 'A website claims: “Electric cars are always cheaper and cleaner to run than petrol cars.” Use your answers to analyse this claim and make a scientifically supported judgement.', m: 4, s: 'A(iii)', b: '7-8', ms: 'Petrol for 200 km = 12 L × $1.60 = $19.20, so the EV is cheaper here ($10) (1). “Always” is not justified: depends on electricity and fuel prices, which change (1). “Cleaner” depends on how the electricity is generated — a coal-heavy grid gives high emissions (1). Judgement: cheaper in this case and usually lower emissions on a low-carbon grid, but the claim is too absolute; ignores purchase cost and battery manufacture (1).' }] });

Q({ id: 'ELE-B01', tp: 'ele', cr: 'B', df: 'Medium', gr: 9, ty: 'Structured',
  st: 'You will investigate how the <b>length of a wire</b> affects its <b>resistance</b>. You have a length of constantan wire on a metre rule, crocodile clips, a power supply, an ammeter, a voltmeter and connecting leads.', p: [
  { t: 'State a research question and formulate a hypothesis with a scientific explanation.', m: 4, s: 'B(ii)', b: '5-6', ms: 'Research question with IV (length, cm) and DV (resistance, Ω) (1). Hypothesis: resistance is directly proportional to length (1). Reasoning: electrons collide with the metal ions as they move (1); a longer wire has more ions to collide with, so more resistance (1).' },
  { t: 'Draw a circuit diagram showing how the meters are connected to find the resistance.', m: 3, s: 'B(iii)', b: '3-4', img: drawBox('Draw your circuit diagram here'), ms: 'Ammeter in series with the wire (1). Voltmeter in parallel across the length of wire being tested (1). Correct symbols with a power supply (1).' },
  { t: 'Explain how you will control variables and collect enough data.', m: 4, s: 'B(iii)', b: '5-6', ms: 'Same wire material and thickness (1); keep the current low / switch off between readings so the wire does not heat up (1); at least 5 lengths, e.g. 20–100 cm (1); repeat each and calculate R = V ÷ I, then a mean (1).' }] });

Q({ id: 'ELE-C01', tp: 'ele', cr: 'C', df: 'Hard', gr: 9, ty: 'Structured',
  st: 'Results for the wire investigation:' + tbl(['Length / cm', 'p.d. / V', 'Current / A', 'Resistance / Ω'], [['20', '0.42', '0.50', '0.84'], ['40', '0.85', '0.50', '1.70'], ['60', '1.24', '0.49', ''], ['80', '1.70', '0.50', '3.40'], ['100', '2.10', '0.50', '']]) +
    ctx('Student’s note: “I left the power supply switched on for the whole lesson. The wire got warm near the end.”'), p: [
  { t: 'Calculate the two missing resistance values.', m: 2, s: 'C(i)', b: '3-4', ms: '60 cm: 1.24 ÷ 0.49 = 2.53 Ω (1). 100 cm: 2.10 ÷ 0.50 = 4.20 Ω (1).' },
  { t: 'Plot a graph of resistance against length and draw a line of best fit.', m: 4, s: 'C(i)', b: '5-6', img: blank('Length / cm', 'Resistance / Ω'), ms: 'Labels (1); scales (1); points (1); straight line through the origin (1).' },
  { t: 'Describe the relationship and explain whether it supports the hypothesis that resistance is directly proportional to length.', m: 3, s: 'C(iii)', b: '5-6', ms: 'Straight line through the origin (1); doubling the length doubles the resistance, e.g. 0.84 → 1.70 Ω (1); supports the hypothesis (1).' },
  { t: 'Evaluate the effect of leaving the supply switched on, and suggest how the method should be improved.', m: 3, s: 'C(iv)', b: '7-8', ms: 'Current heats the wire; a hotter metal has a higher resistance (ions vibrate more) (1). Readings taken later (longer lengths) may be slightly too high, which could hide or distort the true relationship (1). Improvement: switch off between readings / use a low current / check by repeating the first reading at the end (1).' }] });

Q({ id: 'ELE-D01', tp: 'ele', cr: 'D', df: 'Hard', gr: 9, ty: 'Extended',
  st: ctx('Cheap phone chargers bought online sometimes have no fuse and too little insulation between the mains and the low-voltage side. A safety group tested chargers bought from online marketplaces.') +
    tbl(['', 'Number tested', 'Failed basic safety test'], [['Brand-name chargers', '20', '1'], ['Unbranded online chargers', '50', '32']]) + src('Illustrative data written for this question'), p: [
  { t: 'Explain how a fuse and good insulation protect the user of a charger.', m: 3, s: 'D(i)', b: '5-6', ms: 'A fuse melts if the current gets too high, breaking the circuit (1), preventing overheating and fire (1). Insulation stops the user touching parts at mains voltage, preventing electric shock (1).' },
  { t: 'Calculate the percentage of each type of charger that failed.', m: 2, s: 'D(i)', b: '3-4', ms: 'Brand-name: 1 ÷ 20 = 5% (1). Unbranded: 32 ÷ 50 = 64% (1).' },
  { t: 'Discuss and evaluate whether online marketplaces should be banned from selling uncertified chargers.', m: 6, s: 'D(ii)', b: '7-8', ms: '5–6: balanced, uses data; safety and fewer fires (social); cheaper options for low-income buyers lost (economic/ethical); responsibility of sellers vs buyers (ethical); e-waste from short-lived chargers (environmental); enforcement across countries; conclusion justified. 3–4: partial. 1–2: simple.' }] });
/* ============================== MAGNETISM & ELECTROMAGNETISM ============================== */
Q({ id: 'MAG-A01', tp: 'mag', cr: 'A', df: 'Easy', gr: 9, ty: 'MCQ', st: '', p: [
  { t: 'Which of these materials is attracted to a magnet?', m: 1, s: 'A(i)', b: '1-2', o: ['copper', 'aluminium', 'iron', 'brass'], c: 2, ms: 'C. Iron (also nickel, cobalt and steel) is magnetic.' }] });

Q({ id: 'MAG-A02', tp: 'mag', cr: 'A', df: 'Medium', gr: 10, ty: 'MCQ',
  st: 'A transformer has 200 turns on its primary coil and 1000 turns on its secondary coil.' + svg(540, 230, R(170, 40, 200, 160, { rx: 6, w: 18, c: '#94a3b8' }) + P(zig(170, 60, 180, 14, 16), { c: C.r, w: 2.5 }) + P(zig(370, 52, 188, 26, 16), { c: C.b, w: 2.5 }) +
    T(110, 115, 'primary', { a: 'middle', w: 700, c: C.r }) + T(110, 134, '200 turns', { a: 'middle', s: 12, c: C.r }) + T(440, 115, 'secondary', { a: 'middle', w: 700, c: C.b }) + T(440, 134, '1000 turns', { a: 'middle', s: 12, c: C.b }) + T(270, 222, 'iron core', { a: 'middle', s: 12, w: 700, c: C.mut })), p: [
  { t: 'A 12 V alternating supply is connected to the primary coil. What is the output voltage?', m: 1, s: 'A(ii)', b: '3-4', o: ['2.4 V', '60 V', '12 V', '1200 V'], c: 1, ms: 'B. Vs ÷ Vp = Ns ÷ Np, so Vs = 12 × 1000 ÷ 200 = 60 V (a step-up transformer).' }] });

Q({ id: 'MAG-A03', tp: 'mag', cr: 'A', df: 'Easy', gr: 9, ty: 'Structured',
  st: 'A scrapyard crane uses a large electromagnet to lift and drop scrap cars. A simple electromagnet is shown.' +
    svg(540, 250, R(160, 100, 220, 44, { rx: 6, f: '#e2e8f0', c: '#64748b' }) + (function () { var s = ''; for (var i = 0; i < 12; i++) s += L(172 + i * 17, 92, 184 + i * 17, 152, { c: C.o, w: 3 }); return s; })() +
      P('M172 152 V210 H254', { c: C.ink }) + P('M286 210 H368 V152', { c: C.ink }) + K.cell(270, 210, 'battery') + T(270, 84, 'coil of insulated wire', { a: 'middle', s: 12, w: 700, c: C.o }) + T(420, 126, 'iron core', { s: 12, w: 700, c: '#475569' })), p: [
  { t: 'State two ways of making the electromagnet stronger.', m: 2, s: 'A(i)', b: '1-2', ms: 'More turns on the coil (1); a larger current (1). Accept: use an iron core if there is none.' },
  { t: 'Describe the shape of the magnetic field around the coil.', m: 2, s: 'A(i)', b: '3-4', ms: 'Like the field of a bar magnet (1), with a north pole at one end and a south pole at the other; field lines inside the coil are straight and parallel (1).' },
  { t: 'Explain why the core is made of soft iron rather than steel.', m: 2, s: 'A(ii)', b: '5-6', ms: 'Soft iron magnetises easily but loses its magnetism when the current is switched off (1), so the crane can drop the scrap; steel would stay magnetised (1).' }] });

Q({ id: 'MAG-A04', tp: 'mag', cr: 'A', df: 'Hard', gr: 10, ty: 'Structured',
  st: 'A bar magnet is dropped through a coil connected to a data logger. The graph shows the potential difference induced across the coil.' +
    graph({ x: [0, 0.5, 0.1], y: [-4, 3, 1], xl: 'Time / s', yl: 'Induced p.d. / V', minor: false, series: [{ fn: function (t) { return 2.0 * Math.exp(-Math.pow((t - 0.20) / 0.03, 2)) - 3.0 * Math.exp(-Math.pow((t - 0.32) / 0.02, 2)); }, c: C.v }],
      notes: [[0.2, 2.35, 'magnet enters', C.t], [0.32, -3.45, 'magnet leaves', C.r]] }), p: [
  { t: 'Explain why a potential difference is induced as the magnet enters the coil.', m: 2, s: 'A(i)', b: '3-4', ms: 'The magnetic field through the coil changes / the coil cuts field lines (1), and a changing field induces a p.d. (electromagnetic induction) (1).' },
  { t: 'Explain why the second peak has the opposite sign.', m: 2, s: 'A(i)', b: '5-6', ms: 'As the magnet leaves, the field through the coil is decreasing instead of increasing / the other pole passes the coil (1), so the induced p.d. is in the opposite direction (1).' },
  { t: 'Explain why the second peak is larger and narrower than the first.', m: 3, s: 'A(ii)', b: '7-8', ms: 'The magnet accelerates as it falls, so it is moving faster when it leaves (1). The field changes more quickly, so a larger p.d. is induced (1), and it passes in less time, so the peak is narrower (1).' },
  { t: 'Predict how the graph would change if the magnet were dropped from a greater height above the coil.', m: 2, s: 'A(iii)', b: '5-6', ms: 'Both peaks taller (1) and narrower / closer together, because the magnet moves faster through the coil (1).' }] });

Q({ id: 'MAG-B01', tp: 'mag', cr: 'B', df: 'Medium', gr: 9, ty: 'Structured',
  st: 'You will investigate how the <b>number of turns</b> on an electromagnet affects its <b>strength</b>. You have an iron nail, insulated wire, a power supply, an ammeter, a variable resistor and a box of identical steel paper clips.', p: [
  { t: 'State a research question and a hypothesis, explaining the hypothesis scientifically.', m: 4, s: 'B(ii)', b: '5-6', ms: 'RQ with IV (turns) and DV (number of clips lifted) (1). Hypothesis with direction (1). More turns → each turn adds to the magnetic field (1), so the field is stronger and more clips are held (1).' },
  { t: 'Explain why the current must be kept constant and how you would do this.', m: 2, s: 'B(iii)', b: '5-6', ms: 'Current also affects field strength, so it must be controlled for a fair test (1). Watch the ammeter and adjust the variable resistor to keep the same reading, e.g. 1.0 A, for every number of turns (1).' },
  { t: 'Describe how you will collect enough data and keep the investigation safe.', m: 3, s: 'B(iii)', b: '3-4', ms: 'At least 5 numbers of turns, e.g. 10–50 (1); 3 repeats each and means (1); safety: low voltage, switch off between readings as the wire gets hot (1).' }] });

Q({ id: 'MAG-C01', tp: 'mag', cr: 'C', df: 'Hard', gr: 9, ty: 'Structured',
  st: 'Results for the electromagnet investigation (current kept at 1.0 A):' + tbl(['Number of turns', 'Trial 1', 'Trial 2', 'Trial 3', 'Mean clips'], [['10', '3', '4', '3', '3.3'], ['20', '7', '6', '7', ''], ['30', '10', '9', '11', '10.0'], ['40', '12', '13', '14', ''], ['50', '13', '14', '14', '13.7']]), p: [
  { t: 'Calculate the missing means.', m: 2, s: 'C(i)', b: '1-2', ms: '20 turns: 6.7 (1). 40 turns: 13.0 (1).' },
  { t: 'Plot a graph of mean number of clips against number of turns, with a line or curve of best fit.', m: 4, s: 'C(i)', b: '5-6', img: blank('Number of turns', 'Mean number of clips'), ms: 'Labels (1); scales (1); points (1); best fit rising then levelling off (1).' },
  { t: 'Describe and explain the pattern in the results.', m: 2, s: 'C(ii)', b: '5-6', ms: 'Clips increase roughly in proportion up to about 30–40 turns (1), then level off; the iron core is becoming fully magnetised / saturated (1).' },
  { t: 'Evaluate whether counting paper clips is a valid way to measure the strength of an electromagnet. Suggest a better method.', m: 3, s: 'C(iv)', b: '7-8', ms: 'Only whole numbers, so small changes are missed (low resolution) (1); clips may hang in chains and be held by each other, and they may stay magnetised (1). Better: measure the force with a newton-meter or the mass lifted on a balance, or use a magnetic field sensor (1).' }] });

Q({ id: 'MAG-D01', tp: 'mag', cr: 'D', df: 'Hard', gr: 10, ty: 'Extended',
  st: ctx('<b>Maglev trains</b> use powerful electromagnets to lift the train above the track and to push it forwards. The Shanghai maglev reaches about <b>430 km/h</b> in normal service on its 30 km line.') +
    tbl(['', 'High-speed rail', 'Maglev'], [['Top service speed / km h⁻¹', '300–350', '430'], ['Building cost per km (relative)', '1', '2–3'], ['Wheel–track friction', 'yes', 'none']]) + src('Illustrative comparison based on published figures'), p: [
  { t: 'Explain how magnets can make the train float and why this allows high speeds.', m: 3, s: 'D(i)', b: '5-6', ms: 'Like poles repel / electromagnets attract the train up towards the guideway (1), lifting it so it does not touch the track (1). No friction between wheels and track, so less energy is wasted and higher speeds are possible; air resistance remains (1).' },
  { t: 'A country must choose between a maglev line and a conventional high-speed railway between two cities 300 km apart. Discuss and evaluate the options and give a justified recommendation.', m: 6, s: 'D(ii)', b: '7-8', ms: '5–6: uses the data, e.g. journey time 300 ÷ 430 ≈ 0.7 h vs ≈ 0.9 h; much higher building cost (economic); cannot use existing tracks (practical); quieter with no wheel noise, but energy use at high speed (environmental); fewer moving parts, so less maintenance; national prestige and jobs (social); recommendation justified. 3–4: partial. 1–2: simple.' },
  { t: 'Use correct scientific terminology and cite the source used.', m: 1, s: 'D(iii)', b: '3-4', ms: 'Uses terms such as magnetic field, repulsion, friction and air resistance correctly and cites the source.' }] });

/* ============================== THERMAL PHYSICS ============================== */
Q({ id: 'THM-A01', tp: 'thm', cr: 'A', df: 'Easy', gr: 9, ty: 'MCQ', st: '', p: [
  { t: 'In which state are the particles closest together and only vibrating about fixed positions?', m: 1, s: 'A(i)', b: '1-2', o: ['solid', 'liquid', 'gas', 'all three are the same'], c: 0, ms: 'A. Solid.' }] });

Q({ id: 'THM-A02', tp: 'thm', cr: 'A', df: 'Medium', gr: 9, ty: 'MCQ', st: '', p: [
  { t: 'How much energy is needed to raise the temperature of 2.0 kg of water by 5.0 °C? (specific heat capacity of water = 4200 J/kg °C)', m: 1, s: 'A(ii)', b: '3-4', o: ['42 000 J', '2100 J', '8400 J', '4200 J'], c: 0, ms: 'A. E = mcΔT = 2.0 × 4200 × 5.0 = 42 000 J.' }] });

Q({ id: 'THM-A03', tp: 'thm', cr: 'A', df: 'Medium', gr: 10, ty: 'Structured',
  st: 'Ice at −20 °C is heated steadily until it has all turned to steam. The graph shows how its temperature changes.' +
    graph({ x: [0, 80, 10], y: [-40, 120, 20], xl: 'Time / min', yl: 'Temperature / °C', series: [{ pts: [[0, -20], [1, 0], [9, 0], [19, 100], [73, 100]], c: C.r }], notes: [[5, 8, 'P', C.b], [12, 58, 'Q', C.b], [46, 108, 'R', C.b]] }), p: [
  { t: 'State what is happening to the water in section P.', m: 1, s: 'A(i)', b: '1-2', ms: 'It is melting (changing from solid to liquid) at 0 °C.' },
  { t: 'Describe how the motion of the particles changes during section Q.', m: 2, s: 'A(i)', b: '3-4', ms: 'The particles move faster (1) / have more kinetic energy as the temperature rises (1).' },
  { t: 'Explain why the temperature stays constant in section P even though energy is still being supplied.', m: 3, s: 'A(i)', b: '5-6', ms: 'Energy is used to break the bonds / overcome attractive forces between particles (1); it increases their potential energy, not their kinetic energy (1), so temperature does not rise; this is latent heat (1).' },
  { t: 'Explain why section R lasts much longer than section P.', m: 2, s: 'A(ii)', b: '7-8', ms: 'Boiling needs much more energy per kg than melting (specific latent heat of vaporisation is about 7 times larger than that of fusion) (1), because particles must be separated completely, not just loosened (1).' }] });

Q({ id: 'THM-A04', tp: 'thm', cr: 'A', df: 'Hard', gr: 9, ty: 'Structured',
  st: 'The diagram shows a vacuum flask used to keep drinks hot.' + svg(540, 320, R(180, 64, 180, 236, { rx: 30, f: '#f8fafc', c: '#475569' }) + R(196, 80, 148, 204, { rx: 24, f: '#fff', c: '#94a3b8', w: 3 }) + R(208, 92, 124, 180, { rx: 18, f: '#fecaca', c: '#94a3b8', w: 3 }) +
    R(236, 40, 68, 46, { rx: 8, f: '#d6b48a', c: '#92400e' }) + T(270, 200, 'hot drink', { a: 'middle', w: 700, c: '#9f1239' }) +
    L(198, 150, 120, 120, { c: C.mut, w: 1 }) + T(116, 116, 'vacuum between walls', { a: 'end', s: 12, w: 700 }) + L(334, 160, 410, 140, { c: C.mut, w: 1 }) + T(414, 140, 'silvered surfaces', { s: 12, w: 700 }) +
    L(304, 56, 410, 50, { c: C.mut, w: 1 }) + T(414, 52, 'plastic stopper', { s: 12, w: 700 }) + L(358, 260, 410, 270, { c: C.mut, w: 1 }) + T(414, 274, 'plastic case', { s: 12, w: 700 })), p: [
  { t: 'Explain how the vacuum, the silvered surfaces and the stopper each reduce energy transfer from the drink.', m: 4, s: 'A(i)', b: '5-6', ms: 'Vacuum: no particles, so no conduction or convection across the gap (2 — one per process). Silvered surfaces reflect infrared radiation back towards the drink (1). Stopper: plastic is an insulator and stops convection currents / evaporation out of the top (1).' },
  { t: 'A student says “the vacuum stops all energy transfer, so the drink will stay hot forever”. Evaluate this statement.', m: 3, s: 'A(iii)', b: '7-8', ms: 'Incorrect (1). Radiation can cross a vacuum; silvering reduces it but does not stop it (1). Energy also conducts through the stopper and the glass at the neck where the walls join, so the drink cools slowly (1).' },
  { t: 'In a test, water in the flask cooled from 90 °C to 70 °C in 10 hours. The same water in a mug cooled by the same amount in 25 minutes. How many times more slowly did the flask lose heat?', m: 2, s: 'A(ii)', b: '5-6', ms: '10 h = 600 min (1). 600 ÷ 25 = 24 times more slowly (1).' }] });

Q({ id: 'THM-B01', tp: 'thm', cr: 'B', df: 'Hard', gr: 9, ty: 'Extended',
  st: ctx('A café wants its take-away cups to keep coffee hot for longer. You will investigate how the <b>thickness of insulation</b> around a cup affects the <b>rate at which hot water cools</b>.'), p: [
  { t: 'Write a research question and a hypothesis, explaining the hypothesis using ideas about energy transfer.', m: 4, s: 'B(ii)', b: '5-6', ms: 'RQ with IV (number of layers / thickness in mm) and DV (temperature drop in 10 min, or rate in °C/min) (1). Hypothesis with direction (1). Insulation traps air, which is a poor conductor (1) and reduces convection, so the rate of energy transfer is lower (1).' },
  { t: 'Design a complete investigation. Include the variables and how they are controlled, equipment, measurements and their range, how data will be recorded and processed, and safety.', m: 7, s: 'B(iv)', b: '7-8', ms: '7 marks: at least 5 thicknesses (e.g. 0–4 layers of the same material) (1); same starting temperature e.g. 80 °C, same volume of water, same cup, lid or no lid, same room temperature (2); thermometer or data logger, readings every minute for 10 minutes (1); repeats and means; calculate the cooling rate (1); table and cooling curves or a graph of rate against thickness (1); safety: hot water — use a kettle carefully, place the cup on a stable surface, mop spills (1).' }] });

Q({ id: 'THM-C01', tp: 'thm', cr: 'C', df: 'Medium', gr: 9, ty: 'Structured',
  st: 'A beaker of hot water was left to cool in a room at 20 °C.' + tbl(['Time / min', '0', '2', '4', '6', '8', '10'], [['Temperature / °C', '80', '69', '60', '53', '47', '42']]), p: [
  { t: 'Plot a cooling curve for the water.', m: 4, s: 'C(i)', b: '5-6', img: blank('Time / min', 'Temperature / °C'), ms: 'Labels (1); scales (1); points (1); smooth curve (1).' },
  { t: 'Calculate the average rate of cooling in the first 2 minutes and in the last 2 minutes.', m: 2, s: 'C(ii)', b: '3-4', ms: 'First: 11 ÷ 2 = 5.5 °C/min (1). Last: 5 ÷ 2 = 2.5 °C/min (1).' },
  { t: 'Describe and explain the shape of the cooling curve.', m: 3, s: 'C(ii)', b: '5-6', ms: 'Temperature falls quickly at first, then more slowly (1). The rate of energy transfer depends on the temperature difference between the water and the room (1), which gets smaller as the water cools (1).' },
  { t: 'Evaluate the hypothesis “hot water cools at a constant rate”.', m: 3, s: 'C(iii)', b: '7-8', ms: 'Not supported (1): a constant rate would give a straight line, but the graph curves (1); rate falls from 5.5 to 2.5 °C/min (1).' }] });

Q({ id: 'THM-D01', tp: 'thm', cr: 'D', df: 'Medium', gr: 9, ty: 'Extended',
  st: ctx('A government is considering paying for <b>loft insulation</b> in every older home.') + tbl(['', 'Value'], [['Share of a home’s heat lost through an uninsulated roof', 'about 25%'], ['Cost of insulating one loft', '$800'], ['Typical saving on heating bills', '$250 per year']]) + src('Illustrative data written for this question'), p: [
  { t: 'Explain how loft insulation reduces energy transfer through the roof.', m: 3, s: 'D(i)', b: '5-6', ms: 'Fibreglass/wool traps pockets of air (1); air is a poor conductor (1), and trapping it prevents convection currents (1).' },
  { t: 'Calculate the payback time for loft insulation.', m: 1, s: 'D(i)', b: '3-4', ms: '800 ÷ 250 = 3.2 years.' },
  { t: 'Discuss and evaluate whether the government should pay for this. Consider economic, social, environmental and ethical implications and reach a justified conclusion.', m: 6, s: 'D(ii)', b: '7-8', ms: '5–6: uses data; lower bills, helps people who cannot afford heating (social/ethical); lower fuel use and CO₂ (environmental); cost to taxpayers vs long-term savings (economic); jobs installing insulation; some homes unsuitable; conclusion justified. 3–4: partial. 1–2: simple.' }] });

/* ============================== ATOMIC & NUCLEAR ============================== */
Q({ id: 'NUC-A01', tp: 'nuc', cr: 'A', df: 'Easy', gr: 9, ty: 'MCQ', st: '', p: [
  { t: 'Carbon-14 has 6 protons in its nucleus. How many neutrons does it have?', m: 1, s: 'A(i)', b: '1-2', o: ['6', '8', '14', '20'], c: 1, ms: 'B. Mass number 14 = protons + neutrons, so 14 − 6 = 8 neutrons.' }] });

Q({ id: 'NUC-A02', tp: 'nuc', cr: 'A', df: 'Medium', gr: 10, ty: 'MCQ',
  st: 'The graph shows how the activity of a radioactive sample changes with time.' + graph({ x: [0, 25, 5], y: [0, 800, 100], xl: 'Time / days', yl: 'Activity / Bq', series: [{ fn: function (t) { return 800 * Math.pow(0.5, t / 5); }, c: C.v }] }), p: [
  { t: 'What is the activity of the sample after 15 days?', m: 1, s: 'A(ii)', b: '3-4', o: ['100 Bq', '200 Bq', '267 Bq', '50 Bq'], c: 0, ms: 'A. Half-life from the graph is 5 days (800 → 400). 15 days is 3 half-lives: 800 → 400 → 200 → 100 Bq.' }] });

Q({ id: 'NUC-A03', tp: 'nuc', cr: 'A', df: 'Easy', gr: 9, ty: 'Structured',
  st: 'Three types of radiation, X, Y and Z, are aimed at different materials.' + svg(540, 240, R(20, 70, 60, 120, { rx: 8, f: '#fee2e2', c: C.r }) + T(50, 135, 'source', { a: 'middle', s: 12, w: 700, c: C.r }) +
    R(170, 40, 8, 180, { f: '#fef9c3', c: C.y }) + T(174, 32, 'paper', { a: 'middle', s: 12, w: 700 }) + R(280, 40, 16, 180, { f: '#cbd5e1', c: '#64748b' }) + T(288, 32, '5 mm aluminium', { a: 'middle', s: 12, w: 700 }) +
    R(390, 40, 34, 180, { f: '#94a3b8', c: '#334155' }) + T(407, 32, '2 cm lead', { a: 'middle', s: 12, w: 700 }) +
    A(80, 90, 168, 90, { c: C.o, w: 3 }) + T(110, 82, 'X', { w: 800, c: C.o }) + A(80, 140, 278, 140, { c: C.b, w: 3 }) + T(110, 132, 'Y', { w: 800, c: C.b }) +
    L(80, 190, 388, 190, { c: C.v, w: 3 }) + A(426, 190, 510, 190, { c: C.v, w: 2, d: '5 4' }) + T(110, 182, 'Z', { w: 800, c: C.v }) + T(470, 180, 'weaker', { a: 'middle', s: 12, c: C.v })), p: [
  { t: 'Identify radiations X, Y and Z.', m: 3, s: 'A(i)', b: '3-4', ms: 'X: alpha (1). Y: beta (1). Z: gamma (1).' },
  { t: 'State which radiation is the most ionising and explain why it is the most dangerous if a source is swallowed.', m: 2, s: 'A(ii)', b: '5-6', ms: 'Alpha (1). Inside the body it cannot escape, and it transfers all its energy over a very short distance, strongly ionising and damaging cells/DNA nearby (1).' }] });

Q({ id: 'NUC-A04', tp: 'nuc', cr: 'A', df: 'Hard', gr: 10, ty: 'Structured',
  st: 'The table shows information about some radioactive isotopes.' + tbl(['Isotope', 'Radiation emitted', 'Half-life'], [['Americium-241', 'alpha', '432 years'], ['Strontium-90', 'beta', '29 years'], ['Technetium-99m', 'gamma', '6.0 hours'], ['Cobalt-60', 'gamma', '5.3 years'], ['Iodine-131', 'beta and gamma', '8.0 days']]), p: [
  { t: 'Choose the most suitable isotope for a household smoke detector. Justify your choice.', m: 3, s: 'A(ii)', b: '5-6', ms: 'Americium-241 (1). Alpha ionises the air to make a small current and is easily stopped by smoke particles, so the current drops and the alarm sounds; it is also stopped by the casing, so it is safe (1). The long half-life means the detector works for many years without replacing the source (1).' },
  { t: 'A hospital needs a tracer to inject into patients so that a scan can be made from outside the body. Choose the best isotope and justify your choice using two properties.', m: 3, s: 'A(iii)', b: '7-8', ms: 'Technetium-99m (1). Gamma passes out of the body to the detector and is the least ionising, so it causes less damage (1). Half-life of 6 h is long enough to do the scan but short enough that the activity in the patient falls quickly (1).' },
  { t: 'Calculate the fraction of technetium-99m remaining 24 hours after the injection.', m: 2, s: 'A(ii)', b: '5-6', ms: '24 ÷ 6 = 4 half-lives (1). (½)⁴ = 1/16 = 6.25% (1).' }] });

Q({ id: 'NUC-B01', tp: 'nuc', cr: 'B', df: 'Medium', gr: 10, ty: 'Structured',
  st: ctx('It is not safe to experiment with real radioactive sources in school, so radioactive decay can be <b>modelled with dice</b>. Each die is a nucleus. All the dice are thrown together; any die showing a six has “decayed” and is removed. The rest are thrown again.'), p: [
  { t: 'State a research question for this model.', m: 2, s: 'B(i)', b: '3-4', ms: 'e.g. “How does the number of undecayed dice change with the number of throws?” with both variables (1), testable (1).' },
  { t: 'Formulate a hypothesis and explain it by linking the model to real radioactive decay.', m: 3, s: 'B(ii)', b: '5-6', ms: 'About one sixth of the dice will be removed each throw, so the number falls by the same fraction each time (exponential decay) (1). Each die has the same random chance of decaying, as each nucleus does (1); you cannot predict which die decays, only how many on average, as with half-life (1).' },
  { t: 'Explain how you would carry out the model to get reliable results, and state one limitation of the model.', m: 4, s: 'B(iv)', b: '5-6', ms: 'Start with a large number, e.g. 100 dice (1); record the number remaining after each throw until few are left (1); repeat several times or combine class results and take means (1). Limitation, e.g. real samples have billions of nuclei / the probability for real nuclei is much smaller / dice must be removed by hand (1).' }] });

Q({ id: 'NUC-C01', tp: 'nuc', cr: 'C', df: 'Medium', gr: 10, ty: 'Structured',
  st: 'Class results from the dice model (means of 5 groups):' + tbl(['Throw number', '0', '1', '2', '3', '4', '5', '6'], [['Dice remaining', '100', '84', '70', '58', '49', '41', '34']]), p: [
  { t: 'Plot a graph of dice remaining against throw number and draw a smooth curve.', m: 4, s: 'C(i)', b: '5-6', img: blank('Throw number', 'Dice remaining'), ms: 'Labels (1); scales (1); points (1); smooth curve (1).' },
  { t: 'Use your graph to find the “half-life” of the dice in throws.', m: 2, s: 'C(ii)', b: '5-6', ms: 'Read the throw number where 50 dice remain (1): about 3.8–4 throws (1).' },
  { t: 'Evaluate the hypothesis “the number of dice falls by the same amount after every throw”.', m: 3, s: 'C(iii)', b: '7-8', ms: 'Not supported (1). The decrease gets smaller: 16 dice in the first throw but only 7 in the last (1). The same fraction (about 1/6) is lost each time, which gives a curve, not a straight line (1).' },
  { t: 'Suggest how the reliability of the results could be improved.', m: 2, s: 'C(v)', b: '5-6', ms: 'Use more dice / more groups / more repeats (1); random effects average out, giving a smoother curve (1).' }] });

Q({ id: 'NUC-D01', tp: 'nuc', cr: 'D', df: 'Hard', gr: 10, ty: 'Extended',
  st: ctx('A country plans to close a coal power station that produces <b>8 TWh</b> (8 × 10⁹ kWh) of electricity a year and replace it with a <b>nuclear power station</b>.') +
    tbl(['Energy resource', 'Lifecycle emissions / g CO₂e per kWh'], [['Coal', '820'], ['Nuclear', '12']]) + src('IPCC (2014) Fifth Assessment Report, Working Group III, Annex III'), p: [
  { t: 'Explain how a nuclear power station produces electricity.', m: 3, s: 'D(i)', b: '5-6', ms: 'Uranium nuclei split (fission) when they absorb neutrons, releasing energy and more neutrons in a chain reaction (1). The energy heats water to make steam (1), which turns a turbine connected to a generator (1).' },
  { t: 'Calculate the mass of CO₂ saved each year, in tonnes.', m: 2, s: 'D(i)', b: '5-6', ms: '(820 − 12) × 8 × 10⁹ g = 6.5 × 10¹² g (1) = 6.5 × 10⁶ tonnes (6.5 million tonnes) (1).' },
  { t: 'Discuss and evaluate the plan. Consider environmental, economic, social and ethical implications and give a justified conclusion.', m: 6, s: 'D(ii)', b: '7-8', ms: '5–6: uses the data; very low emissions and reliable output (environmental); high building cost and long build time (economic); radioactive waste lasting thousands of years — responsibility to future generations (ethical); risk of accidents and public fear; jobs for coal workers lost or retrained (social); conclusion justified. 3–4: partial. 1–2: simple.' },
  { t: 'Cite the source of the emissions data in a consistent format.', m: 1, s: 'D(iv)', b: '3-4', ms: 'e.g. IPCC (2014) AR5 WGIII Annex III.' }] });
/* ============================== BUILD & EXPORT ============================== */
var TOPICS = [
  { id: 'mot', name: 'Motion', ic: '🏃' }, { id: 'frc', name: 'Forces', ic: '🏋️' }, { id: 'nrg', name: 'Energy', ic: '⚡' },
  { id: 'wav', name: 'Waves & sound', ic: '🌊' }, { id: 'lgt', name: 'Light', ic: '🔦' }, { id: 'ele', name: 'Electricity', ic: '🔌' },
  { id: 'mag', name: 'Magnetism & EM', ic: '🧲' }, { id: 'thm', name: 'Thermal physics', ic: '🔥' }, { id: 'nuc', name: 'Atomic & nuclear', ic: '☢️' }
];
var CRIT = {
  A: { name: 'Knowing and understanding', c: '#3b82f6', soft: '#dbeafe' },
  B: { name: 'Inquiring and designing', c: '#f59e0b', soft: '#fef3c7' },
  C: { name: 'Processing and evaluating', c: '#10b981', soft: '#d1fae5' },
  D: { name: 'Reflecting on the impacts of science', c: '#f97316', soft: '#ffedd5' }
};
var STRANDS = {
  'A(i)': 'explain scientific knowledge', 'A(ii)': 'apply scientific knowledge and understanding to solve problems in familiar and unfamiliar situations', 'A(iii)': 'analyse and evaluate information to make scientifically supported judgements',
  'B(i)': 'explain a problem or question to be tested', 'B(ii)': 'formulate a testable hypothesis and explain it using scientific reasoning', 'B(iii)': 'explain how to manipulate the variables and how data will be collected', 'B(iv)': 'design scientific investigations',
  'C(i)': 'present collected and transformed data', 'C(ii)': 'interpret data and explain results using scientific reasoning', 'C(iii)': 'evaluate the validity of a hypothesis', 'C(iv)': 'evaluate the validity of the method', 'C(v)': 'explain improvements or extensions to the method',
  'D(i)': 'explain how science is applied to address a problem or issue', 'D(ii)': 'discuss and evaluate the implications of using science', 'D(iii)': 'apply scientific language effectively', 'D(iv)': 'document the work of others and sources of information'
};
var CMDS = ['state', 'name', 'identify', 'define', 'describe', 'outline', 'explain', 'calculate', 'determine', 'plot', 'draw', 'use', 'predict', 'suggest', 'analyse', 'evaluate', 'discuss', 'design', 'formulate', 'write', 'choose', 'cite', 'justify', 'interpret', 'which', 'what', 'how'];
var topicName = {}; TOPICS.forEach(function (t) { topicName[t.id] = t.name; });

function plain(h) { return String(h || '').replace(/<svg[\s\S]*?<\/svg>/g, ' [diagram] ').replace(/<table[\s\S]*?<\/table>/g, ' [table] ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
function cmdOf(t) { var w = plain(t).split(' ')[0].toLowerCase().replace(/[^a-z]/g, ''); return CMDS.indexOf(w) > -1 ? w : ''; }

var GROUPS = G.map(function (g) {
  var marks = 0, maxL = 0, minL = 9, bands = {}, strands = {}, hasImg = /<svg/.test(g.st || '');
  g.p.forEach(function (p) { marks += p.m; var b = p.b.split('-'); maxL = Math.max(maxL, +b[1]); minL = Math.min(minL, +b[0]); bands[p.b] = 1; strands[p.s] = 1; if (/<svg/.test(p.t) || p.img) hasImg = true; });
  return { id: 'mb-' + g.id, code: g.id, topic: g.tp, topicName: topicName[g.tp], criterion: g.cr, difficulty: g.df, grade: g.gr, type: g.ty, stem: g.st || '', parts: g.p,
    marks: marks, maxLevel: maxL, minLevel: minL, bands: Object.keys(bands).sort(), strands: Object.keys(strands).sort(), hasImage: hasImg, preview: plain(g.st ? g.st + ' ' + g.p[0].t : g.p[0].t).slice(0, 160) };
});

/* Firestore documents in the same shape the rest of the site already uses (one doc per part) */
function docsFor(group) {
  var many = group.parts.length > 1;
  return group.parts.map(function (p, i) {
    var L = 'abcdefghij'[i], d = {
      id: group.id + (many ? '-' + L : ''), questionGroup: group.id, qNum: group.code + '-' + L,
      stem: group.stem, text: (many ? '(' + L + ') ' : '') + p.t, marks: p.m,
      criterion: group.criterion, strand: p.s, band: p.b, maxLevel: +p.b.split('-')[1], groupMaxLevel: group.maxLevel,
      difficulty: group.difficulty, grade: group.grade, type: group.type,
      topic: group.topicName, topicId: group.topic, commandTerm: cmdOf(p.t),
      markScheme: p.ms || '', source: group.source || 'myp-bank-v1'
    };
    if (p.o) { d.options = p.o.slice(); d.correct = p.c; }
    if (p.img) d.image = p.img;
    return d;
  });
}

window.MYP_BANK = { version: '1.0', topics: TOPICS, criteria: CRIT, strands: STRANDS, groups: GROUPS, docsFor: docsFor, plain: plain, blank: blank, drawBox: drawBox };
})();
