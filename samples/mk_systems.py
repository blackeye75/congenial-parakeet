# Writes the design system pages. Each one loads its site's own stylesheets, so the specimens are the real parts. It stops when a line, a button or a picture shown here is no longer on the site.
SITES = {
'wobble': dict(name='Wobble', home='wobble.html', theme='background:#f7b5c8;color:#3b0a1e;--ink:#3b0a1e;--ground:#f7b5c8', b='background:#fff3ea;--ground:#fff3ea', c='background:#1b3fe0;color:#fff3ea;--ink:#fff3ea;--ground:#1b3fe0', d='background:#ffd23f;color:#3b0a1e;--ink:#3b0a1e;--ground:#ffd23f',
  big='h1', word='wobble', idea='You make the pot yourself, in three steps: shape, glaze, fire. One flat colour fills the screen, the pot turns on it in a second colour, and plum does all the talking.',
  colours=[('Bubblegum','#f7b5c8','#3b0a1e','First ground, or a glaze'),('Custard','#ffd23f','#3b0a1e','Ground, or a glaze'),('Deep end','#1b3fe0','#fff3ea','Ground, or a glaze'),('Ketchup','#f0421f','#000','The foot of the page, or a glaze'),('Milk','#fff3ea','#3b0a1e','The shelf, and everything to read'),('Warm kiln','#ffb08a','#3b0a1e','The first firing, and nowhere else'),('Plum','#3b0a1e','#fff3ea','All text and solid buttons')],
  colour_note='Two colours and plum on the wheel, never three. A glaze always stands on the ground it looks best on.',
  types=[('h2','Bagel Fat One','48 to 120 px, line height 0.9. On the wheel it goes up to 175.','Pick a glaze'),('h3','Bagel Fat One, small','26 to 32 px. Names of pots.','Moon jar'),('p','Onest Medium','17 to 18 px, line height 1.5. Beside the pot it’s 19 to 25.','It goes on like milk and comes out like glass. All four are lead-free and safe with food.')],
  parts=[('<button>Pick a glaze</button><button class="line">Back to the wheel</button>','Buttons are pebbles: 54 px tall and fully round. Solid for the main thing, a 2.5 px outline for the other one.'),('<div class="sws"><label class="sw"><input type="radio" name="g" checked><i style="--c:#1b3fe0"></i>Deep end</label><label class="sw"><input type="radio" name="g"><i style="--c:#f0421f"></i>Ketchup</label></div>','Glaze picker. A drop of the real colour and a name. The chosen one fills with plum.'),('<div class="knobs" style="margin:0;width:100%"><label>Height<input type="range" min="0" max="10" value="4"></label><label>Belly<input type="range" min="0" max="10" value="7"></label></div>','Sliders shape the clay. A 4 px line, and a round handle that’s easy to hold with a thumb.'),('<div class="plank" style="position:static;width:100%;padding:12px 16px;flex-wrap:wrap"><div class="steps"><button aria-current="step">1 Shape</button><button>2 Glaze</button><button>3 Fire</button></div><p><b>€36</b></p></div>','The bar at the bottom. Where you are, what it costs so far, and one button to go on. It never leaves the screen while you’re making the pot.')],
  space=[8,18,28,48,96], do=['Let one pot be the whole picture','Keep the words clear of the wheel','Show the size and the price while the clay moves','Make things hop, squash and settle'], dont=['Use a gradient behind the pot','Put a pot on a ground of its own colour','Use grey, or white on yellow','Set body text in Bagel Fat One']),
'hut': dict(name='Halden', home='hut.html', theme='background:#ffd9c2;color:#1c1147', b='background:#fff6ea', c='background:#130d3a;color:#fff6ea', d='background:#ffd9c2',
  big='h1', word='halden', idea='A map printed in layers, like cut paper. The colours follow the clock, so the walk starts at breakfast and ends under the stars, and then you pick your bunk.',
  colours=[('Morning paper','#ffd9c2','#1c1147','The map, before you set off'),('Pine','#1f9d86','#1c1147','Low ground at midday'),('Afternoon','#f08a4b','#1c1147','Slopes after two o’clock'),('Coral','#ff6a4d','#1c1147','Map lines, the roof, the button that books'),('Alpenglow','#5b2a86','#fff6ea','Dusk, and the people in the bunks'),('Night','#130d3a','#fff6ea','The sky at the end, and the bunks')],
  colour_note='Land is always four steps of one family, low to high, with a line between each. Ink stays violet-black all day, because words on the landscape always sit on a piece of cut paper.',
  types=[('h2','Anybody Black, a little wide','38 to 86 px, line height 0.92. The home title goes up to 122 and is wider still.','Out of the trees'),('h3','Anybody Extra Bold, a little wide','25 to 36 px. Names of things.','Plum cake'),('p','Hanken Grotesk','18 px, line height 1.5. On a trail sign it goes up to 22.','Two planks and a cable. One at a time.')],
  parts=[('<div style="background:var(--paper);clip-path:polygon(0 0,calc(100% - 58px) 0,100% 50%,calc(100% - 58px) 100%,0 100%);padding:28px 84px 30px 28px;max-width:480px"><h3>The zigzags</h3><p style="margin-top:12px">Twenty-two corners. Go slower than you want to.</p></div>','Trail sign. Each stop on the walk gets one, and it always points up the path.'),('<button style="background-color:var(--coral);color:var(--ink)">Hold these bunks</button><button>See the way up</button>','Buttons are signposts: 58 px tall, 4 px corners. Coral books something, ink takes you further.'),('<div id="nights" style="grid-template-columns:repeat(3,92px);background:var(--night);color:var(--paper);padding:14px"><button aria-pressed="false"><i>Sat</i><b>3</b><small>3 free</small></button><button aria-pressed="true"><i>Sun</i><b>4</b><small>9 free</small></button><button disabled><i>Wed</i><b>7</b><small>Full</small></button></div>','Night picker. Free, chosen and full differ in fill and in words, not only in colour.'),('<div style="position:relative;width:200px;height:50px"><div class="pin" style="left:20px;top:25px"><span>Last trees<br>1,890 m</span></div></div>','Place marks. A coral dot, the name, the height. Only on the flat map.'),('<span class="isle a" style="width:240px;margin:30px"><i></i><i></i><img src="img/hut-stove.webp" width="800" height="672" alt=""></span>','Photographs are cut along a contour line, with two more lines round them, so they belong to the map.'),('<svg viewBox="0 0 300 76" width="300" aria-hidden="true"><path d="M0 76V70L90 62L170 40L230 30L300 6V76z" fill="currentColor" opacity=".18"/><path d="M0 76V70L90 62L170 40V76z" fill="currentColor"/></svg>','Height profile. It shows where you are, and you can drag along it to jump up the path.')],
  space=[4,14,28,58,136], do=['Give every hour its own light','Keep shadows flat, one step darker','Let the landscape run to the edges','Say how far, how high, how long'], dont=['Put a photograph in a square box','Smooth the land into gradients','Shrink the title to fit more in','Promise a view the weather decides']),
'hum': dict(name='Hum', home='hum.html', theme='background:#fff;color:#000', b='background:#000;color:#fff;--bg:#000', c='background:#ff3d9a;color:#000', d='background:#fff;color:#000',
  big='h1', bigcss='font-size:clamp(58px,7.4vw,142px);', h3='font-size:clamp(34px,3.2vw,60px);', word='hum', idea='The picture is made by the sound. Sand on a plate settles where the plate is still, so every note draws its own figure, and the festival never needs another illustration.',
  colours=[('Plate','#ffffff','#000000','Day screens, tickets'),('Sand','#000000','#ffffff','Text, grains, the plate you play'),('Moving','#ff3d9a','#000000','What sounds, what you chose, and the box office')],
  colour_note='Black and white do everything. Pink means a note is sounding or a thing is yours. The ticket section is the one place it fills the screen.',
  types=[('h2','Big Shoulders Display Black','58 to 142 px, line height 0.88. The last word fills the screen.','Pick what you want to hear'),('h3 style="font-size:clamp(34px,3.2vw,60px)"','Big Shoulders Display Black, small','28 to 60 px. Days, names and hertz. On a ticket up to 96.','Mother of Pylons'),('p','Schibsted Grotesk','18 to 24 px, line height 1.35 to 1.45. Labels are 14 to 16.','Nine fridges, tuned by hand until they agree.')],
  parts=[('<button class="line" aria-pressed="true">Hear the note</button><button class="line">Shake the sand</button><button>Get tickets</button>','Buttons are blocks: 58 px tall, square corners. Pink while the note is sounding.'),('<button class="act" aria-pressed="false" style="width:210px;height:140px"><time>20:30</time><b>The Long E</b><small>Main hall</small></button><button class="act" aria-pressed="true" style="width:210px;height:140px"><time>14:00</time><b>Kettle</b><small>Boiler room</small></button>','Timetable. A block is as tall as the concert is long. Tap one and it joins your list.'),('<div style="background:#000;padding:0 22px;width:100%;display:flex"><input type="range" value="40" aria-label="Pitch, example"></div>','Pitch slider. A line and one pink block, as tall as the buttons.'),('<svg id="fig" viewBox="0 0 120 120" width="150" role="img" aria-label="A figure in sand"></svg>','Figures. Two wave counts make one pattern, here 3 and 5. Higher notes draw finer lines.'),('<div id="tix" style="margin:0;width:100%;background:var(--pink);padding:18px"><article><h3>One day</h3><b class="fig">€38</b></article></div>','Ticket. A name, one line about it, and a price on the stub. The notches are cut out, so the ground shows through.')],
  space=[14,20,34,58,120], do=['Let a note draw the picture','Set names as big as they’ll go','Start silent, and play only when asked','Leave the white empty'], dont=['Add a fourth colour','Round a corner','Use pink for decoration','Draw a figure no note could make']),
'seventytwo': dict(name='Seventy-two', home='seventytwo.html', theme='background:#5ab2ec;color:#06263f;--ink:#06263f;--bg:#5ab2ec', b='background:#f3f1ea;color:#101214;--ink:#101214;--bg:#f3f1ea', c='background:#101214;color:#f3f1ea;--ink:#f3f1ea;--bg:#101214', d='background:#fff;color:#101214;--ink:#101214;--bg:#fff',
  big='h1', bigcss='font-size:clamp(60px,12vw,190px);', word='Seventy-two', idea='It’s a shop page from the first second. The camera stands on a ground of its own colour in front of a huge white 72, and the price and the button are right beside it.',
  colours=[('Pool','#5ab2ec','#06263f','Ground for the blue camera'),('Fern','#4aa564','#03200d','Ground for the green one'),('Bone','#e6decd','#2a2318','Ground for the pale one'),('Soot','#3b3e44','#f4f2ec','Ground for the black one'),('Darkroom','#101214','#f3f1ea','Text, buttons, the roll of film'),('Shutter','#f03a24','#101214','The button on the camera, the mark on the ring')],
  colour_note='Each camera colour comes as four steps: ground, body, grip and ink. Change the camera and all four change together.',
  types=[('h2','Host Grotesk Bold','38 to 76 px, line height 1, set tight. Says one fact.','Nine parts, all for sale'),('h3','Host Grotesk Bold, small','20 px. Names of parts.','Light ring'),('p','Host Grotesk','18 to 19 px, line height 1.5. In lists it’s 16.','One screwdriver opens it. Each part comes with a page that shows how to swap it.')],
  parts=[('<button>Add to bag, €240</button>','Buttons have the camera’s corners: 12 px. The main one is 68 px tall and always says the price.'),('<div class="views" style="position:static"><button aria-pressed="true">Front</button><button aria-pressed="false">Back</button><button aria-pressed="false">Top</button><button aria-pressed="false">Lens</button></div>','View buttons. They turn the camera to a side, for people who can’t or don’t want to drag it.'),('<label class="sw"><input type="radio" name="g" checked aria-label="Pool"><i style="--c:#3f9fe2"></i></label><label class="sw"><input type="radio" name="g" aria-label="Fern"><i style="--c:#2f8f4e"></i></label><label class="sw"><input type="radio" name="g" aria-label="Bone"><i style="--c:#e9e1d0"></i></label><label class="sw"><input type="radio" name="g" aria-label="Soot"><i style="--c:#2a2c31"></i></label>','Colour picker. The square is the plastic itself. The name of the chosen one is written above the row.'),('<label class="add" style="width:100%;margin:0"><input type="checkbox"><span><b>Ten more rolls of film</b>Colour, 200 speed. That’s 720 pictures.</span><b>€85</b></label>','Extra. One line under the colours, never a window in your way.'),('<details style="width:100%"><summary>Where do I get film?</summary><p>Any shop that sells 35 mm film. Ours is €9 a roll, and it’s fresh.</p></details>','Questions. A 1.5 px line, a plus that turns into a cross, and a short answer.')],
  space=[6,14,28,60,110], do=['Match the ground to the camera','Keep the price and the button on the first screen','Show the part, then name it','Let the 72 stand behind the camera'], dont=['Use red for anything but the shutter and the mark','Put a pattern or a gradient behind the camera','Turn the camera when nobody asked','Use a word the manual wouldn’t']),
'longway': dict(name='Long Way Round', home='longway.html', theme='background:#f6a9b8;color:#4a0a18', b='background:#fff1ea', c='background:#f6a9b8;color:#4a0a18', d='background:#fff1ea;color:#4a0a18',
  big='h1', word='Long Way Round', idea='Everything in the shop is red or pink, so the only brown thing on screen is the chocolate. Your eye follows it without being told to.',
  colours=[('Marshmallow','#f6a9b8','#4a0a18','Walls, and every ground'),('Track red','#cf1f2e','#fff1ea','The track, headings, buttons'),('Cocoa','#4a0a18','#f6a9b8','Text, and the foot of the page'),('Paper case','#fff1ea','#4a0a18','Liners, and words on red'),('Copper','#e08a58','#4a0a18','Machines only'),('Chocolate','#33130b','#fff1ea','Chocolate only')],
  colour_note='Copper and chocolate are materials, not interface colours. They belong to the picture and never to a button or a heading.',
  types=[('h2','Shrikhand','42 to 84 px, line height 0.94. The title goes up to 112. It leans forward, like the track.','And a roll in the crumbs'),('h3','Shrikhand, small','26 px. Short labels and prices.','By post'),('p','Albert Sans Medium','18 px, line height 1.5, up to 36 characters beside the track.','Hot nuts make dull chocolate.')],
  parts=[('<button>Fill it for me</button>','Buttons are rounded like the track: 52 px tall, full ends. They darken to cocoa on hover.'),('<div class="pick" style="width:100%"><button><i style="--c:#5a2a16"></i>Hazelnut crumb<small>€2.40</small></button><button><i style="--c:#c4182c"></i>Cherry dome<small>€2.60</small></button></div>','Picker. One full-width row for each chocolate, with a red rule between. The row slides 10 px when you point at it.'),('<div class="sum" style="margin:0"><output>€11.60</output></div>','Price. Always in the sign lettering, always the running total.'),('<p style="font-weight:500">Yours is already in the middle. Tap to add the rest.</p>','Hints. Two short sentences. The second one says what to do.')],
  space=[10,16,28,52,100], do=['Keep brown for the chocolate','Hang everything on the wall, so it casts a shadow','Let the track lead into the next screen','Leave clear wall behind the words'], dont=['Set a paragraph in Shrikhand','Put red words on the red track','Add a second object that moves','Hurry the nut']),
'verglas': dict(name='Verglas', home='verglas.html', theme='background:#a9c4bd;color:#07231f;--ink:#07231f;--bg:#a9c4bd', b='background:#e9e6f7;color:#2a16a8;--ink:#2a16a8;--bg:#e9e6f7', c='background:#170806;color:#ff8a4c;--ink:#ff8a4c;--bg:#170806', d='background:#a9c4bd;color:#07231f;--ink:#07231f;--bg:#a9c4bd',
  big='h1', bigcss="font:600 clamp(96px,23vw,360px)/1.02 'Grenze Gotisch',serif;", h3='font-weight:600;font-size:22px;', word='Verglas', idea='One huge word, one glass bottle in front of it. The glass bends the word, so the lettering is never the same twice.',
  colours=[('Rain','#a9c4bd','#07231f','Ground, with near-black green ink'),('Ember','#170806','#ff8a4c','Ground, with orange ink'),('Frost','#e9e6f7','#2a16a8','Ground, with ultraviolet ink'),('Leaf','#4fb79d','#07231f','Rain, the middle layer'),('Birch','#ff7a2b','#170806','Ember, the middle layer'),('Mint','#b9b4ff','#2a16a8','Frost, the middle layer')],
  colour_note='Two colours for each scent: ground and ink. Words, lines and buttons all share the ink. The only other colours are the three liquids in the bottle.',
  types=[('h2','Grenze Gotisch SemiBold','54 to 112 px, line height 0.86. Names and short headings.','Hour by hour'),('h2 style="font:500 clamp(27px,2.4vw,34px)/1.15 var(--font);letter-spacing:-.02em"','Figtree Medium','27 to 34 px, line height 1.15. One sentence for each scent.','The five minutes after a storm'),('p','Figtree','18 to 19 px, line height 1.5.','Cold stone, crushed ivy, and a garden two streets away.')],
  parts=[('<button class="main">Add Rain, €118</button><button>Three samples, €9</button>','Buttons are cut square, 54 px tall, with a 1.5 px line. Filled for buying, open for the smaller step.'),('<div class="pick" style="position:static;width:100%;height:88px;padding:0"><button aria-pressed="true" style="padding:0 16px;--a:#4fb79d;--b:#0c5c4c"><b>Rain</b></button><button aria-pressed="false" style="padding:0 16px"><b>Ember</b></button><button aria-pressed="false" style="padding:0 16px"><b>Frost</b></button></div>','Scent bar. It stays at the bottom of the screen, so you can change the scent wherever you are.'),('<div class="now" style="position:static;width:100%;max-width:360px"><dl style="margin:0"><div><dt><i style="background:#d4f0ea"></i>First</dt><dd>Wet slate</dd></div><div><dt><i style="background:#4fb79d"></i>Then</dt><dd>Ivy leaf</dd></div><div><dt><i style="background:#0c5c4c"></i>Last</dt><dd>Oakmoss</dd></div></dl></div>','Notes. Always three, listed in the order the layers float in the bottle. Each dot is the colour of its layer.'),('<label class="time" style="margin:0;width:100%"><span class="sr">Hours, example</span><input type="range" min="0" max="8" step=".05" value="3"><span class="marks" aria-hidden="true"><i>Now</i><i>2 h</i><i>4 h</i><i>6 h</i><i>8 h</i></span></label>','Hour slider. A thin line and a big round handle. The note you’d smell at that hour is written across the screen.')],
  space=[10,16,28,54,88], do=['Put the bottle in front of the word','Give each scent its own bottle','Light the dark scent from behind','Let people shake it'], dont=['Set a paragraph in blackletter','Mix the inks of two scents','Round a corner, unless it’s glass','Describe a scent with nothing but adjectives']),
}
from systems_more import MORE
import re
from html import unescape
def lum(h):
    h = h.lstrip('#'); h = h if len(h) == 6 else ''.join(c*2 for c in h)
    return sum(w*(v/12.92 if v <= .03928 else ((v + .055)/1.055)**2.4) for w, v in zip((.2126, .7152, .0722), (int(h[i:i+2], 16)/255 for i in (0, 2, 4))))
