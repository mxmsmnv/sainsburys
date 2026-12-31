from pathlib import Path
import numpy as np,zipfile,io,tifffile
def raster(name):
 with zipfile.ZipFile(name) as z:
  return tifffile.imread(io.BytesIO(z.read(next(f for f in z.namelist() if f.endswith('.tif')))))[:1450,1250:3150].copy()
d=raster('lidar_composite_last_return_dsm.zip')-raster('lidar_composite_dtm.zip')
print(d.shape,np.percentile(d,[1,50,75,99,100]))
np.save('heights',d)
