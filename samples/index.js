// The page wears the colours of one sample at a time, and only that one plays its film: the tile under the pointer, or else the one nearest the middle.
const $$ = (q, e = document) => [...e.querySelectorAll(q)],
  media = (q) => matchMedia(q).matches,
  root = document.documentElement,
  bar = document.querySelector('meta[name=theme-color]');
const calm = media('(prefers-reduced-motion:reduce)'),
  phone = media('(max-width:820px)'),
  tiles = $$('.tile'),
  films = !calm && !navigator.connection?.saveData && !(phone && document.querySelector('.small'));
let now,
  over,
  later,
  changed = -1e9,
  seenY = scrollY,
  seenAt = 0;

function wear(t) {
  clearTimeout(later);
  if (!t || t === now) return;
  const wait = changed + 520 - performance.now();
  if (wait > 0) {
    later = setTimeout(pick, wait);
    return;
  } // never two changes within half a second
  if (now) stop(now);
  now = t;
  changed = performance.now();
  root.style.setProperty('--b', t.dataset.b);
  root.style.setProperty('--c', t.dataset.c);
  bar.content = t.dataset.b;
  if (films) play(t);
}
function play(t) {
  const v = document.createElement('video');
  v.muted = v.loop = v.playsInline = true;
  v.tabIndex = -1;
  v.src = `media/${phone && !t.dataset.p ? 'p/' : ''}${t.dataset.v}.mp4`;
  v.onplaying = () => v.classList.add('on');
  t.querySelector('.shot').append(v);
  v.play().catch(() => {});
}
const stop = (t) =>
  $$('video', t).forEach((v) => {
    v.classList.remove('on');
    setTimeout(() => {
      v.pause();
      v.remove();
    }, 300);
  });

function pick() {
  if (over) return wear(over);
  const speed = Math.abs(scrollY - seenY) / Math.max(1, performance.now() - seenAt);
  seenY = scrollY;
  seenAt = performance.now();
  if (speed > 2) {
    clearTimeout(later);
    later = setTimeout(pick, 140);
    return;
  } // flying past: wait until it slows down
  let best,
    d = 1e9;
  for (const t of tiles) {
    if (t.hidden) continue;
    const r = t.getBoundingClientRect(),
      q = Math.abs(r.top + r.height / 2 - innerHeight / 2) + Math.abs(r.left + r.width / 2 - innerWidth / 2) * 0.02;
    if (q < d) {
      d = q;
      best = t;
    }
  }
  if (d < innerHeight * 1.1) wear(best);
}
if (!calm) {
  let due;
  addEventListener(
    'scroll',
    () => {
      over = null;
      due ||= requestAnimationFrame(() => {
        due = 0;
        pick();
      });
    },
    { passive: true },
  );
  for (const t of tiles) {
    if (media('(hover:hover)')) {
      let soon;
      t.addEventListener('pointermove', () => {
        if (over === t || soon) return;
        soon = setTimeout(() => {
          soon = 0;
          over = t;
          wear(t);
        }, 90);
      });
      t.addEventListener('pointerleave', () => {
        clearTimeout(soon);
        soon = 0;
      });
    }
    t.addEventListener('focus', () => {
      if (t.matches(':focus-visible')) {
        over = t;
        wear(t);
      }
    });
  }
  addEventListener('load', () => setTimeout(pick, 300));
}

// Lumen opens in the colour you pressed, also where the address can't carry it
for (const t of $$('[data-p]'))
  t.addEventListener('click', () => {
    try {
      localStorage.setItem('lumen-pal', t.dataset.p);
    } catch {}
  });

// the bars of the other samples stand up around the pointer
const rest = document.querySelector('.rest'),
  bars = rest ? $$('b', rest) : [];
if (rest && !calm) {
  rest.addEventListener('pointermove', (e) => {
    const x = ((e.clientX - bars[0].parentNode.getBoundingClientRect().left) / innerWidth) * bars.length;
    bars.forEach((b, i) => (b.style.scale = `1 ${1 + 1.2 * Math.exp(-(((i + 0.5 - x) / 2.6) ** 2))}`));
  });
  rest.addEventListener('pointerleave', () => bars.forEach((b) => (b.style.scale = '')));
}

const copy = document.getElementById('copy'),
  said = copy?.textContent;
copy?.addEventListener('click', async () => {
  const a = copy.previousElementSibling;
  try {
    await navigator.clipboard.writeText(a.textContent);
    copy.textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren(a);
    copy.textContent = 'Press copy now';
  }
  setTimeout(() => (copy.textContent = said), 2400);
});

for (const b of $$('.pick button'))
  b.addEventListener('click', () => {
    for (const o of $$('.pick button')) o.setAttribute('aria-pressed', o === b);
    for (const t of tiles) t.hidden = !!b.dataset.k && t.dataset.k !== b.dataset.k;
    document.getElementById('n').textContent = `${tiles.filter((t) => !t.hidden).length} samples shown`;
    over = null;
    if (!calm) pick();
  });

// a link that ends in #slate opens that sample, so one site can be sent to one client
const one = location.hash.slice(1);
if (/^[a-z]+$/.test(one) && !document.getElementById(one))
  fetch(`${one}.html`)
    .then((r) => r.ok && location.replace(`${one}.html`))
    .catch(() => {});
