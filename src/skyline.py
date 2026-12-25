"""Draw the sky above Tashkent. Rebuild with python src/skyline.py."""
from pathlib import Path
from random import Random

r = Random(1215)
W = 1800
svg = []
add = svg.append
add("""<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="980" viewBox="0 0 1800 980" preserveAspectRatio="none">
<defs>
<linearGradient id="sky" x2="0" y2="1">
<stop stop-color="#040914"/><stop offset=".32" stop-color="#0b1e42"/><stop offset=".58" stop-color="#1b4380"/>
<stop offset=".7" stop-color="#605a94"/><stop offset=".79" stop-color="#ed8b87"/><stop offset=".89" stop-color="#ffce80"/>
</linearGradient>
<radialGradient id="dusk">
<stop stop-color="#ffec9e"/><stop offset=".19" stop-color="#ffb069"/><stop offset=".41" stop-color="#f77960" stop-opacity=".67"/><stop offset="1" stop-color="#e76078" stop-opacity="0"/>
</radialGradient>
<linearGradient id="veil"><stop stop-color="#040c1e" stop-opacity=".9"/><stop offset=".7" stop-color="#050d24" stop-opacity="0"/></linearGradient>
<linearGradient id="spire"><stop stop-color="#0c1d3c"/><stop offset=".7" stop-color="#212950"/><stop offset="1" stop-color="#ffa571"/></linearGradient>
<linearGradient id="window"><stop stop-color="#153268"/><stop offset=".75" stop-color="#445888"/><stop offset="1" stop-color="#ff8766"/></linearGradient>
<linearGradient id="shade" x2="0" y2="1"><stop stop-color="#060d1b" stop-opacity="0"/><stop offset="1" stop-color="#080f1d"/></linearGradient>
<linearGradient id="arc"><stop stop-color="#aacbff" stop-opacity="0"/><stop offset=".27" stop-color="#bdd6ff" stop-opacity=".46"/><stop offset=".85" stop-color="#a2c6ff" stop-opacity=".44"/><stop offset="1" stop-color="#dff5ff" stop-opacity="0"/></linearGradient>
<pattern id="glass" width="8" height="8" patternUnits="userSpaceOnUse">
<path d="M0 8V0H8" fill="none" stroke="#091c40" stroke-width="2.7"/>
</pattern>
<path id="star" d="M0 -9L1.3 -1.2L8 0L1.3 1.2L0 9L-1.3 1.2L-8 0L-1.3 -1.2Z"/>
</defs>
<rect width="1800" height="980" fill="url(#sky)"/>
<ellipse cx="1256" cy="836" rx="790" ry="338" fill="url(#dusk)"/>
<rect width="1800" height="910" fill="url(#veil)"/>""")
for w,n,alpha in [(1,720,.48),(1.6,270,.75),(2.2,95,.85),(3,18,.98)]:
    stars = []
    for i in range(n):
        x,y=r.randrange(1801),r.randrange(720)
        if (80<x<861 and 180<y<704) or y>r.randint(540,725): continue
        stars.append(f"M{x} {y}h.01")
    add(f'<path d="{"".join(stars)}" stroke="#c7dcff" stroke-linecap="round" stroke-width="{w}" opacity="{alpha}"/>')
for x,y,s in [(55,486,.55),(201,130,.42),(683,175,.48),(835,280,.59),(1040,123,.53),(1680,278,.64),(1589,596,.8),(1380,176,.9),(940,465,.6),(988,648,.74)]:
    add(f'<use href="#star" transform="translate({x} {y}) scale({s})" fill="#cfe8ff"/>')
add("""<g fill="none" stroke="url(#arc)">
<path d="M760 749 Q1166 199 1930 187" stroke-width="1.2"/>
<path d="M769 757 Q1176 209 1940 197" stroke-dasharray="2 10" stroke-width="1.4"/>
<path d="M781 124l187 -43M1509 619l189 -65" stroke-width="1.5"/>
</g>""")
for i in range(26):
    x,y=r.randint(10,1810),r.randint(654,812)
    w=r.randint(35,211)
    add(f'<path d="M{x} {y}l{w} -6 -{w//3} 4 24 1Z" fill="#ffa97f" opacity="{r.uniform(.035,.26):.2f}"/>')
sun='<circle cx="1256" cy="822" r="63" fill="#fff5c1"/>'
add(sun)

