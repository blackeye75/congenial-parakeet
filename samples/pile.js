// Round things that fall into a box, bounce, roll and come to rest on each other.
// Everything is in box widths and seconds: x from 0 to 1, y up from the floor, angles in radians, anticlockwise.
const pile = ({ g = 4.2, bounce = 0.36, step = 1 / 240 } = {}) => {
  const all = [];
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
    for (let k = 0; k < 10; k++)
      for (let i = 0; i < all.length; i++) {
        const a = all[i];
        for (let j = i + 1; j < all.length; j++) {
          const b = all[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy) || 1e-9,
            gap = d - a.r - b.r;
          if (gap >= 0) continue;
          const nx = dx / d,
            ny = dy / d,
            s = b.r ** 2 / (a.r ** 2 + b.r ** 2);
          a.x += nx * gap * s;
          a.y += ny * gap * s;
          b.x -= nx * gap * (1 - s);
          b.y -= ny * gap * (1 - s);
          if (!k) hits.push([a, b, nx, ny]);
        }
        for (const [nx, ny, gap] of [
          [0, 1, a.y - a.r],
          [1, 0, a.x - a.r],
          [-1, 0, 1 - a.x - a.r],
        ])
          if (gap < 0) {
            a.x -= nx * gap;
            a.y -= ny * gap;
            if (!k) hits.push([null, a, nx, ny]);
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
    // moves everything on by dt; false once it has all come to rest
    run: (dt) => {
      if (quiet > 0.4) return false;
      for (left += Math.min(dt, 0.05); left >= step; left -= step) tick(step);
      return true;
    },
  };
};
if (typeof module !== 'undefined') module.exports = { pile };
