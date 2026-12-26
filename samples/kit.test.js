// node kit.test.js : checks the motion maths in kit.js
const assert = require('assert'), src = require('fs').readFileSync(__dirname + '/kit.js', 'utf8');
const {keys, spring} = new Function('matchMedia', 'document', src + '; return {keys, spring};')(() => ({matches:false}), {});
const near = (a, b, e = 1e-9) => assert(Math.abs(a - b) < e, `${a} is not ${b}`);
const K = [[0, 0], [.2, 0], [.4, 3], [.6, 4], [.6, 5], [.8, 9], [1, 9]], f = p => keys(p, K);
for (const [p, v] of K) if (p !== .6) near(f(p), v);                                     // hits every point
let last = 0; for (let i = 0; i <= 1000; i++) { const v = f(i/1000); assert(v > last - 1e-9 && v < 9 + 1e-9, `${i} ${last} ${v}`); last = v; }   // never turns back, never overshoots
near(f(.1), 0); near(f(.9), 9);                                                         // rests stay at rest
const g = p => keys(p, [[0, 0], [.5, 1], [1, 2]]), slope = p => (g(p + 1e-5) - g(p - 1e-5))/2e-5; assert(slope(.5) > 1.9);   // glides through a point on the way
near(slope(.4999), slope(.5001), .01); assert.deepEqual(keys(.5, [[0, [0, 4]], [1, [2, 0]]]), [1, 2]);
const run = n => { const s = spring(0); let x; for (let i = 0; i < n; i++) x = s(1, 6, .5/n); return x; }; near(run(5), run(500)); assert(run(500) < 1);   // the same at 10 and 1000 frames a second
console.log('ok');
