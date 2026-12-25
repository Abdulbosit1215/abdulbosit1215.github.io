// An illustrative three-unit CubeSat, in decimetres. Z points out of the camera.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const area = document.querySelector('#spacecraft');
const canvas = area.querySelector('canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

function buildSatellite(){
  const groups=new Map();
  let current;
  function part(name){
    if(!groups.has(name))groups.set(name,new Map());
    current=groups.get(name);
  }
  part('frame');
  const metal = (color, metalness=.32, roughness=.46) =>
    new T.MeshStandardMaterial({color,metalness,roughness});
  const titanium=metal(0xc7d6eb,.48,.36), white=metal(0xf9f6e8,.24,.28),
        light=metal(0xe9f3ff,.3,.25), copper=metal(0xf7aa43,.5,.31),
        shadow=metal(0x141e30,.36), alloy=metal(0x546780,.53,.48),
        edge=metal(0x829ab7,.43), rubber=metal(0x050b16,.13),
        black=metal(0x091225,.38), trace=metal(0xb8d8ff,.4),
        gold=metal(0xffbd4d,.44), panel=metal(0x152648,.37),
        cells=[0x124797,0x12377c,0x205ca8,0x103474,0x184187].map(n=>metal(n,.27,.32));
  const led=new T.MeshBasicMaterial({color:0x92f6ff});
  const ember=new T.MeshBasicMaterial({color:0xffbc5c});
  let seed=57;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function add(geo,mat,x,y,z,rot){
    if(rot)geo.applyQuaternion(rot);
    geo.translate(x,y,z);
    if(!current.has(mat))current.set(mat,[]);
    current.get(mat).push(geo.index?geo.toNonIndexed():geo);
  }
  function box(mat,x,y,z,w,h,d){
    add(new T.BoxGeometry(w,h,d),mat,x,y,z);
  }
  const axis = new T.Vector3(0,1,0);
  function tube(mat,a,b,r,r2=r,sides=12){
    const start=new T.Vector3(...a),end=new T.Vector3(...b);
    const mid=start.clone().lerp(end,.5),dir=end.sub(start);
    add(new T.CylinderGeometry(r2,r,dir.length(),sides),mat,mid.x,mid.y,mid.z,
      new T.Quaternion().setFromUnitVectors(axis,dir.normalize()));
  }
  function rivet(x,y,z,r=.018,mat=titanium){add(new T.SphereGeometry(r,8,6),mat,x,y,z)}
  // Crinkled thermal blankets, with a separate normal for every fold.
  function blanket(w,h,xyz,turn){
    const grid=new T.PlaneGeometry(w,h,18,13);
    const pts=grid.attributes.position;
    for(let i=0;i<pts.count;i++){
      if(i%19!==0 && i%19!==18 && i>=19 && i<pts.count-19){
        pts.setXYZ(i,pts.getX(i)+.029*(rand()-.5),pts.getY(i)+.029*(rand()-.5),.026*rand());
      }
    }
    const crinkle=grid.toNonIndexed();
    crinkle.computeVertexNormals();
    add(crinkle,gold,...xyz,new T.Quaternion().setFromEuler(new T.Euler(...turn)));
  }
  box(shadow,0,0,0,.99,.97,2.82);
  for (const s of [-1,1]){
    for(const t of [-1,1]){
      box(titanium,s*.487,t*.487,0,.078,.078,2.99);
      box(alloy,s*.525,t*.487,0,.005,.022,2.83);
      for(let i=0;i<9;i++)rivet(s*.527,t*.487,-1.31+i*.326,.012,black);
    }
    for(const z of [-1.41,-.49,.5,1.42]){
      box(edge,s*.50,0,z,.036,.95,.053);
      box(titanium,0,s*.497,z,.98,.027,.046);
      for(const y of [-.37,.37])rivet(s*.52,y,z,.021,white);
    }
    for (const z of [-.95,0,.96]){
      blanket(.84,.86,[s*.493,0,z],[0,s*Math.PI/2,0]);
      blanket(.86,.84,[0,s*.49,z],[-s*Math.PI/2,0,0]);
    }
    box(alloy,s*.52,0,-.95,.03,.58,.62);
    for(let k=0;k<8;k++)box(black,s*.54,0,-1.19+k*.068,.024,.5,.039);
    part(s===1?'right':'left');
    // Solar arrays are split at a pair of hinges on both sides.
    box(alloy,s*.656,0,0,.41,.144,.15);
    for (const n of [0,1]){
      const cx=s*(1.47+1.42*n);
      const h=1.39,w=1.36;
      box(shadow,cx,0,0,w,h,.055);
      for(const k of [-1,1]){
        box(light,cx,k*h*.5,0,w+.035,.028,.079);
        box(titanium,cx+k*w*.5,0,0,.027,h,.079);
        box(panel,cx,k*.339,-.037,w-.055,.64,.02);
        for(let f=-2;f<=2;f++)box(edge,cx+f*.26,k*.339,-.05,.007,.62,.006);
        box(copper,cx-s*(w/2+.03),k*.47,0,.086,.18,.094);
        tube(titanium,[cx-s*(w/2+.03),k*.51,.02],[cx-s*(w/2+.03),k*.36,.02],.042);
        for (let a=-2;a<=2;a++)rivet(cx+a*.28,k*h*.5,.043,.011,alloy);
      }
      for(let col=0;col<3;col++){
        const x=cx+(col-1)*.43;
        for(let row=0;row<4;row++){
          const y=(row-1.5)*.335;
          box(cells[Math.floor(rand()*cells.length)],x,y,.032,.413,.32,.018);
          for(let k=-4;k<=4;k++)box(panel,x+k*.042,y,.043,.004,.32,.003);
          for(const k of [-1,1])box(trace,x+k*.105,y,.045,.006,.32,.003);
        }
      }
      for(let k=0;k<5;k++)box(trace,cx,(k-2)*.335,.04,1.31,.008,.003);
    }
    part('frame');
    // Whip aerials, feed mounts and an upper instrument deck.
    tube(alloy,[s*.30,.43,-1.24],[s*.39,.72,-1.32],.048,.029);
    tube(titanium,[s*.39,.72,-1.32],[s*.72,1.24,-1.65],.014,.008);
    rivet(s*.72,1.24,-1.65,.019,ember);
    tube(titanium,[s*.45,-.40,-1.14],[s*.73,-1.14,-1.52],.012,.006);
    box(titanium,s*.32,.558,-.91,.05,.12,.6);
    box(copper,s*.302,.566,1.04,.052,.119,.39);
  }
  box(shadow,0,.54,-.91,.58,.10,.61);
  box(alloy,0,.606,-.91,.5,.047,.5);
  box(white,0,.64,-.91,.4,.034,.4);
  box(titanium,0,.562,1,.61,.083,.47);
  box(panel,0,.612,1,.55,.035,.4);
  for(let q=-2;q<=2;q++)box(edge,q*.103,.633,1,.009,.01,.4);
  box(shadow,0,0,-1.44,.93,.94,.1);
  box(copper,0,0,-1.50,.64,.65,.04);
  box(alloy,0,0,1.435,.99,.97,.09);
  box(copper,0,0,1.49,.87,.88,.04);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      box(light,s*.45,t*.45,1.48,.14,.14,.126);
      tube(rubber,[s*.45,t*.45,1.54],[s*.45,t*.45,1.551],.032);
      rivet(s*.45,t*.45,1.554,.018,titanium);
    }
    box(white,s*.44,0,1.49,.075,.78,.081);
    box(light,0,s*.45,1.49,.82,.072,.073);
    for(let i=-2;i<3;i++)rivet(s*.441,i*.146,1.535,.011,black);
  }
  part('camera');
  for (const [z,r,d,m] of [[1.53,.39,.07,rubber],[1.59,.355,.075,white],[1.68,.337,.14,shadow],
       [1.75,.349,.045,edge],[1.79,.311,.055,rubber],[1.825,.266,.027,panel],[1.845,.225,.022,black]]){
    tube(m,[0,0,z-d/2],[0,0,z+d/2],r,r,64);
  }
  const glass = new T.MeshPhongMaterial({color:0x002352,specular:0x8fd9ff,shininess:74});
  const bulb=new T.SphereGeometry(.193,32,16);
  bulb.scale(1,1,.48);add(bulb,glass,0,0,1.839);
  rivet(-.057,.075,1.924,.028,led);
  rivet(-.092,.037,1.922,.012,led);
  part('frame');
  rivet(.313,.307,1.536,.024,ember);
  for(const s of [-1,1]){
    box(black,s*.53,.03,.87,.031,.56,.5);
    for (let k=0;k<3;k++)box([metal(0x10acf4),white,metal(0x18ba74)][k],s*.551,.124-k*.086,.87,.01,.078,.38);
    for(let j=0;j<3;j++)rivet(s*.535,-.302,.72+j*.14,.023,j?alloy:led);
  }
  part('battery');
  box(shadow,0,0,0,.72,.15,.95);
  for (const s of [-1,1]){
    tube(metal(0xe78232),[.175*s,.19,-.425],[.175*s,.19,.425],.15,.15,28);
    tube(light,[.175*s,.19,.42],[.175*s,.19,.46],.12,.12,24);
    tube(black,[.175*s,.19,.46],[.175*s,.19,.48],.055);
  }
  part('board');
  box(metal(0x118870),0,0,0,.86,.07,.89);
  box(black,0,.071,0,.33,.08,.33);
  for(const s of [-1,1]){
    for(let j=-3;j<=3;j++){
      box(copper,j*.092,.08,s*.362,.043,.104,.064);
      box(white,s*.33,.084,j*.089,.081,.069,.045);
    }
  }
  const group=new T.Group();
  for(const [name,batches] of groups){
    const piece=new T.Group();
    piece.name=name;
    group.add(piece);
  for (const [m,geometries] of batches){
    const shape=mergeGeometries(geometries);
    piece.add(new T.Mesh(shape,m));
    geometries.forEach(g=>g.dispose());
  }
  }
  return group;
}

