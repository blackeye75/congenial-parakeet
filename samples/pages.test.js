// node pages.test.js [2/6] [page ...] : opens every page the way a client does, once on a phone with a slow line and once on a computer,
// and checks what they'd notice. 2/6 runs the second sixth of the pages, so several can run side by side. Needs playwright.
// Whether a site moves while you scroll is measured for the 12 best, for the pages you name, and with MOTION=1 for all of them.
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path'),
  zlib = require('zlib');
const LATE = 2500,
  SHIFT = 0.1;
const args = process.argv.slice(2),
  part = args.find((a) => /^\d+\/\d+$/.test(a)),
  named = args.filter((a) => a !== part);
let pages = named.length
  ? named
  : fs
      .readdirSync(__dirname)
      .filter((f) => /\.html$/.test(f))
      .map((f) => f.slice(0, -5));
if (part) {
  const [i, n] = part.split('/').map(Number);
  pages = pages.filter((_, k) => k % n === i - 1);
}

const BEST = JSON.parse(
  fs
    .readFileSync(path.join(__dirname, 'sites.py'), 'utf8')
    .match(/BEST = (\[.*\])/)[1]
    .replaceAll("'", '"'),
).filter((k) => k !== 'lumen'); // its door is in the way

// the files as a normal host sends them: text compressed, pictures as they are
const TYPES = {
    html: 'text/html; charset=utf-8',
    css: 'text/css',
    js: 'text/javascript',
    json: 'application/json',
    svg: 'image/svg+xml',
    webp: 'image/webp',
    jpg: 'image/jpeg',
    png: 'image/png',
    mp4: 'video/mp4',
    woff2: 'font/woff2',
  },
  sent = {};
const server = http.createServer((q, s) => {
  const f = path.join(__dirname, path.normalize(decodeURIComponent(q.url.split('?')[0]))),
    kind = path.extname(f).slice(1),
    text = /html|css|js|json|svg/.test(kind);
  if (!f.startsWith(__dirname) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    s.writeHead(404);
    return s.end();
  }
  s.writeHead(200, {
    'content-type': TYPES[kind] || 'application/octet-stream',
    'cache-control': 'max-age=600',
    ...(text ? { 'content-encoding': 'gzip' } : {}),
  });
  s.end((sent[f] ??= text ? zlib.gzipSync(fs.readFileSync(f)) : fs.readFileSync(f)));
});

