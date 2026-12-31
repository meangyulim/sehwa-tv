# python pack.py <folder with .exr> <out folder>: light is kept as its square root; the glow is a quarter
import sys,bpy,numpy as np
from PIL import Image
A,O=sys.argv[1],sys.argv[2]
for n in ('mon_sky','mon_left','mon_right','tue_sky','tue_left','tue_right','tue_glow','thu_sky','thu_left','thu_right','fri_sky','fri_left','fri_right','sat_sky','sat_left','sat_right'):
    m=bpy.data.images.load(f'{A}/{n}.exr'); w,h=m.size; p=np.array(m.pixels[:]).reshape(h,w,4)[::-1,:,:3]; f=4. if n.endswith('glow') else 1.
    if n.startswith('fri') and not n.endswith('sky'): p=p/(1+np.maximum(p.max(2,keepdims=True)-.8,0)*.6)
    Image.fromarray((np.sqrt(np.clip(p/f,0,1))*255+.5).astype('u1')).save(f'{O}/{n}.webp',quality=84,method=6)
