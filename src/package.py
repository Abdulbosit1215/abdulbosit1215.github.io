"""Write an offline portfolio page and a source archive without any private editor state."""
import base64
import json
from pathlib import Path
import re
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1] if len(sys.argv)>1 else root/'preview')
out.mkdir(parents=True,exist_ok=True)
types = {'.woff2':'font/woff2','.svg':'image/svg+xml','.mp4':'video/mp4','.jpg':'image/jpeg','.png':'image/png'}

def data(path):
    file = root/path
    return 'data:'+types[file.suffix]+';base64,'+base64.b64encode(file.read_bytes()).decode('ascii')

def inline(match):
    return data(match.group())

page = (root/'index.html').read_text('utf-8')
css = (root/'style.css').read_text('utf-8')
page = page.replace('<link rel="stylesheet" href="style.css">', '<style>'+css+'</style>')
page = re.sub(r'(?<!/)assets/[\w./-]+\.(?:svg|png|woff2|jpg)',inline,page)
pairs = {file.stem:data(file.relative_to(root)) for file in (root/'assets').glob('CHG-*.jpg')}
page = page.replace('<video controls', '<video src="'+data('assets/vibestudio-demo.mp4')+'" controls')
script = (root/'page.js').read_text('utf8')
expr = "'assets/'+id+'-'+year+'.jpg'"
assert expr in script
script = 'const photos='+json.dumps(pairs)+';\n'+script.replace(expr, "photos[id+'-'+year]")
model = (root/'assets/satellite.js').read_text('utf8')
page=page.replace('<script src="page.js" defer></script>','').replace('<script src="assets/satellite.js" defer></script>','')
page=page.replace('</body>','<script>'+script+'</script><script>'+model.replace('</script','<\\/script')+'</script></body>')
credits = '\n'.join(path.read_text('utf8') for path in (root/'assets').rglob('*.txt'))
page=page.replace('</body>','<!--'+credits.replace('--','- -')+'--></body>')
(out/'Abdulbosit-Portfolio.html').write_text(page,encoding='utf-8')
with zipfile.ZipFile(out/'Abdulbosit-Portfolio-source.zip','w',zipfile.ZIP_DEFLATED) as z:
    for name in ['index.html','style.css','page.js','README.md','package.json','package-lock.json','.gitignore','.nojekyll','.gitattributes','assets','src']:
        path = root/name
        for f in ([path] if path.is_file() else sorted(path.rglob('*'))):
            if f.is_file() and '__pycache__' not in f.parts and f.name != 'layers.svg':
                z.write(f,Path('Abdulbosit-Portfolio')/f.relative_to(root))
