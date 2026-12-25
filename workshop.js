// Interactive studies run locally. None sends input to a machine or an agent.
function benchTools(name){
 $('#initials-lab').hidden=name!=='cnc';
 $('#spool-lab').hidden=name!=='spool';
}
(()=>{
 const input=$('#initials'),pathBox=$('#engrave');
 // Single stroke glyphs on a 3 by 5 grid. A space lifts the simulated tool.
 const strokes={
 A:'c6058e 68',B:'c012586 69de8',C:'210369cde',D:'c015be cde',E:'21036 68 69cde',F:'c963012 68',
 G:'210369cdeb87',H:'0c 2e 68',I:'02 1d ce',J:'02 2beda9',K:'0c 26e',L:'0ce',M:'c072e',N:'c0e2',
 O:'01258bedc9630',P:'c012586',Q:'01258bedc9630 7e',R:'c012586 7e',S:'210368bedc',T:'02 1d',
 U:'09de82',V:'09db2',W:'0c7e2',X:'0e 2c',Y:'072 7d',Z:'02ce'
 };
 let animation;
 function engrave(play=false){
   animation?.cancel();
   const letters=input.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,3);
   const paths=[...letters].map((ch,j)=>strokes[ch].split(' ').map(group=>[...group].map((n,i)=>{
      const k=parseInt(n,16),x=180+(j-(letters.length-1)/2)*92+(k%3-1)*27,y=12+Math.floor(k/3)*20;
      return (i?'L':'M')+x+' '+y;
   }).join('')).join('')).join('');
   pathBox.innerHTML='<path d="'+paths+'" fill="none" stroke="#93c6ff" stroke-opacity=".25" stroke-width="5"/><path d="'+paths+'" fill="none" stroke="#ffc17a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
   $('#draw-path').disabled=!letters;
   if(play&&letters&&motionOK.matches){
     const trace=pathBox.lastElementChild,size=trace.getTotalLength();
     trace.style.strokeDasharray=size;
     animation=trace.animate([{strokeDashoffset:size},{strokeDashoffset:0}],{duration:2000,easing:'ease-in-out'});
   }
 }
 input.oninput=()=>engrave();$('#draw-path').onclick=()=>engrave(true);engrave();
 function filament(){
   const fields=all('#spool-lab input'),[grams,densityMM,rho]=fields.map(f=>f.valueAsNumber);
   // g ÷ (g/cm³) gives cm³. 1000 mm³/cm³ cancels 1000 mm/m.
   const length=grams/(rho*Math.PI*(densityMM/2)**2);
   $('#length').textContent=fields.every(f=>f.validity.valid&&f.value!=='')&&Number.isFinite(length)?
     en('Estimated length · ','Taxminiy uzunlik · ')+length.toLocaleString(uz?'uz-UZ':'en-GB',{maximumFractionDigits:1})+' m':
     en('Check the three inputs.','Uchala qiymatni tekshiring.');
 }
 all('#spool-lab input').forEach(f=>f.oninput=filament);filament();
 const media=$('#type-source'),canvas=$('#type-canvas'),ctx=canvas.getContext('2d'),position=$('#type-position');
 function magnify(){
   const t=Number(position.value)/100;
   if(!media.naturalWidth)return;
   ctx.imageSmoothingEnabled=false;
   ctx.fillStyle='#070f1e';ctx.fillRect(0,0,canvas.width,canvas.height);
   // The same GIF frame has a small vertical offset between the two titles.
   [0,1].forEach(i=>ctx.drawImage(media,218+i*440+t*101,116+i*11,96,44,640*i+3,0,634,290));
 }
 position.oninput=magnify;
 media.onpointermove=e=>{
   const box=media.getBoundingClientRect(),x=(e.clientX-box.left)/box.width*880%440;
   position.value=Math.max(0,Math.min(100,(x-266)*100/101));magnify();
 };
 $('#inspect-type').onclick=()=>{$('#type-lab').showModal();magnify()};
 media.addEventListener('load',magnify);
 choices('[data-verdict]',b=>{
   const correct=b.dataset.verdict==='review',explain=$('#explain');
   explain.hidden=false;
   explain.textContent=(correct?en('You caught a miss. ','Siz o‘tkazib yuborilgan joyni topdingiz. '):en('That was the pipeline’s choice too. ','Algoritm ham shu qarorni qabul qildi. '))+
    en('The validation label was construction change. Spring vegetation lowered the score. A site can turn into a building plot after spring.',
    'Tekshiruvda qurilish o‘zgarishi qayd etildi. Bahordagi o‘simliklar ballni kamaytirdi. Bahordan keyin ham qurilish boshlanishi mumkin.');
 });
 // The old bridge cached the selection. The new one reads computed styles at capture.
 const viewport=$('#viewport'),mode=all('[data-bridge]'),sent=$('#sent-style');
 let stale=false,storedSize;
 function refresh(){
    const measured=getComputedStyle(pin).fontSize;
    const reported=stale&&storedSize?storedSize:measured;
    sent.textContent=storedSize?
      en('Sent to agent · ','Agentga yuborildi · ')+reported+(reported!==measured?en(' · stale',' · eskirgan'):en(' · matches',' · mos')):
      en('Pin Launch, then switch width to test the 720 px breakpoint.','Launch tugmasini belgilang. So‘ng 720 px chegarasini tekshirish uchun kenglikni almashtiring.');
    sent.classList.toggle('stale',reported!==measured);
 }
 mode.forEach(b=>b.onclick=()=>{stale=b.dataset.bridge==='old';mode.forEach(m=>m.setAttribute('aria-pressed',String(b===m)));refresh()});
 pin.addEventListener('click',()=>{storedSize=getComputedStyle(pin).fontSize;refresh()});
 $('#try-pin').addEventListener('click',()=>{storedSize=null;mode[1].click()});
 $('#apply').addEventListener('click',()=>{if(!applied)storedSize=null;refresh()});
 viewport.addEventListener('input',refresh);
 $('#toggle-size').onclick=()=>{viewport.value=Number(viewport.value)<720?1080:390;viewport.dispatchEvent(new Event('input'))};
})();

