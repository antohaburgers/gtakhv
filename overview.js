import {tiles} from './world.js'
import {cells,S} from './geo.js'
import {fleet} from './vehicles.js'
export function overview(){
 let canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 return {domElement:canvas,setSize(w,h){canvas.width=w;canvas.height=h},setPixelRatio(){},render(p,a,mode,hero,cars,people,day){
 let scale=Math.min(canvas.width,canvas.height)/[62,109,38][mode]
 let c=ctx;c.save();c.fillStyle='#213839';c.fillRect(0,0,canvas.width,canvas.height)
 c.translate(canvas.width/2,canvas.height*.62);c.scale(scale,scale);c.rotate(Math.PI+a);c.translate(-p.x,-p.z)
 for(let t of tiles.values())c.drawImage(t.mat.map.image,t.i*S,t.j*S,S+.03,S+.03)
 for(let k of tiles.keys())for(let b of cells.get(k)?.houses||[]){
 c.beginPath();for(let n of b.p)c.lineTo(n.x,n.z);c.closePath();c.fillStyle=b.y>9?'#cdd4ce':'#a56951';c.fill();c.strokeStyle='#493e37';c.lineWidth=.24;c.stroke()}
 for(let m of [...people,hero,...cars]){
 if(!m.G.visible)continue
 c.save();c.translate(m.x,m.z);c.rotate(-m.yaw)
 if(m.wheels){
 let [,l,w]=fleet[m.type];c.fillStyle='#152125';c.fillRect(-w/2-.08,-l/2-.08,w+.16,l+.16)
 c.fillStyle='#'+m.colour.toString(16).padStart(6,'0');c.fillRect(-w/2,-l/2,w,l)
 c.fillStyle='#243743';c.fillRect(-w*.45,-l*.31,w*.9,l*.57)
 c.fillStyle=m.cop?'#e64935':'#c6cfd1';c.fillRect(-w*.42,-l*.2,w*.84,l*.29)
 c.fillStyle='#ffe89b';for(let s of [-1,1])c.fillRect(s*w*.34-.2,l/2-.22,.4,.21)
 }else{
 c.fillStyle=m.down?'#632d34':'#'+m.shirt.material.color.getHexString();c.fillRect(-.54,-.27,1.08,.54)
 c.fillStyle='#3c2a22';c.beginPath();c.arc(0,0,.32+(m.jump||0)*.08,0,7);c.fill()}
 if(m===p){c.strokeStyle='#ffcb59';c.lineWidth=.14;c.beginPath();c.arc(0,0,m.wheels?3:1.1,0,7);c.stroke();c.fillStyle='#ffcb59';let z=m.wheels?3:1.1;c.beginPath();c.moveTo(-.45,z);c.lineTo(.45,z);c.lineTo(0,z+.73);c.fill()}
 c.restore()}
 c.restore();c.fillStyle='rgba(10,18,40,'+(1-day)*.64+')';c.fillRect(0,0,canvas.width,canvas.height)
 }}
}
