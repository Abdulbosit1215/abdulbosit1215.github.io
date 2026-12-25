const $ = selector => document.querySelector(selector);
const clock = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Tashkent',hour:'2-digit',minute:'2-digit'});
function updateClock(){$('#clock').textContent=clock.format(new Date());}
updateClock();
setInterval(updateClock,15000);

const menu=$('#menu');
function nav(open){
  menu.setAttribute('aria-expanded',open);
  $('.jump').classList.toggle('open',open);
}
menu.addEventListener('click',()=>nav(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))nav(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){nav(false);menu.focus();}});

const dialog=$('dialog'),video=$('video');
$('#watch').addEventListener('click',()=>{
  if(!video.hasAttribute('src'))video.src='assets/vibestudio-demo.mp4';
  dialog.showModal();
  video.play().catch(()=>{ /* Native controls are available. */ });
});
dialog.addEventListener('close',()=>video.pause());
$('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog){
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
}});

const handle=$('.compare input');
function compare(){
  $('.compare').style.setProperty('--pos',handle.value+'%');
  handle.setAttribute('aria-valuetext',handle.value+' percent of the 2023 view');
}
handle.oninput=compare;
compare();
function pick(selector,callback){
  const buttons=document.querySelectorAll(selector);
  buttons.forEach(button=>button.addEventListener('click',()=>{
    buttons.forEach(other=>other.setAttribute('aria-pressed',String(button===other)));
    callback(button);
  }));
}
pick('[data-site]',button=>{
  const id='CHG-'+button.dataset.site;
  for(const [selector,year] of [['.early','2023'],['.late','2025']]){
    $(selector).src='assets/'+id+'-'+year+'.jpg';
    $(selector).alt=button.textContent+' site in August '+year;
  }
  handle.value=40;compare();
  $('#map-link').hash=id;
});
pick('[data-layer]',button=>$('#film').dataset.layer=button.dataset.layer);
function readNote(){
  const target=document.getElementById(location.hash.slice(1));
  if(target && target.matches('.notes details')){
    target.open=true;
    requestAnimationFrame(()=>target.scrollIntoView());
  }
}
document.querySelectorAll('a[href="#resize"],a[href="#timings"]').forEach(a=>a.addEventListener('click',()=>{
  document.querySelector(a.hash).open=true;
}));
window.addEventListener('hashchange',readNote);
readNote();
