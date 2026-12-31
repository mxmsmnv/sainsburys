from inspectmap import *
import json, numpy as np, shapely as s
from shapely.geometry import Polygon,LineString,Point
from pathlib import Path
h=np.load('heights.npy')
boundary=Polygon([(182,259),(1091,130),(1488,96),(1655,163),(1670,844),(1250,950),(870,975),(713,1060),(699,1259),(502,1259),(509,1078),(250,1024),(177,668)])
area=boundary.buffer(65)
def coords(g):
 return [[round(x,1),round(y,1)] for x,y in g.coords]
def polygons(g):
 for part in s.get_parts(g):
  if part.geom_type=='Polygon' and part.area>6:yield part.simplify(.38)
B=[];R=[];G=[];T=[];S=[];U=[];fallback=0
for n in root.findall('node'):
 a=tags(n);p=nodes[n.get('id')]
 if not area.contains(Point(p)):continue
 if a.get('natural')=='tree':T.append(p)
 if a.get('railway')=='subway_entrance':U.append([*p,a.get('name')])
 if (a.get('shop') or a.get('amenity') in ['cafe','restaurant','pub','bank']) and a.get('name'):S.append((p,a['name']))
for w in root.findall('way'):
 a=tags(w);name=a.get('name','')
 p=[nodes[v.get('ref')] for v in w.findall('nd')]
 if len(p)<2:continue
 if a.get('highway') and a.get('tunnel','no')=='no' and a.get('indoor')!='yes' and a.get('access') not in ['private','no'] and a.get('area')!='yes':
  kind=a['highway']
  width={'trunk':10,'primary':9,'secondary':8,'tertiary':7,'unclassified':6,'residential':5.6,'service':3.6,'living_street':4.2,'cycleway':2.8,'pedestrian':3.2,'footway':1.65,'steps':1.7,'path':1.6,'bridleway':2.3}.get(kind,3)
  if a.get('oneway')=='yes' and width>5:width*=.72
  for seg in s.get_parts(LineString(p).intersection(area)):
   if seg.length<.4:continue
   R.append([name,width,2 if kind=='cycleway' else 1 if width>3.4 else 0,coords(seg.simplify(.23)),int(a.get('oneway')=='yes')])
 if len(p)<4 or p[0]!=p[-1]:continue
 building=a.get('building') not in [None,'roof','no','construction','canopy'] and a.get('location')!='underground' and not a.get('min_height')
 green=a.get('leisure') in ['park','garden','common','playground'] or a.get('landuse') in ['grass','recreation_ground','forest'] or a.get('natural') in ['wood','water','grassland']
 if not building and not green:continue
 for g in polygons(Polygon(p).buffer(0).intersection(area)):
  outline=coords(g.exterior)[:-1]
  if not building:G.append([name,int(a.get('natural')=='water'),outline]);continue
  l,b,r,t=map(int,g.bounds)
  y,x=np.mgrid[b:t+1,l:r+1]
  v=h[y,x][s.contains_xy(g,x+.5,y+.5)]
  if len(v)>0 and np.percentile(v,75)>2.4:height=np.percentile(v,75)
  else:
   fallback+=1; height=float(a.get('building:levels','3'))*3.5 if a.get('building:levels','3').isdigit() else 10.5
  B.append([name,round(float(height),1),outline])
tree=s.STRtree([Polygon(b[2]) for b in B])
for p,n in S:
 i=tree.nearest(Point(p))
 if not B[i][0] and Polygon(B[i][2]).distance(Point(p))<5:B[i][0]=n
print(len(B),fallback,len(R),len(G),len(T),len(S),U,round(boundary.area))
print([(n,y) for n,y,p in B if n in ['Harrods','Royal Albert Hall','Harvey Nichols']])
Path('../../src/london.json').write_text(json.dumps(dict(bounds=coords(boundary.exterior)[:-1],buildings=B,roads=R,gardens=G,trees=T,tube=U),separators=(',',':'),ensure_ascii=False)+'\n')
d=json.loads(Path('../../src/london.json').read_text())
blocks=s.union_all([Polygon(b[2]).buffer(0) for b in B]).buffer(.32)
lanes=s.union_all([LineString(p).buffer(w/2) for n,w,k,p,o in R if k==1])
s.prepare(blocks)
def longParts(line,l):
 return [coords(a.simplify(.18)) for a in s.get_parts(line) if a.geom_type=='LineString' and a.length>l]
