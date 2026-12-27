# Writes into every page what Google, a browser tab and a shared link need, and the "Write to me" line at the end of each sample.
# The words come from the page's own first screen, your name and address from me.json. Safe to run again: it replaces what it wrote before.
import glob, json, re
from html import escape, unescape
from sites import S
ME = json.load(open('me.json')); NAME, KIND = {s[0]: s[1] for s in S}, {s[0]: s[6].split('. ')[0] for s in S}
OPEN, SHUT = '<!-- mk_tags.py -->', '<!-- /mk_tags.py -->'
HIRE = '<p class="hire">Want a site like this? <a href="index.html#hire">Write to me</a></p>'
OWN = {  # pages that aren't a sample
    'index': f'{ME["name"]} designs and builds websites for small companies. Thirteen samples to open and play with, from a perfume shop to a law firm.',
    'more': f'Forty-four more sample websites by {ME["name"]}: shops, services, places to go, software, stories and games. Open one and try it.',
    'lumen': f'{ME["name"]} designs and builds websites. A lake at night, in violet, lime or red, with one person who does all the work.',
}
SAY = {'smallhours', 'ordinal', 'relay', 'pith', 'wobble'}  # their first line leans on the headline, so the kind of business goes in front of it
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
        page = re.sub(re.escape(OPEN) + '.*?' + re.escape(SHUT) + '\n', '', page, flags=re.S); d = about(key, page); assert 50 <= len(d) <= 170, (f, len(d), d)
        title = re.search('<title>(.*?)</title>', page)[1]; at = re.search(r'<title>.*?</title>\n(<meta name="claude:search"[^>]*>\n)?', page).end()
        page = page[:at] + f'''{OPEN}
<meta name="description" content="{escape(d)}">
<link rel="icon" href="icon/{icon}.png"><link rel="apple-touch-icon" href="icon/{icon}.png">
<meta property="og:type" content="website"><meta property="og:title" content="{title}"><meta property="og:description" content="{escape(d)}"><meta property="og:image" content="{ME["site"]}media/{pic}.jpg"><meta name="twitter:card" content="summary_large_image">
{SHUT}
''' + page[at:]
        if key in NAME and key not in OWN:
            page = re.sub(r'<p class="hire">.*?</p>', '', page); page = page[:page.rindex('</footer>')] + HIRE + page[page.rindex('</footer>'):]
        open(f, 'w').write(page)
