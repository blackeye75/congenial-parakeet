// Round things that fall into a box, bounce, roll and come to rest on each other.
// Everything is in box widths and seconds: x from 0 to 1, y up from the floor, angles in radians, anticlockwise.
// Give it lines ([x1, y1, x2, y2], and you may add or take some later) and they are the world instead of the box.
const pile = ({ g = 4.2, bounce = 0.36, step = 1 / 240, lines } = {}) => {
  const all = [];
  // what a ball could touch: which way it pushes, and how much room is left
  const edges = (a) => {
    if (!lines)
      return [
        [0, 1, a.y - a.r],
        [1, 0, a.x - a.r],
        [-1, 0, 1 - a.x - a.r],
      ];
    const near = [];
    for (const [x, y, X, Y] of lines) {
      if (a.x + a.r < Math.min(x, X) || a.x - a.r > Math.max(x, X)) continue;
      if (a.y + a.r < Math.min(y, Y) || a.y - a.r > Math.max(y, Y)) continue;
      const ex = X - x,
        ey = Y - y,
        k = Math.max(0, Math.min(1, ((a.x - x) * ex + (a.y - y) * ey) / (ex * ex + ey * ey))),
        dx = a.x - x - ex * k,
        dy = a.y - y - ey * k,
        d = Math.hypot(dx, dy) || 1e-9;
      near.push([dx / d, dy / d, d - a.r]);
    }
    return near;
  };
  let left = 0,
    quiet = 0;
  const tick = (h) => {
    const hits = [];
    for (const a of all) {
      a.vy -= g * h;
      a.ux = a.vx;
      a.uy = a.vy;
      a.ox = a.x;
      a.oy = a.y;
      a.x += a.vx * h;
      a.y += a.vy * h;
    }
    // push overlapping things apart, the lighter one further, until nothing overlaps
    for (let k = 0, more = true; more && k < 10; k++) {
      more = false;
      for (let i = 0; i < all.length; i++) {
        const a = all[i];
        for (let j = i + 1; j < all.length; j++) {
          const b = all[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy) || 1e-9,
            gap = d - a.r - b.r;
          if (gap >= 0) continue;
          more = true;
          const nx = dx / d,
            ny = dy / d,
            s = b.r ** 2 / (a.r ** 2 + b.r ** 2);
          a.x += nx * gap * s;
          a.y += ny * gap * s;
          b.x -= nx * gap * (1 - s);
          b.y -= ny * gap * (1 - s);
          if (!k) hits.push([a, b, nx, ny]);
        }
        for (const [nx, ny, gap] of edges(a))
          if (gap < 0) {
            more = true;
            a.x -= nx * gap;
            a.y -= ny * gap;
            if (!k) hits.push([null, a, nx, ny]);
          }
      }
    }
    for (const a of all) {
      a.vx = (a.x - a.ox) / h;
      a.vy = (a.y - a.oy) / h;
    }
    for (const [a, b, nx, ny] of hits) {
      const wa = a ? 1 / a.r ** 2 : 0,
        wb = 1 / b.r ** 2,
        z = a || { vx: 0, vy: 0, ux: 0, uy: 0, w: 0, r: 0 };
      // along the line between them: what came in fast goes back slower
      const came = (b.ux - z.ux) * nx + (b.uy - z.uy) * ny,
        now = (b.vx - z.vx) * nx + (b.vy - z.vy) * ny,
        back = Math.max(0, (came < -0.3 ? -bounce * came : 0) - now) / (wa + wb);
      b.vx += nx * back * wb;
      b.vy += ny * back * wb;
      if (a) {
        a.vx -= nx * back * wa;
        a.vy -= ny * back * wa;
      }
      // across it: rubbing turns sliding into rolling (a ball weighs 2/5 m r² against turning)
      const slip = (b.vx - z.vx) * -ny + (b.vy - z.vy) * nx - b.w * b.r - z.w * z.r,
        rub = (-slip * 0.2) / (3.5 * (wa + wb));
      b.vx += rub * wb * -ny;
      b.vy += rub * wb * nx;
      b.w -= ((rub * wb * 2.5) / b.r) * (1 + h);
      b.w *= 1 - 1.6 * h;
      if (a) {
        a.vx -= rub * wa * -ny;
        a.vy -= rub * wa * nx;
        a.w -= (rub * wa * 2.5) / a.r;
        a.w *= 1 - 1.6 * h;
      }
    }
    for (const a of all) a.a += a.w * h;
    quiet = all.every((a) => Math.hypot(a.vx, a.vy) + Math.abs(a.w) * a.r < 0.04) ? quiet + h : 0;
  };
  return {
    all,
    add: (o) => {
      const a = { x: 0.5, y: 1.4, vx: 0, vy: 0, a: 0, w: 0, ...o };
      all.push(a);
      quiet = 0;
      return a;
    },
    take: (a) => {
      all.splice(all.indexOf(a), 1);
      quiet = 0;
    },
    // the box itself moves up faster by v, so what lies in it is left behind by as much
    jolt: (v) => {
      for (const [i, a] of all.entries()) {
        a.vy -= v * (0.8 + 0.2 * Math.sin(i * 2.4));
        a.w += v * Math.sin(i * 1.7) * 2;
      }
      quiet = 0;
    },
    // moves everything on by dt; false once it has all come to rest
    run: (dt) => {
      if (quiet > 0.4) return false;
      for (left += Math.min(dt, 0.05); left >= step; left -= step) tick(step);
      return true;
    },
  };
};
// ---- Three slopes, one under the other, and a crate at the end. Fruit rolls down the first to a gate, falls onto the second and rolls back, and then down the third into the crate. The last one stays behind at the second gate.
// Everything in pixels: W is the width of the page, P how far one slope is under the other, U a box width. It's played through once, and gives back every sixtieth of a second of it (x, y, turn for each fruit) and the moments when all lies still
const downhill = (W, P, U, R) => {
  const u = (v) => v / U,
    drop = W * 0.085, // what a slope goes down over 0.8 of the width
    y3 = 2 * P,
    crate = { w: Math.min(1.06 * U, W * 0.53), h: 0.34 * U, r: Math.max(16, W * 0.032) };
  crate.x = W - crate.r - crate.w;
  crate.y = y3 + (drop * crate.x) / (0.8 * W) + 0.1 * U;
  const flat = (x, y, X, Y) => [u(x), -u(y), u(X), -u(Y)],
    slopes = [
      [-3 * U, (-3 * U * drop) / (0.8 * W), 0.8 * W, drop],
      [W, P, 0.2 * W, P + drop],
      [0, y3, crate.x, crate.y - 0.1 * U],
    ],
    gates = [
      [0.8 * W, drop, 0.8 * W, drop - 0.3 * U],
      [0.2 * W, P + drop, 0.2 * W, P + drop - 0.3 * U],
    ],
    lines = [
      ...slopes,
      [W, -P, W, P], // the edges of the page are walls
      [0, 0.05 * U, 0, y3],
      [crate.x, crate.y, crate.x, crate.y + crate.h],
      [crate.x, crate.y + crate.h, crate.x + crate.w, crate.y + crate.h],
      [crate.x + crate.w, crate.y + crate.h, crate.x + crate.w, crate.y - U],
      ...gates,
    ].map((l) => flat(...l)),
    p = pile({ g: 9 * Math.max(1, W / U / 2.6), bounce: 0.32, step: 1 / 160, lines }), // on a wide page they'd be long on their way, so it pulls harder there
    all = R.map((r, i) => {
      const x = -0.2 * U - i * 0.36 * U;
      return p.add({ r, x: u(x), y: -u((x * drop) / (0.8 * W)) + r * 1.01 });
    }),
    film = [],
    calm = [];
  let stay = null;
  for (let k = 0; k < 3; k++) {
    if (k) {
      lines.splice(lines.length - 3 + k, 1); // this gate opens
      p.jolt(0);
      if (k === 2) {
        // the last in the queue is held back
        const q = all.toSorted((a, b) => b.x - a.x);
        stay = { i: all.indexOf(q[0]), x: (q[0].x + q[1].x) / 2 };
        const y = -u(P + drop) + ((stay.x - 0.2 * u(W)) * u(drop)) / u(0.8 * W);
        lines.push([stay.x, y, stay.x, y + 0.13]);
        stay = { i: stay.i, x: stay.x * U, y: -y * U };
      }
    }
    for (let n = 0, more = true; more && n < 840; n++) {
      more = p.run(1 / 60);
      film.push(...all.flatMap((a) => [a.x * U, -a.y * U, -a.a]));
    }
    calm.push(film.length / (3 * all.length) - 1);
  }
  return { film, calm, slopes, gates, crate, stay };
};
if (typeof module !== 'undefined') module.exports = { pile, downhill };
