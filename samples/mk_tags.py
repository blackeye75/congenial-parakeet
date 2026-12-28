# Writes into every page what Google, a browser tab and a shared link need, and the "Write to me" line at the end of each sample.
# The words come from the page's own first screen, your name and address from me.json. Safe to run again: it replaces what it wrote before.
import glob, json, re
from html import escape, unescape
from sites import S
ME = json.load(open('me.json')); NAME, KIND = {s[0]: s[1] for s in S}, {s[0]: s[6].split('. ')[0] for s in S}
OPEN, SHUT = '<!-- mk_tags.py -->', '<!-- /mk_tags.py -->'
HIRE = '<p class="hire">Want a site like this? <a href="index.html#hire">Write to me</a></p>'
HEAD = '''<script>
  document.documentElement.className = 'js';
  requestAnimationFrame(() => (document.drawn = true)); // the first frame is out: from now on, no words are hidden
  // a script of the page didn't arrive: ask once more, and after that show every word without it
  addEventListener(
    'error',
    ({ target }) => {
      if (target.tagName !== 'SCRIPT' || document.readyState === 'complete') return;
      if (performance.getEntriesByType('navigation')[0].type !== 'reload') return location.reload();
      document.documentElement.className = 'plain';
      document.body.classList.add('nogl');
    },
    true,
  );
</script>'''
OWN = {  # pages that aren't a sample
    'index': f'{ME["name"]} designs and builds websites for small companies. Thirteen samples to open and play with, from a perfume shop to a law firm.',
    'more': f'Forty-four more sample websites by {ME["name"]}: shops, services, places to go, software, stories and games. Open one and try it.',
    'lumen': f'{ME["name"]} designs and builds websites. A lake at night, in violet, lime or red, with one person who does all the work.',
}
SAY = {'smallhours', 'ordinal', 'relay', 'pith', 'wobble'}  # their first line leans on the headline, so the kind of business goes in front of it
def tag(pad, *parts):  # the way Prettier writes it: on one line if it fits in 120 letters
    line = f'{pad}<{" ".join(parts)} />'
    return line if len(line) <= 120 else f'{pad}<{parts[0]}\n' + ''.join(f'{pad}  {p}\n' for p in parts[1:]) + f'{pad}/>'
def plain(t): return re.sub(r'\s+', ' ', unescape(re.sub('<[^>]+>', '', t))).strip()
def about(key, page):
    if key in OWN: return OWN[key]
    if key.endswith('-system'): return f'The design system of {NAME[key[:-7]]}: its colours, type, buttons, pictures and motion. A sample website by {ME["name"]}.'
    text, name, by = plain(re.search(r'class="what[^"]*"[^>]*>(.*?)</p>', page, re.S)[1]), NAME[key], f' A sample website by {ME["name"]}.'
    if key in SAY: text = f'{KIND[key]}. {text}'
    if name.lower() not in text.lower(): text = f'{name}. {text}'
    while len(text + by) > 170: text = re.match(r'(.*[.!?])\s', text)[1]
    return text + by
if __name__ == '__main__':
    for f in sorted(glob.glob('*.html')):
        page = open(f).read(); key = f[:-5]; pic = key.removesuffix('-system') if key not in OWN else {'lumen': 'lumen-violet'}.get(key, 'index'); icon = pic if pic in NAME else 'lumen'
        page = re.sub(' *' + re.escape(OPEN) + '.*?' + re.escape(SHUT) + '\n', '', page, flags=re.S); d = about(key, page); assert 50 <= len(d) <= 170, (f, len(d), d)
        head = re.search(r'( *)<title>(.*?)</title>\n(\s*<meta\s+name="claude:search"[^>]*>\n)?', page); pad, title, at = head[1], head[2], head.end()
        about_, icon_ = f'content="{escape(d)}"', f'href="icon/{icon}.png"'
        page = page[:at] + '\n'.join([pad + OPEN, tag(pad, 'meta', 'name="description"', about_), tag(pad, 'link', 'rel="icon"', icon_), tag(pad, 'link', 'rel="apple-touch-icon"', icon_), tag(pad, 'meta', 'property="og:type"', 'content="website"'), tag(pad, 'meta', 'property="og:title"', f'content="{title}"'),
            tag(pad, 'meta', 'property="og:description"', about_), tag(pad, 'meta', 'property="og:image"', f'content="{ME["site"]}media/{pic}.jpg"'), tag(pad, 'meta', 'name="twitter:card"', 'content="summary_large_image"'), *([pad + l for l in HEAD.split('\n')] if 'kit.js' in page else []), pad + SHUT, '']) + page[at:]
        if key in NAME and key not in OWN:  # the last line of the footer
            page = re.sub(r'\n *<p class="hire">.*?</p>', '', page, flags=re.S); at = page.rindex('\n', 0, page.rindex('</footer>')); pad = re.match(r'\n( *)', page[at:])[1]
            page = page[:at] + f'\n{pad}  {HIRE}' + page[at:]
        open(f, 'w').write(page)
