import * as T from 'three'
import {box} from './vehicles.js'
import {height,angle,dist,solid} from './geo.js'
export function human(color){
 let G=new T.Group,skin=0xe6ac80,pants=0x243147,arms=[],legs=[]
 let shirt=box(G,0,1.15,0,.49,.59,.29,color)
 box(G,0,1.606,0,.32,.38,.32,skin)
 box(G,0,1.78,-.017,.35,.15,.37,0x443028)
 box(G,0,1.7,-.17,.35,.18,.07,0x443028)
 for(let s of [-1,1]){
 let arm=new T.Group,leg=new T.Group;arm.position.set(.318*s,1.39,0);leg.position.set(.128*s,.9,0)
 box(arm,0,-.116,0,.17,.29,.26,color);box(arm,0,-.417,.04,.14,.35,.16,skin).rotation.x=-.17
 box(leg,0,-.42,0,.207,.82,.22,pants);box(leg,0,-.825,.045,.217,.14,.33,0x161b23)
 arms.push(arm);legs.push(leg);G.add(arm,leg)}
 let item=new T.Group;arms[0].add(item);box(item,0,-.72,.1,.135,.48,.156,0x30414d);box(item,0,-.96,.1,.09,.13,.09,0xff9834)
 return {G,arms,legs,shirt,item,x:0,z:0,yaw:0,walk:0,v:0}
}
export function animate(p,dt,w=0,aim=false){
 p.walk+=dt*(5+p.v*1.25)
 let cycle=Math.sin(p.walk)*Math.min(p.v*.22,.8)
 p.G.position.set(p.x,height(p.x,p.z)+.05+(p.jump||0)+Math.abs(cycle)*.07,p.z)
 p.G.rotation.set(p.down?-1.49:0,p.yaw,0,'YXZ')
 p.legs[0].rotation.x=cycle;p.legs[1].rotation.x=-cycle
 p.arms[0].rotation.x=p.punch||aim?-1.55:w?-.65:-cycle
 p.arms[1].rotation.x=cycle;p.item.visible=!!w;p.item.scale.y=w===2?1.45:1
}
export function walk(p,dt,danger){
 if(p.down){p.down=Math.max(0,p.down-dt);p.v=0;return}
 let t=p.target,d=dist(p,t)
 if(d<1.6||p.blocked){let a=t.next.filter(n=>n!==p.prev);p.prev=t;p.target=a[Math.random()*a.length|0]||t.next[0]||p.start;p.blocked=false}
 p.yaw=danger?angle(danger,p):angle(p,p.target)
 p.v=danger?5:1.35
 let x=p.x+Math.sin(p.yaw)*p.v*dt,z=p.z+Math.cos(p.yaw)*p.v*dt
 if(solid({x,z})){p.blocked=true;p.v=0}else Object.assign(p,{x,z})
}
