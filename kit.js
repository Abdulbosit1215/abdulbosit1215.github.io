// Shared routes and the local-only tools. Heavy work starts on demand.
window.toolbox=(()=>{
 const T=en,room=$('#tool-room'),gallery=$('#tools'),baseTitle=document.title;
 const glyphs={
  compare:'M12 2v20 M8 5H3v14h5 M16 5h5v14h-5 M6 10l-2 2 2 2 M18 10l2 2-2 2',
  spool:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0 M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M12 3h10 M6 11a6 6 0 0 1 5-5',
  cnc:'M3 19h18 M8 3h8v7l-4 4-4-4z M12 14v2 M4 5v9 M20 5v9',
  'sky-plan':'M2 17h20 M5 21h14 M6 17a6 6 0 0 1 12 0 M12 3v4 M3 8l3 2 M21 8l-3 2',
  passes:'M4 15l5 5-3 3-5-5z M15 4l5 5 3-3-5-5z M7 11l6 6 4-4-6-6z M7 17l2-2 M15 9l2-2 M2 3q0 5 5 5 M3 12a9 9 0 0 0-2-1',
  markdown:'M2 5h20v14H2z M5 15V9l3 3 3-3v6 M16 9v6m-2-2 2 2 2-2',
  qr:'M3 3h6v6H3z M15 3h6v6h-6z M3 15h6v6H3z M14 14h3v3h4v4 M14 21h2 M21 13v1',
  downloads:'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5',
  passport:'M5 3h12q3 0 3 3v15H5z M9 10a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0 M10 17h5 M2 7h3 M2 16h3',
  link:'M9 15l6-6 M10 6l2-2a5 5 0 0 1 8 8l-2 2 M14 18l-2 2a5 5 0 0 1-8-8l2-2',
  search:'M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0 M15 15l6 6',
  arrow:'M4 12h16 M14 6l6 6-6 6', plus:'M5 12h14 M12 5v14',back:'M20 12H4 M10 6l-6 6 6 6',
  pin:'M12 21Q5 13 5 9a7 7 0 1 1 14 0q0 4-7 12 M10 9a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  check:'M4 13l5 5L20 6'
 };
 const icon=n=>`<svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="${glyphs[n]||glyphs.arrow}"/></svg>`;
 const catalog={
  compare:['Image Compare Studio',T('Slide, annotate and export two images.','Ikki tasvirni solishtiring, belgilang va saqlang.')],
  spool:['Smart Spool Pro',T('Will your print fit on the spool?','Bosma uchun ip yetadimi?')],
  'sky-plan':[T('Tashkent sky planner','Toshkent osmoni'),T('Plan a photo at sunset.','Quyosh botishiga vaqt belgilang.')],
  passes:[T('ISS pass tracker','XKS parvozlari'),T('Find upcoming passes over Tashkent.','Toshkent ustidagi parvozlarni toping.')],
  cnc:[T('CNC designer','CNC dizayneri'),T('Draw initials and save the SVG.','Harf chizing va SVG faylini saqlang.')],
  qr:[T('QR code studio','QR kod studiyasi'),T('Make a code for a link or text.','Havola yoki matn uchun kod yarating.')],
  markdown:[T('GitHub README writer','GitHub README yaratish'),T('Turn project notes into Markdown.','Loyiha qaydlaridan Markdown yarating.')],
  passport:[T('Mission passport','Parvoz pasporti'),T('Collect your mission patches.','Nishonlaringizni to‘plang.')],
  downloads:[T('Downloads','Yuklamalar'),T('Get data, drawings and my résumé.','Ma’lumotlar, chizmalar va rezyume.')]
 };
 const keys=Object.keys(catalog),views=new Map(),mounted=new Set();
 const cta=(k,label)=>`<a class="kaction" href="#${k}">${label} ${icon('arrow')}</a>`;
 gallery.innerHTML=`<div class="kit-top"><h2 id="kit-heading">${T('Tools you can use','Siz uchun asboblar')}</h2><button class="find-kit ksub">${icon('search')} ${T('Find a tool','Qidirish')} <kbd>Ctrl K</kbd></button></div>
  <div class="kit-shelf"><div class="featured"><div class="feature-pair">
  <img loading="lazy" alt="${T('Stadium site in 2025','2025-yilda stadion')}" src="assets/CHG-0012-2025.jpg">
  <img loading="lazy" alt="${T('The same location in 2023','2023-yilda shu joy')}" src="assets/CHG-0012-2023.jpg">
  <span class="klabel">2023</span><span class="klabel ra">2025</span><b class="kbar"><i>‹ ›</i></b>
  <input type="range" value="47" aria-label="${T('Compare satellite images','Sun’iy yo‘ldosh tasvirlarini solishtirish')}"></div>
  <div class="feature-caption"><div><h3>Image Compare Studio</h3><p>${T('Compare your own images, pin a note and save a PNG. Your files stay on this device.','O‘z tasvirlaringizni solishtiring, izoh yozing va PNG saqlang. Fayllar qurilmangizda qoladi.')}</p></div>${cta('compare',T('Open studio','Ochish'))}</div>
  <small>${T('Modified Copernicus Sentinel data','O‘zgartirilgan Copernicus Sentinel ma’lumotlari')} · 2023 / 2025</small></div>
  <div class="kit-directory">${keys.slice(1).map(k=>`<a href="#${k}">${icon(k)}<span><strong>${catalog[k][0]}</strong><small>${catalog[k][1]}</small></span>${icon('arrow')}</a>`).join('')}</div></div>`;
 const trial=$('.feature-pair input');
 trial.oninput=()=>trial.parentNode.style.setProperty('--split',trial.value+'%');
 room.innerHTML=`<div class="room-strip"><div class="room-cap"><a href="#home" aria-label="${T('Home','Bosh sahifa')}"><img width="40" height="35" alt="" src="assets/mark.svg"></a>
 <a class="room-back" href="#tools">${icon('back')} ${T('All tools','Asboblar')}</a><button class="find-kit ksub">${icon('search')} ${T('Search','Qidiruv')} <kbd>Ctrl K</kbd></button>
 <button id="link-tool" class="ksub" aria-label="${T('Copy tool link','Havolani nusxalash')}" title="${T('Copy tool link','Havolani nusxalash')}">${icon('link')}</button><button id="room-lang">${uz?'EN':'UZ'}</button></div></div><div class="room-wrap"><h1 id="kit-title" tabindex="-1"></h1>
 ${keys.map(k=>`<section id="tool-${k}" aria-labelledby="kit-title" hidden></section>`).join('')}</div>`;
 $('#link-tool').hidden=location.protocol==='file:';
 $('#link-tool').onclick=async()=>{
   const link=new URL((uz?'uz/':'')+'tools/'+current+'/',location.origin+'/').href;
   try{await navigator.clipboard.writeText(link);notice(T('Tool link copied','Havola nusxalandi'))}
   catch{window.prompt(T('Copy tool link','Havolani nusxalash'),link)}
 };
 $('#room-lang').onclick=()=>$('#language').click();
 const palette=$('#jump-kit'),input=$('#kit-query'),results=$('#kit-links');
 input.placeholder=T('Find a tool, project or mission…','Asbob, loyiha yoki parvozni toping…');
 const navLinks={tools:T('All tools','Barcha asboblar'),home:T('Home','Bosh sahifa'), 'first-light':'First Light', 'try-pin':'VibeStudio · '+T('Try a pin','Belgi qo‘yish'), 'site-0009':'COSMONOVA · '+T('Compare years','Yillarni solishtirish'), 'inspect-type':'Hybrid SVG Video', orbit:T('Simulate an orbit','Orbita simulyatsiyasi'), workshop:T('Workshop','Ustaxona'),about:T('About me','Men haqimda'),journal:T('Build journal','Loyiha kundaligi'),activity:T('Project log','Loyihalar tarixi'),contact:'GitHub Discussions'};
 const searchRows=[...keys.map(k=>[k,catalog[k][0],catalog[k][1]]),...Object.entries(navLinks)];
 function filter(){
  const term=input.value.trim().toLowerCase();
  const rows=searchRows.filter(r=>r.join(' ').toLowerCase().includes(term));
  results.innerHTML=rows.map(([k,name])=>`<li><a href="#${k}">${icon(k)} ${name}</a></li>`).join('')||`<li>${T('No matches','Natija yo‘q')}</li>`;
  results.scrollTop=0;
 }
 function search(){
   if(document.querySelector('dialog[open]'))return;
   nav(false);input.value='';filter();palette.showModal();input.focus();
 }
 all('.find-kit').forEach(btn=>btn.onclick=search);
 document.addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}
 });
 input.oninput=filter;
 input.form.onsubmit=e=>{e.preventDefault();results.querySelector('a')?.click()};
 results.onclick=e=>{const a=e.target.closest('a');if(a){palette.close();if(a.hash===location.hash)route()}};
 palette.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();const links=Array.from(results.querySelectorAll('a')),i=links.indexOf(document.activeElement);
  (e.key==='ArrowDown'?links[i+1]||input:links[i-1]||(i===-1&&links.at(-1))||input).focus();
 };
 const download=(data,name,mime)=>{
  const a=document.createElement('a'),blob=data instanceof Blob?data:new Blob([data],{type:mime});
  a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 };
 const png=(canvas,name)=>new Promise((ok,no)=>canvas.toBlob(b=>{
  if(!b){no(Error('PNG'));return} download(b,name);ok()
 },'image/png'));
 async function copy(text,node){
  try{await navigator.clipboard.writeText(text);node.textContent=T('Copied','Nusxalandi')}
  catch{window.prompt(T('Copy the text','Matnni nusxalang'),text)}
 }
 const stamps=['flight','compare','spool','cnc','sky','orbit'];
 const earned=()=>new Set(memory.read('patches').split(',').filter(s=>stamps.includes(s)));
 function earn(mark){
  const set=earned();if(set.has(mark))return;
  set.add(mark);memory.write('patches',[...set].join(','));
  document.dispatchEvent(new Event('stampchange'))
 }
 let current='';
 const api={icon,catalog,png,copy,download,earn,earned,stamps,cta,
  add:(k,fn)=>views.set(k,fn), get active(){return current},
  show(k){
    const active=views.has(k),next=active?k:'';
    api.justLeft=!!current&&!active;
    if(current!==next&&current)document.dispatchEvent(new CustomEvent('kitclose',{detail:current}));
    current=next;room.hidden=!active;
    document.body.classList.toggle('using-kit',active);
    if(!active){if(api.justLeft)document.title=baseTitle;return false}
    document.title=catalog[k][0]+' · Abdulbosit';
    $('#kit-title').textContent=catalog[k][0];
    for(const n of keys)$('#tool-'+n).hidden=k!==n;
    if(!mounted.has(k)){views.get(k)($('#tool-'+k));mounted.add(k)}
    document.dispatchEvent(new CustomEvent('kitopen',{detail:k}));
    $('#kit-title').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
    return true
  }
 };
 return api;
})();
