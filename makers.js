(()=>{
 const {add,icon,earn,download,png,copy}=toolbox,T=en;
 const fmt=(n,max=1)=>Number(n.toFixed(max)).toLocaleString(uz?'uz-UZ':'en-GB',{maximumFractionDigits:max});
 const head=(title,text)=>`<h2>${title}</h2><p class="khelp">${text}</p>`;
 const input=(id,name,value='',type='text',attr='')=>`<label>${name}<input id="${id}" type="${type}" value="${value}" ${attr}></label>`;
 const btn=(id,label)=>`<button class="kaction" id="${id}">${icon('downloads')} ${label}</button>`;
 add('spool',root=>{
   const field=(id,name,v,min=0,max=100000)=>input(id,name,v,'number',`inputmode="decimal" step="any" min="${min}" max="${max}" ${id==='price'?'':'required'}`);
   const defaults={mass:250,gross:430,tare:180,need:220,margin:10,diameter:1.75,density:1.24,price:''};
   const texts={mass:T('Filament left (g)','Qolgan ip (g)'),gross:T('On the scale (g)','Tarozida (g)'),tare:T('Empty spool (g)','Bo‘sh g‘altak (g)'),need:T('Slicer estimate (g)','Bosma sarfi (g)'),margin:T('Reserve (%)','Zaxira (%)'),diameter:T('Diameter (mm)','Diametr (mm)'),density:T('Density (g/cm³)','Zichlik (g/cm³)'),price:T('Optional price per kg (UZS)','1 kg narxi (so‘m, ixtiyoriy)')};
   const f=(k,min,max)=>field(k,texts[k],defaults[k],min,max);
   root.innerHTML=`<div id="spool-lab" class="kitgrid">
    <form class="cpanel" novalidate><div class="kit-top"><h2>${T('Your filament','Ipingiz')}</h2><button type="reset" class="klink">${T('Reset','Tiklash')}</button></div>
    <div class="ktabs"><button type="button" data-weight="net">${T('Filament only','Faqat ip')}</button><button type="button" data-weight="scale">${T('Weigh the roll','G‘altak bilan')}</button></div>
    <div id="net-fields">${f('mass')}</div><div class="duo" id="gross-fields">${f('gross')}${f('tare')}</div>
    <div class="duo">${f('need',.01)}${f('margin',0,100)}</div>
    <div class="kline"><h2>${T('Material','Material')}</h2>
    <div class="ktabs" id="polymers">${['PLA','PETG','ABS',T('Other','Boshqa')].map((n,i)=>`<button type="button" data-rho="${[1.24,1.27,1.04,0][i]}">${n}</button>`).join('')}</div>
    <div class="duo">${f('diameter',.1,5)}${f('density',.1,5)}</div>${f('price',0,1e10)}
    <small>${T('Presets are estimates. Use the density on your spool when available.','Qiymatlar taxminiy. Iloji bo‘lsa g‘altakdagi zichlikni kiriting.')}</small></div>
    <p id="spool-error" role="alert"></p></form>
    <div class="spool-readout"><p class="kicker">${T('Will the print fit?','Ip yetadimi?')}</p>
    <output id="stock" aria-live="polite"></output>
    <div class="roll-visual"><svg viewBox="0 0 300 300" aria-hidden="true">
     <circle cx="150" cy="150" r="144" fill="none" stroke="#516886" stroke-width="6" stroke-dasharray="1 5.28"/>
     <g fill="none" stroke="#2c4461" stroke-width="23" transform="rotate(-90 150 150)">
     <circle cx="150" cy="150" r="120"/>
     <circle id="arc-free" cx="150" cy="150" r="120" stroke="#83e0c7" pathLength="100"/>
     <circle id="arc-margin" cx="150" cy="150" r="120" stroke="#ffc17a" pathLength="100"/>
     <circle id="arc-need" cx="150" cy="150" r="120" stroke="#85bcff" pathLength="100"/></g></svg>
     <div><strong id="roll-mass"></strong><span id="length"></span></div></div>
    <dl class="inventory"></dl>
    <small>${T('Estimates use the slicer weight. Cost excludes the reserve, power and labour.','Hisob bosma vazniga asoslangan. Narxga zaxira, elektr va ish haqi kirmaydi.')}</small></div></div>`;
   const form=$('#spool-lab form'),report=$('.spool-readout');
   let mode='net',preset='1.24';
   let saved;try{saved=JSON.parse(memory.read('spool-values')||'null')}catch{}
   if(saved){
     for(const key of Object.keys(defaults))if(Number.isFinite(saved[key]))$('#'+key).value=saved[key];
     mode=saved.mode==='scale'?'scale':'net';preset=String(saved.preset||'0')
   }
   function draw(){
    const scale=mode==='scale';
    all('[data-weight]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.weight===mode)));
    all('[data-rho]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rho===preset)));
    $('#net-fields').hidden=scale;$('#gross-fields').hidden=!scale;
    let error='';const v={mode,preset};
    for(const key of Object.keys(defaults)){
      const item=$('#'+key);item.disabled=key==='mass'?scale:['tare','gross'].includes(key)&&!scale;
      v[key]=item.valueAsNumber;
      const bad=!item.disabled&&!item.validity.valid;
      item.setAttribute('aria-invalid',String(bad));
      if(bad&&!error)error=texts[key]+' · '+T('Enter a value between ','Qiymat oralig‘i ')+item.min+' – '+item.max;
    }
    const available=scale?v.gross-v.tare:v.mass,extra=v.need*v.margin/100;
    if(!error&&available<0)error=T('The empty spool weighs more than the whole roll.','Bo‘sh g‘altakning vazni umumiy vazndan katta.');
    $('#spool-error').textContent=error;
    report.hidden=!!error;
    if(error){$('#stock').textContent='';return;}
    memory.write('spool-values',JSON.stringify(v));
    const free=available-v.need-extra,denom=Math.max(available,v.need+extra);
    const unit=x=>fmt(x,2)+' g';
    $('#stock').textContent=free>=-1e-7?T('Yes, ','Yetadi. ')+unit(Math.max(0,free))+T(' to spare',' ortadi'):unit(-free)+T(' short',' yetishmaydi');
    $('#stock').classList.toggle('short',free< -1e-7);
    $('#roll-mass').textContent=unit(available);
    $('#length').textContent='≈ '+fmt(available/(v.density*Math.PI*(v.diameter/2)**2))+' m';
    $('#stock').dataset.length=unit(available)+' · '+$('#length').textContent;
    const arc=(id,n)=>$('#arc-'+id).setAttribute('stroke-dasharray',Math.min(100,100*n/denom)+' 100');
    arc('free',available);arc('margin',v.need+extra);arc('need',v.need);
    $('#arc-margin').setAttribute('stroke',free<0?'#ef9879':'#ffc17a');
    let rows=[[T('Print','Bosma'),unit(v.need)],[T('Reserve','Zaxira'),unit(extra)],[T('Total required','Kerakli jami'),unit(v.need+extra)]];
    if(Number.isFinite(v.price))rows.push([T('Material cost','Material narxi'),fmt(v.price*v.need/1000,0)+' UZS']);
    $('.inventory').innerHTML=rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')
   }
   all('[data-weight]').forEach(b=>b.onclick=()=>{mode=b.dataset.weight;draw()});
   all('[data-rho]').forEach(b=>b.onclick=()=>{preset=b.dataset.rho;if(preset!=='0')$('#density').value=preset;else $('#density').focus();draw()});
   form.oninput=e=>{if(e.target.id==='density')preset='0';draw();if(!report.hidden)earn('spool')};
   form.onsubmit=e=>e.preventDefault();
   form.onreset=()=>{mode='net';preset='1.24';queueMicrotask(draw)};draw()
 });
 add('cnc',root=>{
   root.innerHTML=`<div id="initials-lab" class="kitgrid"><div class="cpanel">
   ${head(T('Draw a monogram','Bosh harflar'),T('A single-line sketch for your next project. The exported drawing contains no machine instructions.','Loyihangiz uchun chiziqli eskiz. SVG faylida dastgoh buyruqlari yo‘q.'))}
   ${input('initials',T('Initials (A–Z)','Harflar (A–Z)'),'AT','text','maxlength="3"')}
   <div class="ktabs">${['None','Circle','Plate','Diamond'].map((k,i)=>`<button data-shape="${i}">${T(k,['Yo‘q','Doira','Lavha','Romb'][i])}</button>`).join('')}</div>
   <div class="kbuttons"><button id="draw-path" class="kbutton">${T('Trace paths','Chizish')}</button>${btn('save-svg',T('Save SVG','SVG saqlash'))}</div></div>
   <div class="graph-paper"><svg id="engrave" viewBox="0 0 410 320" role="img" aria-label="${T('Line drawing','Chizma')}"></svg></div></div>`;
    const strokes={
 A:'c6058e 68',B:'c012586 69de8',C:'210369cde',D:'c015be cde',E:'21036 68 69cde',F:'c963012 68',
 G:'210369cdeb87',H:'0c 2e 68',I:'02 1d ce',J:'02 2beda9',K:'0c 26e',L:'0ce',M:'c072e',N:'c0e2',
 O:'01258bedc9630',P:'c012586',Q:'01258bedc9630 7e',R:'c012586 7e',S:'210368bedc',T:'02 1d',
 U:'09de82',V:'09db2',W:'0c7e2',X:'0e 2c',Y:'072 7d',Z:'02ce'
 };

   const shapes=['','M205 10a150 150 0 1 0 .1 0Z','M20 65H390V255H20Z','M205 6L400 160 205 314 10 160Z'];
   let shape=2;
   function paint(play){
     const letters=$('#initials').value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,3);
     const d=[...letters].map((ch,j)=>strokes[ch].split(' ').map(group=>[...group].map((n,i)=>{
       const k=parseInt(n,16),scale=shape===3?.75:1;
       return (i?'L':'M')+(205+((j-(letters.length-1)/2)*90+(k%3-1)*26)*scale)+' '+(160+(Math.floor(k/3)-2)*23*scale)
     }).join('')).join('')).join('');
     all('[data-shape]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.shape===shape)));
     $('#engrave').innerHTML=`<path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="${shapes[shape]}${d}"/>`;
     $('#save-svg').disabled=$('#draw-path').disabled=!(d||shape);
     const path=$('#engrave path');
     if(play&&motionOK.matches){const n=path.getTotalLength();path.style.strokeDasharray=n;path.animate([{strokeDashoffset:n},{strokeDashoffset:0}],{duration:1500})}
   }
   $('#initials').oninput=()=>paint(false);
   all('[data-shape]').forEach(b=>b.onclick=()=>{shape=Number(b.dataset.shape);paint(false)});
   $('#draw-path').onclick=()=>{paint(true);earn('cnc')};
   $('#save-svg').onclick=()=>{download(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 410 320"><path fill="none" stroke="#101c2c" stroke-width="2" d="${$('#engrave path').getAttribute('d')}"/></svg>`,'monogram.svg','image/svg+xml');earn('cnc')};
   paint(false)
 });
 add('qr',root=>{
   root.innerHTML=`<div class="kitgrid"><div class="cpanel">${head(T('Text or URL','Matn yoki havola'),T('Generated locally. Scan the result before printing.','Shu qurilmada yaratiladi. Chop etishdan oldin skanerlang.'))}
    <textarea id="qr-input" aria-label="${T('Text or URL','Matn yoki havola')}" rows="4" maxlength="1000">https://abdulbosit1215.github.io/</textarea>
    <label>${T('Ink colour','Rang')}<input id="qr-color" type="color" value="#0b2340"></label>
    <output id="qr-msg" role="status"></output><div class="kbuttons">${btn('qr-png','PNG')}${btn('qr-svg','SVG')}</div></div>
    <div class="graph-paper"><canvas id="qr-out" aria-label="QR"></canvas></div></div>`;
   const canvas=$('#qr-out'),ctx=canvas.getContext('2d');let markup;
   function encode(){
     try{
       const val=$('#qr-input').value,ink=$('#qr-color').value;
       if(!val.trim())throw Error();
       const l=ink.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
       if(.2126*l[0]+.7152*l[1]+.0722*l[2]>.18)throw Error();
       const code=localLib.makeQR(val),n=code.getModuleCount()+8,s=Math.max(6,Math.ceil(1200/n));
       canvas.width=canvas.height=n*s;ctx.fillStyle='white';ctx.fillRect(0,0,n*s,n*s);ctx.fillStyle=ink;
       let path='';
       for(let y=4;y<n-4;y++)for(let x=4;x<n-4;x++)if(code.isDark(y-4,x-4)){
         path+='M'+x+' '+y+'h1v1h-1Z';ctx.fillRect(x*s,y*s,s,s)
       }
       markup=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="${ink}" d="${path}"/></svg>`;
       $('#qr-msg').textContent=''
     }catch{markup='';$('#qr-msg').textContent=T('Enter a shorter non-empty value and choose dark ink.','Qisqa matn va to‘q rang tanlang.')}
     canvas.hidden=$('#qr-png').disabled=$('#qr-svg').disabled=!markup
   }
   $('#qr-input').oninput=$('#qr-color').oninput=encode;encode();
   $('#qr-png').onclick=()=>png(canvas,'code.png');$('#qr-svg').onclick=()=>download(markup,'code.svg','image/svg+xml')
 });
 add('markdown',root=>{
   root.innerHTML=`<div class="kitgrid"><form class="cpanel" id="md-form">${input('md-name',T('Project name','Loyiha nomi'),'My project')}
    <label>${T('Description','Tavsif')}<textarea id="md-desc" rows="3"></textarea></label>
    ${input('md-stack',T('Technology badges, comma separated','Texnologiyalar, vergul bilan'),'JavaScript, HTML, CSS')}
    <label>${T('Install commands','O‘rnatish buyruqlari')}<textarea id="md-install" rows="3" spellcheck="false"></textarea></label>
    ${input('md-demo',T('Demo URL (optional)','Demo havolasi (ixtiyoriy)'),'','url')}
    <small>${T('The exported badges load from shields.io when rendered.','Belgilar README ochilganda shields.io orqali yuklanadi.')}</small></form>
    <div class="cpanel"><h2>README.md</h2><pre id="md-preview"></pre><div class="kbuttons">${btn('md-save',T('Save file','Saqlash'))}<button class="kbutton" id="md-copy">${T('Copy','Nusxalash')}</button></div><output id="md-msg"></output></div></div>`;
   function render(){
    const v=id=>$('#md-'+id).value.trim(),safe=s=>s.replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const url=v('demo'),ticks=String.fromCharCode(96),fence=ticks.repeat(Math.max(3,...(v('install').match(/`+/g)||[]).map(s=>s.length+1)));
    const badges=v('stack').split(',').map(x=>x.trim()).filter(Boolean).slice(0,12).map(x=>'!['+safe(x.replace(/[\[\]]/g,''))+'](https://img.shields.io/badge/'+encodeURIComponent(x.toWellFormed().replace(/[_-]/g,a=>a+a)).replace(/\(/g,'%28').replace(/\)/g,'%29')+'-183656)').join(' ');
    $('#md-preview').textContent=['# '+safe(v('name')||T('Untitled','Nomsiz')),badges,safe(v('desc')),url&&/^https?:\/\/[^\s<>]+$/i.test(url)?'['+T('Open demo','Demoni ochish')+'](<'+url+'>)':'',v('install')?'## '+T('Installation','O‘rnatish')+'\n\n'+fence+'sh\n'+v('install')+'\n'+fence:''].filter(Boolean).join('\n\n')+'\n';
    $('#md-msg').textContent=url&&!/^https?:\/\/[^\s<>]+$/i.test(url)?T('Use an http or https URL.','http yoki https havola kiriting.'):''
   }
   $('#md-form').oninput=render;$('#md-form').onsubmit=e=>e.preventDefault();render();
   $('#md-save').onclick=()=>download($('#md-preview').textContent,'README.md','text/markdown;charset=utf-8');
   $('#md-copy').onclick=()=>copy($('#md-preview').textContent,$('#md-msg'))
 });
})();
