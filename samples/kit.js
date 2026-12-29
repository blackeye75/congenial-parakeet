// Small helpers shared by the sample sites: maths, colour, WebGL2 set-up and a frame loop. No library.
const $ = (q, el = document) => el.querySelector(q),
  $$ = (q, el = document) => [...el.querySelectorAll(q)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  lerp = (a, b, t) => a + (b - a) * t,
  mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)); // the same easing at any frame rate
// follows a target like a critically damped spring, solved exactly: speed never jumps, no overshoot, the same at any frame rate. k as in damp
const spring = (x) => {
  let v = 0;
  return (to, k, dt) => {
    const w = 2 * k,
      d = x - to,
      c = v + w * d,
      e = Math.exp(-w * dt);
    v = (v - w * c * dt) * e;
    return (x = to + (d + c * dt) * e);
  };
};
// follows the scroll like something with weight. Softly, so small steps run together, and at up to 2.2 screens a second, or the distance left in .45 s if that's more, so a flick plays the scene fast instead of skipping it, and it always glides to a stop.
// el: the pinned section whose 0..1 is followed; without one, x is in pixels. f.v is the speed in screens a second
const glide = (x, el) => {
  const s = spring(x);
  let g = x,
    at = x;
  const f = (to, k, dt) => {
    if (still) return to;
    const per = el ? Math.max(0.5, el.offsetHeight / innerHeight - 1) : 1 / innerHeight,
      d = to - g,
      most = Math.max(2.2 / per, Math.abs(d) / 0.45) * dt;
    g += clamp(d, -most, most);
    const was = at;
    at = s(g, k * 0.75, dt);
    if (dt > 0) f.v = ((at - was) * per) / dt;
    return at;
  };
  f.v = 0;
  return f;
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// how far the page has moved through a tall section with a sticky child: 0 when it sticks, 1 when it lets go. tail 1: the last screen of it is spent under the next section sliding over
// data-pace on the section spreads the scroll by how much the picture moves (made by pace.js): the scroll, in thousandths, at which each even step of the story is reached
const paced = (el, s) => {
  if (!el.dataset.pace) return s;
  el.pace ??= [0, ...el.dataset.pace.split(' ').map((v) => v / 1000), 1].map((v, i, a) => [v, i / (a.length - 1)]);
  return keys(s, el.pace);
};
const through = (el, tail = 0) => {
  const r = el.getBoundingClientRect(),
    s = clamp(-r.top / Math.max(1, r.height - (1 + tail) * innerHeight));
  return paced(el, s);
};
// pinned sections that hand over in place (each starts a screen early, on top of the last): marks the one in view, and goes to one when something inside it gets keyboard focus
const handover = (els) => {
  els.forEach((e) =>
    e.addEventListener(
      'focusin',
      () => e.classList.contains('in') || scrollTo({ top: e.offsetTop + 4, behavior: 'instant' }),
    ),
  );
  return () =>
    els.forEach((e, i) =>
      e.classList.toggle(
        'in',
        scrollY >= e.offsetTop - (i ? 1 : 0.15 * innerHeight) &&
          scrollY < e.offsetTop + e.offsetHeight - innerHeight - (i < els.length - 1 ? 1 : -innerHeight),
      ),
    );
};
const vsub = (a, b) => a.map((v, i) => v - b[i]),
  dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const norm = (a) => {
    const l = Math.hypot(...a) || 1;
    return a.map((v) => v / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// a camera on a mount: with the page's speed it swings a little over the top, or under, and takes in a little more
const lean = (eye, look, fov) => {
  const d = Math.hypot(eye[0] - look[0], eye[1] - look[1], eye[2] - look[2]);
  return [[eye[0], eye[1] + rush * d * 0.035, eye[2]], fov * (1 + 0.035 * Math.abs(rush))];
};
// view-projection matrix (column major). shift moves the picture on screen, in half-screens
const camera = (eye, look, fov, asp, near, far, shift = [0, 0], up = [0, 1, 0]) => {
  if (rush) [eye, fov] = lean(eye, look, fov);
  const z = norm(vsub(eye, look)),
    x = norm(cross(up, z)),
    y = cross(z, x),
    f = 1 / Math.tan(fov / 2),
    a = (far + near) / (near - far),
    b = (2 * far * near) / (near - far);
  const V = [
      [...x, -dot(x, eye)],
      [...y, -dot(y, eye)],
      [...z, -dot(z, eye)],
    ],
    row = [
      V[0].map((v, i) => (v * f) / asp - shift[0] * V[2][i]),
      V[1].map((v, i) => v * f - shift[1] * V[2][i]),
      V[2].map((v, i) => v * a + (i === 3 ? b : 0)),
      V[2].map((v) => -v),
    ];
  return new Float32Array([0, 1, 2, 3].flatMap((c) => row.map((r) => r[c])));
};
const project = (m, p) => {
  const q = [0, 1, 2, 3].map((i) => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + m[12 + i]);
  return [((q[0] / q[3] + 1) / 2) * innerWidth, ((1 - q[1] / q[3]) / 2) * innerHeight, q[3]];
};
const glStart = (cv, opt = {}) => {
  const gl = cv.getContext('webgl2', { antialias: true, alpha: false, ...opt });
  if (!gl) return null;
  const build = (vs, fs) => {
    const p = gl.createProgram(),
      both = [
        [gl.VERTEX_SHADER, vs],
        [gl.FRAGMENT_SHADER, fs],
      ].map(([type, src]) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src);
        gl.compileShader(s);
        gl.attachShader(p, s);
        return s;
      });
    gl.linkProgram(p);
    return [p, both];
  };
  const done = ([p, both]) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw Error(both.map((s) => gl.getShaderInfoLog(s)).join('') + gl.getProgramInfoLog(p));
    const loc = {},
      at = (n) => (loc[n] ??= gl.getUniformLocation(p, n));
    return {
      p,
      use: (o) => {
        gl.useProgram(p);
        for (const n in o) {
          const v = o[n];
          if (v.length === 16) gl.uniformMatrix4fv(at(n), false, v);
          else if (v.length) gl[`uniform${v.length}f`](at(n), ...v);
          else gl.uniform1f(at(n), v);
        }
      },
      int: (n, v) => gl.uniform1i(at(n), v),
    };
  };
  const prog = (vs, fs) => done(build(vs, fs));
  // the same for a long shader, which Windows can take seconds to build: the page goes on meanwhile
  const later = async (vs, fs) => {
    const b = build(vs, fs),
      side = gl.getExtension('KHR_parallel_shader_compile');
    while (side && !gl.getProgramParameter(b[0], side.COMPLETION_STATUS_KHR))
      await new Promise((r) => setTimeout(r, 20));
    return done(b);
  };
  // vertex array from [program, name, size, data, divisor]
  const vao = (q, list, index) => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    const bufs = list.map(([n, size, data, div = 0, use = gl.STATIC_DRAW]) => {
      const b = gl.createBuffer(),
        l = gl.getAttribLocation(q.p, n);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, use);
      if (l >= 0) {
        gl.enableVertexAttribArray(l);
        gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
        gl.vertexAttribDivisor(l, div);
      }
      return b;
    });
    if (index) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    }
    gl.bindVertexArray(null);
    return { v, bufs };
  };
  const size = (max = 2, wide = innerWidth, high = innerHeight) => {
    const d = Math.min(devicePixelRatio || 1, max),
      w = Math.round(wide * d),
      h = Math.round(high * d);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    gl.viewport(0, 0, w, h);
    return d;
  };
  const none = gl.createVertexArray(),
    quad = () => {
      gl.bindVertexArray(none);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  return { gl, prog, later, vao, size, quad, none };
};
const QUAD =
  'out vec2 v; void main(){ v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(v*2. - 1., 0., 1.); }'; // one triangle over the whole screen, v = 0..1
