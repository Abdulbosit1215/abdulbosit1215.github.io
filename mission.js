// First Light and shareable locations. Only the three core sites count toward the postcard.
const coreIds = ['A','B','C'];
locations.D=['0010','2.57',en('A bright wedge by the stadium.','Stadion yonidagi yorqin uchburchak.'),
  en('Look above the small part of the stadium in the bottom right.','O‘ng pastdagi stadionning yuqorisiga qarang.'),
  en('The bright triangular area inside the outline is the bonus site.','Chegara ichidagi yorqin uchburchak qo‘shimcha nishon.')];
const surveyed=new Set([...memory.read('targets')].filter(id=>coreIds.includes(id)||id==='D'));
const ready=()=>coreIds.every(id=>surveyed.has(id));
let target='A', routingDialogs=false;
function syncSurvey(){
  memory.write('targets',[...surveyed].join(''));
  const count=coreIds.filter(id=>surveyed.has(id)).length;
  const total=coreIds.reduce((sum,id)=>sum+Number(locations[id][1]),0).toFixed(2);
  const status=ready()?en('3 of 3 · '+total+' ha flagged by COSMONOVA.','3 ta joy · COSMONOVA '+total.replace('.',',')+' ga o‘zgarishni belgiladi.'):
    en(count+' of 3 sites reviewed','3 joydan '+count+' tasi tekshirildi');
  for(const el of all('.survey-progress'))el.textContent=count?status:'';
  for(const id of [...coreIds,'D']){
    const button=$('[data-id="'+id+'"]'), solved=surveyed.has(id);
    button.classList.toggle('solved',solved);
    button.setAttribute('aria-label',en('Target ','Nishon ')+id+(solved?en(', reviewed',', tekshirildi'):''));
    if(id==='D'){
      button.hidden=!ready()&&target!=='D';
      continue;
    }
    const item=$('.strip a[href="#flight-'+id+'"]'),code=locations[id][0],year=solved?2025:2023;
    item.classList.toggle('solved',solved);
    item.querySelector('img').src='assets/CHG-'+code+'-'+year+'.jpg';
    item.querySelector('small').textContent=solved?'✓ 2025':'CHG-'+code;
    // Keep the visible ID in the accessible name.
    item.removeAttribute('aria-label');
  }
  $('#restart-survey').hidden=!surveyed.size;
  if(ready())window.toolbox.earn('flight');
  $('#finish').hidden=!ready();
  $('#rank-solved').hidden=!ready()||memory.read('rank')!=='yes';
  $('#rank-game').hidden=!$('#rank-solved').hidden;
  $('#bonus-link').textContent=surveyed.has('D')?en('✓ Revisit bonus D','✓ D nishoniga qaytish'):en('Try bonus target D','Qo‘shimcha D nishoni');
  $('#next').textContent=ready()?en('Finish the survey','Yakunlash'):en('Next site','Keyingi joy');
  $('#post-result').hidden=!ready();
}
function leaveFlight(){location.hash='first-light'}
function showFlight(t){
  target=t;
  syncSurvey();
  const [code,area,title,,description]=locations[t];
  $('#back').textContent=en('← All sites','← Nishonlar');
  all('[data-id]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===t)));
  $('#map').href=images($('#capture .compare'),code,surveyed.has(t)?36:94);
  const crop=$('#capture .compare');
  // During a location change never show a previous site's pixels under the new label.
  crop.classList.add('loading');
  Promise.allSettled(all('#capture .compare img').map(img=>img.decode())).then(()=>{
    if(crop.dataset.code===code)crop.classList.remove('loading');
  });
  $('#site').textContent=en(t==='D'?'Bonus ':'Target ',t==='D'?'Qo‘shimcha ':'Nishon ')+t+' · CHG-'+code;
  $('#result h2').textContent=title;
  $('#why').textContent=description+' '+en('COSMONOVA flagged '+area+' hectares of change here.','COSMONOVA bu yerda '+area.replace('.',',')+' ga o‘zgarishni belgiladi.');
  $('#hint').textContent='';$('#quiz').hidden=false;$('#result').hidden=true;
  const bonus=t==='D';
  all('[data-choice]').forEach(b=>{
    b.removeAttribute('data-wrong');
    b.hidden=bonus!==b.hasAttribute('data-extra');
  });
  $('#quiz h2').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
}
function change(id){if(location.hash==='#flight-'+id)showFlight(id);else location.hash='flight-'+id}
// Zoom from the lens to the 2023 gallery, preserving normal links and browser history.
function chooseTarget(event){
  if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
  event.preventDefault();
  const rect=$('#lens').getBoundingClientRect();
  const root=document.documentElement;
  const jump=()=>{
    if(location.hash!=='#first-light')history.pushState(null,'','#first-light');
    $('#first-light').scrollIntoView({behavior:'instant'});
    const next=coreIds.find(id=>!surveyed.has(id))||'A';
    $('.strip a[href="#flight-'+next+'"]').focus({preventScroll:true});
  };
  if(!motionOK.matches||!document.startViewTransition||!rect.width){jump();return}
  root.style.setProperty('--focus-x',rect.left+rect.width/2+'px');
  root.style.setProperty('--focus-y',rect.top+rect.height/2+'px');
  root.classList.add('to-camera');
  document.startViewTransition(jump).finished.finally(()=>{
    root.classList.remove('to-camera');
    root.style.removeProperty('--focus-x');root.style.removeProperty('--focus-y');
  });
}
$('#lens').onclick=chooseTarget;
$('.flight-link').onclick=chooseTarget;
$('#back').onclick=leaveFlight;
const attempts=[];
function clearRank(){
  attempts.length=0;
  all('#rank-game button[data-rank]').forEach(b=>{b.disabled=false;b.textContent=b.dataset.rank});
  $('#order-msg').textContent='';
}
all('[data-rank]').forEach(b=>b.onclick=()=>{
  attempts.push(b.dataset.rank);b.disabled=true;b.textContent=attempts.length+' · '+b.dataset.rank;
  $('#order-msg').textContent=attempts.join(' › ');
  if(attempts.length!==3)return;
  if(attempts.join('')==='ACB'){
    memory.write('rank','yes');syncSurvey();$('#rank-solved').hidden=false;$('#rank-game').hidden=true;
    $('#rank-solved').focus({preventScroll:true});
  }else{
    clearRank();$('#order-msg').textContent=en('Try largest first. Compare the areas on your postcard.','Eng kattasidan boshlang. Otkritkadagi maydonlarni solishtiring.');
  }
});
$('#clear-order').onclick=clearRank;
$('#restart-survey').onclick=()=>{
  surveyed.clear();memory.write('rank','');clearRank();target='A';syncSurvey();$('.strip a').focus({preventScroll:true});
};
$('#next').onclick=()=>{if(ready()){leaveFlight();return}change(coreIds.find(id=>!surveyed.has(id)))};
all('[data-id]').forEach(b=>b.onclick=()=>change(b.dataset.id));
all('[data-choice]').forEach(b=>b.onclick=()=>{
  if(b.dataset.choice!==target){b.setAttribute('data-wrong','');$('#hint').textContent=locations[target][3];return}
  surveyed.add(target);syncSurvey();
  const slider=$('#capture input'); slider.value=4;move(slider);
  $('#quiz').hidden=true;$('#result').hidden=false;$('#result h2').focus({preventScroll:true});
  if($('#next').getBoundingClientRect().bottom>innerHeight)$('#next').scrollIntoView({block:'nearest'});
});
syncSurvey();
const popupRoutes={
 'try-pin':['#try-pin','#pin-demo','#vibestudio'],
 'inspect-type':['#inspect-type','#type-lab','#hybrid'],
 'orbit':['#orbit','#orbit-lab','#about']
};
function route(initial=false){
  const hash=location.hash.slice(1),wasFlying=!$('#scene').hidden;
  const flight=/^flight-([ABCD])$/.exec(hash);
  const inTool=window.toolbox.show(hash);
  const site=/^site-(0009|0012|0003)$/.exec(hash);
  routingDialogs=true;
  for(const dlg of all('dialog[open]'))dlg.close();
  routingDialogs=false;
  $('#scene').hidden=!flight;
  for(const el of all('body > header,body > main,body > footer,body > .skip,#reading'))el.hidden=!!flight||inTool;
  if(inTool)return;
  if(flight){showFlight(flight[1]);return}
  let anchor=document.getElementById(hash);
  if(site){
    routing=true;siteChoice($('[data-site="'+site[1]+'"]'));routing=false;anchor=$('#cosmonova');
  }
  if(hash==='review-example'){
    $('#evidence').open=true;
    const focusReview=()=>{
      if(location.hash==='#review-example')anchor.scrollIntoView({behavior:'instant',block:'center'});
    };
    requestAnimationFrame(focusReview);
    if(motionOK.matches)setTimeout(focusReview,440);
    return;
  }
  if(['study-spool','study-cnc','study-shell','study-printer'].includes(hash)){
    const control=$('[data-work="'+hash.slice(6)+'"]');
    window.replayingStudy=true;
    try{if(control.getAttribute('aria-expanded')!=='true')control.click();
        else $('#bench').scrollIntoView({block:'center',behavior:'instant'})}
    finally{window.replayingStudy=false}
    return;
  }
  if(hash==='workshop'){
    $('#bench').hidden=true;
    all('[data-work]').forEach(b=>b.setAttribute('aria-expanded','false'));
  }
  if(anchor?.matches('.notes details'))anchor.open=true;
  if(Object.hasOwn(popupRoutes,hash)){
    const [button,,base]=popupRoutes[hash];
    $(base).scrollIntoView({behavior:'instant'});
    $(button).focus({preventScroll:true});$(button).click();return;
  }
  if((initial&&hash==='tools')||window.toolbox.justLeft||wasFlying||site||anchor?.matches('.notes details')||hash==='first-light'){
    if(wasFlying){
      const destination=hash==='first-light'?(ready()?$('#open-post'):$('.strip a[href="#flight-'+target+'"]')):$('.flight-link');
      destination?.focus({preventScroll:true});
    }
    // A tool takes over the viewport. Restore the destination before animating
    // it so Back never sweeps through the sections above it.
    (anchor||home).scrollIntoView({behavior:initial||wasFlying||window.toolbox.justLeft?'instant':'auto'});
    if(initial&&hash==='tools'){
      document.fonts.ready.then(()=>{
        if(location.hash==='#tools')anchor.scrollIntoView({behavior:'instant'});
      });
    }
    if(window.toolbox.justLeft&&hash==='tools'){
      const heading=$('#kit-heading');
      heading.tabIndex=-1;heading.focus({preventScroll:true});reveal(heading);
    }
  }
}
for(const [hash,[,dialog,base]] of Object.entries(popupRoutes)){
  $(dialog).addEventListener('close',()=>{
    if(!routingDialogs&&location.hash==='#'+hash&&!$(dialog).open)history.replaceState(null,'',base);
  });
}
window.addEventListener('hashchange',()=>{
  const entering=/^#flight-[ABCD]$/.test(location.hash)&&$('#scene').hidden;
  if(entering||(!$('#scene').hidden&&!location.hash.startsWith('#flight-'))){
    if(motionOK.matches&&document.startViewTransition){
      // Let the gallery thumbnail expand into the comparison.
      if(entering){
        const active=$('.strip a[href="'+location.hash+'"]')||$('#bonus-link');
        const bounds=active.getBoundingClientRect();
        document.documentElement.style.setProperty('--focus-x',bounds.left+bounds.width/2+'px');
        document.documentElement.style.setProperty('--focus-y',bounds.top+bounds.height/2+'px');
      }
      document.documentElement.classList.toggle('to-camera',entering);
      document.startViewTransition(()=>route()).finished.finally(()=>document.documentElement.classList.remove('to-camera'));
      return;
    }
  }
  route();
});
all('.links a[href^="#"],.line-btn[href^="#"]').forEach(a=>a.addEventListener('click',()=>{$(a.hash).open=true}));
route(true);
