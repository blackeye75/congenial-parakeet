# Writes the two pages that show the samples: index.html with the best thirteen and your address, more.html with all the others.
import json
import re
from html import escape
from urllib.parse import quote
from sites import KINDS, BEST, S, FONTS
ME, SITE = json.load(open('me.json')), {s[0]: s for s in S}
best, rest = [SITE[k] for k in BEST], [s for s in S if s[0] not in BEST]
TO, ASK = ME['contact'], quote('What we do:\n\nWho our customers are:\n\nThe sample I liked:\n')  # an email address, or a WhatsApp number with its country code
assert '@' in TO or re.fullmatch(r'\+[1-9][0-9 ()-]{7,}', TO), 'me.json: contact is an email address, or a WhatsApp number that starts with + and the country code'
MAIL = f'mailto:{TO}?subject={quote("A website for my business")}&amp;body={ASK}' if '@' in TO else f'https://wa.me/{re.sub(r"[^0-9]", "", TO)}?text={ASK}'
PRICE = f'<p class="price">Websites like these start at {escape(ME["price"])}.</p>' if ME['price'] else ''

def name(s):  # the name in the site's own lettering
    font, _, spacing = s[5].partition(';'); size, _, family = font.partition('px '); style, size = size.rsplit(' ', 1) if ' ' in size else ('', size)
    italic, weight = ('font-style:italic;', style.split()[-1]) if 'italic' in style else ('', style)
    return f'<h3 style="--s:{size}px;{italic}font-weight:{weight};font-family:{family},system-ui;{spacing}">{escape(s[1])}</h3>'
def look(s): return f'data-b="{s[3]}" data-c="{s[4]}"'  # the page puts on these two colours when you point at the tile
def tile(i, s):
    kind, line = s[6].split('. ', 1)
    return f'''<a class="tile" style="--i:{i}" href="{s[0]}.html" data-v="{s[0]}" {look(s)}><span class="shot"><picture><source media="(max-width:820px)" srcset="media/p/{s[0]}.webp" width="432" height="768"><img src="media/{s[0]}.jpg" width="1200" height="675" alt=""{' fetchpriority="high"' if i == 0 else ' loading="lazy"' if i > 1 else ''}></picture></span>{name(s)}<p class="kind">{escape(kind)}</p><p class="line">{escape(line)}</p></a>'''
def lumen(s):
    three = ''.join(f'<a class="tile" href="lumen.html#{p}" data-v="lumen-{p}" data-p="{p}" {look(s)}><span class="shot"><picture><img src="media/lumen-{p}.jpg" width="720" height="720" alt="" loading="lazy"></picture></span><b>{p.title()}</b></a>' for p in ('violet', 'lime', 'red'))
    kind, line = s[6].split('. ', 1); return f'<div class="lumen"><div>{three}</div>{name(s)}<p class="kind">{escape(kind)}</p><p class="line">{escape(line)}</p></div>'
def small(i, s):
    return f'''<a class="tile" href="{s[0]}.html" data-v="{s[0]}" data-k="{s[2]}" {look(s)}><span class="shot"><picture><source media="(max-width:820px)" srcset="media/p/{s[0]}.webp" width="432" height="768"><img src="media/s/{s[0]}.webp" width="640" height="360" alt=""{' loading="lazy"' if i > 3 else ''}></picture></span>{name(s)}<p class="kind">{escape(s[6].split('. ', 1)[0])}</p><p class="line">{escape(s[6].split('. ', 1)[1])}</p></a>'''

def page(title, search, sites, body):
    need = {f.split(':')[0] for s in sites for f in [s[5].split('px ')[1].split(';')[0].strip("'").replace(' ', '+')]}; fonts = [f for f in FONTS if f.split(':')[0] in need]
    letters = quote(''.join(sorted(set(''.join(s[1] for s in sites))))); sheets = [fonts[n::2] for n in range(2)]
    return f'''<!DOCTYPE html>
<html lang="en" style="--b:{sites[0][3]};--c:{sites[0][4]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)}</title>
<meta name="claude:search" content="{escape(search)}">
<meta name="theme-color" content="{sites[0][3]}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,400..800&display=swap">
{chr(10).join(f'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{"&".join("family=" + f for f in fs)}&text={letters}&display=swap">' for fs in sheets)}
<link rel="stylesheet" href="index.css">
</head>
<body>
{body}
<script src="index.js"></script>
</body>
</html>
'''

open('index.html', 'w').write(page(f'{ME["name"]}, websites for small companies', 'Main page of a web designer who makes websites for small companies. Thirteen samples a client can open and try, from a camera shop to a law firm, each playing a short film of itself, and the page takes the colours of the one you point at. A link to forty-four more, and how to get in touch.', best, f'''<nav aria-label="Main"><a class="me" href="index.html">{escape(ME["name"])}</a><a class="all" href="more.html">{len(rest)} more<span> samples</span></a><a class="btn" href="#hire">Write to me</a></nav>
<main>
<header id="top"><h1>I design and build websites for small companies</h1><div><p class="what">These thirteen are samples I made to show what I can do. Open one and use it: shake the perfume, pull the pot, pick a bunk.</p>{PRICE}<a class="btn" href="#hire">Write to me</a></div></header>
<section id="wall"><h2 class="sr">Thirteen samples</h2>
{chr(10).join(tile(i, s) for i, s in enumerate(best[:-1]))}
{lumen(best[-1])}
</section>
<a class="rest" href="more.html"><span>{len(rest)} more samples</span><i aria-hidden="true">{''.join(f'<b style="background:{s[3]}"></b>' for s in rest)}</i></a>
<section id="hire"><h2>Tell me about your business</h2><div><p>Three things are enough: what you do, who your customers are, and which sample you liked. I’ll write back with questions and a price.</p>{PRICE}<a class="btn" href="{MAIL}">Write to me</a><p class="mail"><a href="{MAIL}">{escape(TO)}</a><button type="button" id="copy">Copy the {"address" if "@" in TO else "number"}</button></p></div></section>
</main>
<footer><p>{escape(ME["name"])}</p><small>The businesses, people and prices in the samples are made up.</small></footer>'''))

chips = f'<button type="button" aria-pressed="true" data-k="">All {len(rest)}</button>' + ''.join(f'<button type="button" aria-pressed="false" data-k="{k}">{n} {sum(s[2] == k for s in rest)}</button>' for k, n in KINDS)
open('more.html', 'w').write(page(f'{len(rest)} more sample websites, {ME["name"]}', f'Second page of the sample websites: {len(rest)} more, with buttons for shops, software, places to go, services, stories and games.', rest, f'''<nav aria-label="Main"><a class="me" href="index.html">{escape(ME["name"])}</a><a class="all" href="index.html"><span>The </span>best 13</a><a class="btn" href="index.html#hire">Write to me</a></nav>
<main><header id="top" class="low"><h1>{len(rest)} more samples</h1><p class="what">Each one is a whole website for a made-up business. Open one and use it.</p><div class="pick" role="group" aria-label="Show by kind">{chips}</div><p class="sr" aria-live="polite" id="n"></p></header>
<section id="wall" class="small"><h2 class="sr">More samples</h2>
{chr(10).join(small(i, s) for i, s in enumerate(rest))}
</section></main>
<footer><p><a href="index.html#hire">Want one like these? Write to me</a></p><small>The businesses, people and prices in the samples are made up.</small></footer>'''))
