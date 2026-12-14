export const W=6656,H=12544,S=192,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
export const cells=new Map,nodes=new Map,roads=[],pois={},id=(x,z)=>Math.floor(x/S)+100*Math.floor(z/S)
let heights
export function height(x,z){
 x=clamp(x/32,0,W/32-.001);z=clamp(z/32,0,H/32-.001)
 const i=x|0,j=z|0,f=x-i,g=z-j,a=heights[j],b=heights[j+1]
 return ((a[i]*(1-f)+a[i+1]*f)*(1-g)+(b[i]*(1-f)+b[i+1]*f)*g)*.1
}
function index(key,obj,p,pad=0){
 const x=p.map(v=>v.x),z=p.map(v=>v.z)
 for(let i=Math.floor((Math.min(...x)-pad)/S);i<=(Math.max(...x)+pad)/S;i++)
 for(let j=Math.floor((Math.min(...z)-pad)/S);j<=(Math.max(...z)+pad)/S;j++){
 let n=i+j*100;if(!cells.has(n))cells.set(n,{roads:[],houses:[],land:[]});cells.get(n)[key].push(obj)}
}
export function line(p,a,b){
 let x=b.x-a.x,z=b.z-a.z,t=clamp(((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1))
 return Math.hypot(p.x-a.x-x*t,p.z-a.z-z*t)
}
export function inside(p,path){
 let c=false,a=path.at(-1)
 for(let b of path){if((a.z>p.z)!=(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)c=!c;a=b}
 return c
}
export function solid(p,r=.4){
 if(p.x<5||p.z<5||p.x>W-5||p.z>H-5)return true
 return cells.get(id(p.x,p.z))?.houses.some(h=>p.x>h.x0-r&&p.x<h.x1+r&&p.z>h.z0-r&&p.z<h.z1+r&&(inside(p,h.p)||h.p.some((a,i)=>line(p,a,h.p[(i+1)%h.p.length])<r)))
}
export function street(p,named=false){
 let d=Infinity,road
 for(let r of cells.get(id(p.x,p.z))?.roads||[]){
 if(named&&!r.name)continue
 let t=line(p,r.a,r.b)-r.w/2
 if(t<d){d=t;road=r}}
 return {road,d}
}
export function closest(p,filter=()=>true){
 let d=Infinity,b
 for(let a of nodes.values()){let t=(a.x-p.x)**2+(a.z-p.z)**2;if(t<d&&a.next.length&&filter(a)){d=t;b=a}}
 return b
}
export function route(a,b){
 if(!a||!b)return []
 let q=[a],cost=new Map([[a,0]]),prev=new Map
 while(q.length){
 let m=0,v=Infinity
 for(let i=0;i<q.length;i++){let f=cost.get(q[i])+dist(q[i],b);if(f<v){m=i;v=f}}
 let u=q[m];q[m]=q.at(-1);q.pop()
 if(u===b){let path=[];while(u){path.push(u);u=prev.get(u)}return path.reverse()}
 for(let n of u.next){let c=cost.get(u)+dist(n,u);if(c<(cost.get(n)??Infinity)){cost.set(n,c);prev.set(n,u);q.push(n)}}}
 return []
}
export async function load(read){
 let [[rs,h],bs,ls]=await Promise.all(['city','blocks','land'].map(read));heights=h
 const pt=([x,z])=>({x:x/10,z:z/10})
 for(let [name,w,k,one,path] of rs){
 let a
 for(let pair of path){
 let key=pair+'',b=nodes.get(key)||{...pt(pair),next:[],name,w}
 if(b.x<0||b.z<0||b.x>W||b.z>H){a=null;continue}
 if(k!==2){nodes.set(key,b);if(name)b.name=name}
 if(a&&a!==b){let r={a,b,name,w,k,one};index('roads',r,[a,b],20);roads.push(r)
 if(k!==2){a.next.push(b);if(!one)b.next.push(a)}}
 a=b}}
 for(let [type,y,path] of bs){
 let p=path.map(pt),x=p.map(t=>t.x),z=p.map(t=>t.z),x0=Math.min(...x),x1=Math.max(...x),z0=Math.min(...z),z1=Math.max(...z)
 index('houses',{type,y,p,x0,x1,z0,z1,x:(x0+x1)/2,z:(z0+z1)/2},p,4)}
 for(let [type,path] of ls){let p=path.map(pt);index('land',{type,p},p)}
 pois['Энергомаш']=closest({x:5525,z:11560},n=>n.name==='Ленинградская улица')
 pois['Портовая']=closest({x:1460,z:1060},n=>n.name==='Портовая улица')
 pois['Север']=closest({x:2600,z:3900},n=>n.w>=7)
 pois['Центр']=closest({x:3200,z:8500},n=>n.w>=10)
}
