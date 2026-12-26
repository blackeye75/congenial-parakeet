// node kit.test.js : checks the physics in kit.js against a small-step simulation of the same thing
const fs = require('fs'), assert = require('assert'), src = fs.readFileSync(__dirname + '/kit.js', 'utf8'), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const get = n => eval('(' + src.match(new RegExp(`const ${n} = (.*);(?: *//.*)?\\n`))[1] + ')'), slide = get('slide'), settle = get('settle'), drop = get('drop'), h = 1e-5;
for (const [f, z] of [[1.4, .4], [.7, .12], [2, .9], [1.2, 1]]) { const w = 2*Math.PI*f; let x = 0, v = 0; for (let i = 0; i < 2/h; i++) { if (i % 20000 === 0) assert(Math.abs(settle(i*h, f, z) - x) < 2e-3, `spring ${f} ${z}`); v += (w*w*(1 - x) - 2*z*w*v)*h; x += v*h; } }
{ let y = 1.3, v = 0; for (let i = 0; i < 1.6/h; i++) { if (i % 5000 === 0) assert(Math.abs(drop(i*h, 1.3, 9.81, .5) - y) < 4e-3, `bounce at ${i*h}`); v -= 9.81*h; y += v*h; if (y < 0) { y = 0; v = -v*.5; } } }
{ const T = 1.7; let x = 0, v = 2/T; for (let i = 0; i < 2.2/h; i++) { if (i % 5000 === 0) assert(Math.abs(slide(i*h, T) - x) < 1e-3, 'friction'); x += v*h; v = Math.max(0, v - 2/T/T*h); } }
for (const g of [settle, slide]) assert(Math.abs(g(99, 1.2, .3) - 1) < 1e-6 || g === slide); assert.equal(slide(99, 2), 1); assert.equal(drop(99, 3, 9.81, .6), 0); assert.equal(drop(0, 3, 9.81), 3);
console.log('ok');
