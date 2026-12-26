"""Build bilingual link previews with the same type, colours and line icons as the tools.
Run with Python and Playwright Chromium. Set CHROMIUM_PATH to use an existing Chromium binary.
"""
from pathlib import Path
from html import escape
from playwright.sync_api import sync_playwright
import os

root = Path(__file__).resolve().parents[1]
base = 'https://abdulbosit1215.github.io/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
    for lang in ('en','uz'):
        uz=lang=='uz'
        prefix='uz/' if uz else ''
        query='?lang=uz' if uz else ''
        p=browser.new_page(viewport={'width':1200,'height':630}, reduced_motion='reduce')
        p.goto((root/'index.html').as_uri()+query)
        p.evaluate('document.fonts.ready')
        items=p.evaluate('toolbox.catalog')
        if uz:
            items['']=[p.title().split(' · ')[1],p.locator('meta[name="description"]').get_attribute('content')]
        for name,(title,summary) in items.items():
            folder=prefix+(('tools/'+name+'/') if name else '')
            route=base+folder
            target=('../'*(folder.count('/')))+query+('#'+name if name else '')
            where=root/folder
            where.mkdir(exist_ok=True,parents=True)
            icon=p.evaluate("n=>toolbox.icon(n)",name or 'passes')
            markup=f"""<div style="height:100%;display:grid;grid-template-columns:1fr 300px;align-items:center;padding:75px;gap:45px;background:#0b192d;color:white">
            <div><div style="display:flex;gap:20px;align-items:center;font:600 30px Space;color:#b8d4f6"><img width="64" src="assets/mark.svg">Abdulbosit</div>
            <h1 style="font:650 75px/1.03 Space;letter-spacing:-3px;margin:50px 0 25px">{escape(title)}</h1>
            <p style="font:500 29px/1.5 Jakarta;color:#c9d7ed">{escape(summary)}</p></div>
            <div style="width:290px;height:290px;display:grid;place-items:center;color:#ffc17a;border:2px solid #4a6080;border-radius:50%;background:#102442">{icon}</div></div>"""
            p.evaluate("""markup=>{
                let box=document.getElementById('share-frame');
                if(!box){box=document.createElement('div'); box.id='share-frame';
                box.style='position:fixed;inset:0;z-index:10000000'; document.body.append(box)}
                box.innerHTML=markup;box.querySelector('svg').style='width:150px;height:150px'
            }""",markup)
            p.evaluate('document.fonts.ready')
            p.screenshot(path=where/'share.png')
            cta='Ochish' if uz else 'Open'
            doc=f"""<!doctype html>
<html lang="{lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)} · Abdulbosit</title>
<link rel="canonical" href="{route}">
<meta name="description" content="{escape(summary)}">
<meta property="og:title" content="{escape(title)} · Abdulbosit">
<meta property="og:description" content="{escape(summary)}">
<meta property="og:type" content="website"><meta property="og:url" content="{route}">
<meta property="og:image" content="{route}share.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<style>body{{margin:10vh auto;width:85%;max-width:42rem;background:#0b192d;color:white;font:18px/1.5 system-ui}}a{{color:#ffc17a}}</style>
</head><body><h1>{escape(title)}</h1><p>{escape(summary)}</p><a href="{target}">{cta} {escape(title)}</a>
<script>location.replace(document.querySelector('a').href)</script></body></html>
"""
            (where/'index.html').write_text(doc,encoding='utf-8',newline='\n')
        p.close()
    browser.close()
