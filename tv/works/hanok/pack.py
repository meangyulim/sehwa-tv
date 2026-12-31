# python pack.py <folder with .exr and twigs.json> <out folder>: light is kept as its square root (sky: 1 is white, the suns: 1.6, lamp: .8); mask.webp: red how far a face looks up, green what stands under the open sky, blue what is there at all; twigs.js the thin twigs of the tree in ten-thousandths of the picture's height
import sys,json,random,bpy,numpy as np
from PIL import Image
A,O=sys.argv[1],sys.argv[2]
def load(n): m=bpy.data.images.load(f'{A}/{n}.exr'); w,h=m.size; return np.array(m.pixels[:]).reshape(h,w,4)[::-1]
u8=lambda p:(np.clip(p,0,1)*255+.5).astype('u1')
for n,full in (('sky',1.),('noon',1.6),('left',1.6),('right',1.6),('lamp',.8)): Image.fromarray(u8(np.sqrt(np.clip(load(n)[...,:3]/full,0,1)))).save(f'{O}/{n}.webp',quality=86,method=6)
p=load('up'); a=p[...,3]; Image.fromarray(u8(np.dstack([p[...,0],1-(a-np.minimum(p[...,1],a)),a]))).save(f'{O}/mask.webp',quality=90,method=6)
t=json.load(open(f'{A}/twigs.json')); random.Random(3).shuffle(t); open(f'{O}/twigs.js','w').write('/* from tv/works/hanok: x, y */\nconst TWIGS = ['+','.join(f'{round(q[0]*1e4)},{round(q[1]*1e4)}' for q in t)+'];\n')
s=load('sky'); H,W=s.shape[:2]; print('plaster',s[int(H*.1),int(W*.2),:3],'floor',s[int(H*.9),int(W*.2),:3],'ground',s[int(H*.68),int(W*.5),:3])