// runs in the page from its first moment: when the headline, the line under it and the first button can be read, and whether one of them goes away again
const watch = () => {
  const m = (window.__m = { seen: {}, gone: [], shifts: [] });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries())
      if (!e.hadRecentInput)
        m.shifts.push([
          e.startTime,
          e.value,
          e.sources
            .map((s) => {
              const n = s.node?.nodeType === 3 ? s.node.parentNode : s.node;
              return n
                ? n.nodeName.toLowerCase() + (n.id ? '#' + n.id : n.classList?.[0] ? '.' + n.classList[0] : '')
                : '?';
            })
            .slice(0, 3)
            .join('+'),
        ]);
  }).observe({ type: 'layout-shift', buffered: true });
  window.__shown = (e, min = 0.9) => {
    if (!e) return false;
    const r = e.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth)
      return false;
    let o = 1;
    for (let n = e; n?.nodeType === 1; n = n.parentElement) {
      const c = getComputedStyle(n);
      o *= +c.opacity;
      if (c.visibility === 'hidden' || c.display === 'none') return false;
    }
    return o >= min;
  };
  // what e is stacked in, when that's 3D like the pages of a book: there the browser lists things in page order, not by depth, and a page that has turned over still counts
  window.__pile = (e) => {
    let pile;
    for (let n = e; n; n = n.parentElement) if (getComputedStyle(n).transformStyle !== 'flat') pile = n;
    return pile;
  };
  // what a style sheet fades in is there when that ends, even while the page is too busy to look
  const since = (e) => {
    let t = 0;
    for (let n = e; n; n = n.parentElement)
      for (const a of n.getAnimations())
        if (a.playState === 'finished' && a instanceof CSSAnimation)
          t = Math.max(t, a.startTime + a.effect.getComputedTiming().endTime);
    return t || performance.now();
  };
  // a filled shape lies on it, like a curtain. Pictures and drawings don't count: they can be see-through
  const over = (e) => {
      const r = e.getBoundingClientRect();
      const pile = __pile(e);
      return (
        [0.2, 0.5, 0.8].filter((f) => {
          for (const o of document.elementsFromPoint(r.left + r.width * f, r.top + r.height / 2)) {
            if (o.contains(e) || e.contains(o)) return false;
            if (pile?.contains(o)) continue;
            if (__shown(o, 0.5) && !/, 0(\.[0-4]\d*)?\)$|transparent/.test(getComputedStyle(o).backgroundColor))
              return true;
          }
        }).length > 1
      );
    },
    touch = document.createElement('style');
  touch.textContent = '*{pointer-events:auto!important}'; // also finds what the mouse goes through
  // once in every frame, so it sees what a person sees (the browser reports its first paint too late to rely on)
  const look = () => {
    if (!touch.isConnected) document.head?.append(touch);
    if (scrollY < 4)
      for (const [k, q] of [
        ['headline', 'main h1:not(.sr), #loader .logo'],
        ['line', 'main .what, #loader .mid .mono'],
        ['button', 'main .btn, main button, #enter button'],
      ]) {
        const e = [...document.querySelectorAll(q)].find((e) => __shown(e) && !over(e));
        if (e && !m.seen[k]) m.seen[k] = since(e);
        if (!e && m.seen[k] && !m.gone.includes(k)) m.gone.push(k);
      }
    if (m.stop) touch.remove();
    else requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
};
// in the page: headings that lie under the words of a see-through menu right now
const underMenu = () => {
  const nav = document.querySelector('nav');
  if (!nav) return [];
  const lines = (e) => {
      const r = document.createRange();
      r.selectNodeContents(e);
      return [...r.getClientRects()].filter((b) => b.width > 2 && b.height > 2);
    },
    clear = (e) => /, 0\)$|transparent/.test(getComputedStyle(e).backgroundColor);
  if (!__shown(nav, 0.5) || !clear(nav)) return [];
  // the letters themselves: a font's own box can be twice as tall as what you see
  const pen = document.createElement('canvas').getContext('2d'),
    ink = (e) => {
      const c = getComputedStyle(e);
      pen.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
      const m = pen.measureText(e.textContent);
      return lines(e).map((b) => {
        const k = b.height / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent),
          y = b.top + m.fontBoundingBoxAscent * k;
        return {
          left: b.left,
          right: b.right,
          top: y - m.actualBoundingBoxAscent * k,
          bottom: y + m.actualBoundingBoxDescent * k,
        };
      });
    };
  const links = [...nav.querySelectorAll('a')].filter((a) => __shown(a, 0.5) && clear(a)).flatMap(lines);
  return [...document.querySelectorAll('main h1, main h2, main h3, main .what')]
    .filter(
      (h) =>
        __shown(h, 0.6) &&
        ink(h).some((a) =>
          links.some(
            (b) => a.left < b.right - 3 && b.left < a.right - 3 && a.top < b.bottom - 5 && b.top < a.bottom - 5,
          ),
        ),
    )
    .map((h) => h.textContent.trim().slice(0, 34));
};
// in the page: pictures and words still waiting for their entrance although they've come up to the middle of the screen
const shut = () =>
  [...document.querySelectorAll('.js [data-in]:not(.seen)')]
    .filter((e) => {
      const b = e.getBoundingClientRect();
      return b.height && b.top < innerHeight * 0.6 && b.bottom > 60;
    })
    .map((e) => e.querySelector('img')?.src.split('/').pop() || e.textContent.trim().slice(0, 24));
