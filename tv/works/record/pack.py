# python pack.py <folder with .exr> <out folder>: light is kept as its square root. left and right: 1.5 is white
import sys,bpy,numpy as np
from PIL import Image
A,O=sys.argv[1],sys.argv[2]
def load(n): m=bpy.data.images.load(f'{A}/{n}.exr'); w,h=m.size; return np.array(m.pixels[:]).reshape(h,w,4)[::-1]
for n,full in (('sky',1.),('left',1.5),('right',1.5)): p=load('base_'+n)[:,:,:3]; Image.fromarray((np.sqrt(np.clip(p/full,0,1))*255+.5).astype('u1')).save(f'{O}/{n}.webp',quality=88,method=6)
q=load('arm_all'); a=np.clip(q[:,:,3:],0,1); c=np.sqrt(np.clip(q[:,:,:3]/np.maximum(a,1e-3),0,1)); Image.fromarray((np.concatenate([c,a],2)*255+.5).astype('u1'),'RGBA').save(f'{O}/arm.webp',quality=90,method=6)
