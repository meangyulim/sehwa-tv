# python pack.py <folder with .png> <out folder>
import sys
from PIL import Image
for n in ('0','1','2','3','0n','1n','2n','3n'): Image.open(f'{sys.argv[1]}/{n}.png').convert('RGB').save(f'{sys.argv[2]}/{n}.webp',quality=86,method=6)
