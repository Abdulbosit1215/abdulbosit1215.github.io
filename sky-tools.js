(()=>{
 const {add,icon,download,earn,earned,stamps,cta}=toolbox,T=en;
 const pad=n=>String(n).padStart(2,'0'),clockText=n=>pad(Math.floor(n/60))+':'+pad(n%60);
 const local=ms=>new Date(ms+18000000).toISOString();
 const stamp=date=>date.toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z');
 const makeEvent=(name,from,to,minutes)=>{
   const start=stamp(new Date(from));
   const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Abdulbosit//Tashkent Sky//EN','BEGIN:VEVENT','UID:'+start+'-sky@abdulbosit1215.github.io','DTSTAMP:'+stamp(new Date()),'DTSTART:'+start,'DTEND:'+stamp(new Date(to)),'SUMMARY:'+name,'LOCATION:Tashkent\\, Uzbekistan'];
   if(minutes>0)rows.push('BEGIN:VALARM','TRIGGER:-PT'+minutes+'M','ACTION:DISPLAY','DESCRIPTION:'+name,'END:VALARM');
   download([...rows,'END:VEVENT','END:VCALENDAR',''].join('\r\n'),'tashkent-'+start.slice(0,8)+'.ics','text/calendar;charset=utf-8')
 };
 add('sky-plan',root=>{
  root.innerHTML=`<div class="kitgrid"><form class="cpanel"><h2>${T('Plan a photo walk','Suratga olishni rejalash')}</h2>
   <label>${T('Date in Tashkent','Toshkent sanasi')}<input type="date" id="plan-date" min="1901-01-01" max="2099-12-31" required></label>
   <div class="ktabs"><button type="button" data-event="rise">${T('Sunrise','Quyosh chiqishi')}</button><button type="button" data-event="set">${T('Sunset','Quyosh botishi')}</button></div>
   <label>${T('Start the walk','Sayrni boshlash')}<select id="plan-offset">${[0,15,30,45,60].map(x=>`<option value="${x}" ${x===30?'selected':''}>${x?x+T(' minutes before',' daqiqa avval'):T('At the selected event','Tanlangan vaqtda')}</option>`).join('')}</select></label>
   <button class="kaction" id="plan-save">${icon('downloads')} ${T('Save calendar event','Taqvimga saqlash')}</button>
   <small>${T('UTC+5. Estimated for central Tashkent. Your walk ends 15 minutes after the chosen event.','UTC+5. Toshkent markazi uchun taxmin. Sayr tanlangan vaqtdan 15 daqiqa keyin tugaydi.')}</small></form>
   <div class="plan-output"><div class="skypic"><div class="planorb"></div><div class="ridge"></div><strong></strong></div>
   <label for="plan-slider">${T('Preview the sky','Osmonni ko‘rish')}</label><input id="plan-slider" type="range" min="0" max="1439">
   <dl class="inventory"></dl></div></div>`;
  const date=$('#plan-date'),range=$('#plan-slider'),offset=$('#plan-offset');
  let event='set',events,start;
  date.value=memory.read('plan-day')||local(Date.now()).slice(0,10);
  function preview(){
    if(!events)return;
    const t=Number(range.value),edge=Math.min(t-events.rise,events.set-t),sky=edge>28?'day':edge< -22?'night':'sunset',box=$('.skypic');
    box.dataset.sky=sky;
    box.style.setProperty('--elevation',Math.max(0,Math.min(1,edge/(events.noon-events.rise))));
    box.querySelector('strong').textContent=clockText(t);
    range.setAttribute('aria-valuetext',clockText(t))
  }
  function redraw(){
    const ok=date.validity.valid;
    $('#plan-save').disabled=!ok;
    if(!ok)return;
    memory.write('plan-day',date.value);events=sunEvents(new Date(date.value+'T00:00:00Z'));start=events[event]-Number(offset.value);
    for(const b of all('[data-event]'))b.setAttribute('aria-pressed',String(b.dataset.event===event));
    const rows=[[T('Start walking','Boshlanishi'),clockText(start)],[T('Sunrise','Quyosh chiqishi'),clockText(events.rise)],[T('Sunset','Quyosh botishi'),clockText(events.set)],[T('Daylight duration','Kun uzunligi'),clockText(events.set-events.rise)]];
    root.querySelector('dl').innerHTML=rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    range.value=start;preview()
  }
  date.oninput=offset.onchange=redraw;range.oninput=preview;
  all('[data-event]').forEach(b=>b.onclick=()=>{event=b.dataset.event;redraw()});
  root.querySelector('form').onsubmit=e=>{
   e.preventDefault();const day=Date.parse(date.value+'T00:00:00+05:00');
   makeEvent(event==='rise'?T('Tashkent sunrise walk','Tonggi sayr'):T('Tashkent sunset walk','Kechki sayr'),day+60000*start,day+60000*(events[event]+15),10);earn('sky')
  };
  redraw()
 });
 const observation=[{"OBJECT_NAME": "ISS (ZARYA)", "OBJECT_ID": "1998-067A", "EPOCH": "2026-12-25T16:51:43.133184", "MEAN_MOTION": 15.4999616, "ECCENTRICITY": 0.00066468, "INCLINATION": 51.6324, "RA_OF_ASC_NODE": 72.1812, "ARG_OF_PERICENTER": 167.1757, "MEAN_ANOMALY": 192.9402, "EPHEMERIS_TYPE": 0, "CLASSIFICATION_TYPE": "U", "NORAD_CAT_ID": 25544, "ELEMENT_SET_NO": 999, "REV_AT_EPOCH": 60144, "BSTAR": 0.00011918023, "MEAN_MOTION_DOT": 6.352e-05, "MEAN_MOTION_DDOT": 0}][0];
 add('passes',root=>{
  root.innerHTML=`<div class="kitgrid"><div class="cpanel"><h2>${T('Over Tashkent','Toshkent ustida')}</h2>
   <p class="khelp">${T('Estimated ISS passes above 10° elevation over the next 48 hours. Times are local (UTC+5). A pass can happen in daylight and may be invisible.','48 soat ichida XKS ufqdan 10° balandroq bo‘ladigan taxminiy parvozlar. Mahalliy vaqt (UTC+5). Kunduzi ham parvoz bo‘ladi va ko‘rinmasligi mumkin.')}</p>
   <div class="orbit-emblem"><svg viewBox="0 0 320 120" role="img" aria-label="ISS"><path d="M-15 135Q160 16 335 135" stroke="#8cbaff" fill="none" stroke-width="2"/>
    <g transform="translate(158 50) rotate(-16)" fill="#83b7ea" stroke="#0b1d39" stroke-width="2">
    <rect x="-97" y="-4" width="194" height="8"/><rect x="-9" y="-24" width="18" height="48" fill="#ffd393"/>
    ${[-90,-58,34,66].map(x=>`<path d="M${x} -24h24v48h-24z"/><path d="M${x} -12h24m-24 12h24m-24 12h24 M${x+12} -24v48"/>`).join('')}</g></svg></div>
   <output id="iss-state"></output><small><a class="klink" href="https://celestrak.org/NORAD/documentation/gp-data-formats.php">CelesTrak</a> · SGP4 / satellite.js · ISS 25544</small>
   <a class="kbutton" href="#orbit">${T('Simulate a CubeSat instead','CubeSat simulyatsiyasi')}</a></div>
   <div><h2>${T('Peak elevation times','Eng baland nuqta vaqti')}</h2><div id="iss-table"></div></div></div>`;
  const fmt=ms=>new Intl.DateTimeFormat(uz?'uz-UZ':'en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Tashkent'}).format(new Date(ms));
  const state=$('#iss-state'),table=$('#iss-table');
  const key='tashkent.iss.v1',cooldown=7200000;
  let record=observation,last=Date.parse('2026-12-26T13:59:23Z'),busy=false;
  try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.at>last&&saved.at<=Date.now()){last=saved.at;record=saved.record}}catch{}
  function render(){
    table.replaceChildren();const now=Date.now(),epoch=Date.parse(record.EPOCH.replace(/Z?$/,'Z'));
    if(!Number.isFinite(epoch)||now-epoch>72*3600000||epoch-now>86400000||Number(record.NORAD_CAT_ID)!==25544){
      state.textContent=T('Orbit data is out of date. Connect to refresh predictions.','Orbita ma’lumoti eskirgan. Yangilash uchun tarmoqqa ulaning.');return
    }
    const windows=localLib.passes(record,now);
    state.textContent=T('Orbital data epoch · ','Orbita ma’lumoti · ')+fmt(epoch)+T(' local time.',' mahalliy vaqt.');
    if(!windows.length)table.textContent=T('No qualifying passes.','Mos parvoz yo‘q.');
    for(const pass of windows){
      const row=document.createElement('article');
      const n=pass.peak.el.toFixed(1),start=local(pass.start.t).slice(11,16),end=local(pass.end.t).slice(11,16);
      row.innerHTML=`<div><strong>${fmt(pass.peak.t)}</strong><small>${start} – ${end} · ${T('Peak','Balandlik')} ${n}°</small></div><button class="kbutton" aria-label=".ics · ${T('Save pass','Parvozni saqlash')} ${fmt(pass.peak.t)}">${icon('downloads')} .ics</button>`;
      row.querySelector('button').onclick=()=>makeEvent(T('ISS above Tashkent','Toshkent ustida XKS'),pass.start.t,pass.end.t,5);table.append(row)
    }
  }
  async function refresh(manual=false){
    if(busy)return;
    try{render()}catch{state.textContent=T('Unable to calculate passes.','Hisoblab bo‘lmadi.')}
    if(Date.now()-last<cooldown||(!manual&&location.protocol==='file:')||!navigator.onLine)return;
    busy=true;last=Date.now();
    const save=()=>{try{localStorage.setItem(key,JSON.stringify({at:last,record}))}catch{}};
    save();
    try{
      const response=await fetch('https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=JSON',{referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(9000)});
      if(!response.ok)throw Error();
      const [incoming]=await response.json();
      if(Number(incoming.NORAD_CAT_ID)!==25544||!incoming.EPOCH)throw Error();
      if(incoming.EPOCH>=record.EPOCH){record=incoming;save();render()}
    }catch{state.textContent+=T(' CelesTrak refresh failed.',' CelesTrak yangilanmadi.')}
    finally{busy=false}
  }
  if(location.protocol==='file:'){
    const update=document.createElement('button');update.className='kbutton';
    update.textContent=T('Refresh from CelesTrak','CelesTrak orqali yangilash');
    update.onclick=async()=>{
      if(!navigator.onLine){state.textContent=T('Connect to refresh.','Tarmoqqa ulaning.');return}
      if(Date.now()-last<cooldown){
        render();state.textContent+=T(' Updates are available every two hours.',' Har ikki soatda yangilanadi.');return
      }
      update.disabled=true;await refresh(true);update.disabled=false
    };
    state.after(update)
  }
  document.addEventListener('kitopen',e=>{if(e.detail==='passes')refresh()});
  setInterval(()=>{if(toolbox.active==='passes'&&!document.hidden)refresh()},60000)
 });
 add('passport',root=>{
   const goals=[['first-light','First Light',T('Review three sites','Uch joyni tekshiring')],['compare','Image Compare Studio',T('Export a comparison','Taqqoslashni saqlang')],['spool','Smart Spool Pro',T('Estimate a print','Bosmani hisoblang')],['cnc','CNC',T('Trace a drawing','Chizma chizing')],['sky-plan',T('Tashkent sky','Toshkent osmoni'),T('Save a walk','Sayrni saqlang')],['orbit','CubeSat',T('Adjust an orbit','Orbitani o‘zgartiring')]];
   let name='';try{name=memory.read('pilot')}catch{}
   root.innerHTML=`<div class="kitgrid"><div class="cpanel">
    <label>${T('Call sign (optional)','Taxallus (ixtiyoriy)')}<input id="pilot" maxlength="22" autocomplete="off"></label>
    <p class="khelp">${T('Your call sign and patches stay in this tab. Save a copy before you close it.','Taxallus va nishonlar shu varaqda saqlanadi. Yopishdan oldin nusxasini yuklang.')}</p>
    <button class="kaction" id="save-pilot">${icon('downloads')} ${T('Save passport','Pasportni saqlash')}</button><div id="goal-list"></div></div>
    <canvas id="passport-card" width="940" height="1120" aria-label="${T('Your mission passport','Parvoz pasportingiz')}"></canvas></div>`;
   const pilot=$('#pilot'),canvas=$('#passport-card'),c=canvas.getContext('2d');
   pilot.value=name;
   function render(){
    const set=earned();
    $('#goal-list').innerHTML=goals.map(([k,title,txt],i)=>`<a href="#${k}">${icon(set.has(stamps[i])?'check':'arrow')} ${set.has(stamps[i])?title:txt}</a>`).join('');
    c.fillStyle='#10223d';c.fillRect(0,0,940,1120);
    c.fillStyle='#ffe1a6';c.font='600 26px Jet';c.fillText('TASHKENT    /    UZ                   '+set.size+T(' OF 6',' / 6'),58,83);
    c.font='700 72px Space';c.fillStyle='white';c.fillText(pilot.value||T('Mission passport','Parvoz pasporti'),56,208,820);
    goals.forEach(([k,title],i)=>{
      const x=262+(i%2)*416,y=373+Math.floor(i/2)*249,got=set.has(stamps[i]);
      c.save();c.translate(x,y);c.textAlign='center';
      c.strokeStyle=c.fillStyle=got?'#ffc17a':'#86a0bd';c.lineWidth=5;c.setLineDash(got?[]:[5,10]);
      c.beginPath();c.arc(0,0,83,0,Math.PI*2);c.stroke();c.setLineDash([]);
      c.save();c.scale(3.9,3.9);c.translate(-12,-12);c.lineWidth=1.5;c.lineCap='round';c.lineJoin='round';
      const holder=document.createElement('div');holder.innerHTML=icon(['pin','compare','spool','cnc','sky-plan','passes'][i]);
      c.stroke(new Path2D(holder.querySelector('path').getAttribute('d')));c.restore();
      c.font='600 28px Space';c.fillText(title,0,132,360);c.restore()
    });
    c.fillStyle='#c6ddff';c.font='24px Jet';c.fillText('abdulbosit1215.github.io',58,1066)
   }
   pilot.oninput=()=>{memory.write('pilot',pilot.value);render()};$('#save-pilot').onclick=()=>toolbox.png(canvas,'passport.png');
   document.addEventListener('stampchange',render);document.fonts.ready.then(render);render()
 });
 add('downloads',root=>{
   const entries=[
    ['assets/Abdulbosit-Resume.pdf',T('Abdulbosit’s résumé','Abdulbosit rezyumesi'),'PDF'],
    ['assets/skyline-sunset.svg',T('Tashkent skyline layers','Toshkent manzarasi qatlamlari'),'SVG'],
    ['assets/spool.svg',T('Spool concept drawing','G‘altak eskizi'),'SVG'],
    ['assets/cnc.svg',T('CNC concept drawing','CNC eskizi'),'SVG'],
    ['assets/first-light.svg',T('First Light patch','First Light nishoni'),'SVG'],
    ['assets/first-light.csv',T('First Light sites and dates','First Light joylari va sanalari'),'CSV'],
    ['https://github.com/Abdulbosit1215/cosmonova-construction-review/blob/main/outputs/review_queue.csv',T('All review sites','Tekshiruv ro‘yxati'),'GitHub'],
    ['https://github.com/Abdulbosit1215/Abdulbosit1215/blob/main/assets/cubesat.stl',T('CubeSat model','CubeSat modeli'),'GitHub'],
    ['https://github.com/Abdulbosit1215/VibeStudio/releases/latest','VibeStudio','GitHub'],
    ['https://github.com/Abdulbosit1215/Hybrid-SVG-VIDEO/tree/main/examples','Hybrid SVG Video','GitHub']
   ];
   root.innerHTML=`<div class="kitgrid"><div class="kit-directory">${entries.map(([url,name,type],i)=>`<a href="${url}" ${type==='GitHub'?'':'download="'+['Abdulbosit-Resume.pdf','Tashkent.svg','Spool.svg','MyCNC.svg','First-Light.svg','First-Light.csv'][i]+'"'}>${icon(type==='GitHub'?'arrow':'downloads')}<strong>${name}</strong><small>${type}</small></a>`).join('')}</div>
    <div class="cpanel"><h2>${T('Take the tools offline','Asboblarni oflayn saqlash')}</h2>
    <p class="khelp">${T('Save the tools, fonts, diagrams and sample images on this browser. Videos, external links and live orbit updates require a connection.','Asboblar, shriftlar, chizmalar va namunalarni brauzerda saqlang. Video, tashqi havola va orbita yangilanishlari internet talab qiladi.')}</p>
    <button id="offline-kit" class="kaction">${T('Save offline','Oflayn saqlash')}</button><output id="offline-status" role="status"></output>
    <div class="kline"><h2>${T('Share a result','Natijani ulashish')}</h2><p class="khelp">${T('Send a public example or suggest a tool. Leave private details out.','Ochiq misol yoki taklif yuboring. Shaxsiy ma’lumotlarni kiritmang.')}</p><a class="kbutton" href="https://github.com/Abdulbosit1215/abdulbosit1215.github.io/discussions/3">GitHub Discussions ${icon('arrow')}</a></div></div></div>`;
   const btn=$('#offline-kit'),msg=$('#offline-status');
   if(location.protocol==='file:'){btn.hidden=true;msg.textContent=T('You have the portable edition.','Sizda oflayn nusxa mavjud.')}
   btn.onclick=async()=>{
     btn.disabled=true;msg.textContent=T('Saving…','Saqlanmoqda…');
     try{
       const reg=await navigator.serviceWorker.register('./offline.js');
       await navigator.serviceWorker.ready;
       await new Promise((res,rej)=>{
        const channel=new MessageChannel(),timer=setTimeout(rej,60000);
        channel.port1.onmessage=e=>{clearTimeout(timer);e.data?res():rej()};
        reg.active.postMessage('cache-tools',[channel.port2])
       });
       msg.textContent=T('Ready offline. Bookmark this page.','Oflayn saqlandi. Sahifani xatcho‘pga qo‘shing.')
     }catch{msg.textContent=T('Could not save. Use a secure browser window with storage enabled and retry.','Saqlanmadi. Brauzer xotirasini yoqing va qayta urining.')}
     btn.disabled=false
   }
 });
})();
