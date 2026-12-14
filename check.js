import {load,pois,route,dist,solid,height} from './geo.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
await load(n=>JSON.parse(gunzipSync(readFileSync('public/'+n+'.bin'))))
let [a,b]=Object.values(pois),r=route(a,b),km=0,hits=0,max=0
console.log(a.x,a.z,a.next.map(n=>[n.x,n.z]),b.x,b.z)
for(let i=1;i<r.length;i++){let a=r[i-1],b=r[i],d=dist(a,b);km+=d
 for(let j=0;j<d;j+=2){let x=a.x+(b.x-a.x)*j/d,z=a.z+(b.z-a.z)*j/d;if(solid({x,z},1)) hits++;max=Math.max(max,Math.abs(height(x,z)-height(x+(b.x-a.x)/d,z+(b.z-a.z)/d)))}}
console.log(r.length,km,hits,max,[...new Set(r.map(n=>n.name))].slice(0,20))
