#!/bin/sh
# Writes the main page and the second page, the design system pages, the tags and the "Write to me" line of every page, and a copy of Lumen that can open in a colour (lumen.html#lime) and links back to the samples.
cd "$(dirname "$0")" || exit 1
# Prettier can put a space into a function's name inside a calc() written without spaces, and the browser then drops the whole rule
if grep -nE '\b(var|calc|min|max|clamp|attr|url) +\(' ./*.css; then echo 'a space before a bracket: write calc(a / b) with spaces, then format again'; exit 1; fi
python3 mk_systems.py && python3 mk_index.py && python3 - <<'PY'
t = open('../lumen-studio/index.html').read()
def once(a, b):
    global t
    assert t.count(a) == 1, a
    t = t.replace(a, b)
once('<li><a href="#contact">Contact</a></li></ul>', '<li><a href="#contact">Contact</a></li><li class="smp"><a href="index.html">All samples</a></li></ul>')
i = t.rindex('</body>')
t = t[:i] + '''<style>.smp2{display:none;position:fixed;right:16px;top:70px;z-index:21;padding:11px 0;font:500 14px "JetBrains Mono",monospace}@media(max-width:860px){.smp2{display:block}.ctsc .smp2,.abdk .smp2,.nxend .smp2,.locked .smp2{display:none}}</style>
<a class="smp2" href="index.html">All samples</a>
<script>
{ // opened from the samples page: the colour comes in the address, or from the button that was pressed
  const c = location.hash.slice(1); if (/^(violet|lime|red)$/.test(c)) { history.replaceState(null, '', location.pathname); document.querySelector(`#pal [data-p="${c}"]`).click(); }
}
</script>
''' + t[i:]
open('lumen.html', 'w').write(t)
PY
python3 mk_tags.py
