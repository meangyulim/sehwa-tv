# python pack.py <folder with .exr> <out folder>: light is kept as its square root. left and right: 1.5 is white
import sys,bpy,numpy as np
from PIL import Image
A,O=sys.argv[1],sys.argv[2]
for n,full in (('sky',1.),('left',1.5),('right',1.5)): m=bpy.data.images.load(f'{A}/{n}.exr'); w,h=m.size; p=np.array(m.pixels[:]).reshape(h,w,4)[::-1,:,:3]; Image.fromarray((np.sqrt(np.clip(p/full,0,1))*255+.5).astype('u1')).save(f'{O}/{n}.webp',quality=88,method=6)
