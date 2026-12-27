// node motion.test.js : checks the arithmetic in motion.js
const fs = require('fs'),
  assert = require('assert'),
  src = fs.readFileSync(__dirname + '/motion.js', 'utf8');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  M = eval('(' + src.match(/const M = (\{[\s\S]*?\n\});/)[1] + ')');
for (const vh of [500, 720, 1400])
  for (const h of [200, 720, 2600])
    for (const a of [0.05, 0.12, 0.3]) {
      let last = 1;
      for (let y = -3000; y < 6000; y += 13) {
        const c = M.cross(y, 2000, h, vh),
          s = M.par(c, a, h);
        assert(-a * h + s <= 1e-9 && -a * h + s + h * (1 + 2 * a) >= h - 1e-9, 'picture edge shows');
        assert(c <= last && last - c <= (13 * 2) / (vh + h) + 1e-9, 'not steady');
        last = c;
      }
    }
assert.equal(M.pin(1000, 1000, 3000, 800), 0);
assert.equal(M.pin(3200, 1000, 3000, 800), 1);
assert.equal(M.pin(5, 0, 300, 800), 1);
assert.equal(M.flow(200, 840, 800), 0);
assert(M.flow(840, 840, 800) > 0.94 && M.flow(840, 840, 800) < 0.97);
assert.equal(M.flow(1040, 840, 800), 1);
assert.equal(M.flow(0, 0, 800), 0);
assert.equal(M.flow(800, 0, 800), 1);
assert.equal(M.turn(0, 0, 9, 3), 0);
assert.equal(M.turn(1, 8, 9, 3), 1);
assert(M.turn(0.5, 0, 9, 3) === 1 && M.turn(0.2, 8, 9, 3) === 0);
for (const [w, h, iw, ih] of [
  [1440, 800, 1000, 1000],
  [400, 800, 1600, 900],
]) {
  const [x, y] = M.cover(w, h, iw, ih);
  assert(Math.max(x, y) === 1 && Math.abs(w / h / ((iw * x) / (ih * y)) - 1) < 1e-9, 'stretched');
}
console.log('ok');
