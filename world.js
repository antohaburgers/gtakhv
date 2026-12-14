import * as T from 'three'
import {S,id,height,cells,street,solid,inside,dist} from './geo.js'
const cube=new T.BoxGeometry,leaf=new T.IcosahedronGeometry(1,0),dummy=new T.Object3D,col=new T.Color
function canvas(size){let c=document.createElement('canvas');c.width=c.height=size;return c.getContext('2d')}
function texture(c){let t=new T.CanvasTexture(c.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function facade(i,night=false){
 let c=canvas(256)
 c.fillStyle=night?'black':['#e2d7bf','#b17d68','#d4d7cf','#8bb7a6','#a5b4bb','#dfbb81'][i];c.fillRect(0,0,256,256)
 if(!night){
 c.fillStyle='#53412e40'
 for(let y=0;y<256;y+=i===3?12:i===1?6:128)c.fillRect(0,y,256,2)
 for(let x=0;x<256;x+=i===4?9:128)c.fillRect(x,0,2,256)
 }
 for(let x of [24,150])for(let y of [26,154]){
 if(!night){
 c.fillStyle='#504b4777';c.fillRect(x-4,y-4,86,87)
 c.fillStyle='#f8f2de';c.fillRect(x,y,76,76)
 c.fillStyle=x===24?'#456079':'#657784';c.fillRect(x+5,y+5,66,66)
 c.fillStyle='#c9d1c9';c.fillRect(x+32,y,4,70);c.fillRect(x,y+21,76,4)
 if(i<3&&x===24){c.fillStyle='#4c575c';c.fillRect(x-18,y+52,109,40);c.fillStyle='#c4c7bd';c.fillRect(x-18,y+56,109,24)}
 }else if(x+y!==178&&x!==y){c.fillStyle='#ffcb73';c.fillRect(x+5,y+6,64,61)}
 }
 let t=texture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
const boards=['ДАЛЬЭНЕРГОМАШ','ПОРТОВАЯ','СТО  •  27','ПРОДУКТЫ','ШИНОМОНТАЖ','АВТОЗАПЧАСТИ'].map((name,i)=>{
 let c=canvas(512);c.canvas.height=104;c.fillStyle=['#155577','#235b54','#af3528','#42773f','#264157','#b45021'][i];c.fillRect(0,0,512,104);c.strokeStyle='white';c.lineWidth=5;c.strokeRect(6,6,500,92);c.fillStyle='white';c.font='bold 54px Arial';c.textAlign='center';c.fillText(name,256,71,474);return new T.MeshBasicMaterial({map:texture(c),side:T.DoubleSide})
})
const light=facade(0,true),walls=Array.from({length:6},(_,i)=>new T.MeshLambertMaterial({map:facade(i),emissiveMap:light,emissive:0xffffff,side:T.DoubleSide})),plain=new T.MeshLambertMaterial(),roof=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),lamp=new T.MeshBasicMaterial()
export const tiles=new Map
function build(scene,i,j){
 let key=i+100*j,data=cells.get(key)||{roads:[],houses:[],land:[]},x=i*S,z=j*S,G=new T.Group,boxes=[],trees=[],lights=[],skin=walls.map(()=>({v:[],uv:[]})),tops=[],rgb=[]
 let seed=Math.abs(key)+71,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function box(x,y,z,w,h,d,c,a=0,arr=boxes,tilt=0){arr.push([x,y,z,w,h,d,c,a,tilt])}
 let c=canvas(1024);c.scale(1024/S,1024/S);c.translate(-x,-z);c.fillStyle='#96ac68';c.fillRect(x,z,S,S)
 function draw(p,color,width){
 c.beginPath();for(let a of p)c.lineTo(a.x,a.z)
 if(width){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()}else{c.fillStyle=color;c.fill()}}
 for(let {type,p} of data.land){
 if(['tram','rail'].includes(type)){draw(p,'#775f50',2.4);draw(p,'#af9f8f',1.5)}
 else draw(p,({water:'#478298',residential:'#afb281',industrial:'#b3aa96'})[type]||'#71974f')}
 let roads=data.roads.slice().sort((a,b)=>b.k-a.k)
 for(let {a,b,w} of roads)draw([a,b],'#c4beb0',w+(w>6?4:1))
 for(let {a,b,w,k} of roads)draw([a,b],['#565b62','#aa8962','#c9bea9'][k],w)
 for(let {a,b,w,k,one} of roads){
 let l=dist(a,b);if(!l)continue
 if(w>=6||k===1){
 c.setLineDash(k?[20,2]:[3,4]);draw([a,b],k?'#91704e':'#dfdcc8',k?1.9:.16);c.setLineDash([])
 if(k)draw([a,b],'#b59d76',1.35)
 }
 let dx=(b.x-a.x)/l,dz=(b.z-a.z)/l
 if(w>8){
 for(let side of [-1,1]){let off=side*(w/2-.25);draw([a,b].map(p=>({x:p.x+dz*off,z:p.z-dx*off})),'#dddac5',.14)}
 for(let side of [-1,1]){
 let off=side*(w/2-.24)
 for(let t=0;t<l;t+=5){
 let len=Math.min(l-t,5),X=a.x+(t+len/2)*dx+dz*off,Z=a.z+(t+len/2)*dz-dx*off
 if(id(X,Z)!==key)continue
 box(X,height(X,Z)+.024,Z,.135,.015,len,0xeee7d3,Math.atan2(dx,dz),boxes,(height(X-dx*len/2,Z-dz*len/2)-height(X+dx*len/2,Z+dz*len/2))/len)
 }}
 for(let t=10;t<l;t+=32){
 let X=a.x+t*dx+dz*(w/2+1),Z=a.z+t*dz-dx*(w/2+1)
 if(id(X,Z)!==key)continue
 let y=height(X,Z)
 if(t+32<l){
 let rise=height(X+32*dx,Z+32*dz)-y
 for(let side of [-.38,.38])box(X+16*dx+side*dz,y+rise/2+6.6,Z+16*dz-side*dx,.046,.054,32.1,0x292d32,Math.atan2(dx,dz),boxes,-rise/32)
 box(X,y+6.57,Z,1.18,.08,.08,0x484644,Math.atan2(dx,dz))}
 if(t===10&&l>37){
 let sign=Math.hypot(X-5547,Z-11576)<147?0:Math.hypot(X-1475,Z-1040)<240?1:2+Math.floor(rand()*4)
 let m=new T.Mesh(new T.PlaneGeometry(4.4,.91),boards[sign])
 m.position.set(X+dz*2.35,y+3.45,Z-dx*2.35);m.rotation.y=Math.atan2(dx,dz)+Math.PI-.30;G.add(m)
 box(X+dz*2.35,y+1.6,Z-dx*2.35,.105,3.2,.105,0x636b72)}
 box(X,y+4,Z,.15,8,.15,0x555962);box(X-dz,y+8,Z+dx,2.2,.12,.13,0x454954,Math.atan2(dx,dz));box(X-2*dz,y+7.9,Z+2*dx,.85,.16,.34,0xffdc90,0,lights)
 }}
 }
 for(let n=0;n<120;n++){
 let X=x+rand()*S,Z=z+rand()*S
 if(street({x:X,z:Z}).d>0)continue
 let w=rand()*2.2;c.fillStyle='#19202d30';c.fillRect(X,Z,w,.6+w*.35)
 draw([{x:X,z:Z},{x:X+.5,z:Z+.1},{x:X+.8,z:Z-.1},{x:X+1,z:Z+.14}],'#20222c77',.065)}
 for(let n=0;n<6500;n++){c.fillStyle=n%2?'#ffffff10':'#16110013';c.fillRect(x+rand()*S,z+rand()*S,.1+rand()*.65,.3)}
 let ground=new T.PlaneGeometry(S,S,32,32);ground.rotateX(-Math.PI/2);ground.translate(x+S/2,0,z+S/2)
 let pos=ground.attributes.position
 for(let t=0;t<pos.count;t++)pos.setY(t,height(pos.getX(t),pos.getZ(t)))
 ground.computeVertexNormals()
 let mat=new T.MeshLambertMaterial({map:texture(c)})
 G.add(new T.Mesh(ground,mat))
 function top(a,b,d,color){tops.push(...a,...b,...d);col.set(color);for(let n=0;n<3;n++)rgb.push(col.r,col.g,col.b)}
 for(let h of data.houses){
 let {p,type,x:X,z:Z}=h;if(id(X,Z)!==key)continue
 let size=Math.max(h.x1-h.x0,h.z1-h.z0),small=size<23&&h.y<9,ind=/industrial|garage|warehouse|shed/.test(type)
 let floors=Math.max(1,Math.round(h.y/3)||(ind?2:small?1:type==='apartments'?5:3))
 let y=Math.max(...p.map(a=>height(a.x,a.z)))+.35,up=y+(h.y||floors*3),skinId=ind?4:small?[3,5,1][rand()*3|0]:rand()*3|0
 let color=small?[0x934b39,0x40655a,0x677988][rand()*3|0]:0x666569
 draw(p.map(a=>({x:a.x-1.6,z:a.z+2.5})),'#20253542')
 let {v,uv}=skin[skinId]
 for(let n=0;n<p.length;n++){
 let a=p[n],b=p[(n+1)%p.length],u=Math.max(.5,Math.round(dist(a,b)/3)/2),f=(up-y+5)/6
 let A=[a.x,up,a.z],B=[b.x,up,b.z],C=[a.x,y-5,a.z],D=[b.x,y-5,b.z]
 v.push(...A,...C,...B,...B,...C,...D);uv.push(0,1,0,1-f,u,1,u,1,0,1-f,u,1-f)
 if(small&&!ind)top(A,B,[X,up+2,Z],color)
 }
 if(!small||ind)for(let tri of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(a.x,a.z)),[]))top(...tri.map(n=>[p[n].x,up,p[n].z]),color)
 let a=p[0],b=p[1],A=Math.atan2(a.z-b.z,b.x-a.x)
 if(dist(a,b)>2){
 let m=(a.x+b.x)/2,o=(a.z+b.z)/2
 box(m,height(m,o)+1.15,o,1.45,2.4,.28,0x424443,A);box(m,height(m,o)+2.4,o,2,.14,1.3,0x605349,A)}
 if(small&&!ind){
 box(X+1,up+1.6,Z, .55,2.2,.6,0x834f3a)
 let L=Math.min(14,size+3),F=h.z1+2
 for(let t=-L/2;t<L/2;t+=.55)if(Math.abs(t)>1.3&&street({x:X+t,z:F}).d>1)box(X+t,height(X+t,F)+.7,F,.52,1.45,.12,0x896544)
 }}
 for(let n=0;n<175;n++){
 let X=x+rand()*S,Z=z+rand()*S,p={x:X,z:Z},y=height(X,Z),d=street(p).d
 if(d<3||solid(p,2)||data.land.some(l=>l.type==='water'&&inside(p,l.p)))continue
 let h=3+rand()*6,r=h*.32
 if(n%3===0){
 for(let f=-2;f<=2;f++)box(X+f*.81,y+.54,Z,.8,.55+rand()*.45,.67,0x587935,rand(),trees)
 }
 
 box(X,y+h*.32,Z,.32,h*.67,.32,0x685239)
 c.fillStyle='#14241e60';c.beginPath();c.ellipse(X-1,y*0+Z+1,r*1.35,r,0,0,7);c.fill()
 box(X,y+h*.78,Z,r,h*.47,r,[0x568139,0x416d40,0x81a441,0x69932c][n%4],rand()*5,trees)
 box(X+1,y+h*.64,Z-1,r*.84,h*.33,r*.9,0x66933b,0,trees)}
 for(let n=0;n<200;n++){
 let X=x+rand()*S,Z=z+rand()*S
 if(street({x:X,z:Z}).d<1.6||solid({x:X,z:Z}))continue
 let y=height(X,Z)
 for(let f=-2;f<=2;f++)box(X+f*.22,y+.18,Z+rand()*.5,.13,.16+rand()*.34,.12,0x809047,rand()*3,trees)}
 function batch(arr,geo,material){
 if(!arr.length)return
 let m=new T.InstancedMesh(geo,material,arr.length)
 arr.forEach(([x,y,z,w,h,d,c,a,tilt],n)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(tilt,a,0,'YXZ');dummy.updateMatrix();m.setMatrixAt(n,dummy.matrix);m.setColorAt(n,col.set(c))})
 G.add(m)}
 batch(boxes,cube,plain);batch(trees,leaf,plain);batch(lights,cube,lamp)
 function mesh(v,m,k,values,count){if(!v.length)return;let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute(k,new T.Float32BufferAttribute(values,count));g.computeVertexNormals();G.add(new T.Mesh(g,m))}
 skin.forEach(({v,uv},n)=>mesh(v,walls[n],'uv',uv,2));mesh(tops,roof,'color',rgb,3)
 scene.add(G);tiles.set(key,{i,j,mat,remove(){scene.remove(G);for(let m of G.children)m.isInstancedMesh?m.dispose():m.geometry.dispose();mat.map.dispose();mat.dispose()}})
}
export function stream(scene,p,q,day,wet){
 let a=Math.floor(p.x/S),b=Math.floor(p.z/S),range=q===2?2:1,queue=[]
 for(let [k,t] of tiles){
 if(Math.max(Math.abs(t.i-a),Math.abs(t.j-b))>range){t.remove();tiles.delete(k)}
 else t.mat.color.setScalar(wet?.72:1)}
 walls.forEach(m=>m.emissiveIntensity=1-day);lamp.color.setScalar(1.7-day)
 for(let i=a-range;i<=a+range;i++)for(let j=b-range;j<=b+range;j++)if(!tiles.has(i+100*j))queue.push([i,j])
 queue.sort(([i,j],[k,l])=>Math.hypot(i+.5-p.x/S,j+.5-p.z/S)-Math.hypot(k+.5-p.x/S,l+.5-p.z/S))
 if(queue.length)build(scene,...queue[0])
}
