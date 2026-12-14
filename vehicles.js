import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {clamp,height,street,solid,id,cells,inside} from './geo.js'
export const fleet=[
// model, length, width, clearance, wheel radius, roof, cabin length, mass, Nm, drive, vmax, steering
['Тайга 214',3.76,1.69,.23,.36,1.69,2.52,1250,167,'4×4',40,.61],
['Марк 90',4.81,1.76,.13,.31,1.39,2.37,1460,330,'R',65,.53],
['Малыш D',3.72,1.64,.15,.29,1.5,2.4,950,136,'F',46,.72],
['Крейсер 100',4.94,1.95,.28,.41,1.96,3.21,2380,440,'4×4',52,.48],
['Борт 27',5.6,2.1,.24,.39,2.35,1.8,2350,233,'R',36,.46],
['Классика 07',4.14,1.62,.16,.3,1.45,2.1,1060,125,'R',43,.59],
['Патруль',4.65,1.78,.16,.33,1.52,2.45,1480,320,'4×4',59,.54]]
const paint=[0x235b46,0x732f41,0xe5a239,0x273b58,0x72a3bd,0xeee2bc,0xffffff],black=0x20242b,glass=0x284252
const cube=new T.BoxGeometry,materials=new Map
function mat(c){if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));return materials.get(c)}
export function box(g,x,y,z,w,h,d,c){
 let m=new T.Mesh(cube,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
}
const shared=new T.MeshLambertMaterial({vertexColors:true})
function merge(g){
 let geos=g.children.map(m=>{let b=m.geometry.clone();m.updateMatrix();b.applyMatrix4(m.matrix);let c=[];for(let i=0;i<b.attributes.position.count;i++)c.push(...m.material.color.toArray());b.setAttribute('color',new T.Float32BufferAttribute(c,3));return b})
 g.clear();g.add(new T.Mesh(mergeGeometries(geos),shared))
}
const tire=new T.CylinderGeometry(1,1,1,16).rotateZ(Math.PI/2)
const plate=document.createElement('canvas');plate.width=256;plate.height=56
let ctx=plate.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,256,56);ctx.font='bold 43px Arial';ctx.fillStyle='#141419';ctx.fillText('А 214 МР',8,44);ctx.fillText('27',199,44)
const reg=new T.MeshBasicMaterial({map:new T.CanvasTexture(plate)}),flat=new T.PlaneGeometry
const shadow=new T.MeshBasicMaterial({color:0x10151c,transparent:true,opacity:.43,depthWrite:false})
export function car(type,p,yaw,colour=paint[type]){
 let [name,L,W,C,R,H,D]=fleet[type],G=new T.Group,B=new T.Group,body=new T.Group,truck=type===4,z=truck?1.58:type===1||type===5||type===6?-.15:-.44,h=C+(truck?.89:.66),w=W-.19
 G.add(B);B.add(body)
 box(body,0,C+.16,0,W-.17,.25,L-.17,black)
 box(body,0,(C+h)/2,0,W,h-C,L,colour)
 box(body,0,h+.025,L*.33,W-.11,.07,L*.31,colour)
 box(body,0,H,z,w,.11,D-.18,colour)
 for(let s of [-1,1]){
 box(body,s*w/2,(h+H)/2,z,.085,H-h,.12,colour)
 for(let f of [-1,1])box(body,s*w/2,(h+H)/2,z+f*(D/2-.09),.095,H-h,.13,colour).rotation.x=-f*.18
 box(body,s*(W/2+.011),C+.16,0,.03,.095,L-.17,black)
 box(body,s*(W/2+.05),h+.12,z+D*.35,.21,.13,.14,black)
 box(body,s*W/2,h-.12,z+.08,.035,.048,.22,0xc0c1ba)
 if(truck)box(body,s*(W/2-.035),h+.25,-1,.08,.56,3.48,0x426585)
 if(type===3||type===0)box(body,s*.58,H+.09,z,.056,.1,D-.3,black)
 if(type===6)box(body,s*W/2,h-.2,0,.025,.21,L-.1,0x1762ae)
 }
 if(truck){box(body,0,h+.22,-2.75,W,.52,.11,0x426585);box(body,0,h+.065,-1,W-.14,.07,3.38,black)}
 if(type===1){box(body,0,h+.14,-L*.46,1.57,.08,.27,colour);box(body,0,h+.08,-L*.46,.9,.16,.09,black)}
 box(body,0,h-.19,L/2,.84,.28,.05,black)
 for(let i=0;i<3;i++)box(body,0,h-.27+i*.08,L/2+.03,.8,.025,.02,0xc6c7bd)
 box(body,0,C+.18,L/2,W+.03,.18,.18,black)
 if(type===0||type===3){
 let rear=z-D/2
 box(body,0,h+.046,rear-.025,w,.054,.084,black)
 box(body,0,H-.084,rear-.028,w,.054,.086,black)
 for(let i=0;i<5;i++)box(body,0,h+.13+i*.112,rear+.047,w-.17,.008,.042,0x556b72)
 box(body,.16,h+.137,rear-.036,.72,.036,.05,black).rotation.z=.15
 box(body,0,h-.065,-L/2-.016,.44,.066,.044,black)
 for(let s of [-1,1]){
 box(body,s*(w/2-.05),h+.37,rear-.019,.11,.73,.11,colour)
 box(body,s*.62,C+.14,-L/2-.03,.14,.12,.17,0x80888c)
 box(body,s*.72,C*.68,-L*.38,.22,.21,.03,black)
 box(body,s*W*.33,h-.32,-L/2-.031,.36,.065,.037,0xe89c28)}}
 merge(body)
 let windows=box(B,0,(h+H)/2,z,w-.025,H-h,D-.12,glass)
 let bumper=box(B,0,C+.16,-L/2,W+.04,.19,.16,black)
 let no=new T.Mesh(flat,reg);no.scale.set(.55,.125,1);no.rotation.y=Math.PI;no.position.set(0,h-.26,-L/2-.012);B.add(no)
 let wheels=[],lights=[],door=new T.Group
 B.add(door);door.position.set(W/2,h-.25,z+D*.4);box(door,0,0,-.52,.055,.5,1.04,colour);box(door,0,.47,-.52,.055,.43,1,glass)
 for(let s of [-1,1]){
 for(let f of [-1,1]){
 let pivot=new T.Group,rot=new T.Group,t=new T.Mesh(tire,mat(0x12141a));t.scale.set(.25,R,R)
 let rim=new T.Mesh(tire,mat(0xb4b6b9));rim.scale.set(.26,R*.6,R*.6)
 rot.add(t,rim);box(rot,s*.135,0,0,.012,R,.052,black)
 pivot.add(rot);G.add(pivot);pivot.position.set(s*(W*.5-.077),R,f*L*.324);wheels.push({pivot,rot,s,f})}
 for(let f of [-1,1]){
 let m=box(B,s*W*.33,h-.19,f*(L/2+.012),.39,.205,.048,black);m.material=new T.MeshBasicMaterial;lights.push(m)}
 if(type===6){let m=box(B,s*.27,H+.14,0,.52,.17,.24,black);m.material=new T.MeshBasicMaterial;lights.push(m)}
 }
 let shade=new T.Mesh(flat,shadow);shade.rotation.x=-Math.PI/2;shade.position.y=.065;shade.scale.set(W+.27,L+.17,1);B.add(shade)
 return {x:p.x,z:p.z,yaw,type,colour,G,B,wheels,door,lights,windows,bumper,hp:100,v:0,side:0,mu:1,gear:0,rpm:900,open:0,lean:0,body}
}
export function pose(c,dt,time,night){
 let {G,B,x,z,yaw:a,type,v,hp}=c,[,L,W,C,R]=fleet[type],s=Math.sin(a),b=Math.cos(a),y=height(x,z)
 G.position.set(x,y+.025,z);G.rotation.y=a
 let slope=(height(x+s,z+b)-height(x-s,z-b))/2,cross=(height(x+b,z-s)-height(x-b,z+s))/2
 B.rotation.x=-slope+(c.acc||0)*.003;B.rotation.z=cross+c.lean
 B.position.y=c.rough?Math.sin(time*28)*.035:0
 for(let {pivot,rot,f} of c.wheels){
 let X=pivot.position.x,Z=pivot.position.z
 pivot.position.y=height(x+X*b+Z*s,z-X*s+Z*b)-y+R
 pivot.rotation.y=f>0?c.steer||0:0;rot.rotation.x+=v*dt/R}
 c.door.rotation.y=-c.open
 c.windows.material=mat(hp<43?0x899397:glass);c.bumper.visible=hp>27
 c.body.scale.z=.91+.0009*hp
 c.lights.forEach((m,i)=>{let n=i%(type===6?3:2);m.material.color.setHex(n===2?((time*8+i|0)%2?0x0b65ff:0xff1624):n===0?v<0?0xffefc4:c.brake?0xff1000:0x941b19:hp<35?black:night?0xffffbd:0xc2d6d5)})
}
const ratios=[3.67,2.10,1.36,1,.82]
export function drive(c,dt,gas,steer,hand,rain){
 let [,L,W,C,R,H,D,mass,torque,drive,limit,turn]=fleet[c.type],{x,z,yaw:a,v}=c,s=Math.sin(a),b=Math.cos(a)
 let grip=0,rough=0
 for(let {pivot} of c.wheels){
 let {x:X,z:Z}=pivot.position,p={x:x+X*b+Z*s,z:z-X*s+Z*b},{road,d}=street(p)
 let dirt=d>0||road?.k===1,water=d>0&&cells.get(id(p.x,p.z))?.land.some(l=>l.type==='water'&&inside(p,l.p))
 grip+=(water?.24:dirt?rain?.38:.62:rain?.72:1)/4;rough+=(water?2:dirt?1:0)/4}
 c.rough=rough;c.mu+=(grip-c.mu)*dt/.18
 let speed=Math.abs(v),rpm=()=>speed/R*ratios[c.gear]*4.1*9.55
 if(rpm()>5400&&c.gear<4)c.gear++
 else if(rpm()<1950&&c.gear)c.gear--
 c.rpm=Math.max(850+Math.abs(gas)*800,rpm())
 let power=torque*(1-.45*((c.rpm-3300)/3400)**2)*ratios[c.gear]*3.6/R/mass
 c.brake=gas*v<-.1
 let force=c.brake?10:Math.min(power*(.32+.0068*c.hp),drive==='4×4'?9:6)
 let drag=rough*(drive==='4×4'?.7:2.6)+.28+speed**2*(.0012*rough+.00075)+(hand?4:0)
 c.acc=gas*force*c.mu-4*(height(x+s,z+b)-height(x-s,z-b))
 v+=c.acc*dt;v=Math.sign(v)*Math.max(0,Math.abs(v)-dt*drag)
 c.v=clamp(v,-12,limit)
 c.steer=((c.steer||0)+(steer*turn/(1+speed*.058)-(c.steer||0))*dt*8)
 let drift=hand?1:drive==='R'&&gas>0?.29:0
 let yawRate=clamp(v*Math.tan(c.steer)/(.65*L),-1.6,1.6)*(1+.4*drift)
 c.lean=clamp(yawRate*v*.004,-.11,.11)
 c.side=clamp(c.side-(yawRate*v+c.side*(10-8*drift)*c.mu)*dt,-13,13)
 c.yaw+=yawRate*dt
 let X=x+(s*c.v+b*c.side)*dt,Z=z+(b*c.v-s*c.side)*dt
 if([-1,0,1].some(f=>solid({x:X+s*f*(L-W)/2,z:Z+b*f*(L-W)/2},W*.49))){
 c.v*=-.32;c.side=0;c.x=x-s*Math.sign(v)*.12;c.z=z-b*Math.sign(v)*.12
 c.hp=Math.max(0,c.hp-speed*1.35);return speed}
 c.x=X;c.z=Z;return 0
}
