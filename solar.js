// Daily estimates for central Tashkent, UTC+5. The sky illustration is artistic.
// NOAA fractional-year approximation: https://gml.noaa.gov/grad/solcalc/solareqns.PDF
function sunEvents(date){
 const Y=date.getUTCFullYear(),start=Date.UTC(Y,0,1),end=Date.UTC(Y+1,0,1);
 const g=2*Math.PI*(date-start)/(end-start);
 const {sin,cos,acos,tan,PI}=Math,rad=PI/180,lat=41.31*rad;
 const eq=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g));
 const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g);
 const half=4*acos(cos(90.833*rad)/(cos(lat)*cos(dec))-tan(lat)*tan(dec))/rad;
 const noon=720+300-4*69.28-eq;
 return {rise:Math.round(noon-half),set:Math.round(noon+half),noon:Math.round(noon)};
}
(()=>{
 const panel=$('#time-panel'),hint=$('#time-hint'),city=$('#light'),range=$('#solar-time');
 const disc=$('#drag-sun'),play=$('#run-day'),modes=['day','sunset','night','auto'];
 const format=v=>[Math.floor(v/60),v%60].map(i=>String(i).padStart(2,'0')).join(':');
 let mode=memory.read('sky')||'auto',slider=Number(memory.read('minute')||720);
 if(![...modes,'preview'].includes(mode))mode='auto';
 let now,day,events,after,minutes,animation=0,drag,box,visibleTime,returnMode,baseTime;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const soft=x=>{x=clamp(x);return x*x*(3-2*x)};
 function layout(){
   const rect=$('.panorama').getBoundingClientRect(),wrap=disc.offsetParent;
   if(!wrap)return;
   const wr=wrap.getBoundingClientRect();
   const right=100*(innerWidth-Math.max(40,rect.width*.04)-rect.left)/rect.width;
   box={x:rect.left-wr.left,y:rect.top-wr.top,w:rect.width,h:rect.height,
        right:Math.max(69,Math.min(74,right))};
   if(now)draw();
 }
 function draw(){
   const {rise,set,noon}=events;
   const t=mode==='preview'?slider:mode==='auto'?minutes:mode==='sunset'?set:mode==='day'?noon:0;
   visibleTime=t;
   const edge=Math.min(t-rise,set-t);
   const dayMix=soft(edge/50),nightMix=soft(-edge/44);
   const sky=edge>26?'day':edge< -22?'night':'sunset';
   const phase=clamp((t-rise)/(set-rise)),dark=clamp(((t-set+1440)%1440)/(1440-set+rise));
   // The phone layout uses a wider, cropped panorama. Keep the discs on screen.
   const right=box?.right??74;
   const sunX=66+phase*(right-66),moonX=67+dark*(right-67);
   const sunY=82-11*Math.sin(Math.PI*phase)+14*nightMix;
   const moonY=81-11*Math.sin(Math.PI*dark)+8*(1-nightMix);
   const prop=(key,v)=>home.style.setProperty('--'+key,v);
   prop('daylight',dayMix);prop('nightfall',nightMix);
   const dusk=clamp((25-edge)/58);
   for(let index=0;index<3;index++)prop('lit-'+index,soft(2*dusk-index*.48));
   prop('solar-x',sunX+'%');prop('solar-y',sunY+'%');
   prop('lunar-x',moonX+'%');prop('lunar-y',moonY+'%');
   if(box){
     disc.style.left=box.x+(nightMix>.5?moonX:sunX)*box.w/100+'px';
     disc.style.top=box.y+(nightMix>.5?moonY:sunY)*box.h/100+'px';
   }
   if(home.dataset.light!==sky)home.dataset.light=sky;
   const active=mode==='preview'?sky:mode;
   const bar=$('#sky-modes');
   bar.style.setProperty('--slot',modes.indexOf(active));
   for(const b of all('[data-mode]')){
     if(!b.title)b.title=b.getAttribute('aria-label');
     if(b.getAttribute('aria-pressed')!==String(active===b.dataset.mode))b.setAttribute('aria-pressed',String(active===b.dataset.mode));
   }
   range.value=t;range.setAttribute('aria-valuetext',format(t));
   $('#chosen-time').textContent=format(t);
   const sunrise=en('Sunrise','Quyosh chiqishi'),sunset=en('Sunset','Quyosh botishi');
   const next=minutes<rise?sunrise+' '+format(rise):minutes<set?sunset+' '+format(set):sunrise+' '+format(after.rise);
   const msg=(mode==='auto'?next:en('Preview ','Ko‘rinish ')+format(t))+'  ·  '+en('Explore the sky','Osmonni kuzating');
   if(hint.textContent!==msg)hint.textContent=msg;
 }
 function tick(){
   now=new Date();
   const cityDay=new Date(now.getTime()+300*60000);
   const value=clock.format(now);
   $('#clock').textContent=value;$('#clock').dateTime=value;
   minutes=cityDay.getUTCHours()*60+cityDay.getUTCMinutes();
   cityDay.setUTCHours(0,0,0,0);
   if(day!==+cityDay){
     day=+cityDay;events=sunEvents(cityDay);after=sunEvents(new Date(day+86400000));
     $('#sun-events').textContent='↑ '+format(events.rise)+'   ↓ '+format(events.set);
     $('#sun-events').title=en('Estimated sunrise and sunset','Taxminiy quyosh chiqishi va botishi');
   }
   if(!animation)draw();
 }
 function save(){memory.write('sky',mode);memory.write('minute',slider)}
 function stop(){
   cancelAnimationFrame(animation);animation=0;
   home.classList.remove('skimming');
   play.textContent=en('Play 24 h','24 soatni ko‘rish');
   play.hidden=!motionOK.matches;
 }
 function select(key){
   stop();mode=key;save();draw();
 }
 function preview(n){
   slider=Math.max(0,Math.min(1439,Math.round(n)));mode='preview';draw();
 }
 function toggle(open){
   panel.hidden=!open;
   for(const el of [city,hint])el.setAttribute('aria-expanded',String(open));
   if(open)range.focus({preventScroll:true});
 }
 for(const el of [city,hint])el.onclick=()=>toggle(panel.hidden);
 $('#shut-time').onclick=()=>{toggle(false);city.focus()};
 $('#live-time').onclick=()=>select('auto');
 document.addEventListener('click',e=>{
   if(!panel.hidden&&![panel,city,hint,disc].some(el=>el.contains(e.target)))toggle(false)
 });
 document.addEventListener('keydown',e=>{if(!panel.hidden&&e.key==='Escape'){toggle(false);city.focus()}});
 for(const b of all('[data-mode]'))b.onclick=()=>select(b.dataset.mode);
 range.oninput=()=>{stop();home.classList.add('skimming');preview(range.value);save()};
 range.onchange=()=>home.classList.remove('skimming');
 disc.title=en('Drag to change the sky','Vaqtni o‘zgartirish uchun suring');
 disc.onpointerdown=e=>{
   stop();drag={x:e.clientX,t:visibleTime};disc.setPointerCapture(e.pointerId);home.classList.add('skimming');
 };
 disc.onpointermove=e=>{
   if(!drag)return;
   const distance=e.clientX-drag.x;
   if(Math.abs(distance)>2)preview((drag.t+1440+distance/innerWidth*1800)%1440);
 };
 disc.onlostpointercapture=()=>{drag=null;home.classList.remove('skimming');save()};
 play.onclick=()=>{
   if(animation){stop();save();return}
   if(!motionOK.matches)return;
   returnMode=mode;baseTime=slider;
   play.textContent=en('Pause','Pauza');
   home.classList.add('skimming');
   const start=performance.now(),origin=visibleTime;
   let last=-1;
   const step=stamp=>{
     const fraction=Math.max(0,(stamp-start)/12000);
     if(fraction>=1){stop();mode=returnMode;slider=baseTime;draw();return}
     if(stamp-last>28){preview((origin+fraction*1440)%1440);last=stamp}
     animation=requestAnimationFrame(step);
   };
   animation=requestAnimationFrame(step);
 };
 function resetMotion(){if(animation){mode=returnMode;slider=baseTime}stop();draw()}
 motionOK.addEventListener('change',resetMotion);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&animation)resetMotion();else if(!document.hidden)tick()});
 new ResizeObserver(layout).observe(home);
 window.addEventListener('resize',layout);
 tick();layout();stop();setInterval(tick,20000);
 requestAnimationFrame(()=>requestAnimationFrame(()=>home.classList.add('sky-ready')));
})();