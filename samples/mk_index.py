# Writes index.html: one panel for each sample. (key, name, kind, wide, ground, text, lettering, what it is and what to try)
from html import escape
from urllib.parse import quote
KINDS = [('shop', 'Shops'), ('soft', 'Software'), ('place', 'Places to go'), ('serv', 'Services'), ('story', 'Stories and games')]
S = [
('inkstorm','Inkstorm','story',1,'#0b0a10','#fff',"400 46px 'Dela Gothic One';letter-spacing:-.04em",'A ninja manga. Choose fire, lightning or water, hold the button to charge it, then let go.'),
('steep','Steep','shop',0,'#e4ebe6','#13231c',"400 46px Gloock;letter-spacing:-.02em",'Tea. Stir the cup with your pointer while it brews.'),
('ordinal','Ordinal','shop',0,'#c9ccce','#0d0f11',"200 44px Geologica;letter-spacing:-.05em",'A steel watch that shows your real time, then comes apart.'),
('fourlegs','Fourlegs','shop',0,'#2447e8','#fff',"800 46px 'Rethink Sans';letter-spacing:-.065em",'One chair. Watch it build itself, then repaint the room.'),
('horizon','Horizon Dome','place',1,'#000','#f6efe6',"400 34px 'Krona One';letter-spacing:-.06em",'A planetarium. Drag to orbit a black hole that bends its own light, then fall in.'),
('dew','Dewpoint','shop',0,'#f3b7a6','#4d1020',"500 50px Gabarito;letter-spacing:-.055em",'Skincare in a single drop. Poke it and it wobbles.'),
('moth','Moth','story',1,'#0c1230','#fff3c4',"400 62px 'Jersey 15'",'A pixel game you can play on the page. Fly at the lamps and the town lights up.'),
('verglas','Verglas','shop',0,'#170806','#ff8a4c',"600 60px 'Grenze Gotisch'",'Perfume. The glass bottle bends the words behind it.'),
('hush','Hush','shop',0,'#ff6a2b','#120d0a',"700 50px 'Bricolage Grotesque';letter-spacing:-.05em",'Headphones that turn the whole page quiet.'),
('ninetable','Nine Tables','place',0,'#120a0d','#f7e3c8',"400 44px Bellefair;letter-spacing:-.02em",'A restaurant lit by one candle that burns down as you scroll.'),
('northlight','Northlight','serv',0,'#e8e4dc','#1b1a18',"500 38px 'Inter Tight';letter-spacing:-.045em",'Architects. One day of sun moves around one house.'),
('seedling','Sow & So','shop',1,'#d9cdf6','#1b2a16',"400 48px 'Yeseva One';letter-spacing:-.035em",'Flower seeds. Start underground, grow for a summer, and end with three hundred more.'),
('blocky','Blocky','shop',1,'#ffe3ec','#22120e',"400 46px Chango;letter-spacing:-.05em",'Toy blocks with real weight. Pick one up, throw it, and scroll to tip the room.'),
('plainsight','Plain Sight','shop',0,'#12b76a','#000',"700 42px 'Atkinson Hyperlegible Next';letter-spacing:-.045em",'Glasses. The page is blurred until you look through them.'),
('slate','Slate','soft',0,'#0f2b2a','#eef3e6',"500 48px 'Funnel Display';letter-spacing:-.045em",'A bank card cut from metal. Type your name to engrave it.'),
('lumen','Lumen','serv',0,'#0c0716','#f5efff',"400 56px 'Instrument Serif';letter-spacing:-.02em",'A design studio on a night lake, in three colours.'),
('fold','Ondine','shop',0,'#ded7f0','#1a0b2e',"400 50px 'Bodoni Moda';letter-spacing:-.045em",'A silk square that falls, folds and flies. Push it.'),
('nighttrain','The Last 4:12','story',1,'#05070b','#f3e7cf',"500 46px Oswald;letter-spacing:-.02em",'A film told in one shot, from a viaduct at night to a station at dawn.'),
('relay','relay_','soft',1,'#f3f3f7','#17104a',"500 40px 'Martian Mono';letter-spacing:-.08em",'A developer platform. Spin a globe made of typed characters and follow one request home.'),
('elastic','Elastic','serv',0,'#00c26a','#07120c',"900 40px 'Roboto Flex';font-stretch:140%;letter-spacing:-.05em",'A typeface that squashes around your pointer.'),
('tuesday','Tuesday','soft',0,'#9fdcf2','#15181c',"600 46px 'Golos Text';letter-spacing:-.055em",'A calendar that clears one day, and turns it into a park.'),
('southpaw','Southpaw','place',0,'#c9dcf2','#14110f',"900 62px 'Saira Extra Condensed';letter-spacing:-.025em",'A boxing gym. Hit the bag. It keeps count.'),
('murmur','Murmur','soft',1,'#f3c9b0','#1d1a2f',"italic 400 50px 'Playfair Display';letter-spacing:-.045em",'Voice notes. Fifteen thousand birds turn into a voice, then into words.'),
('harrow','Harrow & Pell','serv',0,'#fff','#101010',"400 42px 'Libre Caslon Display';letter-spacing:-.03em",'A law firm. A wall of small print becomes one plain sentence.'),
('seventytwo','Seventy-two','shop',0,'#5ab2ec','#06263f',"800 40px 'Host Grotesk';letter-spacing:-.05em",'A film camera. Take it apart, then take pictures with it.'),
('longway','Long Way Round','shop',0,'#f6a9b8','#4a0a18',"400 34px Shrikhand",'Chocolate. Follow one hazelnut down the track to its box.'),
('trench','Nadir','place',0,'#06283d','#dff6ff',"400 54px 'Unica One'",'Deep-sea dives. Go down 10,900 metres in a small yellow submarine.'),
('sideb','Side B','shop',0,'#f2c230','#0c0c0c',"800 38px Unbounded;letter-spacing:-.07em",'A record shop. Scratch the record, then flick through the crate.'),
('filed','Filed','soft',0,'#79d3ea','#0b2140',"800 50px 'Reddit Sans';letter-spacing:-.06em",'Bookkeeping. A storm of receipts sorts itself into one number.'),
('wobble','wobble','shop',0,'#ffd23f','#3b0a1e',"400 48px 'Bagel Fat One'",'Pottery. Shape the clay yourself, then glaze it.'),
('hut','halden','place',0,'#ff6a4d','#1c1147',"900 34px Anybody;font-stretch:150%;letter-spacing:-.045em",'A mountain hut. Walk up the valley from morning to stars.'),
('hum','hum','place',0,'#fff','#000',"900 60px 'Big Shoulders Display';letter-spacing:-.015em",'A sound festival. Sand draws the shape of every note.'),
]
assert len(S) == 32 and sum(k[3] for k in S) == 8
FONTS = "Dela+Gothic+One Gloock Geologica:wght@200 Rethink+Sans:wght@800 Krona+One Gabarito:wght@500 Jersey+15 Grenze+Gotisch:wght@600 Bricolage+Grotesque:wght@700 Bellefair Inter+Tight:wght@500 Yeseva+One Chango Atkinson+Hyperlegible+Next:wght@700 Funnel+Display:wght@500 Instrument+Serif Bodoni+Moda Oswald:wght@500 Martian+Mono:wght@500 Roboto+Flex:wdth,wght@140,900 Golos+Text:wght@600 Saira+Extra+Condensed:wght@900 Playfair+Display:ital@1 Libre+Caslon+Display Host+Grotesk:wght@800 Shrikhand Unica+One Unbounded:wght@800 Reddit+Sans:wght@800 Bagel+Fat+One Anybody:wdth,wght@150,900 Big+Shoulders+Display:wght@900".split()
assert len(FONTS) == 32
letters = quote(''.join(sorted(set(''.join(s[1] for s in S)))))
def card(i, s):
    key, name, kind, wide, b, c, font, text = s
    pic = 'lumen-violet' if key == 'lumen' else key
    href = 'lumen.html#violet' if key == 'lumen' else f'{key}.html'
    go = f'<a href="{key}-system.html" aria-label="{escape(name)} design system">Design system</a>' if key != 'lumen' else ''.join(f'<a href="lumen.html#{p}" data-p="{p}" style="--d:{d}"><i></i>{p.title()}</a>' for p, d in [('violet','#b77bff'),('lime','#c6ff3d'),('red','#ff3b3b')])
    fam, _, rest = font.partition(';')
    more = '<img src="media/lumen-lime.jpg" data-p="lime" alt="" loading="lazy"><img src="media/lumen-red.jpg" data-p="red" alt="" loading="lazy">' if key == 'lumen' else ''
    return f'''<article id="{key}" data-k="{kind}"{' class="w"' if wide else ''} style="--b:{b};--c:{c}"><div class="pic" data-v="{pic}"><img src="media/{pic}.jpg" alt=""{'' if i < 5 else ' loading="lazy"'}>{more}</div><div class="txt"><h2 style="font:{fam},system-ui;{rest}"><a href="{href}">{escape(name)}</a></h2><p>{escape(text)}</p><div class="go">{go}</div></div></article>'''
