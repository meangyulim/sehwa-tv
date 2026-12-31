# grain.webp: red: broad hills and clouds, green: finer ones, blue: the grain of paper. All without a seam
import numpy as np,sys
from PIL import Image
n=512; r=np.random.default_rng(3)
def f(b,lo,hi):
    k=np.fft.fftfreq(n)*n; K=np.hypot(*np.meshgrid(k,k)); K[0,0]=1; a=np.where((K>=lo)&(K<=hi),K**-b,0); z=np.fft.ifft2(np.fft.fft2(r.standard_normal((n,n)))*a).real; u=np.sort(z.ravel()); return np.interp(z,u,np.linspace(0,1,u.size))*.55+.45*(z-z.min())/(z.max()-z.min())
z=np.stack([f(1.6,1,17),f(1.45,3,110),f(.3,20,256)],-1); z[...,2]=np.round(z[...,2]*11)/11; Image.fromarray((z*255).astype('u1')).save(sys.argv[1],lossless=True,quality=100,method=6)      # lossless: the usual way mixes the colours, and the edges of the clouds would fray
