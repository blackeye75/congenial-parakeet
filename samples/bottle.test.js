// node bottle.test.js : the bottle of verglas.html, without a page: how it turns, stands up again, and what its liquid does
const fs = require('fs'),
  assert = require('assert'),
  page = fs.readFileSync(__dirname + '/verglas.html', 'utf8'),
  part = (from, to) => page.slice(page.indexOf(from), page.indexOf(to)),
  code = part('// ---- how a bottle stands', '        W.forEach((s, i) => {\n          under('),
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  lerp = (a, b, k) => a + (b - a) * k,
  damp = (a, b, k, dt) => lerp(b, a, Math.exp(-k * dt)),
  norm = (v) => v.map((x) => x / Math.hypot(...v));
const { mul, spin, arc, axes, settle, slosh, under, HOLLOW, DRAG } = new Function(
    'clamp',
    'lerp',
    'damp',
    'norm',
    'still',
    code + ';return {mul, spin, arc, axes, settle, slosh, under, HOLLOW, DRAG};',
  )(clamp, lerp, damp, norm, false),
  near = (a, b, e = 1e-6) => a.every((x, i) => Math.abs(x - b[i]) < e),
  dt = 1 / 60;
// turning: there and back, and a quarter turn to the left brings what was right to the top
assert(near(arc(spin(0.7, -1.1, 0.4)), [0.7, -1.1, 0.4]));
assert(near(mul(spin(0.7, -1.1, 0.4), spin(-0.7, 1.1, -0.4)), [0, 0, 0, 1]));
assert(near(axes(spin(0, 0, Math.PI / 2))[0], [0, 1, 0]));
// let go in any position, it stands again after four seconds, and has swung past the middle on the way
for (const from of [
  [0, 0, 1.2],
  [2.6, 0, 0],
  [0, 0, Math.PI],
  [-1, 2, 0.6],
]) {
  let q = spin(...from),
    v = [0, 0, 0],
    past = 0;
  const a = axes(q)[1];
  for (let t = 0; t < 4; t += dt) {
    [q, v] = settle(q, v, dt);
    const b = axes(q)[1];
    past = Math.min(past, b[0] * a[0] + b[2] * a[2]);
  }
  assert(axes(q)[1][1] > 0.999, `stands ${axes(q)[1]}`);
  assert(past < 0 || Math.abs(from[2]) > 3, 'swings');
}
// whirled round, it gets as far as its speed divided by DRAG: once round, for a new scent
{
  let q = spin(0, 0, 0),
    v = [0, 2 * Math.PI * DRAG, 0],
    way = 0;
  for (let t = 0; t < 8; t += dt) {
    way += v[1] * dt;
    [q, v] = settle(q, v, dt);
  }
  assert(Math.abs(way / 2 / Math.PI - 1) < 0.02 && axes(q)[2][2] > 0.99, `turned ${way}`);
}
// there's always as much liquid in it, however it's turned
for (let i = 0; i < 3; i++)
  for (const n of [
    [0, 1, 0],
    [1, 0, 0],
    [0.3, -0.8, 0.5],
  ].map(norm)) {
    const [h] = under(i, n, [0.6]),
      p = HOLLOW[i];
    let below = 0;
    for (let k = 0; k < p.length; k += 3) below += p[k] * n[0] + p[k + 1] * n[1] + p[k + 2] * n[2] < h;
    assert(Math.abs(below / 1200 - 0.6) < 0.002, `bottle ${i}: ${below / 1200}`);
  }
// the liquid is level in a bottle at rest, leans when the bottle jerks, and is level and in its layers again five seconds later
{
  const does = slosh();
  let a = 0,
    lean = 0,
    mixed = 1,
    r = does(spin(0, 0, 0), dt, true);
  assert(near(r.n, [0, 1, 0]) && r.sep === 1);
  for (let t = 0; t < 6; t += dt) {
    if (t < 1) a = 1.2 * Math.sin(t * 14); // shaken by hand
    r = does(spin(0, 0, a), dt, true);
    lean = Math.max(lean, Math.abs(r.n[0]));
    mixed = Math.min(mixed, r.sep);
  }
  assert(lean > 0.15 && lean < 0.6 && mixed < 0.2, `leans ${lean}, mixed ${mixed}`);
  assert(Math.abs(r.n[0]) < 0.02 && r.sep === 1, `level again ${r.n}, parted ${r.sep}`);
}
console.log('ok');
