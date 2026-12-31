"""Run after bake.py. Restore named street passages lost to building footprints.

Footprint cuts affect collision on the ground. The 'passages' layer preserves
the actual upper floors over these short pedestrian links. Coverage uses the
same local metre projection and source ways as bake.py. The 2.4 m width and
the vertical clearance used by the game approximate walking space.
"""
from pathlib import Path
import json
from inspectmap import root, tags, nodes
from shapely.geometry import Point, Polygon, LineString
from shapely import get_parts, union_all, set_precision

path = Path(__file__).resolve().parents[2]/'src/london.json'
source = path.read_text()
data = json.loads(source)
if data.get('passages'):
    raise SystemExit('Already patched; regenerate with bake.py before rerunning')
bounds = Polygon(data['bounds'])
links = []
for way in root.findall('way'):
    values = tags(way)
    if not values.get('name') or not values.get('highway') or values.get('tunnel') != 'building_passage':
        continue
    if values.get('access') in ('no', 'private') or values.get('indoor') == 'yes':
        continue
    pts = [nodes[item.get('ref')] for item in way.findall('nd')]
    if not bounds.covers(LineString(pts)):
        continue
    links.append([values['name'],2.4,0,pts,0])

# Adjacent mapped sections occasionally terminate just inside a facade.
# Include the service road centreline in the clearance calculation there too.
# Serpentine Walk additionally uses covered=yes, layer=-1 under One Hyde Park.
treatment = {row[0] for row in links} | {'Observatory Road'}
lines = [LineString(row[3]) for row in links]
lines.extend(LineString(pts) for name,_,kind,pts,_ in data['roads']
             if name in treatment and (kind==1 or name=='Sherfield Walkway'))
lines.extend(LineString(row[3]) for row in data['roads'] if row[0]=='Serpentine Walk')
corridor = set_precision(union_all([line.buffer(1.2,quad_segs=2,join_style='mitre') for line in lines]),.1)
changed,buildings,caps = [],[],[]
def coords(geom):
    return [[round(x,1),round(z,1)] for x,z in list(geom.exterior.coords)[:-1]]
def pieces(shape):
    for geom in get_parts(shape):
        if geom.geom_type!='Polygon' or geom.area<.01:
            continue
        assert not geom.interiors, geom
        yield coords(geom)
for i,(name,height,pts) in enumerate(data['buildings']):
    footprint = Polygon(pts).buffer(0)
    if not footprint.intersects(corridor):
        buildings.append([name,height,pts])
        continue
    poly = set_precision(footprint,.1)
    affected = list(pieces(poly.intersection(corridor)))
    if not affected:
        buildings.append([name,height,pts])
        continue
    remainder = list(pieces(poly.difference(corridor)))
    changed.append((i,name,len(remainder)))
    buildings.extend([name,height,p] for p in remainder)
    caps.extend([height,p] for p in affected)
data['buildings']=buildings
data['passages']=caps
data['roads'].extend(links)
print('Changes',changed)
print('Named links',len(links),'cap polygons',len(caps),'new footprint count',len(buildings))
if path.read_text()!=source:raise SystemExit('Input changed')
import sys
if '--write' in sys.argv:
    path.write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False)+'\n')
