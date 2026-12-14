import {clamp} from './geo.js'
const keys={},touch={},gp={}
export let joystick={x:0,y:0}
export function key(k){return Math.max(keys[k]||0,touch[k]||0,gp[k]||0)}
export function setupInput(action,look){
 function press(group,k,v){if(v&&!group[k])action(k);group[k]=v}
 window.onkeydown=e=>{if(!e.repeat)press(keys,e.code==='Space'?'space':e.key.toLowerCase(),1)}
 window.onkeyup=e=>press(keys,e.code==='Space'?'space':e.key.toLowerCase(),0)
 window.onblur=()=>{for(let obj of [keys,touch,gp])for(let k in obj)obj[k]=0;joystick.x=joystick.y=0}
 for(let b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(touch,b.dataset.k,1)}
 b.onlostpointercapture=()=>press(touch,b.dataset.k,0)}
 let stick=document.getElementById('stick')
 function move(e){let r=stick.getBoundingClientRect(),d=r.width/2
 joystick.x=clamp((e.clientX-r.left-d)/d,-1,1);joystick.y=clamp((r.top+d-e.clientY)/d,-1,1)
 stick.firstChild.style.transform='translate('+joystick.x*d*.64+'px,'+-joystick.y*d*.64+'px)'}
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);move(e)}
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))move(e)}
 stick.onlostpointercapture=()=>{joystick.x=joystick.y=0;stick.firstChild.style.transform=''}
 let v=document.getElementById('view'),last
 v.oncontextmenu=e=>e.preventDefault()
 v.onpointerdown=e=>{last=e;v.setPointerCapture(e.pointerId);if(e.pointerType==='mouse')press(keys,e.button===2?'aim':'f',1)}
 v.onpointermove=e=>{if(last&&last.pointerId===e.pointerId){look((e.clientX-last.clientX)*.006,(e.clientY-last.clientY)*.005);last=e}}
 v.onlostpointercapture=()=>{last=null;keys.aim=keys.f=0}
 return dt=>{
 let pad=navigator.getGamepads?.()[0];if(!pad)return
 let axis=i=>Math.abs(pad.axes[i])>.13?pad.axes[i]:0
 gp.d=Math.max(0,axis(0));gp.a=Math.max(0,-axis(0));gp.w=Math.max(0,-axis(1));gp.s=Math.max(0,axis(1))
 look(axis(2)*dt*3,axis(3)*dt*2)
 ;['space','r','q','e','shift','c','lt','rt','m','escape'].forEach((k,i)=>press(gp,k,pad.buttons[i]?.value||0))
 }}
