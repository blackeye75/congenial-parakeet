// The last steps of buying, booking or asking: a sheet with what was chosen, a short form, and a clear end. Loads after kit.js.
// order({title, lines:[[what, price]] or n => rows (a row's third value, a function, takes it out of the bag), many: up to how many of it, start: how many to begin with, extra:[[delivery, price]] or sum => rows, ask:[[label, type or [choices]]], go, done: text or (answers, n) => text}). It also asks for a name, and for an email if it hasn't asked for a phone number
const euro = (n) => '€' + n.toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0 });
const order = ({ title, lines = [], many = 1, start = 1, extra = [], ask = [], go = 'Send', done }) => {
  const d = document.createElement('dialog'),
    all = [...ask, ['Name'], ...(ask.some(([, k]) => k === 'tel') ? [] : [['Email', 'email']])],
    sum = (list) => list.reduce((s, [, v]) => s + (v || 0), 0);
  const known = { Name: 'name', Email: 'email', Address: 'street-address', Phone: 'tel' };
  const free = (label) => label.startsWith('Anything'); // these may stay empty
  const field = ([label, kind = 'text'], i) =>
    `<label>${label}${free(label) ? ' (only if there is)' : ''}${Array.isArray(kind) ? `<select name="${i}">${kind.map((o) => `<option>${o}</option>`).join('')}</select>` : `<input name="${i}" type="${kind}"${known[label] ? ` autocomplete="${known[label]}"` : ''}${free(label) ? '' : ' required'}>`}</label>`;
  const row = ([k, v, out], i) =>
    `<div><dt>${k}${out ? `<button type="button" class="x" data-out="${i}" aria-label="Remove ${k}">Remove</button>` : ''}</dt><dd>${v ? euro(v) : v === 0 ? 'Free' : ''}</dd></div>`;
  let n = Math.min(start, many);
  d.className = 'order';
  d.setAttribute('aria-labelledby', 'order-h');
  d.innerHTML = `<form>
    <header><h2 id="order-h" tabindex="-1" autofocus>${title}</h2><button type="button" class="x">Close</button></header>
    ${lines.length || extra.length ? '<dl></dl>' : ''}
    ${many > 1 ? '<div class="many"><span>How many</span><button type="button" class="btn" aria-label="One fewer">−</button><output aria-live="polite">1</output><button type="button" class="btn" aria-label="One more">+</button></div>' : ''}
    <div class="fields">${all.map(field).join('')}</div>
    <button class="btn send"></button>
    <small>This is a sample site. Nothing is sent, and nothing is charged.</small>
  </form>`;
  const form = $('form', d);
  const say = () => {
    const what =
        typeof lines === 'function' ? lines(n) : lines.map(([k, v]) => [n > 1 ? `${n} × ${k}` : k, v && v * n]),
      list = [...what, ...(typeof extra === 'function' ? extra(sum(what)) : extra)],
      total = sum(list);
    if ($('dl', d))
      $('dl', d).innerHTML =
        list.map(row).join('') +
        (list.length > 1 && total ? `<div class="sum"><dt>Total</dt><dd>${euro(total)}</dd></div>` : '');
    $$('[data-out]', d).forEach(
      (b) =>
        (b.onclick = () => {
          list[b.dataset.out][2]();
          lines(n).length ? say() : d.close();
        }),
    );
    $('.send', d).textContent = total ? `${go}, ${euro(total)}` : go;
    if (many > 1) $('output', d).textContent = n;
  };
  if (many > 1)
    $$('.many button', d).forEach(
      (b, i) =>
        (b.onclick = () => {
          n = clamp(n + (i ? 1 : -1), 1, many);
          say();
        }),
    );
  form.onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(form),
      a = all.map((_, i) => String(f.get(i)).trim()),
      end = document.createElement('div');
    end.className = 'end';
    end.innerHTML = `<h2 tabindex="-1"></h2><p></p>${$('dl', d)?.outerHTML.replace(/<button.*?<\/button>/g, '') || ''}<button class="btn">Back to the site</button><small>This is a sample site, so nothing was sent and nothing was charged.</small>`;
    $('h2', end).textContent = `Thank you, ${a[ask.length].split(' ')[0]}`;
    $('p', end).textContent = typeof done === 'function' ? done(a, n) : done;
    $('button', end).onclick = () => d.close();
    form.replaceWith(end);
    d.scrollTop = 0;
    $('h2', end).focus();
  };
  $('.x', d).onclick = () => d.close();
  say();
  order.show(d);
};
// the sheet comes in from the side, on a phone from below. A click beside it or Escape closes it
order.show = (d) => {
  d.onclick = (e) => {
    if (e.target === d) d.close();
  };
  d.onclose = () => d.parentNode.removeChild(d);
  d.addEventListener(
    'wheel',
    (e) => {
      if (d.scrollHeight <= d.clientHeight) e.preventDefault();
    },
    { passive: false },
  ); // the page behind stays where it is
  document.body.append(d);
  d.style.setProperty('--r', getComputedStyle($('.send,.end .btn', d)).borderTopLeftRadius);
  d.showModal();
  if (!still) {
    const way = innerWidth < 640 ? 'Y' : 'X';
    d.animate(
      {
        transform: Array.from(
          { length: 21 },
          (_, i) => `translate${way}(${((1 - settle((i / 20) * 0.7, 1.2, 1)) * 100).toFixed(2)}%)`,
        ),
      },
      { duration: 700 },
    );
  }
};
// A bag for the shops. put(what, price) adds a row, open() shows them; the menu button #bag counts them in its <output>. The rest of the options go to order()
const basket = ({ title = 'Your bag', empty, done, ...rest }) => {
  const rows = [],
    button = $('#bag'),
    tell = () => {
      $('output', button).textContent = rows.length;
    };
  const hollow = () => {
    const d = document.createElement('dialog');
    d.className = 'order';
    d.setAttribute('aria-labelledby', 'order-h');
    d.innerHTML = `<div class="end"><h2 id="order-h" tabindex="-1" autofocus>Your bag is empty</h2><p>Whatever you choose waits for you here.</p><button class="btn" type="button">Back to the shop</button></div>`;
    $('button', d).onclick = () => {
      d.close();
      empty?.();
    };
    order.show(d);
  };
  const open = () =>
    rows.length
      ? order({
          title,
          ...rest,
          lines: () =>
            rows.map(([what, price], i) => [
              what,
              price,
              () => {
                rows.splice(i, 1);
                tell();
              },
            ]),
          done: (...a) => {
            rows.length = 0;
            tell();
            return typeof done === 'function' ? done(...a) : done;
          },
        })
      : hollow();
  button.onclick = open;
  return {
    rows,
    open,
    put: (what, price) => {
      rows.push([what, price]);
      tell();
    },
  };
};
