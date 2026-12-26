(()=>{
 const {add,icon,png,copy,earn}=toolbox,T=en;
 add('compare',root=>{
  const labels=[T('Before','Avval'),T('After','Keyin')];
  const examples=['assets/CHG-0012-2023.jpg','assets/CHG-0012-2025.jpg'];
  const credit=T('Modified Copernicus Sentinel data','O‘zgartirilgan Copernicus Sentinel ma’lumotlari');
  root.innerHTML=`<div class="compare-layout"><div class="compare-left">
  <div class="compare-top"><div class="ktabs"><button data-cmode="split" aria-pressed="true">${T('Slider','Surgich')}</button><button data-cmode="pair" aria-pressed="false">${T('Side by side','Yonma-yon')}</button></div>
  <div class="zoom"><button data-zoom="-1" aria-label="${T('Zoom out','Kichraytirish')}">−</button><button data-zoom="0">100%</button><button data-zoom="1" aria-label="${T('Zoom in','Kattalashtirish')}">+</button></div></div>
  <div class="zoomport"><div class="cview" tabindex="0" aria-label="${T('Compare images. Use arrows to move the divider or selected pin.','Tasvirlarni solishtirish. Chiziq yoki belgini strelkalar bilan suring.')}">
  <canvas id="cimage"></canvas><span class="klabel"></span><span class="klabel ra"></span><b class="kbar"><i>‹ ›</i></b><div id="clayer"></div></div></div>
  <label class="split-row">${labels[0]}<input id="cdivider" type="range" min="0" max="100" value="48" aria-label="${T('Image divider','Ajratish chizig‘i')}">${labels[1]}</label>
  <small id="csource"></small><small id="cmismatch"></small></div>
  <div class="cpanel"><div class="kit-top"><h2>${T('Your images','Tasvirlaringiz')}</h2><button class="klink" id="sample">${T('Use sample','Namuna')}</button></div>
  <div id="pickers">${labels.map((n,i)=>`<label class="drop"><input type="file" accept="image/png,image/webp,image/jpeg" aria-label="${n}"><span>${icon('plus')}</span><b>${n}</b><small></small></label>`).join('')}</div>
  <p class="khelp">${T('Drop or select a PNG, JPG or WebP. Images stay on this device.','PNG, JPG yoki WebP faylini tanlang. Tasvirlar qurilmangizda qoladi.')}</p>
  <div class="kline"><div class="kit-top"><h2>${T('Notes','Izohlar')}</h2><button id="pin-new" class="kbutton">${icon('pin')} ${T('Add pin','Belgi qo‘yish')}</button></div>
  <div class="pinlist"></div><p class="khelp" id="pin-guide"></p>
  <div id="pin-edit" hidden><label for="cpin-text"></label><textarea id="cpin-text" maxlength="180" rows="3" placeholder="${T('What changed here?','Bu yerda nima o‘zgardi?')}"></textarea>
  <button class="klink" id="pin-delete">${T('Remove pin','Belgini o‘chirish')}</button></div></div>
  <div class="kline kbuttons"><button class="kaction" id="csave">${icon('downloads')} ${T('Save PNG','PNG saqlash')}</button>
  <button class="kbutton" id="ccopy">${T('Copy Markdown','Markdown nusxalash')}</button><button class="klink" id="cclear">${T('Clear files','Tozalash')}</button></div>
  <output id="cstatus" role="status"></output></div></div>`;
  const ctx=$('#cimage'),view=$('.cview'),port=$('.zoomport'),range=$('#cdivider'),status=$('#cstatus'),note=$('#cpin-text');
  let imgs=[null,null],names=['',''],sample=[false,false],pins=[],current=-1,placing=false,zoom=1,pair=false,drag=null;
  const seq=[0,0],clamp=x=>Math.min(1,Math.max(0,x));
  const msg=()=>status.textContent='';
  function fit(c,img,x,y,w,h){
    if(!img)return;
    const s=Math.min(w/img.width,h/img.height),iw=img.width*s,ih=img.height*s;
    c.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);
  }
  function draw(c,w,h){
    c.fillStyle='#0e1a2a';c.fillRect(0,0,w,h);
    if(pair){
      fit(c,imgs[0],0,0,w/2,h);fit(c,imgs[1],w/2,0,w/2,h);
    }else{
      fit(c,imgs[1],0,0,w,h);c.save();c.beginPath();c.rect(0,0,w*range.value/100,h);c.clip();
      c.fillRect(0,0,w,h);fit(c,imgs[0],0,0,w,h);c.restore()
    }
  }
  function redraw(){
    const first=imgs[0]||imgs[1],ratio=first?first.width/first.height:1;
    const ar=Math.max(.33,Math.min(3.5,ratio))*(pair?2:1);
    const width=Math.min(Math.max(port.clientWidth,240),Math.max(345,innerHeight*.62)*ar);
    view.classList.toggle('zoomed',zoom>1);view.classList.toggle('paired',pair);
    view.style.width=Math.round(width*zoom)+'px';
    view.style.aspectRatio=ar;
    view.style.setProperty('--split',range.value+'%');
    const w=Math.min(2300,Math.round(Math.min(ar,1)*Math.min(2250,Math.max(720,width*zoom*1.4)))),h=Math.round(w/ar);
    if(ctx.width!==w||ctx.height!==h){ctx.width=w;ctx.height=h}
    draw(ctx.getContext('2d'),w,h);
    $('.cview .kbar').hidden=$('.split-row').hidden=pair;
    const mismatch=imgs.every(Boolean)&&Math.abs(imgs[0].width/imgs[0].height-imgs[1].width/imgs[1].height)>.01;
    $('#cmismatch').textContent=mismatch?T('Different aspect ratios. Images are centered and fitted without stretching.','O‘lcham nisbatlari turlicha. Tasvirlar cho‘zilmasdan markazga joylandi.'):'';
    $('#csource').textContent=sample.some(Boolean)?credit+' · '+sample.map((v,i)=>v?names[i]:'').filter(Boolean).join(' / '):'';
    for(const [i,el] of all('.cview .klabel').entries()){
      el.textContent=sample[i]?names[i]:labels[i];
      all('.drop small')[i].textContent=names[i]||T('Choose image','Tanlash');
    }
    $('[data-zoom="0"]').textContent=zoom*100+'%';
    $('#csave').disabled=$('#ccopy').disabled=$('#pin-new').disabled=!imgs.every(Boolean);
    const layer=$('#clayer');
    while(layer.childElementCount>pins.length)layer.lastElementChild.remove();
    pins.forEach((p,i)=>{
      const el=layer.children[i]||document.createElement('button');
      el.type='button';el.className='cpin';el.textContent=i+1;el.title=p.text||String(i+1);el.dataset.n=i;
      el.setAttribute('aria-pressed',String(i===current));
      el.style.left='clamp(18px,'+p.x*100+'%,100% - 18px)';el.style.top='clamp(18px,'+p.y*100+'%,100% - 18px)';
      el.onclick=()=>{current=i;placing=false;edit()};
      if(!el.parentNode)layer.append(el);
    })
  }
  function edit(){
    $('#pin-edit').hidden=current<0;
    view.classList.toggle('placing',placing);
    $('#pin-guide').textContent=placing?T('Tap the image or press Enter to place a pin.','Tasvirga bosing yoki Enter tugmasini bosing.'):pins.length?T('Drag a pin or select it and use the arrow keys.','Belgini torting yoki strelkalar bilan suring.'):T('Add a numbered note to show what changed.','O‘zgarishni raqamli izoh bilan ko‘rsating.');
    $('#pin-new').lastChild.textContent=placing?T(' Cancel',' Bekor qilish'):T(' Add pin',' Belgi qo‘yish');
    $('.pinlist').replaceChildren(...pins.map((p,i)=>{
      const b=document.createElement('button');b.textContent=i+1;b.setAttribute('aria-pressed',String(i===current));
      b.onclick=()=>{current=i;placing=false;edit();note.focus()};return b
    }));
    if(current>=0){note.value=pins[current].text;$('#pin-edit label').textContent=T('Note ','Izoh ')+(current+1)}
    redraw()
  }
  const reset=()=>{pins=[];note.value='';current=-1;placing=false;zoom=1;edit()};
  const allowReplace=()=>!pins.length||window.confirm(T('Replacing the images will remove your pins. Continue?','Yangi tasvir izohlarni o‘chiradi. Davom etasizmi?'));
  async function loadImage(i,file){
    const id=++seq[i];
    let url;
    try{
      if(file&&(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>30*1024*1024))throw Error();
      const img=new Image();img.src=file?(url=URL.createObjectURL(file)):examples[i];
      await img.decode();
      if(id!==seq[i])return;
      if(img.naturalWidth*img.naturalHeight>50000000)throw Error();
      imgs[i]=img;sample[i]=!file;names[i]=file?file.name:(i?'2025':'2023');
      msg();reset()
    }catch{status.textContent=T('Choose a valid PNG, JPEG or WebP under 30 MB and 50 megapixels.','30 MB va 50 megapikseldan kichik PNG, JPEG yoki WebP tanlang.')}
    finally{if(url)URL.revokeObjectURL(url)}
  }
  all('.drop').forEach((el,i)=>{
    const input=el.querySelector('input');
    input.onchange=()=>{if(input.files[0]&&allowReplace())loadImage(i,input.files[0]);input.value=''};
    el.ondragover=e=>{e.preventDefault();el.classList.add('dragging')};
    el.ondragleave=()=>el.classList.remove('dragging');
    el.ondrop=e=>{e.preventDefault();el.classList.remove('dragging');if(e.dataTransfer.files[0]&&allowReplace())loadImage(i,e.dataTransfer.files[0])}
  });
  $('#cclear').onclick=()=>{seq[0]++;seq[1]++;imgs=[null,null];names=['',''];sample=[false,false];note.value='';msg();reset()};
  $('#sample').onclick=()=>{if(!allowReplace())return;range.value=48;loadImage(0);loadImage(1)};
  all('[data-cmode]').forEach(b=>b.onclick=()=>{
    const next=b.dataset.cmode==='pair';if(next===pair)return;
    for(const p of pins){
      if(next){p.side=p.x>+range.value/100?1:0;p.x=(p.x+p.side)/2}
      else p.x=p.x*2-(p.x>.5||p.x===.5&&p.side===1?1:0);
    }
    pair=next;all('[data-cmode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));redraw()
  });
  all('[data-zoom]').forEach(b=>b.onclick=()=>{
    const x=(port.scrollLeft+port.clientWidth/2)/port.scrollWidth,y=(port.scrollTop+port.clientHeight/2)/port.scrollHeight;
    const step=Number(b.dataset.zoom);zoom=step?Math.min(4,Math.max(1,zoom+step*.5)):1;redraw();
    port.scrollLeft=x*port.scrollWidth-port.clientWidth/2;port.scrollTop=y*port.scrollHeight-port.clientHeight/2
  });
  range.oninput=redraw;
  $('#pin-new').onclick=()=>{placing=!placing;edit();if(placing)view.focus()};
  note.oninput=()=>{if(pins[current])pins[current].text=note.value;msg()};
  $('#pin-delete').onclick=()=>{pins.splice(current,1);current=pins.length-1;edit()};
  function place(x,y){pins.push({x,y,text:''});current=pins.length-1;placing=false;edit();note.focus({preventScroll:true})}
  function pointer(e){
    const r=view.getBoundingClientRect(),x=clamp((e.clientX-r.left)/r.width),y=clamp((e.clientY-r.top)/r.height);
    if(drag==='split'){range.value=x*100;redraw()}
    else if(drag==='new'){drag=null;place(x,y)}
    else if(drag!==null&&pins[drag]){pins[drag].x=x;pins[drag].y=y;redraw()}
  }
  view.onpointerdown=e=>{
    const el=e.target.closest('.cpin');
    if(e.button!==0||(!el&&!placing&&(pair||zoom>1&&!e.target.closest('.kbar'))))return;
    if(el){current=Number(el.dataset.n);placing=false;edit();view.focus({preventScroll:true})}
    drag=el?current:placing?'new':'split';view.setPointerCapture(e.pointerId);pointer(e)
  };
  view.onpointermove=e=>{if(drag!==null)pointer(e)};
  view.onlostpointercapture=()=>{drag=null};view.onpointerup=()=>{drag=null};
  view.onkeydown=e=>{
    if(placing&&e.key==='Enter'){e.preventDefault();place(.5,.5);return}
    if(e.key==='Escape'){placing=false;edit();return}
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    const dx=(e.key==='ArrowRight')-(e.key==='ArrowLeft'),dy=(e.key==='ArrowDown')-(e.key==='ArrowUp');
    if(e.target.dataset.n!=null)current=Number(e.target.dataset.n);
    const p=pins[current];
    if(p){p.x=clamp(p.x+.01*dx);p.y=clamp(p.y+.01*dy)}else range.value=Number(range.value)+dx;
    view.focus({preventScroll:true});redraw()
  };
  // Avoid treating typed notes as Markdown images or markup in a copied report.
  const escapeMd=t=>t.replace(/[\\[\]()*_`!|~#]/g,part=>String.fromCharCode(92)+part);
  const tidy=t=>t.replace(/[\r\n]+/g,' ').replace(/[<>]/g,'');
  const lines=()=>pins.map((p,i)=>`${i+1}. (${Math.round(p.x*100)}%, ${Math.round(p.y*100)}%) ${tidy(p.text)}`);
  $('#ccopy').onclick=async()=>{
    await copy(['## '+T('Image comparison','Tasvirlar solishtiruvi'),labels.join(' → '),$('#csource').textContent,...lines().map(escapeMd)].filter(Boolean).join('\n\n'),status);
    earn('compare')
  };
  $('#csave').onclick=async()=>{
    try{
      const exportCanvas=document.createElement('canvas'),w=1800,h=Math.max(230,Math.round(w*ctx.height/ctx.width)),c=exportCanvas.getContext('2d');
      c.font='30px sans-serif';const wrapped=[];
      for(const line of lines()){
        let chunk='';
        for(const ch of line){if(c.measureText(chunk+ch).width>w-128){wrapped.push(chunk);chunk='    '}chunk+=ch}
        wrapped.push(chunk)
      }
      const src=$('#csource').textContent;
      exportCanvas.width=w;exportCanvas.height=h+108+(src?80:0)+wrapped.length*44+(wrapped.length?50:0);
      c.fillStyle='#09172c';c.fillRect(0,0,w,exportCanvas.height);c.fillStyle='white';c.font='bold 37px sans-serif';
      c.fillText(labels[0]+(sample[0]?' · 2023':''),46,66);c.textAlign='right';c.fillText(labels[1]+(sample[1]?' · 2025':''),w-46,66);
      c.save();c.translate(0,108);draw(c,w,h);c.fillStyle='white';c.fillRect(w*(pair?.5:range.value/100)-2,0,4,h);
      pins.forEach((p,i)=>{
        const x=Math.min(w-35,Math.max(35,p.x*w)),y=Math.min(h-35,Math.max(35,p.y*h));
        c.fillStyle='#ffc17a';c.beginPath();c.arc(x,y,31,0,Math.PI*2);c.fill();c.strokeStyle='#07172d';c.lineWidth=5;c.stroke();
        c.fillStyle='#07172d';c.textAlign='center';c.font='bold 30px sans-serif';c.fillText(i+1,x,y+10)
      });c.restore();
      c.textAlign='left';c.fillStyle='white';c.font='30px sans-serif';
      wrapped.forEach((line,i)=>c.fillText(line,48,h+171+i*44,w-96));
      if(src){c.fillStyle='#b9c9df';c.font='26px monospace';c.fillText(src,48,exportCanvas.height-32)}
      await png(exportCanvas,'comparison.png');earn('compare');status.textContent=T('PNG ready','PNG tayyor')
    }catch{status.textContent=T('Export failed. Try fewer notes or smaller images.','Saqlanmadi. Kamroq izoh yoki kichikroq tasvirlarni sinang.')}
  };
  new ResizeObserver(()=>{if(!root.hidden)redraw()}).observe(port);
  $('#sample').click();
 });
})();
