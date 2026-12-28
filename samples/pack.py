# python3 pack.py FOLDER : the same samples in fewer files, for the page on claude.ai (an artifact holds 512). A normal host takes this folder as it is.
# Each site's own style goes into its page, the design system pages become one (system.html#slate), the pictures of the second page travel in
# eight parcels, and what that place can't use stays behind: icons, and share pictures that no page shows.
import base64, glob, json, os, re, shutil, sys

OUT = os.path.abspath(sys.argv[1])
os.chdir(os.path.dirname(os.path.abspath(__file__)))
assert not os.path.exists(OUT) or not os.listdir(OUT), f'{OUT} is not empty'
SHARED = ['base.css', 'motion.css', 'order.css', 'system.css']

def read(f):
    return open(f, encoding='utf-8').read()

def write(f, text):
    os.makedirs(os.path.dirname(f'{OUT}/{f}'), exist_ok=True)
    open(f'{OUT}/{f}', 'w', encoding='utf-8').write(text)

def page(f):
    t = re.sub(r'\s*<link rel="(?:apple-touch-)?icon"[^>]*>|\s*<meta\s+property="og:image"[^>]*>', '', read(f))
    t = re.sub(r'<link rel="stylesheet" href="(\w+\.css)"\s*/?>', lambda m: m[0] if m[1] in SHARED else f'<style>\n{read(m[1])}</style>', t)
    return re.sub(r'href="(\w+)-system\.html"', r'href="system.html#\1"', t)

for f in glob.glob('*.html'):
    if not f.endswith('-system.html') and f != 'more.html':
        write(f, page(f))
code = ''.join(read(f) for f in glob.glob('*.html')) + read('kit3d.js')
for f in SHARED + [f for f in glob.glob('*.js') if f in code]:  # not the tests and tools
    write(f, read(f))

# the design system pages: a page that writes the one after the #. It's written while the browser still reads the page, so styles and scripts run as usual
own = {f[:-12]: page(f).split('<meta charset="utf-8">', 1)[1] for f in sorted(glob.glob('*-system.html'))}
write('systems.js', 'const SYSTEMS = {\n' + ',\n'.join(f'{k}: ' + json.dumps(t, ensure_ascii=False).replace('</', '<\\/') for k, t in own.items()) + ',\n};\n')
write('system.html', '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<script src="systems.js"></script>
<script>
{
  const own = SYSTEMS[location.hash.slice(1)];
  own ? document.write(own) : location.replace('index.html');
  onhashchange = () => location.reload();
}
</script>
''')

# the second page: its pictures come eleven at a time, when the first of the eleven is near
t = page('more.html')
keys = re.findall(r'data-v="(\w+)"', t)
for kind in 'sp':
    for i in range(0, len(keys), 11):
        write(f'media/{kind}{i // 11}.json', json.dumps({k: 'data:image/webp;base64,' + base64.b64encode(open(f'media/{kind}/{k}.webp', 'rb').read()).decode() for k in keys[i : i + 11]}, indent=0))
blank = lambda w, h: f"data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='{w}'%20height='{h}'/%3E"  # %20: srcset cuts an address at a blank
t = re.sub(r'media/p/\w+\.webp', blank(432, 768), re.sub(r'media/s/\w+\.webp', blank(640, 360), t))
write('more.html', t.replace('<script src="index.js">', '''<script>
{
  const small = matchMedia('(max-width:820px)'), tiles = [...document.querySelectorAll('.tile')], asked = new Set();
  const get = async (i) => {
    const name = `media/${small.matches ? 'p' : 's'}${Math.floor(i / 11)}.json`, from = small.matches ? ['source', 'srcset'] : ['img', 'src'];
    if (asked.has(name)) return;
    asked.add(name);
    const pics = await (await fetch(name)).json();
    for (const t of tiles) if (pics[t.dataset.v]) t.querySelector(from[0])[from[1]] = pics[t.dataset.v];
  };
  const eye = new IntersectionObserver((all) => all.forEach((e) => e.isIntersecting && get(tiles.indexOf(e.target))), { rootMargin: '70%' });
  const look = () => tiles.forEach((t) => (eye.unobserve(t), eye.observe(t)));
  look();
  small.onchange = look;
}
</script>
<script src="index.js">''', 1))

shown = ''.join(read(f) for f in glob.glob(f'{OUT}/*.html') + glob.glob(f'{OUT}/*.js') + glob.glob(f'{OUT}/*.css'))
for f in glob.glob('img/*') + glob.glob('media/*.mp4') + glob.glob('media/p/*.mp4') + [f for f in glob.glob('media/*.jpg') + glob.glob('media/p/*.webp') if re.search(r'(?<!main/samples/)' + re.escape(f), shown)]:
    os.makedirs(os.path.dirname(f'{OUT}/{f}'), exist_ok=True)
    shutil.copy(f, f'{OUT}/{f}')

files = [os.path.relpath(os.path.join(r, f), OUT) for r, _, fs in os.walk(OUT) for f in fs]
gone = {f for f in re.findall(r'''["'(](?:\./)?((?:img|media)/[\w/-]+\.\w+|[a-z0-9-]+\.(?:html|css|js))["')]''', shown) if f not in files}
assert not gone, f'missing: {sorted(gone)}'
assert len(files) <= 512, len(files)
print(len(files), 'files,', round(sum(os.path.getsize(f'{OUT}/{f}') for f in files) / 1048576), 'MB')