// in the page: buttons and links you can see and not press, because something see-through lies on them
const buried = () =>
  [...document.querySelectorAll('main :is(a[href], button, input, select, textarea, summary)')]
    .filter((e) => {
      const r = e.getClientRects()[0],
        x = r && r.left + r.width / 2,
        y = r && r.top + r.height / 2;
      if (!r || r.width < 20 || r.top < 0 || r.bottom > innerHeight || e.closest('.sr') || !__shown(e, 0.6))
        return false;
      if (getComputedStyle(e).pointerEvents === 'none') return false;
      for (let n = e; (n = n.parentElement);) {
        const b = n.getBoundingClientRect(); // cut off by its frame, like the signs on a map you can move
        if (getComputedStyle(n).overflow !== 'visible' && (x < b.left || x > b.right || y < b.top || y > b.bottom))
          return false;
      }
      const top = document.elementFromPoint(x, y);
      if (
        !top ||
        __pile(e)?.contains(top) ||
        (e.closest('label') || e).contains(top) ||
        top.closest('label')?.contains(e)
      )
        return false;
      for (let t = top; t && !t.contains(e); t = t.parentElement)
        if (
          __shown(t, 0.1) &&
          (/^(img|canvas|video)$/i.test(t.tagName) || !/, 0\)$|transparent/.test(getComputedStyle(t).backgroundColor))
        )
          return false;
      return true;
    })
    .map((e) => (e.textContent.trim() || e.getAttribute('aria-label') || e.type).replace(/\s+/g, ' ').slice(0, 28));
// in the page: headline, line and button are all on the first screen, and none of them lies on another or behind the menu
const fits = () => {
  const see = (q) => [...document.querySelectorAll(q)].find((e) => __shown(e)),
    box = (e) => {
      const b = e.getBoundingClientRect();
      return [[b.left, b.right, b.top, b.bottom]];
    },
    rows = (e) => {
      const r = document.createRange();
      r.selectNodeContents(e);
      return [...r.getClientRects()]
        .filter((b) => b.width > 3 && b.height > 3)
        .map((b) => [b.left, b.right, b.top + b.height * 0.16, b.bottom - b.height * 0.16]);
    };
  const on = [
      ['headline', 'main h1:not(.sr)'],
      ['line', 'main .what'],
      ['button', 'main .btn, main button'],
    ].flatMap(([k, q]) => {
      const e = see(q);
      return e ? [[k, k === 'button' ? box(e) : rows(e)]] : [];
    }),
    menu = [...document.querySelectorAll('nav, nav :is(a,button)')]
      .filter((e) => __shown(e, 0.5) && !/, 0\)$|transparent/.test(getComputedStyle(e).backgroundColor))
      .flatMap(box);
  const all = [...on, ['menu', menu]];
  return [
    ...on.filter(([, r]) => r.some((b) => b[3] > innerHeight + 2)).map(([k]) => k + ' below the edge'),
    ...on.filter(([, r]) => r.some((b) => b[1] > innerWidth + 2 || b[0] < -2)).map(([k]) => k + ' cut at the side'),
    ...all.flatMap(([k, r], i) =>
      all
        .slice(i + 1)
        .filter(([, s]) =>
          r.some((a) => s.some((b) => a[0] < b[1] - 2 && b[0] < a[1] - 2 && a[2] < b[3] - 2 && b[2] < a[3] - 2)),
        )
        .map(([n]) => `${k} on the ${n}`),
    ),
    ...(on.some(([k]) => k === 'line') && !on.some(([k]) => k === 'button') ? ['no button'] : []),
  ];
};
// in an empty page: how much of the screen moved between two pictures, in %, besides going up by `up` px. A held scene stays where it is, so it's compared with itself too
const moved = async ([a, b, up]) => {
  const read = async (s) => {
      const i = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + s)).blob()),
        x = new OffscreenCanvas(i.width / 2, i.height / 2).getContext('2d'); // half as large: the grain of the pictures doesn't count
      x.filter = 'grayscale(1)';
      x.drawImage(i, 0, 0, i.width / 2, i.height / 2);
      return x.getImageData(0, 0, i.width / 2, i.height / 2);
    },
    [p, q] = [await read(a), await read(b)],
    share = (by) => {
      let n = 0;
      const rows = p.height - by - 38; // the menu doesn't count
      for (let y = 38; y < p.height - by; y++)
        for (let x = 0; x < p.width; x++)
          n += Math.abs(p.data[((y + by) * p.width + x) * 4] - q.data[(y * p.width + x) * 4]) > 25;
      return (100 * n) / rows / p.width;
    };
  return Math.min(share(up / 2), share(0));
};
// the largest group of layout jumps, counted the way browsers report it: gaps under 1 s, groups up to 5 s
const jumps = (list) => {
  let best = 0,
    sum = 0,
    from = 0,
    last = -9e9;
  for (const [t, v] of list) {
    if (t - last > 1000 || t - from > 5000) {
      sum = 0;
      from = t;
    }
    sum += v;
    last = t;
    best = Math.max(best, sum);
  }
  return best;
};

