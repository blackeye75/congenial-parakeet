// Design system pages show a button at rest, under the mouse and reached with the keyboard, all at once: every rule for these states
// is copied, with an attribute in place of :hover and the rest. This is a file, not a script in the page, because only a file waits for
// the stylesheets when the page itself is written by a script (system.html, see pack.py).
{
  const is = { hover: 'hover', 'focus-visible': 'focus', focus: 'focus', 'user-invalid': 'wrong' },
    at = /:(hover|focus-visible|focus|user-invalid)(?![-\w])/g,
    css = [];
  const read = (rules) => {
    for (const r of rules) {
      if (r.selectorText?.match(at)) css.push(r.cssText.replace(at, (_, s) => `[data-is=${is[s]}]`));
      else if (r.media && (r.conditionText.includes('hover') || matchMedia(r.conditionText).matches)) read(r.cssRules);
    }
  };
  for (const s of document.styleSheets) if (new URL(s.href ?? location).host === location.host) read(s.cssRules);
  document.head.append(Object.assign(document.createElement('style'), { textContent: css.join('') }));
  const rest = document.querySelector('[data-is]').previousElementSibling;
  for (const f of document.querySelectorAll('.demo.order'))
    f.style.setProperty('--r', getComputedStyle(rest).borderTopLeftRadius);
}