def ridge(points, fill, snow=None, rough=5):
    line=[]
    for (x1,y1),(x2,y2) in zip(points,points[1:]):
        for x in range(x1,x2,8):
            y=y1+(y2-y1)*(x-x1)/(x2-x1)+r.uniform(-rough,rough)
            line.append(f"{x} {y:.0f}")
    add(f'<path d="M{"L".join(line)}L1810 949H0Z" fill="{fill}"/>')
    if snow:
        for a,(x,y),b in zip(points,points[1:],points[2:]):
            if min(a[1],b[1])<=y+13:continue
            direction=1 if x<1245 else -1
            k=(a[0]-x if direction<0 else b[0]-x)
            d=(a[1]-y if direction<0 else b[1]-y)
            add(f'<path transform="translate({x} {y-1}) scale({k*.01} {d*.01})" d="M-9 11L0 0L48 42L100 100L56 75L40 69L47 96L24 57L12 42L15 63L-8 31L-23 40Z" fill="{snow}"/>')
ridge([(0,828),(62,782),(99,799),(146,764),(199,793),(237,763),(342,829),(450,771),(520,790),(651,744),(680,760),(700,749),(773,801),(846,771),(880,778),(1003,703),(1042,730),(1067,720),(1141,781),(1168,772),(1223,809),(1292,798),(1362,765),(1392,773),(1468,708),(1499,732),(1568,673),(1598,705),(1630,693),(1679,750),(1750,716),(1820,748)],'#625c8b','#eda29a')
ridge([(0,767),(135,831),(191,807),(276,829),(326,811),(476,837),(523,801),(635,835),(696,793),(728,796),(788,766),(854,810),(890,788),(995,757),(1076,803),(1115,787),(1198,816),(1264,827),(1335,801),(1402,786),(1438,808),(1478,773),(1558,749),(1613,788),(1692,720),(1734,746),(1810,692)],'#374679','#be8b96',4)
ridge([(0,805),(202,859),(373,811),(470,849),(561,817),(733,856),(872,808),(1003,838),(1112,824),(1228,856),(1312,831),(1437,842),(1595,787),(1666,816),(1747,769),(1822,805)],'#233663',None,4)

def city(baseline,lo,hi,color):
    blocks=[]
    rows=[[] for _ in range(4)]
    x=-10
    while x<W:
        w,h=r.randint(12,40),r.randint(lo,hi)
        y=baseline-h
        blocks.append(f'M{x} {baseline}V{y}h{w}v{h}Z')
        if r.random()<.37:blocks.append(f'M{x+3} {y}v-5h8v5Z')
        for a in range(x+4,x+w-4,7):
            for b in range(y+5,baseline-3,7):
                if r.random()<.26:rows[r.choice([0,1,2,2,3])].append(f'M{a} {b}h{r.choice([2,3,4])}')
        x+=w
    add(f'<path d="{"".join(blocks)}" fill="{color}"/>')
    add('<g class="windows">')
    for row,c in zip(rows,["#ffb86b","#ffde98","#5275ac","#a1cbf2"]):
        add(f'<path d="{"".join(row)}" stroke-width="1.9" stroke="{c}"/>')
    add('</g>')
    return rows
city(927,38,87,'#192c51')
for x,y,w in [(90,817,42),(151,786,28),(518,810,50),(585,754,53),(649,801,38),(768,805,54),(836,782,42),(1366,791,47),(1417,832,33),(1573,818,43),(1646,772,46),(1704,800,26)]:
    d=f'M{x} 923V{y}l{w} -10V923Z'
    add(f'<path d="{d}" fill="url(#window)"/><path d="{d}" fill="url(#glass)"/><path d="M{x} {y}l{w} -10V847" stroke="#f7a772" stroke-width="2" fill="none"/>')