def con(a, b):
    a, b = sorted((lum(a), lum(b))); return (b + .05)/(a + .05)
flat = lambda t: re.sub(r'\s+', ' ', unescape(re.sub('<[^>]*>', ' ', t))).strip().lower()
def check(key, s, site):
    here, code, bad = flat(site), re.sub(r'\s+', ' ', site.replace('&nbsp;', ' ')).lower(), []
    said = [x for *_, x in s['types']] + [b for h, _ in s['parts'] for b in re.findall(r'<(?:button|a)[^>]*>(.*?)</(?:button|a)>', h)]
    for q in map(flat, said):
        # a label with a price or a name in it is put together by the page's script, so its words are looked for one by one
        if q and q not in here and q not in code and not all(w in code for w in re.findall(r"[^\W\d]{4,}", q)): bad.append(q)
    bad += [p for h, _ in s['parts'] for p in re.findall(r'img/([\w-]+)\.webp', h) if p not in site and p.rsplit('-', 1)[0] + '-' not in site]
    pale = [n for n, h, t, _ in s['colours'] if con(h, t) < 4.5]; assert not pale, f'{key}: words on {pale} are hard to read'
    assert not bad, f'{key}-system.html shows what is not on {key}.html: {bad}'
def size(f):   # width and height of a .webp
    b = open(f, 'rb').read(30); n = lambda i, j: int.from_bytes(b[i:j], 'little')
    if b[12:16] == b'VP8X': return n(24, 27) + 1, n(27, 30) + 1
    if b[12:16] == b'VP8L': return (n(21, 25) & 0x3fff) + 1, (n(21, 25) >> 14 & 0x3fff) + 1
    return n(26, 28) & 0x3fff, n(28, 30) & 0x3fff
