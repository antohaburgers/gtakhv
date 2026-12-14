import {overview} from './overview.js'
import * as T from 'three'
import {load,height,dist,angle,solid,clamp,pois,street,closest,route,cells,id} from './geo.js'
import {stream} from './world.js'
import {car,drive,pose,fleet} from './vehicles.js'
import {human,animate,walk} from './people.js'
import {init,sound,music} from './audio.js'
import {setupInput,key,joystick} from './input.js'
import * as map from './map.js'
const $=id=>document.getElementById(id),rand=a=>a[Math.random()*a.length|0],sin=Math.sin,cos=Math.cos,delta=a=>Math.atan2(sin(a),cos(a))
const scene=new T.Scene,camera=new T.PerspectiveCamera(62,1,.08,570),canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:false}),renderer=gl?new T.WebGLRenderer({canvas,context:gl,antialias:false,powerPreference:'high-performance'}):overview()
renderer.domElement.id='view';document.body.prepend(renderer.domElement)
scene.background=new T.Color;scene.fog=new T.Fog(0xc5e3eb,65,215)
const sun=new T.DirectionalLight(0xffedcc,2),sky=new T.HemisphereLight(0xdff4ff,0xb7af89,1.8),head=new T.SpotLight(0xffe6ad,520,46,.55,.65,1.5)
scene.add(sun,sky,head,head.target)
let settings={quality:1,weather:0,traffic:9,police:true,shirt:'#d66132',size:49,opacity:88,audio:true,hour:15},saved={}
try{saved=JSON.parse(localStorage.khv||'{}');Object.assign(settings,saved.settings)}catch{}
const dome=new T.Mesh(new T.SphereGeometry(490,32,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{t:{value:0},day:{value:1},grey:{value:0}},
 vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;uniform float t,day,grey;
 float hash(vec2 p){return fract(sin(dot(mod(p,200.),vec2(57.21,36.73)))*5245.52);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 void main(){vec3 d=normalize(dir);float h=max(0.,d.y);vec2 p=d.xz/(h+.04)*1.6+t*.015;
 float n=noise(p)*.61+noise(2.4*p)*.27+noise(p*6.)*.12;
 vec3 c=mix(vec3(.67,.83,.94),vec3(.055,.32,.76),smoothstep(0.,.55,h));
 c=mix(c,vec3(.68,.75,.81),grey*.7);c=mix(c,vec3(.98),smoothstep(.48-.15*grey,.72,n)*smoothstep(.03,.16,h));
 gl_FragColor=vec4(c*day,1.);
 #include <colorspace_fragment>
 }`
}))
scene.add(dome)
const hero=human(settings.shirt),cars=[],people=[],effects=[],rainGeo=new T.BufferGeometry
let drops=[];for(let i=0;i<650;i++){let x=Math.random()*48-24,z=Math.random()*48-24,y=Math.random()*28-9;drops.push(x,y,z,x+.05,y-.63,z)}
rainGeo.setAttribute('position',new T.Float32BufferAttribute(drops,3))
let rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xc2dcff,transparent:true,opacity:.43}))
scene.add(hero.G,rain)
const particle=new T.IcosahedronGeometry(.15)
for(let i=0;i<45;i++){let m=new T.Mesh(particle,new T.MeshBasicMaterial({transparent:true}));scene.add(m);m.visible=false;effects.push(m)}
let fx=0
function puff(x,y,z,c){let m=effects[fx++%effects.length];m.position.set(x,y,z);m.material.color.setHex(c);m.material.opacity=.85;m.visible=true;m.scale.setScalar(.6)}
let current=null,playing=false,time=0,mode=0,camYaw=0,pitch=.21,manual=0,hp=saved.hp??100,cash=saved.cash??27000,weapon=saved.weapon||0,ammo=[0,12,30],cool=0,loadTime=0,wanted=0,hidden=0,bust=0,station=0,notice='',expiry=0,vy=0,ratio=1,aim=false,transition=0
const target=()=>current||hero,paused=()=>!playing||$('panel').open||$('atlas').open
function message(t){notice=t;expiry=time+2.2}
function crime(n=1){if(settings.police){wanted=Math.min(5,wanted+n);hidden=0}}
function add(type,p,yaw,color){let c=car(type,p,yaw,color);cars.push(c);scene.add(c.G);return c}
function remove(list,p){scene.remove(p.G);list.splice(list.indexOf(p),1)
 p.G.traverse(o=>{if(o.isMesh&&o.geometry.attributes.color)o.geometry.dispose();if(o.material?.isMeshBasicMaterial&&!o.material.map&&!o.material.transparent)o.material.dispose()})}
function enter(c){
 if(c.ai||c.cop)crime();expiry=0
 c.cop=c.ai=false;current=c;hero.G.visible=false;camYaw=c.yaw;c.open=1;manual=0;transition=.45;sound(130,.23);refresh()
}
function leave(){
 let c=current
 for(let d of [1.65,-1.65,2.4,-2.4,3.8]){
 let p={x:c.x+d*cos(c.yaw),z:c.z-d*sin(c.yaw)}
 if(solid(p)||cars.some(a=>a!==c&&dist(a,p)<1.6))continue
 Object.assign(hero,p,{yaw:c.yaw,v:0,jump:0});hero.G.visible=true;c.open=1;c.v=c.side=0;current=null;transition=.35;refresh();return}
 message('Двери заблокированы')
}
function interact(){
 if(transition>0)return
 if(current)return leave()
 let c=cars.slice().sort((a,b)=>dist(a,hero)-dist(b,hero))[0]
 if(c&&dist(c,hero)<4.2&&Math.abs(c.v)<12)enter(c);else message('Подойди ближе к машине')
}
function refresh(){
 let labels=current?['Радио','Выйти','Газ','Тормоз','Ручник','Гудок']:['Смена','Сесть',weapon?'Огонь':'Удар','Бег','Прыжок','Прицел']
 document.querySelectorAll('[data-k]').forEach((b,i)=>b.textContent=labels[i])
 $('radio').textContent=['♫ Выкл','♫ Залив','♫ Ночь','♫ Восток'][station]
}
function jumpTo(n){
 let p=target();p.x=n.x;p.z=n.z;p.v=p.side=0;camYaw=p.yaw=angle(n,n.next.at(-1));manual=0
 for(let a of [...cars])if(a!==current&&dist(a,p)<4)remove(cars,a)
}
function restore(){
 hp=100;wanted=bust=0;cash=Math.max(0,cash-500)
 if(current){current.v=0;current=null;hero.G.visible=true}
 jumpTo(pois['Энергомаш']);refresh();message('Возвращение • −500 ₽')
}
function snapshot(){
 let p=target()
 return {settings,hp,cash,weapon,x:p.x,z:p.z,yaw:p.yaw,vehicle:current?{type:p.type,hp:p.hp,colour:p.colour}:null}
}
function save(){if(playing)try{localStorage.khv=JSON.stringify(snapshot())}catch{}}
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,[.83,1.24,1.72][settings.quality])*ratio)
 renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
window.onresize=resize;window.onpagehide=save;setInterval(save,7000)
function apply(){
 for(let [k,v] of Object.entries(settings)){
 let b=$(k)
 if(b.tagName==='SELECT')b.selectedIndex=v
 else if(typeof v==='boolean')b.checked=v
 else b.value=v
 b.oninput=()=>{settings[k]=b.tagName==='SELECT'?b.selectedIndex:typeof v==='boolean'?b.checked:k==='shirt'?b.value:+b.value
 if(!settings.police)wanted=0
 if(k==='quality'){ratio=1;resize()}
 style()}}
 style()
}
function style(){
 document.body.style.setProperty('--s',settings.size+'px');document.body.style.setProperty('--o',settings.opacity/100)
 hero.shirt.material.color.set(settings.shirt)
}
function menu(){
 if($('panel').open){$('panel').close();save()}else{$('hour').value=settings.hour;$('panel').showModal();window.onblur()}
}
function atlas(){
 if($('atlas').open)return $('atlas').close()
 $('panel').close();$('atlas').showModal();map.render($('plan'),target(),[],true);window.onblur()
}
function action(k){
 if(!playing)return
 if(k==='escape'){if($('atlas').open)atlas();else menu();return}
 if(k==='m')return atlas()
 if(paused())return
 if(k==='e')interact()
 if(k==='c'){mode=(mode+1)%3;message(['Погоня','Дальний вид','Ближний вид'][mode])}
 if(k==='b'||k==='q'&&current){station=(station+1)%4;refresh();if(!current)message('Радио играет в машине')}
 if(k==='h'||k==='r'&&current)sound(355,.42,.09,'square',355)
 if(!current){
 if(k==='space'&&!hero.jump)vy=5.1
 if(k==='q'){weapon=(weapon+1)%3;refresh()}
 if(k==='r'&&weapon&&!loadTime&&ammo[weapon]<[0,12,30][weapon])loadTime=1.1
 }}
const pad=setupInput(action,(x,y)=>{if(!paused()&&(x||y)){camYaw-=x;pitch=clamp(pitch+y,-.05,.86);manual=1.1}})
for(let d of document.querySelectorAll('dialog'))d.oncancel=e=>e.preventDefault()
$('menu').onclick=$('back').onclick=menu;$('cam').onclick=()=>action('c');$('radio').onclick=()=>action('b')
$('map').onclick=$('mini').onclick=$('closeMap').onclick=atlas
$('go').onclick=()=>{jumpTo(pois[$('dest').value]);menu()}
$('repair').onclick=()=>{hp=100;if(current)current.hp=100;menu();message('Готово')}
$('spawn').onclick=()=>{
 let n=closest(target(),n=>n.w>=4&&!solid(n,1.2))
 for(let a of [...cars])if(dist(a,n)<5)remove(cars,a)
 enter(add($('model').selectedIndex,n,angle(n,n.next.at(-1))));menu()
}
$('save').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));a.download='khv.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('open').onclick=()=>$('file').click()
$('file').onchange=async e=>{try{
 let p=JSON.parse(await e.target.files[0].text())
 if(!Number.isFinite(p.x+p.z+p.yaw+p.hp+p.cash)||solid(p)||!p.settings||p.vehicle&&!fleet[p.vehicle.type]||![0,1,2].includes(p.weapon))throw Error()
 for(let k in settings)if(typeof p.settings[k]!==typeof settings[k])throw Error()
 p.settings=Object.fromEntries(Object.keys(settings).map(k=>[k,p.settings[k]]))
 if(![0,1,2].includes(p.settings.quality)||p.settings.traffic>20)throw Error()
 playing=false;localStorage.khv=JSON.stringify(p);location.reload()
 }catch{alert('Не удалось прочитать сохранение')}}
$('fresh').onclick=()=>{if(confirm('Начать заново и сбросить сохранение?')){playing=false;localStorage.removeItem('khv');location.reload()}}
function attack(){
 if(cool>0||loadTime>0)return
 if(weapon&&!ammo[weapon]){loadTime=1;return}
 cool=[.5,.27,.12][weapon];hero.punch=.19;hero.yaw=camYaw
 let range=[2.5,50,68][weapon],hit
 for(let a of [...people,...cars]){
 let d=dist(hero,a)
 if(a.down||d>range||Math.abs(delta(angle(hero,a)-camYaw))>(weapon?(aim?.16:.23):.97))continue
 let blocked=false
 for(let t=1;t<d;t+=.7)if(solid({x:hero.x+(a.x-hero.x)*t/d,z:hero.z+(a.z-hero.z)*t/d},.08)){blocked=true;break}
 if(!blocked){range=d;hit=a}}
 if(weapon){ammo[weapon]--;sound(190,.16,.13,'sawtooth',24);puff(hero.x+sin(camYaw),height(hero.x,hero.z)+1.4,hero.z+cos(camYaw),0xffbd53);if(!wanted)crime()}
 else sound(92,.11)
 if(hit){if(hit.wheels){hit.hp=Math.max(0,hit.hp-20);if(!hit.hp)hit.v=0}else hit.down=5
 crime();puff(hit.x,height(hit.x,hit.z)+1,hit.z,0xffd26a)}
}
function onFoot(dt){
 let x=clamp(key('d')-key('a')+joystick.x,-1,1),y=clamp(key('w')-key('s')+joystick.y,-1,1)
 aim=!!(key('aim')||key('lt')||key('r'))
 hero.v=Math.min(1,Math.hypot(x,y))*(aim?2:key('shift')?7:4)
 let a=camYaw-Math.atan2(x,y)
 if(hero.v||aim)hero.yaw+=delta((aim?camYaw:a)-hero.yaw)*dt*14
 if(hero.v){
 let p={x:hero.x+sin(a)*hero.v*dt,z:hero.z+cos(a)*hero.v*dt}
 if(!solid(p)&&!cars.some(c=>dist(c,p)<1.23))Object.assign(hero,p)
 if(time%(.5-hero.v*.032)<dt&&!hero.jump)sound(76,.09,.028)}
 vy-=12*dt;hero.jump=Math.max(0,(hero.jump||0)+vy*dt);if(!hero.jump)vy=0
 hero.punch=Math.max(0,(hero.punch||0)-dt)
 if(key('f')||key('rt'))attack()
}
function spawnAI(){
 let p=target(),list=[]
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 for(let r of cells.get(id(p.x,p.z)+i+j*100)?.roads||[]){
 let d=dist(p,r.a)
 if(r.k!==2&&d>36&&d<155&&dist(r.a,r.b)>8)list.push(r)}}
 if(!list.length)return
 let cop=cars.filter(c=>c.cop).length<wanted
 if(cop||cars.filter(c=>c.ai&&!c.cop).length<settings.traffic){
 let r=rand(list.filter(r=>r.w>=5&&(!cop||dist(p,r.a)>75&&cos(angle(p,r.a)-camYaw)<.2)))
 if(r&&!cars.some(c=>dist(c,r.a)<9)&&!solid(r.a,1)){
 let c=add(cop?6:Math.random()*6|0,r.a,angle(r.a,r.b),cop?0xffffff:rand([0xd8dce2,0xb04536,0x293f58,0xbdb6a1,0x2d3539]))
 Object.assign(c,{ai:true,cop,from:r.a,to:r.b,replan:0})}}
 if(people.length<12){
 let r=rand(list),a=angle(r.a,r.b),d=r.w*.5+1,x=r.a.x+cos(a)*d,z=r.a.z-sin(a)*d
 if(!solid({x,z})){
 let n=human(rand([0x2e5670,0x562b40,0xcee2d2,0x404141,0xe39c2c]));Object.assign(n,{x,z,start:r.a,target:r.b});people.push(n);scene.add(n.G)}}
}
function ai(c,dt,p){
 let d=dist(c,p)
 if(!c.hp||!c.to){c.v=0;return}
 if(!wanted)c.cop=false
 if(c.cop&&time>=c.replan){c.path=route(c.to,closest(p));c.path.shift();c.replan=time+2.5}
 let direct=c.cop&&d<32
 if(dist(c,c.to)<3.3&&!direct){
 let next=c.path?.shift()||rand(c.to.next.filter(a=>a!==c.from))||c.to.next[0]
 if(!next){c.v=0;c.ai=false;return}
 c.from=c.to;c.to=next}
 let a=angle(c.from,c.to),off=Math.min(1.6,c.from.w*.19),goal=direct?p:{x:c.to.x-cos(a)*off,z:c.to.z+sin(a)*off}
 let turn=delta(angle(c,goal)-c.yaw),stop=!c.cop&&[...cars,hero].some(o=>o!==c&&(o!==hero||!current)&&dist(c,o)<6&&Math.abs(delta(angle(c,o)-c.yaw))<.48)
 c.yaw+=clamp(turn,-2.9*dt,2.9*dt)
 let speed=stop?0:(c.cop?15+wanted*2:9)/(1+Math.abs(turn)*2)
 c.v+=clamp(speed-c.v,-12*dt,5*dt)
 let x=c.x+sin(c.yaw)*dt*c.v,z=c.z+cos(c.yaw)*dt*c.v
 if(!solid({x,z},.91)){c.x=x;c.z=z}else{c.v=0;c.to=c.from;c.path=[]}
 if(c.cop&&d<4){bust+=dt;hp-=dt*6}
}
function tick(dt){
 time+=dt;settings.hour=(settings.hour+dt*.015)%24;transition-=dt;manual-=dt;cool-=dt
 if(loadTime>0){loadTime-=dt;if(loadTime<=0){ammo=[0,12,30];sound(410)}}
 let p=target(),wet=settings.weather===2
 if(current){
 aim=false
 let throttle=clamp(key('w')+key('f')+key('rt')-key('s')-key('shift')-key('lt'),-1,1)
 let g=current.gear,hit=drive(current,dt,throttle,clamp(key('a')-key('d')-joystick.x,-1,1),key('space'),wet)
 if(g!==current.gear)sound(85,.14)
 if(hit>2){sound(106,.25,.16,'sawtooth',17);hp-=hit*.36}
 if(Math.abs(p.v)>5&&(p.rough||key('space'))&&time%.075<dt){
 puff(p.x-1.6*sin(p.yaw),height(p.x,p.z)+.4,p.z-1.6*cos(p.yaw),wet?0xb7d2dc:p.rough?0xb89668:0xc1bdb7)
 if(key('space'))sound(690,.12,.021,'triangle',920)}
 if(manual<=0)camYaw+=delta(p.yaw-camYaw)*dt*4.8
 }else onFoot(dt)
 if(time%.25<dt)spawnAI()
 if(time%.8<dt&&cars.filter(c=>!c.ai&&c!==current).length<5){
 let r=rand((cells.get(id(p.x,p.z))?.roads||[]).filter(r=>r.w>=6&&dist(r.a,r.b)>18&&dist(r.a,p)>32&&dist(r.a,p)<145))
 if(r){
 let a=angle(r.a,r.b),x=r.a.x+sin(a)*8-cos(a)*(r.w/2-.8),z=r.a.z+cos(a)*8+sin(a)*(r.w/2-.8)
 if(!solid({x,z},1.6)&&cars.every(c=>dist(c,{x,z})>6))add(Math.random()*6|0,{x,z},a)
 }}
 let seen=false,caught=false
 for(let c of [...cars]){
 c.open=Math.max(0,c.open-dt*1.65)
 if(c===p)continue
 let d=dist(p,c)
 if(d>225||c.ai&&!c.cop&&d>65&&cars.filter(a=>a.ai).length>settings.traffic+wanted){remove(cars,c);continue}
 if(c.ai)ai(c,dt,p)
 if(c.cop&&d<71)seen=true
 if(c.cop&&d<4)caught=true
 if(d<(current?3.05:1.55)&&time>(c.hit||0)){
 let impact=Math.abs(p.v)+Math.abs(c.v)
 if(impact>3){c.hit=time+1;c.hp=Math.max(0,c.hp-impact);c.v*=-.23;sound(130,.22,.12,'square',18)
 if(current){p.hp=Math.max(0,p.hp-impact*.65);p.v*=-.38;if(c.cop)crime()}
 else hp-=impact*1.35}}
 }
 for(let n of [...people]){
 if(dist(n,p)>160){remove(people,n);continue}
 let d=dist(n,p);walk(n,dt,(current&&d<9||weapon&&cool>0&&d<29)?p:null)
 if(!n.down&&current&&d<1.6&&Math.abs(p.v)>4){n.down=5;crime();sound(78)}}
 if(!caught)bust=Math.max(0,bust-dt)
 if(wanted){hidden=seen?0:hidden+dt;if(hidden>14){wanted--;hidden=0}}
 if(hp<=0||bust>3.5)restore()
}
let prev=0,acc=0,frames=0,measure=0,hudTime=-1
function frame(ms){
 requestAnimationFrame(frame)
 let dt=Math.min(.09,(ms-prev)/1000);prev=ms
 pad(dt)
 if(playing&&!paused()){acc+=dt;while(acc>=1/60){tick(1/60);acc-=1/60}}
 else if(playing){music(null,0,false,false,false);return}
 let p=target(),wet=settings.weather===2,day=clamp(sin((settings.hour-6)*Math.PI/12)*1.6,.09,1),y=height(p.x,p.z)
 stream(scene,p,settings.quality,day,wet)
 animate(hero,dt,weapon,aim)
 for(let n of people)animate(n,dt)
 for(let c of cars){
 pose(c,dt,time,day<.5)
 if(c.hp<45&&Math.random()<.24)puff(c.x+sin(c.yaw),height(c.x,c.z)+1.2,c.z+cos(c.yaw),0x49484a)}
 for(let m of effects)if(m.visible){m.position.y+=dt;m.scale.addScalar(dt*2);m.material.opacity-=dt;if(m.material.opacity<0)m.visible=false}
 sky.intensity=day*(wet?1.38:1.75)+.25;sun.intensity=day*(settings.weather?.55:2)
 sun.position.set(cos(settings.hour*Math.PI/12),day,.42)
 scene.background.setHex(settings.weather?0xb1c3ca:0x82c9f5).multiplyScalar(day)
 dome.position.copy(p.G.position);let u=dome.material.uniforms;u.day.value=day;u.t.value=time;u.grey.value=settings.weather?1:0
 scene.fog.color.setHex(0xd5e9f8).multiplyScalar(day);scene.fog.far=settings.weather===3?95:settings.quality===2?390:205
 rain.visible=wet;rain.position.set(p.x,y-time*14%6,p.z)
 head.visible=!!current&&day<.65&&p.hp>32
 if(head.visible){head.position.set(p.x+sin(p.yaw)*2,y+1,p.z+cos(p.yaw)*2);head.target.position.set(p.x+sin(p.yaw)*17,y,p.z+cos(p.yaw)*17)}
 let l=current?[7.2,11,4.4][mode]:aim?2.1:[4.2,6,2.7][mode],a=camYaw,base=y+(current?1.45:1.42)+(p.jump||0)
 for(let d=.55;d<l;d+=.42)if(solid({x:p.x-d*sin(a),z:p.z-d*cos(a)},.23)){l=d-.31;break}
 let X=p.x-l*sin(a),Z=p.z-l*cos(a)
 camera.position.set(X,Math.max(height(X,Z)+.45,base+l*Math.tan(pitch)+(current?1:.3)),Z)
 camera.lookAt(p.x+sin(a)*2,base-.22,p.z+cos(a)*2)
 if(gl)renderer.render(scene,camera);else renderer.render(p,a,mode,hero,cars,people,day)
 if(!playing)return
 music(current,station,wet,wanted>0,settings.audio)
 frames++;measure+=dt
 if(measure>2){let fps=frames/measure;let next=clamp(ratio+(fps<27?-.1:fps>49?.05:0),.66,1)
 if(next!==ratio){ratio=next;resize()}frames=measure=0}
 if(time-hudTime>.1){
 hudTime=time;map.render($('mini'),p,cars)
 let {road,d}=street(p,true)
 $('place').textContent=(d<90&&road?road.name:'Хабаровск')+' · '+[settings.hour|0,settings.hour*60%60|0].map(v=>String(v).padStart(2,'0')).join(':')
 $('status').textContent=cash+' ₽  ·  '+(current?fleet[p.type][0]+' '+Math.round(p.hp)+'%':loadTime>0?'Перезарядка':['Кулаки','Импульс '+ammo[1],'Шторм '+ammo[2]][weapon])
 $('hp').style.width=hp+'%';$('aim').style.display=weapon&&!current?'block':'none'
 $('alert').textContent=time<expiry?notice:'★'.repeat(wanted)+(bust>.4?' Задержание':'')
 $('speed').textContent=current?Math.round(Math.abs(p.v)*3.6)+' км/ч　'+(p.v<0?'R':p.gear+1):''}
}
async function start(){
 await load(async name=>{
 let r=await fetch('./'+name+'.bin');if(!r.ok)throw Error('Карта '+name+' не найдена')
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()})
 if(!gl)document.querySelector('.tag').textContent='WebGL недоступен · Вид сверху';map.setup();apply();resize()
 for(let n in pois)$('dest').add(new Option(n,n))
 fleet.forEach(([n])=>$('model').add(new Option(n)))
 jumpTo(pois['Энергомаш'])
 let a=camYaw
 if(saved.x&&!solid(saved))Object.assign(hero,{x:saved.x,z:saved.z,yaw:camYaw=saved.yaw})
 else {hero.x+=sin(a)*12-cos(a)*4.8;hero.z+=cos(a)*12+sin(a)*4.8}
 if(saved.vehicle)enter(Object.assign(add(saved.vehicle.type,hero,camYaw,saved.vehicle.colour),{hp:saved.vehicle.hp}))
 else{
 let x=hero.x+cos(camYaw)*1.7+sin(camYaw)*1.2,z=hero.z-sin(camYaw)*1.7+cos(camYaw)*1.2
 if(!solid({x,z},1))add(0,{x,z},camYaw)}
 for(let i=0;i<14;i++)spawnAI()
 refresh();requestAnimationFrame(frame)
 $('play').disabled=false;$('play').textContent=saved.x?'Продолжить →':'В город →'
 $('play').onclick=()=>{playing=true;init();$('cover').remove();$('hud').style.display='block';message(current?'С возвращением':'E · Сесть в машину')}
 if('serviceWorker'in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('./sw.js').catch(console.warn)
}
start().catch(e=>{$('play').textContent='Ошибка · '+e.message;console.error(e)})
