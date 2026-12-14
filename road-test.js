import {load,pois,route,angle,dist,clamp,height,solid} from './geo.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
const {car,drive,pose}=await import('./vehicles.js')
await load(n=>JSON.parse(gunzipSync(readFileSync('public/'+n+'.bin'))))
let r=route(pois['Энергомаш'],pois['Портовая'])
assert(r.length>2)
let c=car(0,r[0],angle(r[0],r[1])),index=1,meters=0,hits=0
for(let t=0;t<60*3600&&index<r.length;t++){
 let n=r[index],d=dist(c,n)
 if(d<4){index++;continue}
 let a=angle(c,n)-c.yaw,turn=Math.atan2(Math.sin(a),Math.cos(a))
 let speed=clamp(d*.55,4,12)/(1+Math.abs(turn)*2)
 let v=drive(c,1/60,clamp((speed-c.v)*.7,-1,1),clamp(turn*1.95,-1,1),false,false)
 if(v>1)hits++
 if(t%20===0){pose(c,1/3,t/60,false);c.G.updateMatrixWorld();c.G.traverse(m=>assert(m.matrixWorld.elements.every(Number.isFinite)))}
 meters+=c.v/60
}
console.log({index,total:r.length,meters,hits,remaining:dist(c,r.at(-1))})
assert(index===r.length&&hits===0)
let collided=false
for(let n of r){
 let test=car(0,n,0)
 for(let t=0;t<500;t++)if(drive(test,1/60,1,0,false,false)>2){
 assert(test.hp<100&&test.v<0);collided=true;break}
 if(collided)break
}
assert(collided);console.log('Building impact and damage OK')