const visit = async (browser, origin, key, phone, looked) => {
  const bad = [],
    note = [],
    c = await browser.newContext(
      phone
        ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
        : { viewport: { width: 1440, height: 900 } },
    ),
    p = await c.newPage(),
    dev = await c.newCDPSession(p),
    system = key.endsWith('-system');
  p.on('pageerror', (e) => bad.push('script error: ' + e.message.slice(0, 120)));
  p.on('response', (r) => {
    if (r.status() > 399) bad.push(`${r.status()} ${r.url().split('/').pop()}`);
  });
  if (phone) {
    await dev.send('Network.enable');
    await dev.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: 1.6e6 / 8,
      uploadThroughput: 0.75e6 / 8,
    });
  }
  await p.addInitScript(watch);
  await p.goto(`${origin}/${key}.html`, { waitUntil: 'load', timeout: 45000 });
  await p.waitForFunction(() => performance.now() > 5200);
  const m = await p.evaluate(() => {
    __m.stop = true;
    return { seen: __m.seen, gone: __m.gone };
  });
  looked?.();
  if (!system) {
    for (const k of ['headline', 'line', 'button'])
      if (!m.seen[k]) {
        if (k !== 'headline' || !(await p.$('main h1.sr'))) bad.push(`no ${k} on the first screen`);
      } else if (phone && m.seen[k] > LATE) bad.push(`${k} after ${(m.seen[k] / 1000).toFixed(1)} s`);
    if (m.gone.length) bad.push(`blinks: ${m.gone.join(', ')}`);
    if (phone) note.push(`${(Math.max(0, ...Object.values(m.seen)) / 1000).toFixed(1)} s`);
  } else if (
    await p.evaluate(
      () =>
        document.querySelector('nav').getBoundingClientRect().bottom >
        document.querySelector('h1, h2').getBoundingClientRect().top + 1,
    )
  )
    bad.push('menu on the title');
  const door = await p.$('#noSound');
  if (door) {
    await door.click();
    await p.waitForTimeout(1500);
  } // Lumen lets you in first
  // down the page
  const under = new Set(),
    closed = new Set(),
    dead = new Set();
  let end = false;
  for (let y = 0, i = 0; !end && i < 90; i++) {
    const low = await p.evaluate(underMenu);
    if (low.length) {
      await p.waitForTimeout(500); // the menu on its way out doesn't count
      for (const h of await p.evaluate(underMenu)) if (low.includes(h)) under.add(h);
    }
    for (const e of await p.evaluate(shut)) closed.add(e);
    const no = await p.evaluate(buried);
    if (no.length) {
      await p.waitForTimeout(700); // something flying past doesn't count
      for (const e of await p.evaluate(buried)) if (no.includes(e)) dead.add(e);
    }
    if (
      (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) &&
      !bad.some((b) => b.startsWith('sideways'))
    )
      bad.push(`sideways scroll at ${phone ? 390 : 1440}`);
    y += phone ? 420 : 460;
    end = await p.evaluate((y) => {
      scrollTo({ top: y, behavior: 'instant' });
      return new Promise((r) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => r(y > document.documentElement.scrollHeight - innerHeight + 460)),
        ),
      );
    }, y);
    await p.waitForTimeout(90);
  }
  const squashed = await p.evaluate(() =>
    [...document.images]
      .filter(
        (i) =>
          i.naturalWidth &&
          i.offsetWidth > 20 &&
          getComputedStyle(i).objectFit === 'fill' &&
          Math.abs(i.offsetWidth / i.offsetHeight / (i.naturalWidth / i.naturalHeight) - 1) > 0.04,
      )
      .map((i) => i.src.split('/').pop()),
  );
  if (squashed.length) bad.push(`stretched pictures: ${squashed.slice(0, 4).join(', ')}`);
  // a site moves while you scroll, all the way down
  if (
    !phone &&
    !/^(index|more|lumen)$|-system$/.test(key) &&
    (BEST.includes(key) || named.length || process.env.MOTION)
  ) {
    const eye = await c.newPage(),
      tall = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight),
      shot = async (y) => {
        await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
        await p.waitForTimeout(900);
        return (await p.screenshot({ type: 'jpeg', quality: 60 })).toString('base64');
      },
      dull = [];
    for (let y = 0; y < tall - 60; y += 450)
      dull.push((await eye.evaluate(moved, [await shot(y), await shot(y + 60), 60])) < 0.4);
    const at = dull.findIndex((d, i) => d && dull[i + 1] && dull[i + 2]);
    if (at >= 0) bad.push(`stands still while you scroll, from screen ${(at / 2 + 1).toFixed(1)} on`);
    await eye.close();
  }
  if (under.size) bad.push(`under the menu: ${[...under].join(' / ')}`);
  if (dead.size) bad.push(`can’t be pressed: ${[...dead].slice(0, 4).join(' / ')}`);
  if (closed.size) bad.push(`opens too late: ${[...closed].slice(0, 4).join(', ')}`);
  const shifts = await p.evaluate(() => __m.shifts),
    cls = jumps(shifts);
  if (cls > SHIFT)
    bad.push(
      `jumps ${cls.toFixed(2)}: ${[...new Set(shifts.filter((s) => s[1] > 0.01).map((s) => s[2]))].slice(0, 4).join(', ')}`,
    );
  // a longer answer pushes nothing: the page keeps its height, and the slider its place, wherever it stands
  const pushed = await p.evaluate(() =>
    [...document.querySelectorAll('main input[type=range]')]
      .filter((i) => {
        const was = i.value,
          tall = [],
          at = [],
          set = (v) => {
            i.value = v;
            i.dispatchEvent(new Event('input', { bubbles: true }));
          };
        for (let k = 0; k <= 60; k++) {
          set(+i.min + (k / 60) * ((+i.max || 100) - i.min));
          tall.push(document.documentElement.scrollHeight);
          at.push(i.getBoundingClientRect().top);
        }
        set(was);
        return [tall, at].some((l) => Math.max(...l) - Math.min(...l) > 4);
      })
      .map((i) => i.id || i.ariaLabel),
  );
  if (pushed.length) bad.push(`the page jumps when you move the slider: ${pushed.join(', ')}`);
  note.push(`${(await p.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toFixed(1)} screens`);
  // a scene that holds the page still while you scroll: one at most
  const held = await p.evaluate(
    () =>
      [...document.querySelectorAll('body *')].filter(
        (e) =>
          getComputedStyle(e).position === 'sticky' &&
          e.offsetHeight > innerHeight * 0.6 &&
          e.offsetWidth > innerWidth * 0.7 &&
          e.parentElement.offsetHeight - e.offsetHeight > innerHeight * 0.25,
      ).length,
  );
  if (held > 1 && !door) bad.push(`${held} scenes hold the page`);
  if (phone) {
    // the document itself
    bad.push(
      ...(await p.evaluate((system) => {
        const o = [],
          q = (s) => document.querySelector(s),
          d = q('meta[name=description]')?.content || '';
        if (d.length < 50 || d.length > 170) o.push(`description: ${d.length} letters`);
        for (const s of [
          'link[rel=icon]',
          'meta[property="og:title"]',
          'meta[property="og:image"]',
          'meta[name=viewport]',
          'html[lang]',
        ])
          if (!q(s)) o.push('no ' + s);
        const im = [...document.images].filter((i) => !i.hasAttribute('width') || !i.hasAttribute('height'));
        if (im.length) o.push(`${im.length} pictures without a size`);
        const h = [...document.querySelectorAll('h1,h2,h3,h4')]
          .filter((e) => !e.closest('[aria-hidden=true],dialog'))
          .map((e) => +(e.getAttribute('aria-level') || e.tagName[1]));
        if (h.filter((n) => n === 1).length !== 1) o.push(`${h.filter((n) => n === 1).length} h1`);
        if (h.some((n, i) => n - (h[i - 1] ?? 0) > 1)) o.push(`skips a heading level: ${h.join('')}`);
        return o;
      }, system)),
    );
    // the menu on narrow phones
    if (!system)
      for (const w of [390, 360, 320]) {
        await p.setViewportSize({ width: w, height: 700 });
        await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
        await p.waitForTimeout(260);
        const r = await p.evaluate(() => {
          const L = [...document.querySelectorAll('nav :is(a,button)')]
            .map((a) => {
              const r = document.createRange();
              r.selectNodeContents(a);
              const b = r.getBoundingClientRect();
              return [a.textContent.trim(), b.left, b.right, b.width];
            })
            .filter((a) => a[3] > 2)
            .sort((a, b) => a[1] - b[1]);
          return {
            n: L.length,
            hit: L.some((a, i) => a[1] < -1 || a[2] > innerWidth + 1 || (i && a[1] < L[i - 1][2] + 5)),
            side: document.documentElement.scrollWidth > innerWidth + 1,
          };
        });
        if (r.n < 3) bad.push(`menu has ${r.n} links at ${w}`);
        if (r.hit) bad.push(`menu doesn’t fit at ${w}`);
        if (r.side) bad.push(`sideways scroll at ${w}`);
      }
    // the phone turned on its side
    if (!system && !door) {
      await p.setViewportSize({ width: 844, height: 390 });
      await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await p.waitForTimeout(1200);
      const r = [...(await p.evaluate(fits)), ...(await p.evaluate(underMenu)).map((h) => 'under the menu: ' + h)];
      if (r.length) bad.push(`on its side: ${r.join(', ')}`);
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
        bad.push('sideways scroll at 844');
    }
  } else {
    // rows that go sideways: the Next button brings every word past once
    for (const row of await p.$$('.side')) {
      const missed = await row.evaluate(async (row) => {
        const box = row.querySelector('.stick'),
          next = row.querySelector('.step button:last-child'),
          words = [...box.querySelectorAll('h2,h3,p')].filter(
            (e) => e.textContent.trim() && !e.closest('[aria-hidden=true]'),
          ),
          seen = new Set(),
          wait = (ms) => new Promise((r) => setTimeout(r, ms));
        row.scrollIntoView({ block: 'center', behavior: 'instant' });
        await wait(1500);
        for (let i = 0; i < 20; i++) {
          const b = box.getBoundingClientRect();
          for (const e of words) {
            const r = document.createRange();
            r.selectNodeContents(e);
            const { left, right, width } = r.getBoundingClientRect();
            if (width && left > b.left - 3 && right < b.right + 3 && e.checkVisibility({ opacityProperty: true }))
              seen.add(e);
          }
          if (!next || next.getAttribute('aria-disabled') === 'true') break;
          const there = new Promise((r) => box.addEventListener('scrollend', r, { once: true }));
          next.click();
          await Promise.race([there, wait(1500)]);
          await wait(120);
        }
        return words.filter((e) => !seen.has(e)).map((e) => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 30));
      });
      if (missed.length) bad.push(`Next skips: ${missed.slice(0, 4).join(' / ')}`);
    }
    // the lettering every word asks for has arrived
    const plain = await p.evaluate(() => {
      const name = (f) => f.split(',')[0].replace(/["']/g, '').trim(),
        here = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => name(f.family))),
        miss = new Set(),
        w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const e = w.currentNode.parentElement,
          f = name(getComputedStyle(e).fontFamily);
        if (w.currentNode.data.trim() && e.checkVisibility() && !here.has(f)) miss.add(f);
      }
      return [...miss];
    });
    if (plain.length) bad.push(`lettering that didn’t come: ${plain.join(', ')}`);
    await p.setViewportSize({ width: 2560, height: 1300 });
    await p.waitForTimeout(300);
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1))
      bad.push('sideways scroll at 2560');
    // laptops whose browser bars leave a low window: the first screen still ends with its button
    if (!system && !door) {
      await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await p.waitForTimeout(2500); // the scene glides back to its start
      for (const [width, height] of [
        [1521, 680],
        [1366, 657],
        [1280, 600],
      ]) {
        await p.setViewportSize({ width, height });
        await p.waitForTimeout(900);
        const r = await p.evaluate(fits);
        if (r.length) bad.push(`first screen at ${width}×${height}: ${r.join(', ')}`);
      }
      await p.setViewportSize({ width: 2560, height: 1300 });
      await p.waitForTimeout(900); // the page gets its new length before it's scrolled to its end
    }
    // what hangs loose on the way down (.gather, .stagger, the last line) is in its place when the page is over, on the tallest screens too
    await p.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' }));
    await p.waitForTimeout(500);
    const loose = await p.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => /^(end|hang)$/.test(a.animationName) && a.effect.getComputedTiming().progress < 1)
        .map((a) => a.effect.target)
        .filter((e) => e.getBoundingClientRect().top < innerHeight)
        .map((e) => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 24)),
    );
    if (loose.length) bad.push(`still hanging at the end: ${loose.join(' / ')}`);
    // every button answers to the mouse ([data-is] = the examples on a design system page, drawn in one state)
    await p.mouse.move(-9, -9); // off the page: the button it rests on would look the same both times
    await p.addStyleTag({ content: '*,*::before,*::after{transition:none!important}' });
    await dev.send('DOM.enable');
    await dev.send('CSS.enable');
    const { root } = await dev.send('DOM.getDocument'),
      { nodeIds } = await dev.send('DOM.querySelectorAll', {
        nodeId: root.nodeId,
        selector: 'main button:not(:disabled, [data-is]), main .btn:not([data-is])',
      }),
      dull = new Set();
    const style = async (nodeId) => {
      const { object } = await dev.send('DOM.resolveNode', { nodeId });
      return JSON.parse(
        (
          await dev.send('Runtime.callFunctionOn', {
            objectId: object.objectId,
            returnByValue: true,
            functionDeclaration: `function(){ const c = getComputedStyle(this), b = getComputedStyle(this, '::before'), a = getComputedStyle(this, '::after'); return JSON.stringify([(this.textContent.trim() || this.getAttribute('aria-label') || '?').slice(0, 24), ['backgroundColor','backgroundImage','color','boxShadow','borderColor','borderRadius','transform','scale','textDecorationLine','gap','opacity','filter','fontVariationSettings','fontStretch','paddingLeft','outlineColor','outlineStyle','translate','rotate','letterSpacing','borderBottomWidth'].map(k => c[k]).join('|') + b.transform + b.backgroundColor + b.width + b.opacity + a.transform + a.backgroundColor + a.width + a.opacity]); }`,
          })
        ).result.value,
      );
    };
    for (const id of nodeIds.slice(0, 40)) {
      const a = await style(id);
      await dev.send('CSS.forcePseudoState', { nodeId: id, forcedPseudoClasses: ['hover'] });
      const b = await style(id);
      await dev.send('CSS.forcePseudoState', { nodeId: id, forcedPseudoClasses: [] });
      if (a[1] === b[1]) dull.add(a[0]);
    }
    if (dull.size) bad.push(`no reaction to the mouse: ${[...dull].slice(0, 5).join(' / ')}`);
    // its own script never arrives: the page asks once more, then shows every word (what waits behind a button may stay shut)
    if (await p.$('script[src="kit.js"]')) {
      const q = await c.newPage();
      let asked = 0;
      await q.route('**/kit.js', (r) => (asked++, r.abort()));
      await q.goto(`${origin}/${key}.html`).catch(() => {}); // it's cut short by the second try
      await q.waitForFunction(() => document.documentElement.className === 'plain').catch(() => {});
      await q.waitForTimeout(400);
      const [all, hid] = await q.evaluate(() => {
        const w = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT),
          n = [0, 0];
        while (w.nextNode()) {
          const words = w.currentNode.data.trim().split(/\s+/).filter(Boolean).length;
          let e = w.currentNode.parentElement;
          if (
            !words ||
            e.closest('script, style, dialog, [hidden], [aria-hidden=true], .sr, details:not([open]) > :not(summary)')
          )
            continue;
          n[0] += words;
          let o = e.checkVisibility({ visibilityProperty: true }) ? 1 : 0;
          for (; e; e = e.parentElement) o *= getComputedStyle(e).opacity;
          if (o < 0.3) n[1] += words;
        }
        return n;
      });
      if (asked !== 2) bad.push(`a script that didn’t arrive is asked for ${asked} times`);
      if (hid > all * 0.15) bad.push(`without its script ${hid} of ${all} words stay hidden`);
    }
  }
  await c.close();
  return { bad, note };
};

