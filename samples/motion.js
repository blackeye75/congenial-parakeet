// Motion for the photograph-led samples. Loads after kit.js. Everything is measured once and then worked out from one smoothed scroll position, so nothing reads the layout while it moves.
// The arithmetic, kept apart from the page so motion.test.js can check it:
const M = {
  // pinned section: 0 the moment it sticks, 1 the moment it lets go
  pin: (y, top, height, vh) => clamp((y - top) / Math.max(1, height - vh)),
  // a frame crossing the screen: 1 just below it, 0 centred, -1 just above it
  cross: (y, top, height, vh) => clamp((top + height / 2 - y - vh / 2) / ((vh + height) / 2), -1, 1),
  // picture inside a frame: it is taller by a at both ends and never moves further than that, so an edge can't show
  par: (c, a, height) => -c * a * height,
  // a scene that isn't held (class flow): it plays while it passes, from when a fifth of it shows until it fills the screen, so its end is there to be seen. The first one on a page plays as it leaves
  flow: (y, top, vh) => (top < 0.5 * vh ? clamp((y - top) / vh) : clamp((y - top + 0.8 * vh) / (0.84 * vh))),
  // item i of n, each taking `len` items' worth of time: 0 to 1, the first starts at 0 and the last ends at 1
  turn: (p, i, n, len = 1) => clamp((p * (n - 1 + len) - i) / len),
  // background-size: cover, as [scale x, scale y] for texture coordinates around the middle
  cover: (w, h, iw, ih) => {
    const a = w / h,
      b = iw / ih;
    return a > b ? [1, b / a] : [a / b, 1];
  },
};
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2),
  out = (t) => 1 - (1 - t) ** 3;
const parts = [],
  frames = [];
let sy = scrollY,
  vw = innerWidth,
  vh = innerHeight;
const measure = () => {
  vw = document.documentElement.clientWidth;
  vh = innerHeight;
  for (const p of parts) p.size?.();
  for (const p of parts) {
    const r = p.el.getBoundingClientRect();
    p.top = r.top + scrollY;
    p.height = r.height;
    p.width = r.width;
    p.last = NaN;
  }
};
const add = (el, draw, size) => {
  const p = { el, draw, size };
  parts.push(p);
  return p;
};
// calls fn(p, more) while the section is near: p 0..1 through the pin, more.in 0..1 as it rises, more.out 0..1 as it leaves
const pin = (el, fn, size) =>
  el &&
  add(
    el,
    (o, y) =>
      fn(paced(el, el.classList.contains('flow') ? M.flow(y, o.top, vh) : M.pin(y, o.top, o.height, vh)), {
        in: clamp(1 - (o.top - y) / vh),
        out: clamp((y - o.top - o.height + vh) / vh),
        y: y - o.top,
        part: o,
      }),
    size,
  );
