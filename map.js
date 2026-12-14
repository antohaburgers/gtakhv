import {roads,pois,closest,route,dist,W,H} from './geo.js'
const $=id=>document.getElementById(id)
let map=document.createElement('canvas'),m=map.getContext('2d'),path=[],destination
export function setup(){
 map.width=W/4;map.height=H/4;m.scale(.25,.25);m.fillStyle='#192e36';m.fillRect(0,0,W,H)
 for(let r of roads){if(r.k===2)continue;m.strokeStyle=r.w>=9?'#f7d8a1':r.k?'#9b7954':'#97a9ad';m.lineWidth=Math.max(r.w,5);m.beginPath();m.moveTo(r.a.x,r.a.z);m.lineTo(r.b.x,r.b.z);m.stroke()}
 for(let [name,n] of Object.entries(pois)){
 let b=document.createElement('button');b.textContent=name;b.onclick=()=>mark(n);$('points').append(b)}
 $('clear').onclick=()=>mark(null)
 $('plan').onclick=e=>{let b=e.target.getBoundingClientRect();mark(closest({x:W*(e.clientX-b.left)/b.width,z:H*(e.clientY-b.top)/b.height}))}
}
let current
function mark(n){
 destination=n;path=n?route(closest(current),n):[]
 let d=path.reduce((s,n,i)=>i?s+dist(n,path[i-1]):0,0)
 $('length').textContent=!n?'':path.length?(d/1000).toFixed(2)+' км':'Нет проезда'
 render($('plan'),current,[],true)
}
export function render(canvas,p,cars=[],full=false){
 current=p
 let c=canvas.getContext('2d'),s=full?.125:.62
 c.save();c.fillStyle='#152a30';c.fillRect(0,0,canvas.width,canvas.height)
 if(!full){c.translate(120,120);c.rotate(p.yaw+Math.PI);c.scale(s,s);c.translate(-p.x,-p.z)}else c.scale(s,s)
 c.drawImage(map,0,0,W,H)
 if(path.length){c.lineWidth=5/s;c.strokeStyle='#38f8c5';c.beginPath();for(let n of path)c.lineTo(n.x,n.z);c.stroke()}
 function dot(n,color,r){c.fillStyle=color;c.beginPath();c.arc(n.x,n.z,r/s,0,7);c.fill()}
 if(destination)dot(destination,'#ff815a',9)
 if(full)for(let [name,n] of Object.entries(pois)){dot(n,'#ffbe3a',8);c.fillStyle='white';c.font='bold 220px system-ui';c.fillText(name,Math.min(n.x+80,4800),n.z-90)}
 for(let a of cars)if(a!==p)dot(a,a.cop?'#ff5256':'#b0e1fc',a.cop?6:3)
 c.translate(p.x,p.z);c.rotate(-p.yaw);c.scale(1/s,1/s);c.beginPath();c.moveTo(0,17);c.lineTo(-11,-11);c.lineTo(0,-7);c.lineTo(11,-11);c.closePath();c.fillStyle='#ffbe3a';c.fill();c.strokeStyle='#132738';c.lineWidth=2;c.stroke();c.restore()
}
