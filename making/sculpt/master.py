# python3 src/master.py [names] : split a character's baked pictures into the standard set (colour, normal, roughness, glow), losslessly, and pack a GLB
import sys,os,glob,subprocess,numpy as np
from PIL import Image
os.makedirs('masters/tmp',exist_ok=True)
for n in sys.argv[1:] or sorted(os.path.basename(f)[:-4] for f in glob.glob('rawst/*.tex')):
    b=np.fromfile(f'rawst/{n}.tex',np.uint8);N=int((len(b)/7)**.5);t=b.reshape(N,N,7);W=lambda a,k:Image.fromarray(a).save(f'masters/tmp/{n}_{k}.webp',lossless=True,quality=90,method=6)
    x=t[:,:,3:5].astype(np.float32)/255*2-1;z=np.sqrt(np.maximum(.04,1-(x**2).sum(2)));l=np.sqrt((x**2).sum(2)+z*z);nm=np.dstack([x[:,:,0]/l,x[:,:,1]/l,z/l]);W(np.uint8(np.round((nm*.5+.5)*255)),'n')
    r=t[:,:,5].astype(np.float32)/255;g=np.clip((r-.985)/.01,0,1);g=g*g*(3-2*g);W(t[:,:,:3].copy(),'c');rr=np.zeros((N,N,3),np.uint8);rr[:,:,1]=np.round(np.clip(r,.05,1)*255);W(rr,'r')
    if (g>.5).mean()>1e-5: W(np.uint8(np.round(t[:,:,:3]*g[:,:,None])),'g')
    elif os.path.exists(f'masters/tmp/{n}_g.webp'): os.remove(f'masters/tmp/{n}_g.webp')
    subprocess.run(['node','src/packMaster.mjs',n],check=True)