// passing: calls fn(c) with c 1..-1 as the element crosses the screen
const passing = (el, fn, size) => el && add(el, (o, y) => fn(M.cross(y, o.top, o.height, vh), o), size);
// a slider that goes along with the scroll while its section crosses the screen, until a hand takes it. Until then its answers aren't read out
const ride = (el, input, from, to) => {
  if (still) return;
  const live = $$('[aria-live]', el),
    hush = (v) => live.forEach((e) => (e.ariaLive = v));
  let own = false;
  hush('off');
  for (const type of ['focus', 'input'])
    input.addEventListener(type, () => {
      own = true;
      hush('polite');
    });
  passing(el, (c) => {
    if (own) return;
    const was = input.value;
    input.value = lerp(from, to, clamp(0.5 - c / 0.9));
    if (input.value !== was) input.oninput();
  });
};
// A row to push along: the browser's own sideways scroll, and two buttons for people without a trackpad. fn(p, x) hears how far along it is, 0..1 and in pixels.
// The buttons stop at each child of the row, or at each [data-stop] when the row is one long picture
const sideways = (el, fn) => {
  const box = $('.stick', el),
    row = $('.row', el),
    halts = $$('[data-stop]', row),
    step = document.createElement('div');
  const lead = row.firstElementChild,
    place = () => lead.matches('.in,.intro') && (vw <= 820 ? box.before(lead) : row.prepend(lead)); // on a phone the heading stands over the row, so the first card shows at once
  const far = () => box.scrollWidth - box.clientWidth,
    arrow =
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h15M12.500 5.500 19 12l-6.500 6.500"/></svg>';
  el.classList.add('side');
  step.className = 'step';
  step.innerHTML = ['Back', 'Next']
    .map((n) => `<button type="button" class="btn" aria-label="${n}">${arrow}</button>`)
    .join('');
  box.after(step);
  const [back, next] = $$('button', step);
  const tell = () => {
    const x = box.scrollLeft,
      d = far();
    step.hidden = d < 8;
    back.setAttribute('aria-disabled', x < 4);
    next.setAttribute('aria-disabled', x > d - 4);
    fn?.(d > 0 ? x / d : 0, x);
  };
  const slide = (left) => box.scrollTo({ left, behavior: still ? 'instant' : 'smooth' }),
    at = (e) =>
      box.scrollLeft +
      e.getBoundingClientRect().left -
      box.getBoundingClientRect().left -
      (parseFloat(getComputedStyle(box).scrollPaddingLeft) || 0);
  const go = (way) => {
    const x = box.scrollLeft,
      stops = (halts.length ? halts : [...row.children]).map(at),
      least = box.clientWidth * 0.15; // a shorter move doesn't feel like a step
    slide(way > 0 ? (stops.find((s) => s > x + least) ?? far()) : (stops.findLast((s) => s < x - least) ?? 0));
  };
  back.onclick = () => go(-1);
  next.onclick = () => go(1);
  // the Tab key brings the whole card in, not only the edge of its button. One frame later, because the browser moves the row itself first
  row.addEventListener('focusin', ({ target }) =>
    requestAnimationFrame(() => {
      const r = target.getBoundingClientRect(),
        b = box.getBoundingClientRect();
      if (r.left < b.left || r.right > b.right) slide(at([...row.children].find((c) => c.contains(target))));
    }),
  );
  box.addEventListener('scroll', tell, { passive: true });
  return add(
    el,
    () => {},
    () => {
      place();
      requestAnimationFrame(tell);
    },
  );
};
// words or lines wrapped in spans. Lines are found from where the words really fall, and put back to plain text once shown
const words = (el) => {
  if (!el.words) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
      t = [];
    while (w.nextNode()) t.push(w.currentNode);
    el.words = t.flatMap((n) => {
      const f = document.createDocumentFragment(),
        s = n.data
          .split(/(\s+)/)
          .map((x) => {
            if (!x.trim()) {
              f.append(x && ' ');
              return;
            }
            const e = document.createElement('span');
            e.className = 'w';
            e.textContent = x;
            f.append(e);
            return e;
          })
          .filter(Boolean);
      n.replaceWith(f);
      return s;
    });
  }
  return el.words;
};
const lines = (el) => {
  const plain = el.innerHTML,
    all = words(el),
    rows = [];
  let y = -1e9;
  for (const w of all) {
    if (Math.abs(w.offsetTop - y) > 4) {
      rows.push([]);
      y = w.offsetTop;
    }
    rows.at(-1).push(w.textContent);
  }
  el.replaceChildren(
    ...rows.flatMap((r, i) => {
      const a = document.createElement('span'),
        b = document.createElement('span');
      a.className = 'ln';
      b.textContent = r.join(' ');
      b.style.transitionDelay = i * 90 + 'ms';
      a.append(b);
      return [a, ' '];
    }),
  );
  el.plain = () => {
    el.innerHTML = plain;
    el.words = null;
    el.removeAttribute('data-in');
  };
};
// pictures drawn from one sheet of n frames in cols columns: a turntable
const sheet = (cv, src, n, cols) => {
  const im = new Image(),
    x = cv.getContext('2d');
  let at = -1,
    want = 0,
    ok = 0;
  const go = (i) => {
    want = ((Math.round(i) % n) + n) % n;
    if (want === at || !ok) return;
    const w = im.naturalWidth / cols,
      h = im.naturalHeight / Math.ceil(n / cols);
    if (cv.width !== w) {
      cv.width = w;
      cv.height = h;
    }
    x.clearRect(0, 0, w, h);
    x.drawImage(im, (want % cols) * w, Math.floor(want / cols) * h, w, h, 0, 0, w, h);
    at = want;
  };
  im.src = src;
  im.decode().then(
    () => {
      ok = 1;
      cv.parentNode.classList.add('live');
      go(want);
    },
    () => {},
  );
  return go;
}; // drawn only once fully decoded: a big sheet drawn at onload can come out blank
// The pictures in a box, blended by a shader. GLSL gets A(uv), B(uv), t 0..1 between them, asp, time and u (four numbers of your own), and returns a colour from vec3 look(vec2 uv).
// The first picture is fetched and drawn by itself; each of the others (they can wait in data-src and data-srcset) is fetched when the story is one picture away from it.
// Without WebGL, or where the browser won't hand pictures to it, the same pictures simply cross-fade.
const mixer = (box, frag) => {
  const imgs = $$('img', box),
    cv = document.createElement('canvas'),
    tex = [],
    asked = [];
  cv.setAttribute('aria-hidden', 'true');
  let g,
    ok = false,
    w = 0,
    h = 0,
    last;
  const fade = (i) => imgs.forEach((im, k) => (im.style.opacity = k === 0 ? 1 : clamp(i - k + 1)));
  const plain = () => {
    ok = false;
    cv.remove();
    box.classList.remove('gl');
    imgs.forEach((_, k) => ask(k));
    fade(last?.[0] ?? 0);
  };
  const upload = (im) => {
    const { gl } = g,
      T = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, T);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [
      [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT],
      [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return T;
  };
  const ask = (k) => {
    const im = imgs[k];
    if (!im || asked[k]) return;
    asked[k] = true;
    im.loading = 'eager';
    for (const a of ['srcset', 'src']) if (im.dataset[a]) im[a] = im.dataset[a];
    im.decode()
      .then(() => {
        if (!g) return;
        tex[k] = upload(im);
        if (k === 0) {
          box.append(cv);
          box.classList.add('gl');
          ok = true;
        }
        draw(...(last || [0]));
      })
      .catch(() => k === 0 && plain());
  };
  const load = () => {
    try {
      g = glStart(cv, { antialias: false, preserveDrawingBuffer: false });
      if (!g) return plain();
      g.p = g.prog(
        QUAD,
        `in vec2 v; out vec4 o; uniform sampler2D a, b; uniform vec2 ca, cb; uniform float t, asp, time; uniform vec4 u; vec3 A(vec2 q){ return texture(a, (q - .5)*ca + .5).rgb; } vec3 B(vec2 q){ return texture(b, (q - .5)*cb + .5).rgb; } ${NOISE} ${frag} void main(){ o = vec4(look(vec2(v.x, 1. - v.y)), 1.); }`,
      );
      cv.addEventListener('webglcontextlost', () => {
        g = null;
        plain();
      });
      ask(0);
    } catch (e) {
      g = null;
      plain();
    }
  };
  const have = (k) => {
    while (k > 0 && !tex[k]) k--;
    return k;
  }; // until a picture is here, the one before it stands in
  const draw = (i, u = [0, 0, 0, 0], time = 0) => {
    last = [i, u, time];
    if (!ok) return fade(i);
    for (let k = 1; k <= Math.ceil(i) + 1; k++) ask(k);
    const { gl } = g,
      d = Math.min(devicePixelRatio || 1, 1.75),
      W = Math.round(w * d),
      H = Math.round(h * d);
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }
    gl.viewport(0, 0, W, H);
    const at = Math.min(Math.floor(clamp(i, 0, imgs.length - 1)), Math.max(0, imgs.length - 2)),
      k = have(at),
      n = have(Math.min(at + 1, imgs.length - 1));
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex[n]);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex[k]);
    g.p.use({
      ca: M.cover(w, h, imgs[k].naturalWidth, imgs[k].naturalHeight),
      cb: M.cover(w, h, imgs[n].naturalWidth, imgs[n].naturalHeight),
      t: clamp(i - at),
      asp: w / h,
      time,
      u,
    });
    g.p.int('b', 1);
    g.p.int('a', 0);
    g.quad();
  };
  const size = () => {
    w = box.clientWidth || 1;
    h = box.clientHeight || 1;
  };
  add(box, () => {}, size);
  size();
  fade(0);
  const near = new IntersectionObserver(
    (e) => {
      if (e.some((x) => x.isIntersecting)) {
        near.disconnect();
        load();
      }
    },
    { rootMargin: '150% 0%' },
  );
  near.observe(box);
  return draw;
};
// everything asked for in the markup
const swell = []; // pictures in frames come forward a touch with speed
const start = () => {
  let puff = 0;
  for (const f of $$('[data-par]')) {
    const a = +f.dataset.par || 0.12,
      im = f.firstElementChild;
    im.style.cssText += `position:absolute;left:0;width:100%;max-width:none;object-fit:cover;top:${-a * 100}%;height:${100 + a * 200}%`;
    if (!still)
      (passing(f, (c, o) => (im.style.transform = `translate3d(0,${M.par(c, a, o.height).toFixed(2)}px,0)`)),
        swell.push(im));
  }
  if (!still)
    for (const e of $$('[data-drift]')) {
      const d = +e.dataset.drift;
      passing(e.parentElement, (c) => (e.style.translate = `0 ${(c * d).toFixed(2)}px`));
    }
  for (const e of $$('[data-words]')) {
    const w = words(e);
    add(e, (o, y) => {
      const p = clamp((y + vh * 0.88 - o.top) / (o.height + vh * 0.4));
      w.forEach((s, i) => (s.style.opacity = (0.2 + 0.8 * M.turn(p, i, w.length, 5)).toFixed(3)));
    });
  }
  const io = new IntersectionObserver(
    (es) =>
      es.forEach(({ target: e, isIntersecting: on }) => {
        if (!on) return;
        io.unobserve(e);
        if (e.dataset.in === 'lines' && !still) {
          lines(e); // cut now, not at the start: the lettering is there, and the phone may have been turned
          void e.offsetWidth; // the lines stand below their edge before they may rise
          setTimeout(e.plain, 900 + 90 * e.children.length);
        }
        e.classList.add('seen');
        if (e.dataset.count) count(e);
      }),
    { rootMargin: '0px 0px -9% 0px' },
  );
  const count = (e) => {
    const to = +e.dataset.count,
      f = (v) =>
        v.toLocaleString('en-GB', {
          minimumFractionDigits: +e.dataset.dp || 0,
          maximumFractionDigits: +e.dataset.dp || 0,
        });
    if (still) return;
    const t0 = performance.now(),
      go = (t) => {
        const k = clamp((t - t0) / 1500);
        e.textContent = f(to * out(k));
        if (k < 1) requestAnimationFrame(go);
      };
    go(t0);
  };
  const ready = () => {
    $$('[data-in],[data-count]').forEach((e) => io.observe(e));
    measure();
    poke();
  };
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(ready);
  let was = scrollY,
    nav = $('nav');
  const follow = glide(scrollY);
  measure();
  addEventListener('resize', measure);
  addEventListener('load', measure);
  new ResizeObserver(() => {
    measure();
    poke();
  }).observe($('main'));
  loop((t, dt) => {
    const now = scrollY;
    sy = follow(now, 7, dt);
    if (Math.abs(sy - now) < 0.05) sy = now;
    // the menu leaves before a headline can get under it, and has a ground when it comes back
    if (nav && (Math.abs(now - was) > 6 || now < 20)) {
      const down = now > was && now > 20 && !nav.contains(document.activeElement);
      nav.classList.toggle('away', down);
      if (!down) nav.classList.toggle('lid', now > 20);
    }
    if (Math.abs(now - was) > 6 || now < 20) was = now;
    if (rush !== puff) {
      puff = rush;
      for (const e of swell) e.style.scale = rush ? (1 + 0.045 * Math.abs(rush)).toFixed(4) : '';
    }
    for (const o of parts) {
      const near = sy > o.top - vh * 1.6 && sy < o.top + o.height + vh * 0.6;
      if ((o.last === sy && !o.always && !opening.live) || (!near && o.off)) continue;
      o.off = !near;
      o.last = sy;
      o.draw(o, sy);
    }
    for (const f of frames) f(t, dt);
  });
};