server.listen(0, async () => {
  const origin = `http://localhost:${server.address().port}`,
    browser = await chromium.launch({
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    });
  let wrong = 0;
  for (const key of pages) {
    // the computer page opens when the phone has had its first look, so its 3D doesn't slow the phone down
    let looked;
    const first = new Promise((r) => (looked = r)),
      open = (phone, f) =>
        visit(browser, origin, key, phone, f).catch((e) => ({
          bad: ['could not open: ' + String(e).slice(0, 160)],
          note: [],
        })),
      [a, b] = await Promise.all([open(true, looked).finally(looked), first.then(() => open(false))]),
      bad = [...a.bad.map((x) => 'phone: ' + x), ...b.bad.map((x) => 'computer: ' + x)];
    wrong += bad.length;
    console.log(
      `${bad.length ? 'NOT YET' : 'ok     '} ${key} (${[...a.note, ...b.note].join(', ')})${bad.map((x) => '\n          ' + x).join('')}`,
    );
  }
  // no picture is on two sites
  const home = {};
  for (const f of fs.readdirSync(__dirname))
    if (/\.(html|css)$/.test(f) && !/-system\.html$/.test(f))
      for (const [n] of fs.readFileSync(path.join(__dirname, f), 'utf8').matchAll(/(?<=img\/)[\w-]+\.\w+/g))
        (home[n] ??= new Set()).add(f.split('.')[0]);
  for (const [n, s] of Object.entries(home))
    if (s.size > 1) {
      wrong++;
      console.log(`NOT YET ${n} is on ${[...s].join(' and ')}`);
    }
  await browser.close();
  server.close();
  console.log(wrong ? `${wrong} things to fix on ${pages.length} pages` : `all ${pages.length} pages ok`);
  process.exitCode = wrong ? 1 : 0;
});