chips = f'<button aria-pressed="true" data-k="">All 32</button>' + ''.join(f'<button aria-pressed="false" data-k="{k}">{n} <span>{sum(s[2] == k for s in S)}</span></button>' for k, n in KINDS)
open('index.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sample websites</title>
<meta name="claude:search" content="Main page for thirty-two sample websites a client can try, from a freelance web designer: {escape(', '.join(s[1] for s in S))}. Shops, software, places, services, stories and games. Each panel plays a moving preview and opens the site or its design system.">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Onest:wght@400;600&display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{'&'.join('family=' + f for f in FONTS[:16])}&text={letters}&display=swap">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{'&'.join('family=' + f for f in FONTS[16:])}&text={letters}&display=swap">
<style>
:root{{color-scheme:light;--gut:clamp(16px,2.6vw,40px)}}
*{{box-sizing:border-box;min-width:0;margin:0}}
body{{background:#fff;color:#111;font:400 17px/1.45 Onest,system-ui,sans-serif;overflow-x:clip;-webkit-font-smoothing:antialiased}}
a{{color:inherit}}:focus-visible{{outline:3px solid currentColor;outline-offset:3px}}
header{{padding:clamp(28px,6vh,72px) var(--gut) clamp(24px,4vh,44px);display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:18px 40px;align-items:end}}
h1{{font-size:clamp(38px,5.6vw,92px);font-weight:600;line-height:.98;letter-spacing:-.05em;text-wrap:balance;max-width:11em}}header p{{max-width:38ch;justify-self:end}}
.pick{{position:sticky;top:0;z-index:5;background:#fff;display:flex;gap:6px;padding:10px var(--gut);overflow-x:auto;scrollbar-width:none}}
.pick button{{flex:none;font:600 16px/1 Onest,system-ui,sans-serif;min-height:46px;padding:0 18px;border:0;border-radius:23px;background:#efefef;color:#111;cursor:pointer;transition:background-color .15s,color .15s}}.pick button span{{font-weight:400;margin-left:4px}}.pick button:hover{{background:#dcdcdc}}.pick button[aria-pressed=true]{{background:#111;color:#fff}}
#wall{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-flow:dense}}
article{{position:relative;display:flex;flex-direction:column;background:var(--b);color:var(--c);overflow:clip}}article[hidden]{{display:none}}.w{{grid-column:span 2}}
.pic{{position:relative;height:clamp(270px,25vw,420px);overflow:clip}}.pic>*{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 40%;transition:scale .8s cubic-bezier(.2,.8,.2,1),opacity .35s}}.pic video{{opacity:0}}.pic video.on{{opacity:1}}.pic [data-p]{{opacity:0}}
@media(hover:hover){{article:hover .pic>*{{scale:1.05}}}}
.txt{{flex:1;padding:14px 20px 12px;display:flex;flex-direction:column}}h2{{line-height:1.05!important;height:64px;display:flex;align-items:flex-end;white-space:nowrap}}h2 a{{text-decoration:none}}h2 a::after{{content:"";position:absolute;inset:0;z-index:1}}h2 a:focus-visible{{outline:0}}h2 a:focus-visible::after{{outline:4px solid var(--c);outline-offset:-8px}}
.txt p{{margin-top:8px;max-width:38ch}}.go{{margin-top:auto;padding-top:6px;display:flex;flex-wrap:wrap;gap:0 18px;font-weight:600}}.go a{{position:relative;z-index:2;min-height:44px;display:inline-flex;align-items:center;gap:7px;text-underline-offset:5px}}.go i{{width:16px;height:16px;border-radius:50%;background:var(--d)}}.go a[aria-current]{{text-decoration-thickness:3px}}
footer{{background:#111;color:#fff;padding:clamp(44px,6vw,96px) var(--gut)}}footer p{{font-size:clamp(24px,3vw,46px);line-height:1.15;letter-spacing:-.03em;max-width:24em;text-wrap:balance}}footer small{{display:block;margin-top:32px;font-size:15px;color:#ffffffc7}}
.sr{{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}}
@media(max-width:1180px){{#wall{{grid-template-columns:1fr 1fr}}.pic{{height:clamp(270px,40vw,460px)}}}}
@media(max-width:900px){{header{{grid-template-columns:1fr}}header p{{justify-self:start}}}}
@media(max-width:620px){{#wall{{grid-template-columns:1fr}}.w{{grid-column:auto}}.pic{{height:74vw}}.txt{{padding-inline:16px}}}}
@media(prefers-reduced-motion:reduce){{*{{transition:none!important}}}}
</style>
</head>
<body>
<header><h1>Thirty-two websites, and no two alike</h1><p>Open one, scroll it, push things around. Then tell me which feels closest to the site you want.</p></header>
<div class="pick" role="group" aria-label="Show by kind">{chips}</div>
<p class="sr" aria-live="polite" id="n"></p>
<main id="wall">
{chr(10).join(card(i, s) for i, s in enumerate(S))}
</main>
<footer><p>Your site wouldn’t be a copy of any of these. It would start from your own colours, words and customers.</p><small>The businesses, people and prices in all thirty-two are made up for these samples.</small></footer>
<script>
{{
const all = [...document.querySelectorAll('article')], chips = [...document.querySelectorAll('.pick button')];
chips.forEach(b => b.onclick = () => {{ chips.forEach(c => c.setAttribute('aria-pressed', c === b)); const k = b.dataset.k; all.forEach(a => a.hidden = k && a.dataset.k !== k); document.getElementById('n').textContent = `${{all.filter(a => !a.hidden).length}} sites shown`; const w = document.getElementById('wall'), p = document.querySelector('.pick'); if (p.getBoundingClientRect().top <= 0) scrollTo({{top:w.getBoundingClientRect().top + scrollY - p.offsetHeight}}); }});
// a preview is fetched when its panel comes near, plays only on screen, and never if the visitor asked for less motion
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {{ const io = new IntersectionObserver(l => l.forEach(e => {{ let v = e.target.querySelector('video'); if (e.isIntersecting) {{ if (!v) {{ v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.src = `media/${{e.target.dataset.v}}.mp4`; v.setAttribute('aria-hidden', 'true'); v.onplaying = () => v.classList.add('on'); e.target.querySelector('img').after(v); }} v.play().catch(() => {{}}); }} else v?.pause(); }}), {{threshold:.2}}); document.querySelectorAll('.pic').forEach(p => io.observe(p)); }}
// Lumen's panel shows the colour under the pointer, and remembers it for the big link
const L = document.getElementById('lumen'), pick = p => {{ L.querySelectorAll('.pic [data-p]').forEach(i => i.style.opacity = i.dataset.p === p ? 1 : 0); L.querySelectorAll('.go a').forEach(a => a.toggleAttribute('aria-current', a.dataset.p === p)); L.querySelector('h2 a').href = 'lumen.html#' + p; }};
for (const a of L.querySelectorAll('.go a')) for (const e of ['pointerenter', 'focus']) a.addEventListener(e, () => pick(a.dataset.p)); pick('violet');
// also left where Lumen looks for its colour, in case the address loses its ending
L.addEventListener('click', e => {{ const a = e.target.closest('a'); if (a) try {{ localStorage.setItem('lumen-pal', a.hash.slice(1)); }} catch {{}} }});
}}
</script>
</body>
</html>
''')
