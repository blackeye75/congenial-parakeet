// node pace.js key... : works out data-pace for a site and writes it into its page. Needs Playwright.
// CHECK=1 only measures the page as it is.
// Steps evenly through the story with motion frozen, measures how much the picture changes at each step, then gives busy steps more scroll and quiet ones less.
const { chromium } = require('playwright'),
  fs = require('fs'),
  N = 192,
  K = 32;
(async () => {
  const b = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  for (const key of process.argv.slice(2)) {
    const t0 = Date.now(),
      p = await b.newPage({ viewport: { width: 400, height: 240 }, reducedMotion: 'reduce' }),
      err = [];
    p.on('pageerror', (e) => err.push(e.message));
    await p.goto(`file://${__dirname}/${key}.html`);
    await p.waitForTimeout(700);
    await p.addStyleTag({ content: 'nav,.say{opacity:0!important}' });
    const [top, len, id, vh] = await p.evaluate((check) => {
      const t = document.querySelector('#tour,#run');
      if (check)
        return [t.offsetTop, t.offsetHeight - innerHeight, t.id, Math.round((t.offsetHeight / innerHeight) * 100)];
      delete t.dataset.pace;
      t.pace = null;
      return [t.offsetTop, t.offsetHeight - innerHeight, t.id, Math.round((t.offsetHeight / innerHeight) * 100)];
    }, !!process.env.CHECK);
    const says = await p.evaluate(() =>
      [...document.querySelectorAll('[data-r]')].map((e) => e.dataset.r.split(' ').map(Number)),
    );
    const d = [];
    for (let i = 0; i <= N; i++) {
      await p.evaluate(
        (y) =>
          new Promise((r) => {
            scrollTo({ top: y, behavior: 'instant' });
            poke();
            requestAnimationFrame(() => requestAnimationFrame(r));
          }),
        top + (len * i) / N,
      );
      const x = (await p.screenshot()).toString('base64');
      d.push(
        await p.evaluate(async (x) => {
          const i = new Image();
          i.src = 'data:image/png;base64,' + x;
          await i.decode();
          const c = document.createElement('canvas');
          c.width = 100;
          c.height = 60;
          const g = c.getContext('2d', { willReadFrequently: true });
          g.filter = 'blur(1px)';
          g.drawImage(i, 0, 0, 100, 60);
          const a = g.getImageData(0, 0, 100, 60).data,
            q = window.was;
          window.was = a;
          if (!q) return 0;
          let s = 0;
          for (let k = 0; k < a.length; k++) s += Math.abs(a[k] - q[k]);
          return ((s / a.length) * 4) / 3;
        }, x),
      );
    }
    await p.close();
    const v = d.slice(1),
      blur = (v, s) =>
        v.map((_, i) => {
          let a = 0,
            w = 0;
          v.forEach((x, j) => {
            const g = Math.exp(-((i - j) ** 2) / (2 * s * s));
            a += g * x;
            w += g;
          });
          return a / w;
        });
    const mean = v.reduce((a, b) => a + b) / N || 1,
      want = blur(
        v.map((x) => clamp(0.45 + 0.75 * (x / mean) ** 0.7, 0.55, 3.4)),
        3,
      ),
      add = () => {
        const sum = want.reduce((a, b) => a + b);
        let at = 0;
        return [sum, [0, ...want.map((x) => (at += x / sum))]];
      };
    let [sum, cum] = add();
    const spot = (q) => {
      const i = Math.min(N - 1, Math.floor(q * N));
      return cum[i] + (cum[i + 1] - cum[i]) * (q * N - i);
    };
    // every text stays for at least 72 percent of a screen of scrolling, so there is time to read it
    for (let r = 0; r < 12; r++) {
      for (const [a, b] of says) {
        const on = (spot(clamp(b)) - spot(clamp(a))) * (vh - 100);
        if (on < 72)
          for (let i = 0; i < N; i++) if ((i + 0.5) / N >= a && (i + 0.5) / N <= b) want[i] *= Math.min(1.5, 73 / on);
      }
      [sum, cum] = add();
    }
    const pace = Array.from({ length: K - 1 }, (_, i) => Math.round(spot((i + 1) / K) * 1000));
    const slow = (Math.max(...want) / sum) * N,
      quick = (Math.min(...want) / sum) * N;
    const read = says.map(([a, b]) => Math.round((vh - 100) * (spot(clamp(b)) - spot(clamp(a)))));
    console.log(
      key.padEnd(11),
      ((Date.now() - t0) / 1000) | 0,
      's  mean',
      mean.toFixed(1),
      ' busiest moment gets',
      slow.toFixed(1),
      'x the scroll, quietest',
      quick.toFixed(1),
      'x  ',
      ' still steps',
      v.filter((x) => x < mean * 0.05).length,
      ' text on for',
      read.join(' '),
      'vh',
      err[0] || '',
    );
    if (process.env.CHECK) continue;
    const f = `${__dirname}/${key}.html`,
      h = fs.readFileSync(f, 'utf8'),
      re = new RegExp(`(<section[^>]*id="${id}"[^>]*?)(?:(\\s+)data-pace="[^"]*")?(\\s*>)`);
    if (!re.test(h)) throw Error('no section in ' + key);
    fs.writeFileSync(
      f,
      h.replace(re, (_, tag, gap = ' ', end) => `${tag}${gap}data-pace="${pace.join(' ')}"${end}`),
    );
  }
  await b.close();
  function clamp(v, a = 0, b = 1) {
    return Math.min(b, Math.max(a, v));
  }
})();