const NOISE =
  'float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); } float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + 1.), f.x), f.y); }';
// ---- Weight of the page. The wheel sets where to go and the page follows on the same exact spring, so clicks of the wheel become one movement and the scenes move in the same frame as the page. Touch, keys and the scrollbar stay the browser's own
// rush is how hard the page is moving, -1 (up) to 1 (down): it lags, swings a little past and settles, so what leans on it behaves like a thing on a mount
let rush = 0;
const weight = { to: null, x: 0, v: 0, k: 5.5, was: scrollY, rv: 0, at: 0, slow: 0 };
if (!still) {
  addEventListener(
    'wheel',
    (e) => {
      const w = weight;
      if (
        e.defaultPrevented ||
        e.ctrlKey ||
        e.shiftKey ||
        !e.cancelable ||
        w.slow > 0.034 ||
        !w.at ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
      )
        return;
      for (let n = e.target; n && n !== document.body; n = n.parentElement)
        if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return;
      if (/hidden|clip/.test(getComputedStyle(document.documentElement).overflowY)) return;
      e.preventDefault();
      const d = e.deltaY * (e.deltaMode === 1 ? 100 / 3 : e.deltaMode === 2 ? innerHeight : 1);
      if (w.to === null) {
        w.to = w.x = scrollY;
        w.v = 0;
      }
      w.k = Math.abs(d) < 45 ? 10 : 5.5;
      w.to = clamp(
        w.to + clamp(d, -120, 120),
        Math.max(0, w.x - 1.3 * innerHeight),
        Math.min(document.documentElement.scrollHeight - innerHeight, w.x + 1.3 * innerHeight),
      );
    },
    { passive: false },
  ); // a trackpad's many small steps are already eased, so they're followed closely
  for (const e of ['pointerdown', 'keydown', 'touchstart'])
    addEventListener(e, () => (weight.to = null), { passive: true });
}
const heave = (now, dt) => {
  const w = weight;
  if (w.at === now) return;
  w.at = now;
  w.slow = damp(w.slow, dt, 2, dt);
  if (dt <= 0) return;
  if (w.to !== null) {
    if (Math.abs(scrollY - w.x) > 3) w.to = null;
    else {
      const q = 2 * w.k,
        d = w.x - w.to,
        c = w.v + q * d,
        e = Math.exp(-q * dt);
      w.v = (w.v - q * c * dt) * e;
      w.x = w.to + (d + c * dt) * e;
      const end = Math.abs(w.x - w.to) < 0.3 && Math.abs(w.v) < 4;
      scrollTo({ top: end ? w.to : w.x, behavior: 'instant' });
      if (end) w.to = null;
    }
  }
  const y = scrollY,
    f = Math.tanh((y - w.was) / innerHeight / dt / 2.4),
    W = 9,
    Z = 0.5;
  w.was = y;
  for (let i = 0; i < 4; i++) {
    w.rv += ((W * W * (f - rush) - 2 * Z * W * w.rv) * dt) / 4;
    rush += (w.rv * dt) / 4;
  }
  if (Math.abs(rush) < 2e-4 && Math.abs(w.rv) < 2e-3) rush = w.rv = 0;
};
// something on the page to take hold of: with the mouse in every direction, with a finger as soon as it starts sideways (touch-action: pan-y leaves up and down to the page), and with the left and right keys.
// on.take(x, y): where in the box; on.move(dx, dy, x, y): how far the hand went; on.drop(vx, vy): how fast it let go, in pixels a second, 0 if it had stopped first. The box around it gets the class "used" the first time, for a hint that can go then
const grab = (el, on) => {
  let trail = null;
  const at = (e) => {
      const r = el.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    },
    used = () => el.parentNode.classList.add('used');
  el.tabIndex = 0;
  el.addEventListener('mousedown', (e) => e.preventDefault()); // or it would mark the words it's pulled across
  el.addEventListener('pointerdown', (e) => {
    if (e.button || trail) return;
    el.setPointerCapture(e.pointerId);
    el.classList.add('held');
    trail = [[e.timeStamp, e.clientX, e.clientY]];
    on.take?.(...at(e));
  });
  el.addEventListener('pointermove', (e) => {
    if (!trail) return;
    const [, x, y] = trail.at(-1);
    trail.push([e.timeStamp, e.clientX, e.clientY]);
    while (trail.length > 2 && trail[0][0] < e.timeStamp - 90) trail.shift();
    on.move(e.clientX - x, e.clientY - y, ...at(e));
    used();
  });
  const drop = (e) => {
    if (!trail) return;
    const a = trail[0],
      z = trail.at(-1),
      s = (z[0] - a[0]) / 1000;
    trail = null;
    el.classList.remove('held');
    on.drop(...(s > 0 && e.timeStamp - z[0] < 60 ? [(z[1] - a[1]) / s, (z[2] - a[2]) / s] : [0, 0]));
  };
  for (const e of ['pointerup', 'pointercancel']) el.addEventListener(e, drop);
  el.addEventListener('keydown', (e) => {
    const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!way) return;
    e.preventDefault();
    on.move(way * 36, 0, el.clientWidth / 2, el.clientHeight / 2);
    used();
  });
};
// how many dots a scene draws for each pixel of the page. Fewer while its frames come late, unless that doesn't help: then it isn't the drawing. Ask it once for each frame drawn, with the time in seconds
const crisp = (most = 2, least = 0.75) => {
  let d = most,
    n = -30, // the first frames are always slow
    from = 0,
    last = 0,
    was = 0;
  return (t) => {
    if (was < 0 || still) return d;
    if (t - last > 1) n = Math.min(n, 0); // it was out of sight
    last = t;
    if (n++ <= 0) from = t;
    else if (n > 24) {
      const each = (t - from) / 24;
      n = 0;
      if (was && each > was * 0.93) {
        d /= 0.85;
        was = -1;
      } else if (each > 0.021 && d > least) {
        d *= 0.85;
        was = each;
      } else was = 0;
    }
    return d;
  };
};
// calls draw(seconds, dt) every frame; with reduced motion only when something changed (scroll, size, or poke())
let poke = () => {};
const loop = (draw) => {
  let last = performance.now(),
    queued = false;
  if (still) {
    poke = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          draw(4, 1);
        });
      }
    };
    for (const e of ['scroll', 'resize', 'pointermove', 'click', 'input']) addEventListener(e, poke, { passive: true });
    poke();
    return;
  }
  const f = (now) => {
    requestAnimationFrame(f);
    if (document.hidden) {
      last = now;
      return;
    }
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    heave(now, dt);
    draw(now / 1000, dt);
  };
  requestAnimationFrame(f);
}; // the first frame can carry a time from before last
// true while somebody is busy with the page and for four seconds after. A scene where nothing moves by itself stops drawing when it's false
const awake = (() => {
  let to = performance.now() + 4000;
  for (const e of 'load scroll resize pointermove pointerdown click input keydown visibilitychange'.split(' '))
    addEventListener(e, () => (to = performance.now() + 4000), { passive: true });
  return () => opening.live || performance.now() < to;
})();
// value at p from [[p, value], …]. A monotone cubic (Fritsch and Carlson): it glides through points on the way instead of stopping at each, never overshoots, and two points with the same value make a rest
const keys = (p, k) => {
  let i = k.findIndex((a) => a[0] > p);
  if (i < 0) return k.at(-1)[1];
  if (!i) return k[0][1];
  const one = (c) => {
    const y = (j) => (c < 0 ? k[j][1] : k[j][1][c]),
      gap = (j) => k[j + 1][0] - k[j][0],
      slope = (j) => (gap(j) > 0 ? (y(j + 1) - y(j)) / gap(j) : 0);
    const bend = (j) => {
      if (j <= 0 || j >= k.length - 1) return 0;
      const a = slope(j - 1),
        b = slope(j);
      if (a * b <= 0) return 0;
      const u = 2 * gap(j) + gap(j - 1),
        v = gap(j) + 2 * gap(j - 1);
      return (u + v) / (u / a + v / b);
    };
    const h = gap(i - 1),
      t = (p - k[i - 1][0]) / h,
      q = t * t,
      r = q * t;
    return (
      y(i - 1) * (2 * r - 3 * q + 1) + y(i) * (3 * q - 2 * r) + h * (bend(i - 1) * (r - 2 * q + t) + bend(i) * (r - q))
    );
  };
  return Array.isArray(k[0][1]) ? k[0][1].map((_, c) => one(c)) : one(-1);
};
// how far a section has come up the screen: 0 when its top is at the bottom edge, 1 when it reaches the top
const rise = (el) => clamp(1 - el.getBoundingClientRect().top / innerHeight);
// the scroll story most samples share: eases the scroll, shows each [data-r="from to"] text while p is in its range, looks after the menu, then calls draw(p, t, dt, tall). rest(p) says where nothing moves by itself; also(t, dt) is called on every frame, for the page around the story
const story = (draw, { tour = $('#tour'), end = $('.solid'), k = 6, rest, also } = {}) => {
  const nav = $('nav');
  let was = scrollY;
  const says = $$('[data-r]').map((e) => [e, ...e.dataset.r.split(' ').map(Number)]);
  const follow = glide(through(tour), tour);
  let p;
  loop((t, dt) => {
    p = follow(through(tour), k, dt);
    for (const [e, a, b] of says)
      e.classList.toggle('on', p >= a && p <= b && (Math.abs(follow.v) < 1.5 || e.classList.contains('on')));
    const y = end ? end.getBoundingClientRect().top : 1e9,
      now = scrollY,
      off = y < innerHeight - 2;
    // once the scene lets go, things pass behind the menu: it leaves on the way down, and comes back on solid ground on the way up
    if (nav) {
      nav.classList.toggle('lid', off);
      if (!off) nav.classList.toggle('away', false);
      else if (Math.abs(now - was) > 6) nav.classList.toggle('away', now > was);
    }
    if (Math.abs(now - was) > 6) was = now;
    if (y > 0 && (!rest?.(p) || awake())) draw?.(p, t, dt, innerWidth / innerHeight < 0.9);
    also?.(t, dt);
  });
};
// ---- Openings: what a page does once, by itself, when it's first seen. The motions are solved exactly from the time, so they look the same at any frame rate.
// 0 to 1, slowed by steady friction: the speed falls evenly and it stops dead at T. A thing sliding, or a wheel running down
const slide = (t, T) => 1 - (1 - clamp(t / T)) ** 2;
// 0 to 1 on a spring that starts at rest: f swings a second, z how fast they die away (1: no overshoot)
const settle = (t, f = 1.4, z = 0.4) => {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * f;
  if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t));
};
// height above the floor, t seconds after being let go from h. g in the same unit per second squared; e is the share of its speed it keeps at each bounce
const drop = (t, h, g, e = 0.4) => {
  if (t <= 0) return h;
  let T = Math.sqrt((2 * h) / g),
    v = g * T;
  if (t < T) return h - (g * t * t) / 2;
  for (let i = 0; i < 12 && v > g * 0.01; i++) {
    t -= T;
    v *= e;
    T = (2 * v) / g;
    if (t < T) return v * t - (g * t * t) / 2;
  }
  return 0;
};
// a heading arriving in words, letters or all at once, each part on its own spring. from(k, i) gives the transform of part i, k running from 1 to 0; at is the point it turns about
const enter = (
  el,
  {
    by = 'words',
    from = (k) => `translateY(${k * 70}%)`,
    f = 1.3,
    z = 0.62,
    gap = 0.06,
    at = '',
    delay = 0,
    order = (i) => i,
  } = {},
) => {
  const html = el.innerHTML,
    whole = by === 'all';
  let parts = [el];
  if (!whole) {
    const spot = (n) => {
        const r = document.createRange();
        r.selectNodeContents(n);
        return r.getBoundingClientRect().left;
      },
      texts = [],
      w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) texts.push(w.currentNode);
    parts = [];
    for (const n of texts) {
      const bits = n.data.split(/(\s+)/).filter(Boolean),
        f = document.createDocumentFragment();
      let at = 0;
      for (const b of bits) {
        if (!b.trim()) {
          f.append(b);
          at += b.length;
          continue;
        }
        const word = document.createElement('span');
        word.style.cssText = 'display:inline-block;white-space:nowrap;pointer-events:none'; // flying letters pass over buttons
        if (by === 'words') {
          word.textContent = b;
          parts.push(word);
        } else
          for (const c of b) {
            const r = document.createRange();
            r.setStart(n, at);
            r.setEnd(n, (at += c.length));
            const s = document.createElement('span');
            s.style.display = 'inline-block';
            s.textContent = c;
            s.x = r.getBoundingClientRect().left;
            word.append(s);
            parts.push(s);
          }
        if (by === 'words') at += b.length;
        f.append(word);
      }
      n.frag = f;
    }
    for (const n of texts) n.replaceWith(n.frag);
    if (by !== 'words')
      for (const s of parts) {
        const d = s.x - spot(s);
        if (Math.abs(d) > 0.1 && Math.abs(d) < 40) s.style.marginLeft = d.toFixed(2) + 'px';
      }
  } // the font's own letter pairs are kept
  const D = Math.min(2.4, 5.2 / (z * 2 * Math.PI * f)),
    N = 28,
    step = Math.min(gap, 0.4 / parts.length), // nobody waits for the last letter: all of them are on their way within 0.4 s
    K = (j) =>
      Array.from({ length: N + 1 }, (_, i) => ({
        transform: i === N ? 'none' : from(1 - settle((i / N) * D, f, z), j),
        opacity: clamp((i / N) * D * 7),
      }));
  if (at) for (const p of parts) p.style.transformOrigin = at;
  el.style.visibility = '';
  return Promise.all(
    parts.map(
      (e, i) =>
        e.animate(K(i), {
          duration: D * 1000,
          delay: (delay + order(i, parts.length) * step) * 1000,
          fill: 'backwards',
        }).finished,
    ),
  ).then(
    () => {
      if (!whole) el.innerHTML = html;
    },
    () => {},
  );
};
// a pressed button gives a little and springs back
if (!still)
  addEventListener(
    'pointerdown',
    (e) => {
      const b = e.target.closest?.('button,.btn');
      if (!b || b.disabled) return;
      const a = b.animate({ scale: [1, 0.955] }, { duration: 90, easing: 'ease-out', fill: 'forwards' });
      const up = () => {
        removeEventListener('pointerup', up);
        removeEventListener('pointercancel', up);
        a.finished.then(() => {
          a.cancel();
          b.animate(
            { scale: Array.from({ length: 21 }, (_, i) => 0.955 + 0.045 * settle((i / 20) * 0.6, 3.2, 0.38)) },
            { duration: 600 },
          );
        });
      };
      addEventListener('pointerup', up);
      addEventListener('pointercancel', up);
    },
    { passive: true },
  );
