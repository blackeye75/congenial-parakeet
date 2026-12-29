// node kit.test.js : checks the physics in kit.js against a small-step simulation of the same thing
const fs = require('fs'),
  assert = require('assert'),
  src = fs.readFileSync(__dirname + '/kit.js', 'utf8'),
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const get = (n) =>
    eval('(' + src.match(new RegExp(`\\nconst ${n} = ([\\s\\S]*?);(?: *//.*)?\\n+(?=[^\\s}])`))[1] + ')'),
  slide = get('slide'),
  settle = get('settle'),
  drop = get('drop'),
  h = 1e-5,
  still = false,
  innerHeight = 800,
  spring = get('spring'),
  smooth = get('smooth'),
  glide = get('glide');
for (const [f, z] of [
  [1.4, 0.4],
  [0.7, 0.12],
  [2, 0.9],
  [1.2, 1],
]) {
  const w = 2 * Math.PI * f;
  let x = 0,
    v = 0;
  for (let i = 0; i < 2 / h; i++) {
    if (i % 20000 === 0) assert(Math.abs(settle(i * h, f, z) - x) < 2e-3, `spring ${f} ${z}`);
    v += (w * w * (1 - x) - 2 * z * w * v) * h;
    x += v * h;
  }
}
{
  let y = 1.3,
    v = 0;
  for (let i = 0; i < 1.6 / h; i++) {
    if (i % 5000 === 0) assert(Math.abs(drop(i * h, 1.3, 9.81, 0.5) - y) < 4e-3, `bounce at ${i * h}`);
    v -= 9.81 * h;
    y += v * h;
    if (y < 0) {
      y = 0;
      v = -v * 0.5;
    }
  }
}
{
  const T = 1.7;
  let x = 0,
    v = 2 / T;
  for (let i = 0; i < 2.2 / h; i++) {
    if (i % 5000 === 0) assert(Math.abs(slide(i * h, T) - x) < 1e-3, 'friction');
    x += v * h;
    v = Math.max(0, v - (2 / T / T) * h);
  }
}
for (const g of [settle, slide]) assert(Math.abs(g(99, 1.2, 0.3) - 1) < 1e-6 || g === slide);
assert.equal(slide(99, 2), 1);
assert.equal(drop(99, 3, 9.81, 0.6), 0);
assert.equal(drop(0, 3, 9.81), 3);
// following the scroll: 1200px of wheel clicks slowly, then the same in one flick, on an 800px screen
{
  const dt = 1 / 60;
  const run = (path, T) => {
    const f = glide(0),
      v = [],
      x = [];
    for (let t = 0; t < T; t += dt) {
      x.push(f(path(t), 7, dt));
      v.push(f.v);
    }
    return { x, v };
  };
  const clicks = (t) => 100 * Math.floor(clamp(t, 0, 4) / 0.25),
    speeds = (f) => {
      const v = [];
      let was = 0;
      for (let t = 0; t < 4; t += dt) {
        const x = f(t);
        v.push(x - was);
        was = x;
      }
      return v.slice(60, 230);
    },
    dip = (v) => Math.min(...v) / Math.max(...v);
  const s = spring(0),
    page = spring(0),
    g = glide(0),
    before = dip(speeds((t) => s(clicks(t), 7, dt))),
    after = dip(speeds((t) => g(page(clicks(t), 5.5, dt), 7, dt)));
  assert(after > 0.5 && after > 3 * before, `slow clicks run together ${before} ${after}`);
  const flick = run((t) => 4000 * clamp(t / 0.3), 5),
    top = Math.max(...flick.v);
  assert(top < 9, `flick ${top}`);
  assert(Math.abs(flick.x.at(-1) - 4000) < 1, 'arrives');
  assert(
    flick.x.every((x) => x <= 4000.01),
    'never past',
  );
  const j = flick.v.slice(1).map((v, i) => Math.abs(v - flick.v[i]));
  assert(Math.max(...j) < 1.6, `speed never jumps ${Math.max(...j)}`);
  const at = flick.x.findIndex((x) => x > 3990) * dt;
  assert(at < 2.4, `there in ${at}`);
  console.log('scroll', before.toFixed(2), after.toFixed(2), 'flick', top.toFixed(1), 'screens/s', at.toFixed(2) + 's');
}
// how fine a scene is drawn: a fast computer keeps all its dots, one that the dots hold up gets fewer until its frames come in time, and where something else is slow it doesn't get blurred for nothing
{
  const crisp = get('crisp'),
    ends = (ms) => {
      const f = crisp(1.5);
      let d = 1.5;
      for (let i = 0, t = 0; i < 600; i++) d = f((t += ms(d) / 1000));
      return d;
    };
  assert.equal(
    ends(() => 8),
    1.5,
    'fast',
  );
  const d = ends((d) => Math.max(8, 30 * (d / 1.5) ** 2));
  assert(d < 1.3 && 30 * (d / 1.5) ** 2 < 21.5, `held up by its dots ${d}`);
  assert.equal(ends((d) => Math.max(8, 200 * d * d)) <= 0.75, true, 'never above what it can do');
  assert(Math.abs(ends(() => 40) - 1.5) < 1e-9, 'slow for another reason');
}
// taking hold of a thing: it follows the hand, and gets the speed the hand had when it let go, but none if it had stopped
{
  const grab = get('grab'),
    on = {},
    list = () => ({ set: new Set(), add: (n) => box.add(n), remove: () => {} }),
    box = new Set(),
    el = {
      addEventListener: (n, f) => (on[n] = f),
      getBoundingClientRect: () => ({ left: 100, top: 50 }),
      setPointerCapture: () => {},
      classList: list(),
      parentNode: { classList: list() },
      clientWidth: 400,
      clientHeight: 300,
    },
    e = (timeStamp, clientX, clientY) => ({ timeStamp, clientX, clientY, preventDefault: () => {} });
  let went = [0, 0],
    v;
  grab(el, { move: (x, y) => (went = [went[0] + x, went[1] + y]), drop: (...a) => (v = a) });
  on.pointermove(e(0, 5, 5));
  assert.deepEqual(went, [0, 0], 'only passing over it');
  on.pointerdown(e(0, 200, 100));
  for (let i = 1; i <= 20; i++) on.pointermove(e(i * 10, 200 + 5 * i, 100 - 2 * i));
  on.pointerup(e(205, 300, 60));
  assert.deepEqual(went, [100, -40]);
  assert(Math.abs(v[0] - 500) < 1 && Math.abs(v[1] + 200) < 1, `let go at ${v}`);
  on.pointerdown(e(1000, 0, 0));
  on.pointermove(e(1010, 90, 0));
  on.pointerup(e(1400, 90, 0));
  assert.deepEqual(v, [0, 0], 'it had stopped before');
  on.keydown({ key: 'ArrowRight', preventDefault: () => {} });
  assert.equal(went[0], 226, 'by key');
}
console.log('ok');
