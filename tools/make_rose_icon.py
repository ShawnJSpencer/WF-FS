"""Build the WF-FS rose icon (SVG + PNGs). usage: python3 tools/make_rose_icon.py .  (needs playwright + chrome)
usage: python3 make_icons.py <repo>"""
import math, random, sys, os, subprocess, time
sys.path.insert(0, os.path.dirname(__file__))
from rose import head, rosette

repo = sys.argv[1]

def bouquet(c1, c2, animated=False):
    """Two roses on stems with leaves, in the splash's 200x220 box."""
    st = 'class="stem" ' if animated else ''
    lf = 'class="leaf" ' if animated else ''
    ha = 'class="head a"' if animated else ''
    hb = 'class="head b"' if animated else ''
    return f'''<g fill="none" stroke-linecap="round">
      <path {st}d="M100 200 C 98 160, 82 130, 68 98" stroke="#5f8f5a" stroke-width="5"/>
      <path {st}d="M100 200 C 102 165, 120 136, 136 108" stroke="#5f8f5a" stroke-width="5"/>
    </g>
    <path {lf}d="M99 196 C 70 186, 58 160, 60 138 C 80 150, 94 170, 99 196Z" fill="#6f9f68" style="transform-origin:100% 100%"/>
    <path {lf}d="M101 196 C 132 184, 142 162, 142 146 C 122 156, 106 172, 101 196Z" fill="#7dab75" style="transform-origin:0 100%"/>
    <path {lf}d="M88 150 C 74 146, 68 136, 70 126 C 80 132, 86 140, 88 150Z" fill="#7dab75" style="transform-origin:100% 100%"/>
    <g {ha}><g transform="translate(68 102) scale(1.32)">{head(c1)}</g></g>
    <g {hb}><g transform="translate(136 112) scale(1.18)">{head(c2)}</g></g>'''

random.seed(7)
# little white roses on the same golden-angle spiral as SF-FS, kept out of the bouquet area
dots = []
for i in range(230):
    rr = 34 * math.sqrt(i + .5); th = i * math.pi * (3 - math.sqrt(5)) + rr * .004
    x, y = 512 + rr * math.cos(th), 512 + rr * math.sin(th)
    if not (-30 < x < 1054 and -30 < y < 1054): continue
    if (x - 512) ** 2 / 330 ** 2 + (y - 530) ** 2 / 400 ** 2 < 1: continue
    dots.append(rosette(x, y, 11 + random.random() * 8, '#fff', 'rgba(214,110,140,.55)'))

icon = f'''<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="#e7a7b7"/>
  <radialGradient id="g" cx="50%" cy="52%" r="45%"><stop offset="0" stop-color="#f3c6d1"/><stop offset="1" stop-color="#e7a7b7" stop-opacity="0"/></radialGradient>
  <rect width="1024" height="1024" fill="url(#g)"/>
  {''.join(dots)}
  <g transform="translate(512 535) scale(3.55) translate(-100 -118)">{bouquet('#cf3f63', '#f08aa5')}</g>
</svg>'''
os.makedirs(f'{repo}/icons', exist_ok=True)
open(f'{repo}/icons/rose-icon.svg', 'w').write(icon)
open('/tmp/splash_bouquet.html', 'w').write(bouquet('var(--tulip1)', 'var(--tulip2)', animated=True))

# render PNGs
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for size in (1024, 512, 192, 180, 32):
        pg = b.new_page(viewport={'width': size, 'height': size})
        pg.set_content(f'<html><body style="margin:0">{icon.replace('<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"', f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}"', 1)}</body></html>')
        pg.screenshot(path=f'{repo}/icons/roses-{size}.png', clip={'x': 0, 'y': 0, 'width': size, 'height': size})
        pg.close()
    b.close()
print('icons done')
