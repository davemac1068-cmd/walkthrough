"""Build the Walkthrough (powered by Mind Palace) iPad app from the project sources.

Inputs (project docs, staged into one folder):
  Walkthrough app/walkthrough_src.html   app source, logo placeholder __LOGO__
  Walkthrough app/sw.js                  offline cache (VERSION must match APP_VERSION)
  Walkthrough app/manifest.webmanifest   Home Screen name + icons
  Mind Palace/Mind Palace Viewer v3.0.html   source of the Midwest Process logo (first PNG data URI)

usage: python3 build_walkthrough.py <src_dir> <viewer.html> <out_dir>
Output: out_dir/ index.html, sw.js, manifest.webmanifest, icon-180/192/512.png
        out_dir/../Walkthrough vX.Y - upload to Netlify.zip   (files at zip root)
"""
import sys, os, re, io, base64, zipfile, shutil
from PIL import Image

src_dir, viewer, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)

# logo: first PNG data URI in the Mind Palace viewer (1600x197 wordmark)
m = re.search(r"data:image/png;base64,([A-Za-z0-9+/=]+)", open(viewer, encoding='utf-8').read())
logo = Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')
small = logo.resize((720, round(logo.size[1] * 720 / logo.size[0])), Image.LANCZOS)
b = io.BytesIO(); small.save(b, 'PNG', optimize=True); LOGO = base64.b64encode(b.getvalue()).decode()

# app icon (Home Screen): the MYND PALACE cube mark (src/mynd-cube-large.png, cut from mynd-palace-logo.pdf) on white
cube = Image.open(f'{src_dir}/mynd-cube-large.png').convert('RGBA')
for n in (180, 192, 512):
    bg = Image.new('RGBA', (n, n), (255, 255, 255, 255)); g = cube.copy(); g.thumbnail((int(n * .78), int(n * .78)), Image.LANCZOS)
    bg.alpha_composite(g, ((n - g.size[0]) // 2, (n - g.size[1]) // 2)); bg.convert('RGB').save(f'{out}/icon-{n}.png', optimize=True)
import shutil as _sh; _sh.copy(f'{out}/icon-180.png', f'{out}/apple-touch-icon.png')   # iOS also looks for /apple-touch-icon.png by name
bg = Image.new('RGBA', (512, 512), (255, 255, 255, 255)); g = cube.copy(); g.thumbnail((300, 300), Image.LANCZOS)   # maskable: cube inside the safe zone
bg.alpha_composite(g, ((512 - g.size[0]) // 2, (512 - g.size[1]) // 2)); bg.convert('RGB').save(f'{out}/icon-maskable-512.png', optimize=True)

html = open(f'{src_dir}/walkthrough_src.html', encoding='utf-8').read()
ver = re.search(r"APP_VERSION='([\d.]+)'", html).group(1)
sw = open(f'{src_dir}/sw.js', encoding='utf-8').read()
sw = re.sub(r"const VERSION = '[^']*';", f"const VERSION = 'sitewalk-{ver}';", sw)   # keep cache name in step
MYND = base64.b64encode(open(f'{src_dir}/mynd-palace-logo.png', 'rb').read()).decode()   # MYND PALACE badge (from mynd-palace-logo.pdf)
open(f'{out}/index.html', 'w', encoding='utf-8').write(html.replace('__LOGO__', LOGO).replace('__MYND__', MYND).replace('__CUBE__', base64.b64encode(open(f'{src_dir}/mynd-cube.png', 'rb').read()).decode()))
open(f'{out}/sw.js', 'w', encoding='utf-8').write(sw)
shutil.copy(f'{src_dir}/manifest.webmanifest', f'{out}/manifest.webmanifest')
shutil.copy(f'{src_dir}/whisper-worker.js', f'{out}/whisper-worker.js')

zp = os.path.join(os.path.dirname(os.path.abspath(out)), f'Site Walk v{ver} - upload to Netlify.zip')
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in ['index.html', 'sw.js', 'manifest.webmanifest', 'whisper-worker.js', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']:
        z.write(f'{out}/{f}', f)
print('built v' + ver, '->', zp)