add("""<g transform="translate(1076 0)">
<path d="M-66 900L-8 733H8L66 900H49L8 754L14 900H-14L-8 754L-49 900Z" fill="#0d1a37"/>
<path d="M-57 892L-7 739M2 740V881M7 739L61 896" stroke="#ffa078" stroke-width="2.7"/>
<path d="M-6 736L-3 624H3L6 736Z" fill="url(#spire)" stroke="#11193a" stroke-width="2"/>
<path d="M0 625V544" stroke="#112249" stroke-width="4"/>
<path d="M0 625V544" stroke="#ffb369" stroke-dasharray="7 7" stroke-width="4"/>
<path d="M0 621V731" stroke="#ffc585" stroke-width="2.5" stroke-dasharray="2 8"/>
<path d="M-9 615H9L6 627H-6ZM-15 651H15L9 661H-9ZM-20 691H20L14 703H-14ZM-31 708H31L22 731H-22Z" fill="#0a1831"/>
<path d="M-8 617H8M-13 653H13M-18 693H18M-16 700H16M-28 711H28M-24 725H24M-22 731H22" stroke="#ffca80" stroke-width="3"/>
<path d="M-26 717H26M-1 749V859" stroke="#c2e8ff" stroke-width="4" stroke-dasharray="4 4"/>
<circle cy="544" r="5" fill="#ffc28f"/><circle cy="544" r="13" fill="#ff7948" opacity=".19"/>
</g>
<g transform="translate(325 760)">
<path d="M-77 151V80H-58Q-60 41 0 19Q60 41 58 80H77V151Z" fill="#0b1e3c"/>
<path d="M-58 80Q-60 41 0 19Q60 41 58 80Z" fill="#24658a"/>
<path d="M-59 80H59M-39 79Q-34 43 0 19Q35 43 39 79M0 79V-2" fill="none" stroke="#7aadda" stroke-width="2"/>
<path d="M-51 94H51" stroke="#ffbf7d" stroke-width="14" stroke-dasharray="6 7"/>
</g>""")
for x in [221,429]:
    add(f'<g transform="translate({x} 761)"><path fill="#122546" d="M-8 142L-5 38L-11 25H-5L0 0L5 25H11L5 38L8 142Z"/><path d="M-9 27H9M-6 36H6" stroke="#ffcc79" stroke-width="2.5"/></g>')
city(956,33,82,'#0d1d3c')
foreground=city(993,36,71,'#080f1d')
add('<rect width="1800" height="71" y="909" fill="url(#shade)"/></svg>')
assets=Path(__file__).resolve().parents[1]/'assets'
base=''.join(svg)
(assets/'skyline.svg').write_text(base,encoding='utf-8',newline='\n')  # First Light
# Only the nearest windows are animated. Keep skyline.svg intact for First Light.
# Three banks share a sprite so they can light at different stages of twilight.
banks=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1800 2940" preserveAspectRatio="none">']
for k in range(3):
    banks.append(f'<svg y="{980*k}" width="1800" height="980" overflow="hidden">')
    for paths,shade in zip(foreground,('#ffb86b','#ffde98','#7195cc','#b8deff')):
        paths=[p for p in paths[k::3] if int(p.split()[1].split('h')[0])<955]
        banks.append(f'<path d="{"".join(paths)}" stroke="{shade}" stroke-width="2.2"/>')
    banks.append('</svg>')
(assets/'windows.svg').write_text(''.join(banks)+'</svg>',encoding='utf8',newline='\n')
prefix,group,tail=base.rpartition('<g class="windows">')
assert group
base=prefix+'<g opacity=".13">'+tail
night=base.replace('#ed8b87','#24447e').replace('#ffce80','#3d72ac').replace('#605a94','#153969').replace('#1b4380','#102f5d').replace('#ffec9e','#c9edff').replace('#ffb069','#699ada').replace('#f77960','#7fa9ff').replace('#e76078','#0d287b').replace('#eda29a','#94abdb').replace('#625c8b','#394e84')
day=base.replace('#040914','#0a2145').replace('#0b1e42','#123967').replace('#1b4380','#2e7eb4').replace('#605a94','#71c4eb').replace('#ed8b87','#b7e6f8').replace('#ffce80','#ecf8ff').replace('#eda29a','#e3f9ff').replace('#625c8b','#6994b7').replace('#374679','#426d99').replace('#be8b96','#abcbe2')
a=day.index('<ellipse cx="1256"')
b=day.index('<g fill="none" stroke="url(#arc)">',a)
day=day[:a]+'<rect width="1800" height="910" fill="url(#veil)"/>'+day[b:]
day=day.replace('#ffa97f','#e4f7ff').replace('class="windows"', 'opacity=".28"')
day=day.replace('#ff8766','#84c6f0').replace('#f7a772','#b4dfff')
night=night.replace('#153268','#0d1f46').replace('#445888','#263d6a')

# Each panorama is a two-row sprite. The browser composites the moving sun
# and moon between the sky (top) and the actual mountain silhouette (bottom).
for sky,art in [('day',day),('sunset',base),('night',night)]:
    top,land=art.split(sun)
    top=top.replace('height="980" viewBox="0 0 1800 980"', 'height="1960" viewBox="0 0 1800 1960"')
    # The glow extends below the horizon. Clip it before the second row starts.
    top=top.replace('</defs>', '<clipPath id="tile"><rect width="1800" height="980"/></clipPath></defs><g clip-path="url(#tile)">')
    layers=top+'</g><g transform="translate(0 980)">'+land.replace('</svg>','</g></svg>')
    (assets/('skyline-'+sky+'.svg')).write_text(layers,encoding='utf8',newline='\n')
