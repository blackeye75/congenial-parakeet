# Writes the three design system pages. Each one loads its site's stylesheet, so the specimens are the real parts.
SITES = {
'wobble': dict(name='Wobble', home='wobble.html', theme='background:#ffd23f;color:#3b0a1e;--ink:#3b0a1e;--ground:#ffd23f', b='background:#fff3ea;--ground:#fff3ea', c='background:#1b3fe0;color:#fff3ea;--ink:#fff3ea;--ground:#1b3fe0', d='background:#f7b5c8;--ground:#f7b5c8',
  fonts='Bagel+Fat+One&family=Onest:wght@400;500;700', big='h1', word='wobble', idea='Glaze is the brand. One flat colour fills the whole screen, one pot sits on it in a second colour, and plum does all the talking.',
  colours=[('Bubblegum','#f7b5c8','#3b0a1e','Home ground'),('Custard','#ffd23f','#3b0a1e','Ground, or glaze on cobalt'),('Deep end','#1b3fe0','#fff3ea','Ground, or glaze on pink'),('Ketchup','#f0421f','#3b0a1e','Ground, or glaze on yellow'),('Milk','#fff3ea','#3b0a1e','Reading sections'),('Plum','#3b0a1e','#fff3ea','All text and solid buttons')],
  colour_note='Two colours and plum per screen, never three. When the ground changes, it floods out from the foot of the pot.',
  types=[('h2','Bagel Fat One','46 to 128 px, line height 0.88. Two to five words.','Wet clay'),('h3','Bagel Fat One, small','28 px. Names of things.','Moon jar'),('p','Onest medium','17 px, line height 1.5, up to 34 characters beside a pot.','Slowly, under a sheet. Rush this part and it cracks.')],
  parts=[('<button>Keep this pot</button><button class="line">New clay</button>','Buttons are pebbles: 52 px tall, fully round. Solid for the main thing, outline for the other one. They tip over slightly when you hover.'),('<label class="sw"><input type="radio" name="g" id="g1" checked><i style="--c:#1b3fe0"></i>Deep end</label><label class="sw"><input type="radio" name="g" id="g2"><i style="--c:#f0421f"></i>Ketchup</label>','Glaze picker. A drop of real colour, a name, and the chosen one fills in.'),('<dl style="width:220px"><dt>Height</dt><dd>13.5 cm</dd><dt>Holds</dt><dd>1,190 ml</dd></dl>','Facts sit in pairs, number on the right, digits the same width so they don’t jump while you shape the clay.'),('<svg viewBox="0 0 220 90" width="220" aria-hidden="true"><path d="M40 90q-26 -40 6 -80h48q32 40 6 80z" fill="#f0421f"/><path d="M82 10h12q32 40 6 80H82z" fill="#0002"/><ellipse cx="50" cy="46" rx="4" ry="14" fill="#fff9"/><path d="M36 82h68l-4 8H40z" fill="#c98a6b"/><path d="M150 90l-8 -56h60l-8 56z" fill="#1b3fe0"/><path d="M182 34h20l-8 56h-12z" fill="#0002"/><ellipse cx="156" cy="56" rx="3" ry="10" fill="#fff9"/><path d="M149 83h46l-1 7h-44z" fill="#c98a6b"/></svg>','Pots away from the wheel are drawn flat: one colour, one shadow plane on the right, one highlight, bare clay foot.')],
  space=[8,12,24,48,96], do=['Let one pot be the whole picture','Overlap the wheel with the headline','Write like someone with clay on their hands','Make things squash and settle'], dont=['Use gradients behind the pot','Put two pots of the same colour together','Use grey, or white on yellow','Set body text in Bagel Fat One']),
'hut': dict(name='Halden', home='hut.html', theme='background:#ffd9c2;color:#1c1147', b='background:#fff6ea', c='background:#130d3a;color:#fff6ea', d='background:#ffd9c2',
  fonts='Anybody:wdth,wght@50..150,400..900&family=Hanken+Grotesk:wght@400;600', big='h1', word='halden', idea='A map printed in layers, like cut paper. The colours follow the clock, so the page starts at breakfast and ends under the stars.',
  colours=[('Morning paper','#ffd9c2','#1c1147','The map, before you set off'),('Pine','#1f9d86','#1c1147','Low ground at midday'),('Afternoon','#f08a4b','#1c1147','Slopes after two o’clock'),('Coral','#ff6a4d','#1c1147','Map lines, the roof, buttons on hover'),('Alpenglow','#5b2a86','#fff6ea','Dusk'),('Night','#130d3a','#fff6ea','Sky, and reading sections')],
  colour_note='Land is always four steps of one family, low to high, with a line between each. Ink is violet-black by day and turns to paper after sunset.',
  types=[('h2','Anybody Black, width 110','40 to 108 px, line height 0.88. The home title stretches from width 50 to 150.','Out of the trees'),('h3','Anybody Extra Bold, width 115','26 px. Dishes, rooms, days.','Then plum cake'),('p','Hanken Grotesk','17 px, line height 1.5. Semi-bold when it sits on the landscape.','It’s two planks and a cable. One at a time, and don’t bounce it for photos.')],
  parts=[('<button>Hold these beds</button>','Buttons are signposts: 48 px tall, 4 px corners, coral on hover. One per screen.'),('<div id="nights" style="grid-template-columns:repeat(3,92px);margin:0"><button aria-pressed="false"><small>Sat</small><b>3</b><small>3 free</small></button><button aria-pressed="true"><small>Sun</small><b>4</b><small>9 free</small></button><button disabled><small>Wed</small><b>7</b><small>Full</small></button></div>','Night picker. Free, chosen and full differ in fill and in words, not only in colour.'),('<div style="position:relative;width:200px;height:50px"><div class="pin" style="left:20px;top:25px"><span>Bridge<br>1,460 m</span></div></div>','Place marks. A coral dot, the name, the height. Only on the flat map.'),('<svg viewBox="0 0 300 76" width="300" aria-hidden="true"><path d="M0 76V70L90 62L170 40L230 30L300 6V76z" fill="currentColor" opacity=".18"/><path d="M0 76V70L90 62L170 40V76z" fill="currentColor"/></svg>','Height profile. Shows where you are, and doubles as a handle to jump along the walk.')],
  space=[4,14,22,48,140], do=['Give every hour its own light','Keep shadows flat, one step darker','Let the landscape run to the edges','Say how far, how high, how long'], dont=['Use photos next to the paper world','Smooth the land into gradients','Shrink the title to fit more in','Promise a view the weather decides']),
'hum': dict(name='Hum', home='hum.html', theme='background:#fff;color:#000', b='background:#000;color:#fff;--bg:#000;--fg:#fff', c='background:#ff3d9a;color:#000', d='background:#fff;color:#000',
  fonts='Big+Shoulders+Display:wght@700;900&family=Schibsted+Grotesk:wght@400;600', big='h2', word='hum', idea='The picture is made by the sound. Sand on a plate settles where the plate is still, so every note draws its own figure and we never need another illustration.',
  colours=[('Plate','#ffffff','#000000','Day screens'),('Sand','#000000','#ffffff','Text, grains, night screens'),('Moving','#ff3d9a','#000000','What moves, what can be pressed, and tickets')],
  colour_note='Black and white do everything. Pink means motion: a grain in the air, a button under your finger. The ticket section is the one place it fills the screen.',
  types=[('h2','Big Shoulders Display Black','72 to 270 px, line height 0.86. As tall as the screen allows.','Slow Door'),('h3','Big Shoulders Display Black, small','30 to 54 px. Days, prices, ticket names.','Saturday'),('p','Schibsted Grotesk','17 px, line height 1.45, up to 28 characters beside a figure.','A steel door, a bow, and an hour.')],
  parts=[('<button>Hear the note</button><button aria-pressed="true">Turn sound off</button>','Buttons are blocks: 54 px tall, square corners. Pink when pressed or playing.'),('<input type="range" value="40" aria-label="Pitch, example" id="ex">','Pitch slider. A line and one pink block, as tall as the buttons.'),('<div class="n"><button aria-label="One fewer, example">−</button><output>2</output><button aria-label="One more, example">+</button></div>','Ticket counter. Big digits between two blocks.'),('<svg id="fig" viewBox="0 0 120 120" width="150" role="img" aria-label="The figure for 408 hertz"></svg>','Figures. Two wave counts make one pattern: 3 and 5 at 408 Hz. Higher notes draw finer lines.')],
  space=[12,16,24,48,120], do=['Let a note draw the picture','Set names as big as they’ll go','Start silent, and play only when asked','Leave the white empty'], dont=['Add a fourth colour','Round a corner','Use pink anywhere else','Draw a figure no note could make']),
}
for key, s in SITES.items():
    chips = ''.join(f'<div class="chip" style="background:{h};color:{t}"><b>{n}</b>{h}<span>{u}</span></div>' for n, h, t, u in s['colours'])
    types = ''.join(f'<div class="type"><{e}>{x}</{e}><p><b>{n}</b><br>{d}</p></div>' for e, n, d, x in s['types'])
    parts = ''.join(f'<div><div class="demo">{h}</div><p>{t}</p></div>' for h, t in s['parts'])
    space = ''.join(f'<div><i style="width:{v}px;height:{v}px"></i>{v}</div>' for v in s['space'])
    li = lambda a: ''.join(f'<li>{x}</li>' for x in a)
    fig = '''<script>
{ const s = document.getElementById('fig'), f = (x, y) => Math.cos(3*x)*Math.cos(5*y) - Math.cos(5*x)*Math.cos(3*y); let o = ''; for (let i = 0; i < 9000 && s; i++) { const a = Math.random(), b = Math.random(); if (Math.abs(f(a*Math.PI, b*Math.PI)) < .07) o += `<circle cx="${(a*120).toFixed(1)}" cy="${(b*120).toFixed(1)}" r=".8"/>`; } if (s) s.innerHTML = `<g fill="currentColor">${o}</g>`; }
</script>''' if key == 'hum' else ''
    open(f'{key}-system.html', 'w').write(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{s['name']} design system</title>
<meta name="claude:search" content="Design system for the sample website {s['name']}: its colours with hex values, type sizes, spacing, buttons and other parts, and a short list of do and don't.">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={s['fonts']}&display=swap">
<link rel="stylesheet" href="{key}.css">
<link rel="stylesheet" href="system.css">
</head>
<body class="sys">
<main>
<section style="{s['theme']};padding-top:0"><nav aria-label="Main" style="padding-inline:0"><b><a href="{s['home']}">{s['word']}</a></b><a class="all" href="{s['home']}">See the site</a><a class="all" href="index.html">All samples</a></nav>
<{s['big']} style="margin-top:clamp(40px,8vw,120px)">{'The rules of hum' if key == 'hum' else s['word']}</{s['big']}><p class="lede" style="font-size:21px;line-height:1.4">{s['idea']}</p></section>
<section style="{s['b']};padding-bottom:0"><h2>Colour</h2><p>{s['colour_note']}</p><div class="sw-row">{chips}</div></section>
<section style="{s['c']}"><h2>Type</h2>{types}</section>
<section style="{s['d']}"><h2>Parts</h2><div class="parts">{parts}</div></section>
<section style="{s['b']}"><h2>Space</h2><p>Five steps, in pixels. Side margins grow with the screen, from 16 to about 50.</p><div class="space">{space}</div></section>
<section style="{s['theme']}"><h2>Do and don’t</h2><div class="rules"><div><h3 style="margin-bottom:16px">Do</h3><ul class="r">{li(s['do'])}</ul></div><div><h3 style="margin-bottom:16px">Don’t</h3><ul class="r">{li(s['dont'])}</ul></div></div><p class="foot" style="margin-top:40px"><a class="btn" href="{s['home']}">See the site</a></p></section>
</main>
{fig}
</body>
</html>
''')