walks=[];drives=[];parking=[]
for n,w,k,p,o in R:
 line=LineString(p).intersection(boundary)
 if line.is_empty or line.geom_type!='LineString':continue
 if k==0:walks+=longParts(line.difference(blocks),12)
 if k!=1:continue
 for side in [-1,1]:
  if w>4:
   edge=line.offset_curve(side*(w/2+1.1))
   walks+=longParts(edge.difference(blocks).difference(lanes),20)
  if w>=5 and n and not(o and side==1):
   route=line.offset_curve(-side*w*.23)
   for q in longParts(route.difference(blocks),28):
    drives.append(q if side==1 else q[::-1])
 if w>=5.4 and w<8 and n and line.length>26:
  for step in range(10,int(line.length)-9,14):
   x,z=line.interpolate(step).coords[0];dx,dz=line.interpolate(step+1).coords[0];ang=np.arctan2(dx-x,dz-z)
   x+=np.cos(ang)*(w/2+1.06);z-=np.sin(ang)*(w/2+1.06)
   if blocks.distance(Point(x,z))>1.45: parking.append([round(x,1),round(z,1),round(float(ang),3)])
print('routes',len(walks),len(drives),len(parking))
for u in U:
 x,z=u[:2]
 if blocks.distance(Point(x,z))<1.45:u[:2]=list(min(((round(x+i,1),round(z+j,1)) for i in range(-12,13) for j in range(-12,13) if blocks.distance(Point(x+i,z+j))>1.5),key=lambda p:(p[0]-x)**2+(p[1]-z)**2))
print(U)
# Sample high vegetation in open parkland
parks=s.union_all([Polygon(p).buffer(0) for n,v,p in G if not v]).difference(blocks.buffer(2)).difference(lanes)
import random
random.seed(124)
for x in range(180,1650,9):
 for z in range(101,1230,9):
  if h[z,x]>5 and parks.contains(Point(x,z)) and random.random()<.72:T.append([x,z])
d.update(trees=T,tube=U,parking=parking,walks=walks,drives=drives)
Path('../../src/london.json').write_text(json.dumps(d,separators=(',',':'),ensure_ascii=False)+'\n')
from shapely.ops import nearest_points
routes=s.STRtree([LineString(p) for n,w,k,p,o in R if k==1])
shops=[]
for name,height,p in B:
 if not name:continue
 poly=Polygon(p)
 walls=[]
 for a,b in zip(p,p[1:]+p[:1]):
  l=LineString([a,b]);pt=l.interpolate(.5,normalized=True)
  if l.length<3:continue
  dx,dz=(b[1]-a[1])/l.length,(a[0]-b[0])/l.length
  if poly.contains(Point(pt.x+dx*.1,pt.y+dz*.1)):dx,dz=-dx,-dz
  q=Point(pt.x+2*dx,pt.y+2*dz)
  if blocks.contains(q):continue
  walls.append((routes.geometries[routes.nearest(q)].distance(q)-min(l.length,24)*.4,round(pt.x,2),round(pt.y,2),round(np.arctan2(dx,dz),4),round(l.length,1)))
 for _,x,z,a,l in sorted(walls)[:(5 if name=='Harrods' else 1)]:
  if name!='Knightsbridge Watches & Jewellers':shops.append([name,x,z,a,l])
d['shops']=shops
Path('../../src/london.json').write_text(json.dumps(d,separators=(',',':'),ensure_ascii=False)+'\n')
print(len(shops),len(T),[q for q in shops if q[0]=='Harrods'])
traffic=s.STRtree([LineString(q) for q in drives])
occupied=[]; bays=[]
for x,z,a in parking:
 axis=LineString([(x+j*np.sin(a),z+j*np.cos(a)) for j in (-1.86,1.86)])
 if axis.distance(traffic.geometries[traffic.nearest(axis)])<2.2 or axis.distance(blocks)<1 or any(axis.distance(q)<2.05 for q in occupied): continue
 occupied.append(axis);bays.append([x,z,a])
d['parking']=bays
print('bays',len(bays))
Path('../../src/london.json').write_text(json.dumps(d,separators=(',',':'),ensure_ascii=False)+'\n')