// A circular ascending pass over the city at t=0. Earth rotates under the orbital plane.
(()=>{
 const svg=$('#track'),knob=$('#seconds'),readout=$('#position'),play=$('#pass');
 const R=Math.PI/180,lat0=41.31,lon0=69.28,inc=51.6*R;
 const u0=Math.asin(Math.sin(lat0*R)/Math.sin(inc));
 const speed=Math.sqrt(398600.44/(6371+520)**3);
 const angle=u=>Math.atan2(Math.cos(inc)*Math.sin(u),Math.cos(u));
 function geo(t){
  const u=u0+t*speed;
  const lat=Math.asin(Math.sin(inc)*Math.sin(u))/R;
  const lon=lon0+(angle(u)-angle(u0))/R-360*t/86164;
  return {lat,lon,x:330+(lon-lon0)*11,y:136-(lat-lat0)*13};
 }
 const points=Array.from({length:145},(_,i)=>geo(i*5-360));
 let grid='';
 for(let lon=40;lon<=95;lon+=5){
   const x=330+(lon-lon0)*11;
   grid+='<path d="M'+x+' 0v336"/>';
   if(lon%10===0&&lon!==40)grid+='<text x="'+(x+4)+'" y="325">'+lon+'°E</text>';
 }
 for(let lat=30;lat<=50;lat+=5){
   const y=136-(lat-lat0)*13;
   grid+='<path d="M0 '+y+'h660"/><text x="8" y="'+(y-5)+'">'+lat+'°N</text>';
 }
 svg.innerHTML='<g stroke="#253e5a">'+grid+'</g><polyline fill="none" stroke="#94cfff" stroke-width="3" points="'+points.map(p=>p.x+','+p.y).join(' ')+'"/>'+
  '<circle cx="330" cy="136" r="5" fill="#fff"/><text x="340" y="165" fill="white">'+en('Tashkent','Toshkent')+'</text>'+
  '<g id="craft-dot" fill="#ffc17a"><circle r="18" fill-opacity=".17"/><circle r="8"/></g>';
 function draw(){
   const t=Number(knob.value),p=geo(t);
   $('#craft-dot').setAttribute('transform','translate('+p.x+','+p.y+')');
   readout.textContent=(t>0?'+':'')+t+' s   ·   '+p.lat.toFixed(2)+'° N   '+p.lon.toFixed(2)+'° E';
 }
 let task=0;
 function stop(){cancelAnimationFrame(task);task=0;play.hidden=!motionOK.matches;play.textContent=en('Play pass','Parvozni ko‘rish')}
 knob.oninput=()=>{stop();draw()};
 $('#orbit').onclick=()=>{$('#orbit-lab').showModal();draw()};
 $('#center-pass').onclick=()=>{knob.value=0;knob.oninput()};
 $('#orbit-lab').addEventListener('close',stop);
 motionOK.addEventListener('change',stop);stop();
 play.onclick=()=>{
   if(task){stop();return}
   const start=performance.now();
   play.textContent=en('Pause','Pauza');
   function frame(t){
     knob.value=Math.min(360,-360+(t-start)*.06);draw();
     if(Number(knob.value)<360)task=requestAnimationFrame(frame);else stop();
   }
   task=requestAnimationFrame(frame);
 };
})();