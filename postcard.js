(()=>{
const data=()=>['assets/skyline-night.svg','assets/first-light.svg','assets/CHG-0009-2023.jpg','assets/CHG-0009-2025.jpg','assets/CHG-0012-2023.jpg','assets/CHG-0012-2025.jpg','assets/CHG-0003-2023.jpg','assets/CHG-0003-2025.jpg'];
const names=uz?['Ko‘k tomlar','Stadion','Yangi mavze']:['Blue roofs','Stadium','City block'];
const hectares=['A','B','C'].map(id=>Number(locations[id][1])),ids=['A','B','C'].map(id=>'CHG-'+locations[id][0]);
const ink='#0e2139',navy='#07152a',gold='#ffc17a', paper='#faf6ec', gray='#435975', pale='#cbdaec';
const view=$('#postcard canvas'),slider=$('#wipe'),save=$('#save-card'),small=matchMedia('(max-width:680px)');
let images;
function paint(){
 const mobile=small.matches,W=mobile?660:1200,H=mobile?1090:800,margin=mobile?30:48,top=mobile?168:218;
 if(view.width!==W*2||view.height!==H*2){view.width=W*2;view.height=H*2}
 const c=view.getContext('2d');c.setTransform(2,0,0,2,0,0);
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function text(s,x,y,size,weight=650,color=ink,font='Space',align='left',ls=0){
   c.font=weight+' '+size+'px '+font;c.textAlign=align;c.fillStyle=color;c.letterSpacing=ls+'px';const words={'FIRST LIGHT   /   UZBEKISTAN':'FIRST LIGHT   /   O‘ZBEKISTON','New Tashkent':'Yangi Toshkent','17 Aug 2023   /   16 Aug 2025':'17 avg 2023   /   16 avg 2025','COSMONOVA flagged this much change':'COSMONOVA uchta joyda shuncha','across three sites in New Tashkent.':'o‘zgarishni qayd etdi.','of change flagged by COSMONOVA across three sites':'COSMONOVA belgilagan o‘zgarish maydoni'};
   c.fillText(uz?(words[s]||s.replace(/(\d+)\.(\d+) ha/,'$1,$2 ga')):s,x,y);
 }
 rect(0,0,W,H,paper);rect(0,0,W,top,navy);
 c.save();c.beginPath();c.rect(0,0,W,top);c.clip();
 const hh=mobile?342:462,artW=mobile?W:916;
 for(let i=0;i<2;i++)c.drawImage(images[0],0,i*980,1800,980,W-artW,top-hh+8,artW,hh);
 const veil=c.createLinearGradient(0,0,W,0);veil.addColorStop(0,navy);veil.addColorStop(mobile ? .24 : .245,navy);veil.addColorStop(mobile ? .61 : .69,'#07152a00');rect(0,0,W,top,veil);c.restore();
 const seal=mobile?128:178;
 c.drawImage(images[1],W-seal-margin+5,(top-seal)/2,seal,seal);
 text('FIRST LIGHT   /   UZBEKISTAN',margin,mobile?43:55,mobile?18:19,650,gold,'Jet','left',1.4);
 text('New Tashkent',margin,mobile?103:137,mobile?56:82,700,'white','Space','left',-2.8);
 text('17 Aug 2023   /   16 Aug 2025',margin,mobile?140:180,mobile?19:22,500,pale,'Jet');
 rect(0,top-4,W,4,gold);
 const pct=Number(slider.value);
 slider.setAttribute('aria-valuetext',pct+en('% of the August 2025 image visible','% 2025-yil avgust tasviri'));
 function tile(i,x,y,size){
   c.drawImage(images[2+i*2],x,y,size,size);
   const line=x+size*pct/100;
   if(pct){c.save();c.beginPath();c.rect(x,y,size*pct/100,size);c.clip();c.drawImage(images[3+i*2],x,y,size,size);c.restore()}
   if(pct>0&&pct<100){rect(line-2,y,4,size,'#07152a66');rect(line-1,y,2,size,'#fffdf4')}
   rect(x+10,y+10,36,36,ink);text('ABC'[i],x+28,y+36,22,680,paper,'Jet','center');
 }
 for(let i=0;i<3;i++){
  const x=margin+i*376;
  if(mobile){
   const y=top+24+i*220;
   tile(i,margin,y,195);
   text(ids[i],257,y+48,21,550,gray,'Jet');
   text(names[i],255,y+106,47,700,ink,'Space','left',-2);
   text(hectares[i].toFixed(2)+' ha',257,y+154,28,600,ink,'Jet');
   if(i<2)rect(256,y+209,372,1,'#a5b4c1')
  }else{
   tile(i,x,top+30,352);
   text(names[i],x,644,35,700,ink,'Space','left',-1.55);
   text(hectares[i].toFixed(2)+' ha',x+352,643,24,600,ink,'Jet','right');
   text(ids[i],x,675,18,530,gray,'Jet');
  }
 }
 const bar=mobile?854:701;rect(0,bar,W,H-bar,ink);
 const total=hectares.reduce((a,b)=>a+b,0).toFixed(2);
 if(mobile){
   text(total+' ha',margin,923,61,700,gold,'Space','left',-2);
   text('COSMONOVA flagged this much change',margin,968,27,550,'white');
   text('across three sites in New Tashkent.',margin,1000,27,550,'white');
   text('Contains modified Copernicus Sentinel data',margin,1041,19,500,pale,'Jet');
   text('(2023 and 2025)  /  abdulbosit1215.github.io',margin,1070,19,500,pale,'Jet');
 }else{
   text(total+' ha',margin,766,54,700,gold,'Space','left',-2);
   text('of change flagged by COSMONOVA across three sites',293,743,23,600,'white');
   text('Contains modified Copernicus Sentinel data (2023 and 2025).',293,775,17,500,pale,'Jet');
   text('abdulbosit1215.github.io',W-margin,743,16,570,pale,'Jet','right');
 }
}
const panel=$('#postcard'),status=$('#post-status');
async function postcard(){
 if(!ready())return;
 panel.showModal();save.disabled=true;slider.disabled=true;
 status.textContent=en('Preparing your postcard…','Otkritka tayyorlanmoqda…');
 try{
  if(!images) images=data().map(url=>{const img=new Image();img.src=url;return img});
  await Promise.all([...images.map(i=>i.decode()),document.fonts.load('700 52px Space'),document.fonts.load('500 21px Jet')]);
  paint();slider.disabled=false;save.disabled=false;
  status.textContent='';
 }catch{
  status.textContent=en('Images unavailable. Close and reopen to retry.','Rasmlar yuklanmadi. Yoping va qayta oching.');images=null;
 }
}
$('#open-post').onclick=$('#post-result').onclick=postcard;
slider.oninput=paint;
small.addEventListener('change',()=>{if(panel.open&&!save.disabled)paint()});
save.onclick=()=>{
 const error=()=>{status.textContent=en('Could not save. Please try again.','Saqlanmadi. Qayta urining.');save.disabled=false};
 save.disabled=true;status.textContent=en('Preparing PNG…','PNG tayyorlanmoqda…');
 try{view.toBlob(blob=>{
   if(!blob)return error();
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='First-Light-New-Tashkent.png';
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   save.disabled=false;status.textContent=en('PNG ready','PNG tayyor');
 },'image/png')}catch{error()}
};
})();