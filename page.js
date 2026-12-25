const $=q=>document.querySelector(q);
const all=q=>Array.from(document.querySelectorAll(q));
const en=(a,b)=>uz?b:a;
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tashkent',hour:'2-digit',minute:'2-digit'});
const home=$('#home');
const modes=['day','sunset','night','auto'];
const motionOK=matchMedia('(prefers-reduced-motion: no-preference)');
let light='auto';
// Preview choices are local to this visit. The clock always shows real city time.
function setLight(mode){
  light=mode;
  updateClock();
}
function updateClock(){
  const now=clock.format(new Date()),hour=Number(now.slice(0,2));
  const time=$('#clock');
  time.dateTime=now;
  time.textContent=now;
  const auto=hour<6||hour>=20?'night':hour<8||hour>=17?'sunset':'day';
  const sky=light==='auto'?auto:light;
  if(home.dataset.light!==sky)home.dataset.light=sky;
  $('#sky-modes').style.setProperty('--slot',modes.indexOf(light));
  for(const b of all('[data-mode]')){
    b.title=b.getAttribute('aria-label');
    b.setAttribute('aria-pressed',String(light===b.dataset.mode));
  }
  const current=$('[data-mode='+sky+']').title;
  $('#light').title=en('Change sky','Osmonni almashtirish')+' · '+current;
  $('#light').setAttribute('aria-label',en('Tashkent','Toshkent')+' '+now+' · '+$('#light').title);
}
$('#light').onclick=()=>setLight(modes[(modes.indexOf(home.dataset.light)+1)%3]);
all('[data-mode]').forEach(b=>b.onclick=()=>setLight(b.dataset.mode));
updateClock();setInterval(updateClock,20000);
requestAnimationFrame(()=>requestAnimationFrame(()=>home.classList.add('sky-ready')));
const menu=$('#menu');
function reveal(el){
  if(!motionOK.matches||!el.animate)return;
  el.animate([{opacity:.32,transform:'translateY(5px)'},{opacity:1,transform:'none'}],
    {duration:300,easing:'cubic-bezier(.2,.74,.22,1)'});
}
function nav(open){
  menu.setAttribute('aria-expanded',String(open));$('#links').classList.toggle('open',open);
}
menu.onclick=()=>nav(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))nav(false)});
document.addEventListener('focusin',e=>{if(!menu.contains(e.target)&&!$('#links').contains(e.target))nav(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){nav(false);menu.focus()}
  else if(e.key==='Escape'&&!$('#scene').hidden)leaveFlight();
});
const video=$('video');
$('#watch').onclick=()=>{
  if(!video.hasAttribute('src'))video.src='assets/vibestudio-demo.mp4';
  $('#player').showModal();
  for(const track of video.textTracks)track.mode=track.language===(uz?'uz':'en')?'showing':'disabled';
  video.play().catch(()=>{});
};
$('#player').onclose=()=>video.pause();
all('[data-sec]').forEach(b=>b.onclick=()=>{video.currentTime=Number(b.dataset.sec);video.play().catch(()=>{})});
all('dialog').forEach(d=>{
  d.querySelector('.dismiss,#close').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    const r=d.getBoundingClientRect();
    if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
  });
});
function choices(selector,callback){
  const buttons=all(selector);
  const activate=b=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));callback(b)};
  buttons.forEach(b=>b.onclick=()=>activate(b));
  return activate;
}
choices('[data-layer]',button=>$('#film').dataset.layer=button.dataset.layer);
let timer;
function notice(message){
  clearTimeout(timer);$('#notice').textContent=message;timer=setTimeout(()=>$('#notice').textContent='',3100);
}
all('[data-copy]').forEach(b=>b.onclick=async()=>{
  const link=new URL(location.href);
  if(b.dataset.copy==='site')link.hash='site-'+$('[data-site][aria-pressed=true]').dataset.site;
  try{await navigator.clipboard.writeText(link.href);notice(en('Link copied','Havola nusxalandi'))}
  catch{window.prompt(en('Copy this link','Havolani nusxalang'),link.href)}
});
const locations={
 A:['0009','4.57',en('Blue roofs appeared.','Ko‘k tomlar paydo bo‘ldi.'),en('Look for long dark roofs in the middle.','O‘rtadagi to‘q rangli uzun tomlarga qarang.'),en('Several dark blue roofs appeared together.','Bir guruh to‘q ko‘k tomlar paydo bo‘ldi.')],
 B:['0012','2.17',en('You found the stadium.','Stadionni topdingiz.'),en('Look for a white oval with a green center.','O‘rtasi yashil oq ovalni toping.'),en('A white oval surrounds a green pitch.','Yashil maydonni oq oval o‘rab turibdi.')],
 C:['0003','4.17',en('A new city block.','Yangi mavze.'),en('Look for buildings grouped along streets.','Ko‘cha bo‘ylab joylashgan binolarni toping.'),en('New buildings form a block along the roads.','Yangi binolar yo‘l bo‘yida mavze hosil qildi.')]
};
function move(slider){
  slider.parentElement.style.setProperty('--pos',slider.value+'%');
  slider.setAttribute('aria-valuetext',slider.value+en('% of the 2023 view','% 2023-yil tasviri'));
}
all('.compare input').forEach(s=>{s.oninput=()=>move(s);move(s)});
function images(block,code,percentage){
  const changed=block.dataset.code&&block.dataset.code!==code;
  block.dataset.code=code;
  for(const [cls,year] of [['early',2023],['late',2025]]){
    const img=block.querySelector('.'+cls);
    img.src='assets/CHG-'+code+'-'+year+'.jpg';
    img.alt=en('New Tashkent · August ','Yangi Toshkent · avgust ')+year+' · CHG-'+code;
  }
  const slider=block.querySelector('input');slider.value=percentage;move(slider);
  if(changed)reveal(block);
  return 'https://frontend-amber-beta-80.vercel.app/#CHG-'+code;
}
let routing=false;
const ranks={'0012':12,'0009':9,'0003':3};
const siteChoice=choices('[data-site]',button=>{
  const code=button.dataset.site;
  const [,area]=Object.values(locations).find(site=>site[0]===code);
  $('#measurement').textContent='CHG-'+code+' · '+en(area+' ha of change · Rank '+ranks[code],
    area.replace('.',',')+' ga o‘zgarish · '+ranks[code]+'-o‘rin');
  $('#map-link').href=images($('#comparison'),code,40);
  if(!routing)history.replaceState(null,'','#site-'+code);
});
images($('#comparison'),'0012',40);
let flightOrigin;
for(const entry of all('a[href^="#flight-"],#lens')){
  entry.addEventListener('click',()=>{flightOrigin=entry});
}
function leaveFlight(){
  location.hash=flightOrigin?.closest('#first-light')?'first-light':'home';
}
let target='B';
function showFlight(t){
  if($('#capture .compare').dataset.code)reveal($('#capture .panel'));
  $('#back').textContent=flightOrigin?.closest('#first-light')?en('← All sites','← Barcha joylar'):'← CubeSat';
  target=t;
  const [code,area,title,hint,description]=locations[t];
  all('[data-id]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===t)));
  $('#map').href=images($('#capture .compare'),code,29);
  $('#site').textContent=en('Target ','Nishon ')+t+' · CHG-'+code;
  $('#result h2').textContent=title;
  $('#why').textContent=description+' '+en('The red outline marks '+area+' hectares of change flagged by COSMONOVA for review.','Qizil chiziq COSMONOVA tekshirish uchun belgilagan '+area+' gektar o‘zgarishni ko‘rsatadi.');
  $('#hint').textContent='';$('#quiz').hidden=false;$('#result').hidden=true;
  all('[data-choice]').forEach(b=>b.removeAttribute('data-wrong'));
  $('#quiz h2').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
}
function change(t){if(location.hash==='#flight-'+t)showFlight(t);else location.hash='flight-'+t}
$('#lens').onclick=()=>change('B');
$('#back').onclick=leaveFlight;
const surveyed=new Set();
function surveyProgress(){
  const count=surveyed.size;
  const total=Object.values(locations).reduce((sum,location)=>sum+Number(location[1]),0).toFixed(2);
  const status=count===3
    ?en('All three sites reviewed. COSMONOVA flagged '+total+' ha of change across them.',
      'Uchala joy tekshirildi. COSMONOVA jami '+total.replace('.',',')+' ga o‘zgarishni belgiladi.')
    :en(count+' of 3 sites reviewed','3 joydan '+count+' tasi tekshirildi');
  for(const label of all('.survey-progress'))label.textContent=count?status:'';
  for(const [id,[code]] of Object.entries(locations)){
    const solved=surveyed.has(id);
    const item=$('.strip a[href="#flight-'+id+'"]');
    const button=$('[data-id="'+id+'"]');
    const alt=en('Target ','Nishon ')+id+(solved?en(', reviewed',', tekshirildi'):'');
    button.setAttribute('aria-label',alt);
    item.setAttribute('aria-label',alt+' · CHG-'+code);
    item.classList.toggle('solved',solved);
    button.classList.toggle('solved',solved);
    const year=solved?2025:2023;
    const img=item.querySelector('img');
    img.src='assets/CHG-'+code+'-'+year+'.jpg';
    item.querySelector('small').textContent=solved?'✓ 2025':'CHG-'+code;
  }
  $('#restart-survey').hidden=!count;
  $('#next').textContent=count===3?en('View all three','Uchalasini ko‘rish'):en('Next site','Keyingi joy');
}
$('#restart-survey').onclick=()=>{
  surveyed.clear();surveyProgress();$('.strip a').focus({preventScroll:true});
};
$('#next').onclick=()=>{
  if(surveyed.size===3){location.hash='first-light';return}
  const next=({A:'B',B:'C',C:'A'})[target];
  change(surveyed.has(next)?Object.keys(locations).find(id=>!surveyed.has(id)):next);
};
all('[data-id]').forEach(b=>b.onclick=()=>change(b.dataset.id));
all('[data-choice]').forEach(b=>b.onclick=()=>{
  if(b.dataset.choice!==target){b.setAttribute('data-wrong','');$('#hint').textContent=locations[target][3];return}
  surveyed.add(target);surveyProgress();
  $('#quiz').hidden=true;$('#result').hidden=false;$('#result h2').focus({preventScroll:true});
  if($('#next').getBoundingClientRect().bottom>innerHeight)$('#next').scrollIntoView({block:'nearest'});
});
function route(initial=false){
  const hash=location.hash.slice(1);
  const flight=/^flight-([ABC])$/.exec(hash);
  const site=/^site-(0009|0012|0003)$/.exec(hash);
  const wasFlying=!$('#scene').hidden;
  $('#scene').hidden=!flight;
  for(const el of all('body > header,body > main,body > footer,body > .skip,#reading'))el.hidden=!!flight;
  if(flight){showFlight(flight[1]);return}
  let anchor=document.getElementById(hash);
  if(site){
    routing=true;siteChoice($('[data-site="'+site[1]+'"]'));routing=false;
    anchor=$('#cosmonova');
  }
  if(anchor?.matches('.notes details'))anchor.open=true;
  if(wasFlying||site||anchor?.matches('.notes details')){
    if(wasFlying){
      const destination=hash==='first-light'?$('.strip a[href="#flight-'+target+'"]'):flightOrigin;
      (destination||$('.flight-link')).focus({preventScroll:true});
      flightOrigin=null;
    }
    (anchor||$('#home')).scrollIntoView({behavior:initial||wasFlying?'instant':'auto'});
  }
}
window.addEventListener('hashchange',()=>{
  const changePage=/^#flight-[ABC]$/.test(location.hash)===$('#scene').hidden;
  if(changePage&&motionOK.matches&&document.startViewTransition){
    document.startViewTransition(()=>route());
  }else route();
});
all('.links a[href^="#"],.line-btn[href^="#"]').forEach(a=>a.addEventListener('click',()=>{$(a.hash).open=true}));
route(true);
const partNotes={
 camera:en('The lens focuses light on an image sensor. First Light uses archived Sentinel-2 images.','Obyektiv yorug‘likni sensorga yo‘naltiradi. First Light Sentinel-2 arxiv tasvirlaridan foydalanadi.'),
 arrays:en('The folding panels convert sunlight into electricity to run the spacecraft and charge its battery.','Yig‘ma panellar quyosh nuridan elektr ishlab chiqaradi va akkumulyatorni quvvatlaydi.'),
 battery:en('The battery keeps the computer running when Earth blocks sunlight.','Yer Quyosh nurini to‘sganda akkumulyator kompyuterni quvvatlaydi.'),
 board:en('The onboard computer schedules images, monitors power and prepares data for the radio.','Bort kompyuteri suratga olishni rejalaydi, quvvatni kuzatadi va ma’lumotni uzatishga tayyorlaydi.')
};
const part=choices('[data-part]',b=>{
  $('#part-note').textContent=partNotes[b.dataset.part];
  reveal($('#part-note'));
  $('#model').dispatchEvent(new Event('selection'));
});
$('#inspect').onclick=$('.inspect-again').onclick=()=>{
  $('#lab').showModal();$('#model').dispatchEvent(new Event('inspect'));part($('[data-part][aria-pressed=true]'));
};
const pin=$('#select');
let applied=false;
const color=choices('[data-color]',b=>{
  $('#color').textContent='background: '+b.dataset.color;
  if(applied){
    applied=false;pin.classList.add('pinned');
    $('#apply').textContent=en('Apply change','Qo‘llash');
    $('#instruction').textContent=en('Pin 1 · Apply the new color.','1-belgi · Yangi rangni qo‘llang.');
  }
});
function resetPin(){
  applied=false;$('#inspector').hidden=true;pin.classList.remove('pinned');
  $('#instruction').textContent=en('Select the Launch button to pin a change.','O‘zgarishni belgilash uchun Launch tugmasini bosing.');
  pin.style.background='#9cc3ff';$('#apply').textContent=en('Apply change','Qo‘llash');color($('[data-color]'));
}
$('#try-pin').onclick=()=>{resetPin();$('#pin-demo').showModal()};
pin.onclick=()=>{
  if(applied)resetPin();
  pin.classList.add('pinned');$('#inspector').hidden=false;
  $('#instruction').textContent=en('Pin 1 · Choose a color and apply the CSS.','1-belgi · Rangni tanlab, CSS o‘zgarishini qo‘llang.');
};
$('#apply').onclick=()=>{
  if(applied){resetPin();pin.focus();return}
  applied=true;pin.classList.remove('pinned');pin.style.background=$('[data-color][aria-pressed=true]').dataset.color;
  $('#instruction').textContent=en('Resolved · The button now uses your color.','Bajarildi · Tugma rangi o‘zgardi.');
  $('#apply').textContent=en('Reset','Qaytarish');
};
$('#morse').onclick=()=>$('#radio').showModal();
$('#radio form').onsubmit=e=>{
  e.preventDefault();
  const passed=$('#radio input').value.trim().toLowerCase()==='salom';
  $('#bonus').hidden=!passed;
  $('#radio [role=status]').textContent=passed?en('Salom! Signal received.','Salom! Signal qabul qilindi.'):en('Try the greeting above my name.','Ismim ustidagi salomlashuvni sinab ko‘ring.');
};
const studies={
 shell:[en('Built with my team','Jamoa bilan qurilgan'),en('Airflow guide','Havo oqimi'),en('Move the guide lines over the shell to explore its profile. This sketch is not a wind tunnel test.','Profilni ko‘rish uchun chiziqlarni kuzov ustida siljiting. Bu faqat eskiz.')],
 cnc:[en('In development','Ishlab chiqilmoqda'),en('Spindle position','Shpindel holati'),en('Move the spindle along the gantry. Its path crosses the workpiece on the slotted bed.','Shpindelni ko‘ndalang rels bo‘ylab siljiting. U stol ustidagi detal bo‘ylab yuradi.')],
 printer:[en('In development','Ishlab chiqilmoqda'),en('Print layers','Bosma qatlamlari'),en('Step through six layers of a sample print. PRINTCHI aims to help people find local printing services.','Namunaning oltita qatlamini kuzating. PRINTCHI mahalliy 3D bosma xizmatlarini topishga yordam berishni ko‘zlaydi.')],
 spool:[en('In development','Ishlab chiqilmoqda'),en('Spool rotation','G‘altak aylanishi'),en('Turn the spool and follow the amber marker on its rim. A turn covers less filament as the roll empties.','G‘altakni aylantirib sariq nuqtani kuzating. G‘altak bo‘shagani sari bir aylanishda kamroq ip chiqadi.')]
};
const adjust=$('#adjust');
adjust.oninput=()=>{
  const n=Number(adjust.value)/100;
  const motion=(q,t)=>$(q)?.setAttribute('transform',t);
  motion('#move-head','translate('+((n-.5)*110)+' '+((.5-n)*26)+')');
  motion('#hub','rotate('+n*360+' -8 0)');
  motion('#flow','translate(0 '+(n*17-5)+')');
  $('#flow')?.setAttribute('stroke-dashoffset',-n*190);
  const last=Math.round(n*5);
  all('#layers ellipse').forEach((el,i)=>el.style.opacity=i>last?0:1);
  motion('#nozzle','translate(0 '+(5-last)*4+')');
};
all('[data-work]').forEach(b=>b.onclick=()=>{
  const name=b.dataset.work;
  const closed=b.getAttribute('aria-expanded')==='true';
  all('[data-work]').forEach(x=>x.setAttribute('aria-expanded',String(!closed&&x===b)));
  $('#bench').hidden=closed;
  if(closed)return;
  const [stage,axis,text]=studies[name];
  $('#drawing').innerHTML=drawings[name];
  $('#stage').textContent=stage;$('#axis').textContent=axis;
  $('#bench-name').textContent=b.closest('figure').querySelector('h3').textContent;
  $('#bench-text').textContent=text;
  reveal($('#drawing'));reveal($('#bench-name').parentElement);
  adjust.value=50;adjust.oninput();adjust.focus({preventScroll:true});
  // The starting height is zero. Center the expanded diagram and its control
  // together, unless the visitor has already moved to another project.
  const bench=$('#bench');
  const center=()=>{
    if(document.activeElement===adjust&&b.getAttribute('aria-expanded')==='true'){
      bench.scrollIntoView({block:'center'});
    }
  };
  const opening=bench.getAnimations?.().find(a=>a.transitionProperty==='height');
  if(opening)opening.finished.then(center,()=>{});
  else center();
});
function renderLog(data){
  const pretty=d=>new Intl.DateTimeFormat(uz?'uz-UZ':'en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(d));
  $('#period').textContent=en('npm downloads','npm yuklashlari')+' · '+pretty(data.start)+' – '+pretty(data.end);
  $('#asof').textContent=en('All versions, including repeat downloads. Checked ','Barcha versiyalar va takroriy yuklashlar. Tekshiruv sanasi ')+pretty(data.checked)+'.';
  const list=$('#packages');list.replaceChildren();
  for(const pkg of data.packages){
    const a=document.createElement('a'),label=document.createElement('span'),bold=document.createElement('strong');
    a.href='https://www.npmjs.com/package/'+encodeURIComponent(pkg.name);
    label.textContent=pkg.name+' · v'+pkg.version;bold.textContent=Number(pkg.count).toLocaleString();
    a.append(label,bold);list.append(a);
  }
  const log=$('#changes');log.replaceChildren();
  for(const event of data.events){
    const link=document.createElement('a'),date=document.createElement('time'),subject=document.createElement('span');
    link.href='https://github.com/Abdulbosit1215/'+event.path;
    date.textContent=pretty(event.date);subject.textContent=uz?event.uz:event.en;
    link.append(date,subject);log.append(link);
  }
}
renderLog(report);
if(location.protocol!=='file:'){
  fetch('https://raw.githubusercontent.com/Abdulbosit1215/Abdulbosit1215/main/activity/log.json',{referrerPolicy:'no-referrer'})
    .then(r=>r.ok?r.json():null).then(data=>{if(data&&data.checked>=report.checked)renderLog(data)}).catch(()=>{});
}
