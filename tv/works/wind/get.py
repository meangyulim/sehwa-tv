# the land (heights) and the lights of its towns by night, both cut to the same frame: raw.npz in the folder it is run from
import sys,os,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..'); import numpy as np
from tiles import dem,grid,xy; from PIL import Image
D=os.getcwd()+'/'
z=7; a,b=xy(114.6,43.6,z),xy(139.6,32.2,z); x0,x1,y0,y1=int(a[0]),int(b[0]),int(a[1]),int(b[1]); H=dem(z,x0,x1,y0,y1); print('dem',H.shape,H.min(),H.max())
L=grid(z,x0,x1,y0,y1,'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/{z}/{y}/{x}.png','night',lambda i:np.asarray(i.convert('RGB').resize((256,256))).astype(float)); print('night',L.shape,L.max())
np.savez_compressed(D+'raw.npz',H=H.astype('f4'),L=L.astype('u1'),box=[x0,x1+1,y0,y1+1,z])
