// node pile.test.js : the fruit box, without a page
const assert = require('assert'),
  { pile, downhill } = require('./pile.js');
// one ball from height 1: bounces to about bounce² of the way back, then lies still on the floor
{
  const p = pile({ bounce: 0.4 }),
    a = p.add({ r: 0.1, y: 1.1 });
  let hit = false,
    top = 0,
    n = 0;
  while (p.run(1 / 60) && ++n < 900) {
    if (a.y < 0.13) hit = true;
    if (hit && a.vy > 0) top = Math.max(top, a.y - 0.1);
  }
  assert(top > 0.09 && top < 0.2, `bounced to ${top}`);
  assert(Math.abs(a.y - 0.1) < 0.002);
}
// twelve fruits let go one after the other: all inside, none in another, and at rest
{
  const p = pile(),
    R = [0.1, 0.1, 0.075, 0.07, 0.055, 0.066, 0.08, 0.115, 0.115, 0.1, 0.075, 0.08];
  for (const [i, r] of R.entries()) {
    p.add({ r, x: 0.2 + ((i * 37) % 60) / 100, y: 1.3, w: ((i % 5) - 2) * 2 });
    for (let k = 0; k < 9; k++) p.run(1 / 60);
  }
  let n = 0;
  while (p.run(1 / 60)) assert(++n < 1200, 'never comes to rest');
  for (const a of p.all) {
    assert(a.x > a.r - 0.003 && a.x < 1 - a.r + 0.003 && a.y > a.r - 0.003, 'left the box');
    for (const b of p.all) if (a !== b) assert(Math.hypot(a.x - b.x, a.y - b.y) > (a.r + b.r) * 0.97, 'inside another');
  }
  assert(Math.max(...p.all.map((a) => a.y + a.r)) < 0.75, 'piled too high');
  console.log('at rest after', (n / 60).toFixed(1), 's, height', Math.max(...p.all.map((a) => a.y + a.r)).toFixed(2));
}
// seven fruits down three slopes, on a narrow phone, a wide one, a laptop and a big screen: six land in the crate, one is held back, and nothing falls through a slope on the way
for (const [W, P] of [
  [360, 360],
  [780, 360],
  [1521, 430],
  [2560, 520],
]) {
  const U = Math.min(470, Math.max(200, W * 0.55)),
    R = [0.105, 0.08, 0.115, 0.075, 0.062, 0.078, 0.09],
    d = downhill(W, P, U, R),
    N = R.length * 3,
    at = (f, i) => d.film.slice(f * N + i * 3, f * N + i * 3 + 2),
    end = d.film.length / N - 1;
  assert.deepStrictEqual([d.calm.length, d.calm[2]], [3, end]);
  const c = d.crate,
    home = R.map((_, i) => at(end, i)).filter(
      ([x, y]) => x > c.x && x < c.x + c.w && y > c.y - 0.5 * U && y < c.y + c.h,
    );
  assert.equal(home.length, 6, `${home.length} in the crate at ${W}`);
  assert(Math.abs(at(end, d.stay.i)[1] - P) < 0.5 * P, 'the one that stays is on the second slope');
  for (let f = 0; f <= end; f += 7)
    for (let i = 0; i < R.length; i++) {
      const [x, y] = at(f, i);
      assert(y < c.y + c.h + 2 && x < W, `fell through at ${W}, picture ${f}`);
    }
}
console.log('ok');
