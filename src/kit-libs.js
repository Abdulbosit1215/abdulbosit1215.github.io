import qrcode from 'qrcode-generator';
// Import only the JavaScript propagator. The bulk WASM runtime requires workers.
import {json2satrec} from '../node_modules/satellite.js/dist/io.js';
import {propagate,gstime} from '../node_modules/satellite.js/dist/propagation.js';
import {eciToEcf,ecfToLookAngles} from '../node_modules/satellite.js/dist/transforms.js';
qrcode.stringToBytes=text=>Array.from(new TextEncoder().encode(text));
export function makeQR(text){
 const code=qrcode(0,'M');code.addData(text,'Byte');code.make();return code
}
// Central Tashkent. Keep the observer fixed, without requesting device location.
export function passes(record,now){
 const sat=json2satrec(record);
 const rad=Math.PI/180, observer={latitude:41.31*rad,longitude:69.28*rad,height:.45};
 function look(ms){
   const time=new Date(ms),state=propagate(sat,time);
   if(!state?.position)throw Error('propagation');
   const angles=ecfToLookAngles(observer,eciToEcf(state.position,gstime(time)));
   const el=angles.elevation/rad,az=angles.azimuth/rad;
   if(!Number.isFinite(el+az))throw Error('angles');
   return {el,az,t:ms}
 }
 // Sample every 20 seconds and refine the peak at one-second resolution.
 const windows=[];let pass;
 for(let ms=now-900000;ms<=now+48*3600000+900000;ms+=20000){
    const point=look(ms);
    if(point.el>=10){
      if(!pass)pass={start:point,end:point,peak:point};
      if(point.el>pass.peak.el)pass.peak=point;
      pass.end=point
    }else if(pass){
      const center=pass.peak.t;
      for(let t=center-20000;t<=center+20000;t+=1000){
        const p=look(t);if(p.el>pass.peak.el)pass.peak=p
      }
      if(pass.end.t>=now&&pass.start.t<=now+48*3600000)windows.push(pass);
      pass=null;
    }
 }
 return windows;
}