let satellite;
function start(canvas,area,detail=false){
  const offsets={frame:[0,0,0],left:[-.97,0,0],right:[.97,0,0],camera:[0,0,1.6],battery:[0,-1.32,.4],board:[0,1.66,0]};
  const lens=document.querySelector('#lens');
  const options={alpha:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false};
  const context=canvas.getContext('webgl2',options);
  if(!context)throw new Error('WebGL 2 unavailable');
  const renderer=new T.WebGLRenderer({canvas,context,...options});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.1,100);
  satellite??=buildSatellite();
  const model=satellite.clone();
  scene.add(model);
  const accent=new T.MeshBasicMaterial({color:0xffc17a});
  const pins=[];
  if(detail){
    for (const part of model.children){
      if(part.name==='frame')continue;
      const sphere=new T.Mesh(new T.SphereGeometry(.085,12,8),accent);
      const center=new T.Box3().setFromObject(part).getCenter(new T.Vector3());
      sphere.position.copy(center);sphere.position.y+=part.name==='battery'?-.48:part.name==='camera'?.58:part.name==='board'?.4:.96;
      part.add(sphere);pins.push(sphere);
    }
  }
  scene.add(new T.HemisphereLight(0xeaf4ff,0xb4bbff,1.9));
  for(const [x,y,z,intensity,color] of [[-3,6,3,3.4,0xffebcd],[2,2,-3,4.2,0x98c9ff],[-1,-3,1,1.85,0xff9966],[5,.4,4,1.5,0xfff4cf]]){
    const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);
  }
  const spread=document.querySelector('#explode');
  let width=0,height=0,active=false,frame=0,then=0,pointer=null;
  const def={x:.43,y:-.59,z:-.21};
  const rot={...def},target={...def};
  const eye=new T.Vector3(),front=new T.Vector3(),view=new T.Vector3();
  let selection='camera',separation=0,desiredSpread=0;
  function separate(){
    for(const part of model.children){
      part.position.fromArray(offsets[part.name]).multiplyScalar(separation);
      if(part.name==='board')part.rotation.x=.55*separation;
    }
    for(const marker of pins){
      const name=marker.parent.name;
      marker.visible=separation>.52&&(selection===name||(selection==='arrays'&&(name==='right'||name==='left')));
      marker.scale.setScalar(T.MathUtils.smoothstep(separation,.52,.72));
    }
  }
  function paint(){
    model.rotation.set(rot.x,rot.y,rot.z,'ZXY');
    if(detail)separate();
    renderer.render(scene,camera);
    if(!detail){
      eye.set(0,0,1.9).applyMatrix4(model.matrixWorld);
      front.set(0,0,1).applyQuaternion(model.quaternion);
      const hidden=front.dot(view.subVectors(camera.position,eye).normalize())<.12;
      if(hidden!==lens.hidden)lens.hidden=hidden;
      eye.project(camera);
      // Keep the hit target on the moving camera without reflowing the hero.
      lens.style.translate=((eye.x+1)*width/2)+'px '+((1-eye.y)*height/2)+'px';
    }
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h||w===width&&h===height)return;
    width=w;height=h;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.position.z=detail?Math.max(15.6,21/camera.aspect):Math.max(11.2,16.65/camera.aspect);
    camera.updateProjectionMatrix();
    paint();
  }
  // Exponential easing is time based. Dragging tracks closely, keyboard,
  // reset and the exploded view settle more gently at any refresh rate.
  function run(now){
    frame=0;
    if(!active||document.hidden||lost)return;
    const dt=then?Math.min((now-then)/1000,.06):1/60;
    then=now;
    let moving=false;
    const approach=(value,goal,speed)=>{
      if(reduce.matches||Math.abs(value-goal)<.0001)return goal;
      moving=true;
      return T.MathUtils.damp(value,goal,speed,dt);
    };
    const speed=pointer?52:11;
    rot.x=approach(rot.x,target.x,speed);
    rot.y=approach(rot.y,target.y,speed);
    separation=approach(separation,desiredSpread,adjusting?44:8);
    paint();
    if(moving)resume();
    else then=0;
  }
  function resume(){
    if(!frame&&active&&!document.hidden&&!lost)frame=requestAnimationFrame(run);
  }
  function rotate(dx,dy){
    if(!detail)area.classList.add('manual');
    target.y+=dx;
    target.x=T.MathUtils.clamp(target.x+dy,-1.4,1.4);
    resume();
  }
  function reset(){
    // Take the shortest path home even after several full rotations.
    rot.y=def.y+Math.atan2(Math.sin(rot.y-def.y),Math.cos(rot.y-def.y));
    Object.assign(target,def);
    area.classList.remove('manual');resume();
  }
  let adjusting=false,lost=false;
  if(detail){
    function setSpread(){desiredSpread=Number(spread.value)/100;resume()}
    function unfold(){
      if(!reduce.matches)separation=0;
      setSpread();
      if(reduce.matches)separation=desiredSpread;
    }
    spread.addEventListener('input',setSpread);
    spread.addEventListener('pointerdown',()=>adjusting=true);
    spread.addEventListener('pointerup',()=>adjusting=false);
    spread.addEventListener('pointercancel',()=>adjusting=false);
    area.addEventListener('inspect',unfold);
    area.addEventListener('selection',()=>{
      selection=document.querySelector('[data-part][aria-pressed=true]').dataset.part;
      resume();
    });
    unfold();
  }else{
    document.querySelector('#reset').onclick=reset;
  }

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e])=>{active=e.isIntersecting;then=0;resume()}).observe(canvas);
  document.addEventListener('visibilitychange',()=>{then=0;resume()});
  reduce.addEventListener('change',resume);
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||pointer)return;
    pointer=e;canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointer||e.pointerId!==pointer.pointerId)return;
    rotate((e.clientX-pointer.clientX)*.011,(e.clientY-pointer.clientY)*.011);pointer=e;
  });
  canvas.onlostpointercapture=()=>{pointer=null;};
  canvas.addEventListener('keydown',e=>{
    const keys={ArrowLeft:[-.22,0],ArrowRight:[.22,0],ArrowUp:[0,-.19],ArrowDown:[0,.19]};
    if(e.key==='Home'){e.preventDefault();reset()}
    else if(keys[e.key]){e.preventDefault();rotate(...keys[e.key])}
  });
  canvas.addEventListener('webglcontextlost',()=>{
    lost=true;area.classList.remove('live');
    if(!detail){lens.style.removeProperty('translate');lens.hidden=false}
  });
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;area.classList.add('live');resume()});
  resize();
  area.classList.add('live');
}

try{start(canvas,area)}catch(e){console.warn('Showing static CubeSat preview.',e.message)}

document.querySelector('#model').addEventListener('inspect',e=>{
  const area=e.currentTarget;
  try{start(area.querySelector('canvas'),area,true)}
  catch{
    area.querySelector('canvas').hidden=true;
    area.querySelector('img').hidden=false;
    document.querySelector('#lab .controls').hidden=true;
  }
},{once:true});