// The last line of a page: set as large as its room allows, and its letters arrive the way the business would. [letters from (k 1 to 0, i which letter), swings a second, how fast they die, seconds between letters, turning point]
const ENDS = {
  sit: [(k) => `translateY(${-k * 95}%)`, 1.5, 0.42, 0.05, ''], // lowered on to a chair
  joint: [(k, i) => `translateY(${(i % 2 ? 1 : -1) * k * 105}%)`, 1.1, 0.8, 0.012, ''], // every other one from the other side
  glow: [(k) => `scale(${1 - k * 0.22})`, 0.7, 1, 0.07, '50% 80%'],
  prove: [(k) => `scale(${1 - k * 0.35}, ${1 - k})`, 1, 0.5, 0.04, '50% 88%'], // dough
  drift: [(k, i) => `translate(${k * 34}%, ${k * ((i % 3) - 1) * 26}%)`, 0.45, 1, 0.045, ''], // slow air
  swing: [(k) => `rotate(${-k * 78}deg)`, 1.25, 0.26, 0.05, '50% 4%'], // hung from the top
  pour: [(k) => `scaleY(${1 - k})`, 0.9, 1, 0.05, '50% 0'],
  stack: [(k) => `translateY(${-k * 160}%) rotate(${k * 9}deg)`, 1.9, 0.5, 0.055, '0 88%'],
  step: [(k, i) => `translate(${-k * 80}%, ${k * (i % 2 ? 46 : -46)}%)`, 1, 0.85, 0.05, ''], // a move on a board
  page: [(k) => `perspective(700px) rotateY(${-k * 92}deg)`, 0.8, 0.7, 0.05, '0 50%'],
  roll: [(k) => `translateX(${-k * 240}%) rotate(${-k * 300}deg)`, 0.75, 0.8, 0.05, '50% 58%'],
  orbit: [(k) => `rotate(${k * 70}deg) scale(${1 - k * 0.6})`, 0.8, 0.6, 0.04, '50% 340%'],
  moon: [(k) => `translateY(${-k * 85}%)`, 0.55, 0.6, 0.06, ''], // the same fall, a sixth of the weight
  tick: [(k) => `rotate(${k * 42}deg)`, 2.6, 0.3, 0.06, '50% 100%'],
  walk: [(k) => `translate(${-k * 60}%, ${-Math.abs(Math.sin(k * 7)) * 22}%)`, 0.7, 1, 0.05, ''],
  grow: [(k) => `translateY(${k * 60}%) scale(${1 - k * 0.7})`, 0.9, 0.58, 0.045, '50% 100%'],
  spread: [(k) => `scaleX(${1 - k * 0.92})`, 1.1, 0.66, 0.03, '0 50%'],
  door: [(k) => `perspective(900px) rotateY(${k * 88}deg)`, 0.9, 0.55, 0.06, '100% 50%'],
  wave: [
    (k, i) => `translateY(${Math.sin(i * 0.9) * k * 70}%) rotate(${Math.cos(i * 0.9) * k * 16}deg)`,
    0.7,
    0.3,
    0.03,
    '',
  ],
  thread: [(k, i) => `translate${i % 2 ? 'X' : 'Y'}(${k * 120}%)`, 1, 0.9, 0.035, ''],
  drip: [(k) => `translateY(${-k * 120}%) scale(${1 - k * 0.25}, ${1 + k * 0.7})`, 0.95, 0.5, 0.05, '50% 0'],
  slash: [(k) => `translateX(${k * 320}%) skewX(${-k * 32}deg)`, 1.7, 0.9, 0.018, ''],
  punch: [(k) => `translateX(${-k * 170}%) rotate(${-k * 24}deg)`, 2.1, 0.36, 0.035, '50% 0'],
};
const last = (e) => {
  const s = e.closest('section'),
    form = s.matches('.solid') || $('form,dl,ol,ul,table,input', s);
  const fit = () => {
    e.style.fontSize = '';
    const base = parseFloat(getComputedStyle(e).fontSize),
      room = innerHeight * (innerWidth < 700 ? 0.34 : form ? 0.3 : 0.5),
      ok = (f) => {
        e.style.fontSize = f + 'px';
        return e.scrollWidth <= e.clientWidth + 1 && e.offsetHeight <= room;
      };
    let a = base,
      b = innerHeight * 0.62;
    for (let i = 0; i < 9; i++) {
      const m = (a + b) / 2;
      ok(m) ? (a = m) : (b = m);
    }
    e.style.fontSize = (a * 0.965).toFixed(1) + 'px';
  };
  const go = ENDS[e.dataset.end];
  let w = innerWidth;
  fit();
  if (getComputedStyle(e).textAlign === 'center') e.style.transformOrigin = '50% 100%'; // it grows with the scroll (base.css)
  addEventListener('resize', () => {
    if (innerWidth !== w) {
      w = innerWidth;
      fit();
    }
  });
  if (still || !go) return;
  e.style.visibility = 'hidden';
  const io = new IntersectionObserver(
    (es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      e.style.visibility = '';
      e.style.height = e.offsetHeight + 'px';
      if (e.offsetHeight < 1.6 * parseFloat(getComputedStyle(e).fontSize)) e.style.whiteSpace = 'nowrap';
      const [from, f, z, gap, at] = go;
      enter(e, { by: 'letters', from, f, z, gap: Math.min(gap, 1.1 / e.textContent.length), at }).then(
        () => (e.style.height = e.style.whiteSpace = ''),
      );
    },
    { threshold: 0.45 },
  );
  io.observe(e);
};
addEventListener('DOMContentLoaded', () =>
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(() =>
    $$('[data-end]').forEach(last),
  ),
);
// const o = opening(seconds, {need: pictures to wait for, text: [[heading, how it enters], …]}). o() is the time since it began, or 99 once it's over; it's over at once for reduced motion, or when the page is opened part way down. Scrolling hurries it along
const opening = (sec, { need = [], text = [] } = {}) => {
  let at = 0,
    was;
  if (still || scrollY > innerHeight * 0.3 || location.hash.length > 1) return () => 99;
  // the words only make an entrance when nobody has read them yet: never on a phone, and never once the page has been painted, because hiding them then is a blink. The browser reports a paint a moment late, so the head of every sample notes its first frame itself (document.drawn, from mk_tags.py)
  opening.read = innerWidth < 820 || !!document.drawn || performance.getEntriesByType('paint').length > 0;
  if (opening.read) text = [];
  opening.live = true;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // a moment later, so the page's own script has finished building what's asked for here, but before anything's been drawn
  queueMicrotask(() => {
    const heads = text.flatMap(([q, how]) => (typeof q === 'string' ? $$(q) : [q]).map((e) => [e, how])),
      ims = need.flatMap((q) => (typeof q === 'string' ? $$(q) : q));
    for (const [e] of heads) e.style.visibility = 'hidden';
    Promise.race([document.fonts.ready, wait(400)]).then(() => {
      for (const [e, how] of heads) enter(e, { ...how, delay: Math.min(how.delay || 0, 0.3) });
    });
    Promise.race([Promise.all([document.fonts.ready, ...ims.map((i) => i.decode().catch(() => {}))]), wait(1600)]).then(
      () => {
        const f = (now) => {
          at += Math.min(0.05, (now - (was ?? now)) / 1000) * (scrollY > 40 ? 3 : 1);
          was = now;
          if (at < sec) requestAnimationFrame(f);
          else {
            at = 99;
            requestAnimationFrame(() => requestAnimationFrame(() => (opening.live = false)));
          }
        };
        requestAnimationFrame(f);
      },
    );
  });
  return () => at;
};
opening.live = opening.read = false;
