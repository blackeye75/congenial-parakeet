#!/bin/sh
# Builds index.html from the hero template and the lower sections. Run from anywhere.
cd "$(dirname "$0")" && python3 -c "t=open('src/tpl.html').read(); open('index.html','w').write(t.replace('<!--SECTIONS-->',open('src/sections.html').read()))"
