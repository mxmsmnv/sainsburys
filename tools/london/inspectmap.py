import xml.etree.ElementTree as ET,collections
from pyproj import Transformer
t=Transformer.from_crs(4326,27700,always_xy=True)
root=ET.parse('area.osm')
def tags(n):return {v.get('k'):v.get('v') for v in n.findall('tag')}
def point(n):
 x,y=t.transform(float(n.get('lon')),float(n.get('lat')))
 return round(x-526250,1),round(180000-y,1)
nodes={n.get('id'):point(n) for n in root.findall('node')}
if __name__=='__main__':
 for n in root.findall('node'):
  a=tags(n)
  if a.get('railway')=='subway_entrance' or a.get('name') in ['Harrods','Royal Albert Hall','Knightsbridge']:print(point(n),a.get('name'),a.get('ref'))
 print(collections.Counter(tags(w).get('highway') for w in root.findall('way')))
 print(len([w for w in root.findall('way') if tags(w).get('building')]))
