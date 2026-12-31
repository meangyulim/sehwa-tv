# ink.webp: how two inks lie on paper. Red and green: where the first and the second ink did not take; blue: the fibres of the paper. Without a seam
import numpy as np,sys
from PIL import Image
from scipy.ndimage import gaussian_filter as G
n=1024; r=np.random.default_rng(12); N=lambda s:(lambda z:z/z.std())(G(r.standard_normal((n,n)),s,mode='wrap')); S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def speck(): f=.72*N(1.1)+.52*N(3)+.42*N(38); return np.clip(S(1.25,1.95,f)*.85+S(-1,3,N(1.0))*.10,0,1)
paper=.5+.10*N((.8,5))+.08*N((5,.8))+.07*N(1)+.05*N(24)
Image.fromarray((np.clip(np.stack([speck(),speck(),paper],-1),0,1)*255).astype('u1')).save(sys.argv[1],quality=74,method=6)
