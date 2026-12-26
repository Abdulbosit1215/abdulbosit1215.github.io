// Only registered after the visitor chooses "Save offline".
// Keep this list limited to the portfolio. Never cache other project sites or user files.
const cacheName='abdulbosit-tools-1';
const files=['./','index.html','style.css','extras.css','flight.css','kit.css',
 'language.js','activity.js','drawings.js','explore.js','page.js','mission.js','postcard.js','solar.js',
 'workshop.js','kit.js','makers.js','sky-tools.js','compare.js',
 ...['kit-libs.js','satellite.js','first-light.csv','Abdulbosit-Resume.pdf','fonts/SpaceGrotesk.woff2',
 'fonts/PlusJakartaSans.woff2','fonts/JetBrainsMono.woff2','mark.svg','first-light.svg','cnc.svg',
 'shell.svg','spool.svg','printer.svg','windows.svg','ridge.svg','salom.svg','cubesat.png',
 'vibestudio.png','render-16.png','skyline-day.svg','skyline-night.svg','skyline-sunset.svg',
 ...['0003','0009','0010','0012'].flatMap(n=>[2023,2025].map(y=>'CHG-'+n+'-'+y+'.jpg'))].map(n=>'assets/'+n)];
const allow=new Set(files.map(f=>new URL(f,self.registration.scope).pathname));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{
 if(e.data!=='cache-tools')return;
 e.waitUntil((async()=>{
  try{const cache=await caches.open(cacheName);await cache.addAll(files);e.ports[0].postMessage(true)}
  catch{e.ports[0].postMessage(false)}
 })());
});
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin||!allow.has(u.pathname))return;
 event.respondWith((async()=>{
  const c=await caches.open(cacheName);
  try{
    const response=await fetch(r);
    if(response.ok&&response.status===200&&!response.redirected)await c.put(u.pathname,response.clone()).catch(()=>{});
    return response
  }catch{return (await c.match(u.pathname))||Response.error()}
 })());
});
