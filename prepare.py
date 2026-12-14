import json,pickle,gzip,rasterio,sys,math
from PIL import Image,ImageDraw
import numpy as np
from scipy.ndimage import gaussian_filter,map_coordinates
X,Z=6656,12544
lon,lat=135.018,48.588
def coord(x,z):return lon+x/73900,lat-z/111200
json.dump(dict(type='Polygon',coordinates=[[coord(*p) for p in [(0,0),(X,0),(X,Z),(0,Z),(0,0)]]]),open('bounds.geojson','w'))
def point(a,b):return [round((a-lon)*739000),round((lat-b)*1112000)]
dem=rasterio.open(sys.argv[1])
x,z=coord(*np.meshgrid(np.arange(0,X+1,32),np.arange(0,Z+1,32)))
i,j=(~dem.transform)*(x,z)
h=map_coordinates(gaussian_filter(dem.read(1),2.1),[j-.5,i-.5],order=1)
roads=[]; buildings=[];extra=[]
img=Image.new('RGB',(X//8,Z//8),'#163334');d=ImageDraw.Draw(img)
for t,p in pickle.load(open('/tmp/out','rb')):
 if len(p)<2:continue
 a=[point(*v) for v in p]
 if not any(0<x<X*10 and 0<z<Z*10 for x,z in a):continue
 b=t.get('building');k=t.get('highway');s=t.get('surface','')
 if b and len(a)>3 and a[0]==a[-1] and b not in ('roof','bridge','carport'):
  try: y=float(t.get('height',0)) or float(t.get('building:levels',0))*3
  except:y=0
  buildings.append([b,round(y),a[:-1]])
 elif k and k not in ['construction','proposed','platform','steps'] and t.get('area')!='yes':
  foot=k in ('path','pedestrian','footway','cycleway','bridleway')
  w=2 if foot else 4 if k in ('track','service') else 7 if k in ('unclassified','residential','living_street') else 12
  try:w=max(3,int(t['lanes'])*3.35)
  except:pass
  dirt=s in ('ground','dirt','unpaved','gravel','sand','mud','compacted') or k=='track'
  on=t.get('oneway')
  roads.append([t.get('name',''),round(w,1),2 if foot else int(dirt),int(on in ('1','yes','-1') or t.get('junction')=='roundabout'),a[::-1] if on=='-1' else a])
  if not foot:d.line([(x/80,z/80) for x,z in a],fill='#ffd074' if w>8 else '#769a98',width=2 if w>8 else 1)
 elif t.get('railway') in ('rail','tram') or t.get('natural') in ('water','wood') or t.get('landuse') in ('forest','industrial','residential') or t.get('leisure')=='park':
  extra.append([t.get('railway') or t.get('natural') or t.get('landuse') or 'park',a])
for p,name in [((135.0930588,48.4838966),'ENERGOMASH'),((135.038,48.578),'PORTOVAYA')]:
 x,z=[v/80 for v in point(*p)];d.ellipse((x-8,z-8,x+8,z+8),'#ff6544');d.text((x+10,z),name)
d.text((12,Z//8-24),'© OpenStreetMap contributors • ODbL')
img.save('control.png')
print(len(roads),len(buildings),len(extra),h.min(),h.max())
for name,data in [('city',[roads,(h*10).round().astype(int).tolist()]),('blocks',buildings),('land',extra)]:
 open('public/'+name+'.bin','wb').write(gzip.compress(json.dumps(data,ensure_ascii=False,separators=(',',':')).encode(),6,mtime=0))
