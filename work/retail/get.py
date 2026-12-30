import json, subprocess, hashlib
from pathlib import Path
Path('pano').mkdir(exist_ok=True)
def get(url,target):
 if not target.exists():
  subprocess.run(['curl','-fsSL','--max-time','22',url,'-o',str(target)+'.tmp'],check=True)
  Path(str(target)+'.tmp').rename(target)
for name in ['urban_street_03','gear_store','decor_shop','comfy_cafe','rectangular_paving','red_brick_03']:
 file=Path('pano',name+'.json')
 get('https://api.polyhaven.com/files/'+name,file)
 files=json.loads(file.read_text())
 item=files['hdri']['2k']['hdr'] if 'hdri' in files else files['Diffuse']['1k']['jpg']
 target=Path('pano',name+'.hdr') if 'hdri' in files else Path('surfaces',name+'.jpg')
 print(target,item['size'],flush=True)
 get(item['url'],target)
 assert hashlib.md5(target.read_bytes()).hexdigest()==item['md5']
