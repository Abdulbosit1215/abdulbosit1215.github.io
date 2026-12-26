"""Create a single-file portfolio that works without a server and a clean source archive."""
import base64
import json
from pathlib import Path
import re
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1] if len(sys.argv) > 1 else root / 'preview')
out.mkdir(parents=True, exist_ok=True)
types = {'.vtt':'text/vtt', '.pdf':'application/pdf', '.woff2':'font/woff2',
         '.csv':'text/csv','.svg':'image/svg+xml', '.mp4':'video/mp4', '.jpg':'image/jpeg', '.png':'image/png'}


def data(path):
    file = root / path
    content = base64.b64encode(file.read_bytes()).decode('ascii')
    return f'data:{types[file.suffix]};base64,{content}'


def inline(match):
    return data(match.group())


def embed_css(match):
    return '<style>' + (root / match.group(1)).read_text('utf-8') + '</style>'


page = (root / 'index.html').read_text('utf-8')
page = re.sub(r'<link rel="stylesheet" href="([^"]+)">', embed_css, page)
asset = r'(?<!/)assets/[\w./-]+\.(?:svg|png|woff2|jpg|pdf|vtt|csv)'
page = re.sub(asset, inline, page)
pairs = {file.stem: data(file.relative_to(root)) for file in (root/'assets').glob('CHG-*.jpg')}
page = page.replace('<video controls', '<video src="' + data('assets/vibestudio-demo.mp4') + '" controls')
expr = "'assets/CHG-'+code+'-'+year+'.jpg'"
scripts = ['const photos=' + json.dumps(pairs) + ';']
for src in re.findall(r'<script src="([^"]+)" defer></script>', page):
    script = (root / src).read_text('utf-8')
    if src in ('page.js', 'mission.js'):
        assert expr in script
        script = script.replace(expr, "photos['CHG-'+code+'-'+year]")
    if src == 'page.js':
        script = script.replace('const link=new URL(location.href);',
            "const link=new URL('https://abdulbosit1215.github.io/'+location.search+location.hash);")
    if src in ('postcard.js','kit.js','compare.js','sky-tools.js'):
        script = re.sub(asset, inline, script)
    scripts.append(script)
    page = page.replace('<script src="' + src + '" defer></script>', '')
# Scripts normally run with defer. Putting them at the end preserves the same DOM order.
combined = ''.join('<script>' + s.replace('</script', '<\\/script') + '</script>' for s in scripts)
credits = '\n'.join(path.read_text('utf8') for path in (root/'assets').rglob('*.txt'))
page = page.replace('</body>', combined + '<!--' + credits.replace('--','- -') + '--></body>')
(out / 'Abdulbosit-Portfolio.html').write_text(page, encoding='utf-8')
with zipfile.ZipFile(out/'Abdulbosit-Portfolio-source.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    names = ['index.html','README.md','package.json','package-lock.json','.gitignore',
             '.nojekyll','.gitattributes','assets','src','tools','uz']
    names += sorted(p.name for p in root.iterdir() if p.suffix in ('.css','.js'))
    for name in names:
        path = root / name
        for f in ([path] if path.is_file() else sorted(path.rglob('*'))):
            if f.is_file() and '__pycache__' not in f.parts and f.name != 'layers.svg':
                z.write(f, Path('Abdulbosit-Portfolio') / f.relative_to(root))
