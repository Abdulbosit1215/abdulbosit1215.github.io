// Use the browser's own scroll position, including keyboard and anchor jumps.
// Each frame reads geometry first. It never intercepts wheel or touch events.
(()=>{
  const rail=$('#reading'),index=$('#index'),chapter=$('#chapter'),step=$('#step');
  const stops=all('#index a'),sections=stops.map(a=>$(a.hash));
  const previous=$('#previous'),following=$('#following'),line=$('.read-line');
  const dates=all('#timeline li'),craft=$('#spacecraft'),sun=$('.panorama .sun');
  const compare=$('#comparison'),divider=compare.querySelector('input'),follow=$('#follow');
  const clamp=v=>Math.max(0,Math.min(1,v));
  let current=-1,scheduled=0,followingScroll=motionOK.matches;

  function activate(position){
    if(position===current)return;
    current=position;
    stops.forEach((a,i)=>{
      if(i===position)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    chapter.textContent=stops[position].textContent;
    previous.href=stops[position-1]?.hash||'#home';
    following.href=stops[position+1]?.hash||'#home';
    following.classList.toggle('last',position===stops.length-1);
    previous.title=stops[position-1]?.textContent||en('Home','Bosh sahifa');
    following.title=stops[position+1]?.textContent||en('Back to top','Yuqoriga');
    following.setAttribute('aria-label',position===stops.length-1?following.title:en('Next section','Keyingi bo‘lim'));
  }
  function update(){
    scheduled=0;
    if(home.hidden)return;
    const h=innerHeight,y=scrollY,max=document.documentElement.scrollHeight-h;
    const hero=home.offsetHeight,progress=clamp(y/Math.max(1,max));
    const visible=y>hero-Math.min(280,h*.35);
    const markers=sections.map(el=>el.getBoundingClientRect().top);
    const times=dates.map(el=>el.getBoundingClientRect());
    const photo=compare.getBoundingClientRect();
    const threshold=Math.min(260,h*.33);
    let pos=0;
    markers.forEach((top,i)=>{if(top<=threshold)pos=i});
    if(y>=max-2)pos=stops.length-1;

    if(visible&&rail.inert)rail.inert=false;
    if(!visible&&!rail.inert){rail.inert=true;index.open=false}
    activate(pos);
    const percent=Math.round(progress*100)+'%';
    if(step.textContent!==percent)step.textContent=percent;
    line.style.transform='scaleX('+progress+')';
    const motion=motionOK.matches;
    const offset=motion?clamp(y/hero):0;
    craft.style.translate=(offset*8)+'% '+(-offset*17)+'%';
    sun.style.translate='0 '+(offset*7)+'%';
    times.forEach((box,i)=>{
      const filled=motion?clamp((h*.54-box.top-11)/box.height):1;
      dates[i].classList.toggle('reached',filled>0);
      dates[i].style.setProperty('--path',filled);
    });
    if(followingScroll&&photo.bottom>0&&photo.top<h){
      // Show more of 2025 as the site moves up. Stop on any manual input.
      const fraction=clamp((h*.82-photo.top-photo.height/2)/(h*.64));
      const value=84-68*fraction;
      // Draw with subpixel precision while retaining useful 1% keyboard steps.
      if(Math.round(value)!==Number(divider.value)){
        divider.value=Math.round(value);
        move(divider);
      }
      compare.style.setProperty('--pos',value.toFixed(3)+'%');
    }
  }
  function schedule(){if(!scheduled)scheduled=requestAnimationFrame(update)}
  function setFollow(enabled){
    followingScroll=enabled&&motionOK.matches;
    follow.hidden=!motionOK.matches;
    follow.setAttribute('aria-pressed',String(followingScroll));
    schedule();
  }
  divider.addEventListener('input',()=>setFollow(false));
  divider.addEventListener('pointerdown',()=>setFollow(false));
  follow.onclick=()=>setFollow(!followingScroll);
  for(const b of all('[data-site]'))b.addEventListener('click',schedule);
  motionOK.addEventListener('change',e=>setFollow(e.matches));
  setFollow(followingScroll);
  document.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  window.addEventListener('hashchange',schedule);
  new ResizeObserver(schedule).observe(document.body);
  document.addEventListener('click',e=>{
    if(!index.contains(e.target)||e.target.closest('a'))index.open=false;
  });
  document.addEventListener('focusin',e=>{if(!index.contains(e.target))index.open=false});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&index.open){index.open=false;index.querySelector('summary').focus()}
  });
})();

// A local viewport simulation mirrors the responsive bug in the field notes.
(()=>{
  const range=$('#viewport'),box=$('#preview-width'),probe=$('#style-probe');
  function resize(){
    const width=Number(range.value);
    const label=width<720?en('Phone','Telefon'):en('Desktop','Kompyuter');
    box.style.width='min(100%, max(156px, '+(width/14.4)+'%))';
    box.classList.toggle('compact',width<720);
    $('#width-value').textContent=width+' px';
    range.setAttribute('aria-valuetext',label+' · '+width+' px');
    probe.textContent=label+' · button.launch { font-size: '+getComputedStyle(pin).fontSize+' }';
  }
  range.addEventListener('input',resize);
  resize();
})();

// One playhead for both drawing layers. Scrubbing, pausing and coming back
// from a hidden tab keep the text on the same frame as the landscape.
(()=>{
  const scene=$('#film'),toggle=$('#transport'),range=$('#frame'),counter=$('#frame-count');
  const letters=all('#film-text span'),disk=$('#film-sun'),ridge=$('#near-ridge'),comet=$('#comet');
  const frames=Number(range.max);
  let playing=motionOK.matches,visible=false,tick=0,last=0,position=0,drawn=-1;
  function draw(){
    const frame=Math.floor(position);
    if(frame===drawn)return;
    drawn=frame;
    const t=frame/frames;
    const arc=-Math.cos(t*Math.PI*2);
    const streak=(t-.44)/.22;
    disk.setAttribute('cy',252-arc*36);
    ridge.setAttribute('transform','translate('+arc*42+' 0)');
    comet.style.opacity=streak>0&&streak<1?Math.sin(streak*Math.PI):0;
    comet.setAttribute('transform','translate('+(524-404*streak)+' '+(5+138*streak)+')');
    letters.forEach((letter,i)=>{
      letter.style.transform='translate('+((i-2)*arc*.1)+'em,'+(-arc*19)+'%)';
    });
    range.value=frame+1;
    counter.textContent=String(frame+1).padStart(3,'0')+' / '+frames;
  }
  function render(now){
    if(last)position=(position+Math.min(now-last,100)*.06)%frames;
    last=now;
    draw();
    tick=requestAnimationFrame(render);
  }
  function sync(){
    cancelAnimationFrame(tick);last=0;
    if(playing&&visible&&!document.hidden&&!document.querySelector('dialog[open]')){
      tick=requestAnimationFrame(render);
    }
    const label=playing?en('Pause animation','Animatsiyani to‘xtatish'):en('Play animation','Animatsiyani boshlash');
    toggle.title=label;
    toggle.setAttribute('aria-label',label);
    toggle.classList.toggle('playing',playing);
  }
  function pause(){playing=false;sync()}
  toggle.onclick=()=>{playing=!playing;sync()};
  range.addEventListener('pointerdown',pause);
  range.oninput=()=>{
    if(playing)pause();
    position=Number(range.value)-1;draw();
  };
  motionOK.addEventListener('change',e=>{if(!e.matches)pause()});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(scene);
  const modals=new MutationObserver(sync);
  for(const el of all('dialog'))modals.observe(el,{attributes:true,attributeFilter:['open']});
  draw();sync();
})();
