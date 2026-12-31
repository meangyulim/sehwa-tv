# python pack.py <folder with .exr> <out folder>: light is kept as its square root (1 is white; the suns 1.6; the lamps 1.2). mask.webp: how much of the thing itself is there
import sys,bpy,numpy as np
from PIL import Image
A,O=sys.argv[1],sys.argv[2]
def load(n): m=bpy.data.images.load(f'{A}/{n}.exr'); w,h=m.size; return np.array(m.pixels[:]).reshape(h,w,4)[::-1]
u8=lambda p:(np.clip(p,0,1)*255+.5).astype('u1')
for n,full in (('sky',1.),('left',1.6),('right',1.6),('lamp',1.2)): p=load(n); print(n,float(np.percentile(p[...,:3],99.8))); Image.fromarray(u8(np.sqrt(np.clip(p[...,:3]/full,0,1)))).save(f'{O}/{n}.webp',quality=88,method=6)
Image.fromarray(u8(load('sky')[...,3])).save(f'{O}/mask.webp',quality=90,method=6)