# titles that are not the name, or break at the same place in every font, so nothing moves when the real one arrives
TITLES = {'hum':'The rules of hum', 'fourth':'Fourth<br>Hour', 'ninth':'The Ninth<br>Room', 'longway':'Long Way<br>Round'}
# the main button, where the parts above show another kind first
MAIN = {'blocky':'<a class="btn" href="blocky.html#sets">See the three sets</a>', 'hush':'<button>Buy Hush, €279</button>', 'inkstorm':'<button class="btn">Read chapter one</button>', 'komorebi':'<a class="btn" href="komorebi.html#rooms">See the rooms</a>', 'lamplighter':'<button class="btn">Save me a lamp</button>', 'sideb':'<button>Keep it for me</button>'}
for key, s in (SITES | MORE).items():
    site = open(s['home']).read(); check(key, s, site)
    chips = ''.join(f'<div class="chip" style="background:{h};color:{t}"><b>{n}</b>{h}<span>{u}</span></div>' for n, h, t, u in s['colours'])
    types = ''.join(f'<div class="type"><{e}>{x}</{e.split()[0]}><p><b>{n}</b><br>{d}</p></div>' for e, n, d, x in s['types'])
    parts = ''.join(f'<div><div class="demo">{h}</div><p>{t}</p></div>' for h, t in s['parts'])
    parts = re.sub(r'<img (?=src="(img/[^"]+\.webp)")(?![^>]* width=)', lambda m: '<img width="%d" height="%d" ' % size(m[1]), parts)
    # the main button and a field, once for every state; the script at the end of the page copies the site's own rules for :hover and the rest
    main = MAIN.get(key) or next(m[0] for h, _ in s['parts'] for m in re.finditer(r'<(button|a)(?![^>]*(?: aria-| disabled|class="(?:line|in)"))[^>]*>(?:(?!</\1>).)*</\1>', h, re.S) if len(flat(m[0])) > 3)
    state = lambda h, i: re.sub(r'^<(\w+)', rf'<\1 data-is="{i}"', h)
    form = {'ninth': 'class="join" style="--ink:#2a0f16;padding:24px!important"', 'slate': 'id="open" style="display:block;padding:0;background:none;--ink:#0f2b2a;color:#0f2b2a"', 'smallhours': 'class="ring" style="padding:24px!important"'}.get(key)   # these have a form of their own
    field = '<label>Your name<input value="Ada"></label><label>Being typed in<input data-is="focus" value="Ad"></label><label>Left empty<input data-is="wrong"></label>'
    if key == 'slate': field = f'<fieldset>{field}</fieldset>'
    field = f'<div {form}><form>{field}</form></div>' if form else f'<div class="demo order"><div class="fields">{field}</div></div>'
    states = f'<div><div class="demo">{main}{state(main, "hover")}{state(main, "focus")}</div><p>Three states: at rest, under the mouse, and reached with the keyboard.</p></div><div>{field}<p>A field that was left empty says so with a thick red line, and the browser adds the words.</p></div>'
    go = flat(re.search(r'(?:class="go"|id="bag")[^>]*>([^<]*)', site)[1])
    phone = ['Everything stands in one column, with 16 px at the sides.', 'Type takes the smaller of its two sizes.', f'The menu keeps the name, “{go.capitalize()}” and “All samples”.', 'Buttons are at least 44 px tall, so a thumb can hit them.']
    space = ''.join(f'<div><i style="width:{v}px;height:{v}px"></i>{v}</div>' for v in s['space'])
    li = lambda a: ''.join(f'<li>{x}</li>' for x in a)
    last = f' style="background:{s["last"]}"' if s.get('last') else ''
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
{''.join(re.findall('<link rel="stylesheet"[^>]*>', site))}
<link rel="stylesheet" href="system.css">
</head>
<body class="sys">
<main>
<section style="{s['theme']};padding-top:0"><nav aria-label="Main" style="padding-inline:0"><b><a href="{s['home']}">{s['word']}</a></b><a class="all" href="{s['home']}">See the site</a><a class="all" href="index.html">All samples</a></nav>
<{s['big']} style="{s.get('bigcss','')}margin-top:clamp(40px,8vw,120px)">{TITLES.get(key, s['word'])}</{s['big']}><p class="idea" style="font-size:21px;line-height:1.4">{s['idea']}</p></section>
<section style="{s['b']};padding-bottom:0"><h2>Colour</h2><p>{s['colour_note']}</p><div class="sw-row">{chips}</div></section>
<section style="{s['c']}"><h2>Type</h2>{types}</section>
<section style="{s['d']}"><h2>Parts</h2><div class="pts">{parts}</div><div class="pts">{states}</div></section>
<section style="{s['b']}"><div class="dodont" style="margin-top:0"><div><h2>Space</h2><p>Five steps, in pixels. Side margins grow with the screen, from 16 to about 50.</p><div class="space">{space}</div></div><div><h2>On a phone</h2><ul class="rl">{li(phone)}</ul></div></div></section>
<section style="{s.get("end", s["theme"])}"><h2>Do and don’t</h2><div class="dodont"><div><h3 style="{s.get('h3','')}margin-bottom:16px">Do</h3><ul class="rl">{li(s['do'])}</ul></div><div><h3 style="{s.get('h3','')}margin-bottom:16px">Don’t</h3><ul class="rl">{li(s['dont'])}</ul></div></div><p class="sysend" style="margin-top:40px"><a class="btn" href="{s['home']}"{last}>See the site</a></p></section>
</main>
{fig}
<script>
{{ // a state without a mouse or a keyboard: every rule for it is copied, with an attribute in place of :hover and the rest
  const is = {{ hover: 'hover', 'focus-visible': 'focus', focus: 'focus', 'user-invalid': 'wrong' }}, at = /:(hover|focus-visible|focus|user-invalid)(?![-\\w])/g, css = [];
  const read = (rules) => {{
    for (const r of rules) {{
      if (r.selectorText?.match(at)) css.push(r.cssText.replace(at, (_, s) => `[data-is=${{is[s]}}]`));
      else if (r.media && (r.conditionText.includes('hover') || matchMedia(r.conditionText).matches)) read(r.cssRules);
    }}
  }};
  for (const s of document.styleSheets) if (new URL(s.href ?? location).host === location.host) read(s.cssRules);
  document.head.append(Object.assign(document.createElement('style'), {{ textContent: css.join('') }}));
  for (const f of document.querySelectorAll('.demo.order')) f.style.setProperty('--r', getComputedStyle(document.querySelector('[data-is]')).borderRadius);
}}
</script>
</body>
</html>
''')
