# one character through the studio: python3 src/studio.py name [size=1536] [tris=34000] [skin colour] [fuzz]
import sys,subprocess,struct,time,numpy as np,xatlas
from PIL import Image
n=sys.argv[1];N=int(sys.argv[2]) if len(sys.argv)>2 else 1536;T=sys.argv[3] if len(sys.argv)>3 else '34000';extra=sys.argv[4:6];t0=time.time();S=__import__('os').environ.get('STUDIO','./studio') # people have a studio of their own
if '--keep' not in sys.argv: subprocess.run([S,'mesh',n,__import__('os').environ.get('CELL','.0085'),'rawst'],check=True)
subprocess.run(['node','src/decimate.mjs',n,T],check=True)
b=open(f'rawst/{n}.dec','rb').read();m,ni=struct.unpack('<ii',b[:8]);v=np.frombuffer(b,np.float32,m*14,8).reshape(m,14);ix=np.frombuffer(b,np.int32,ni,8+m*56).reshape(-1,3).astype(np.uint32)
# faces get a bigger share of the picture than boots do
hy=float(__import__('os').environ.get('HEAD','1.15'));P=v[:,:3].copy();k=1+.45*np.clip((P[:,1]-hy)/.12,0,1);P=(P-[0,hy,0])*k[:,None]+[0,hy,0]
a=xatlas.Atlas();a.add_mesh(P.astype(np.float32),ix,v[:,3:6].copy());co=xatlas.ChartOptions();co.max_cost=float(__import__('os').environ.get('COST','16'));co.normal_deviation_weight=.55;co.normal_seam_weight=.4;co.roundness_weight=.02;co.straightness_weight=2.0;co.max_iterations=3;po=xatlas.PackOptions();po.resolution=N;po.padding=5;po.bilinear=True;po.bruteForce=False;a.generate(co,po);vm,idx,uv=a[0];print(n,'charts',a.chart_count,'atlas',a.width,a.height,a.atlas_count,'fill',round(a.utilization,2) if hasattr(a,'utilization') and not callable(a.utilization) else '',round(time.time()-t0),'s',flush=True)
M=len(vm);w=np.zeros((M,16),np.float32);w[:,:6]=v[vm,:6];w[:,6:8]=uv;w[:,8:]=v[vm,6:];open(f'rawst/{n}.uv','wb').write(struct.pack('<ii',M,idx.size)+w.tobytes()+idx.astype(np.uint32).tobytes())
q=w[:,:8];open(f'rawst/{n}.bk','wb').write(struct.pack('<ii',M,idx.size)+q.astype(np.float32).tobytes()+idx.astype(np.int32).tobytes())
subprocess.run([S,'bake',n,f'rawst/{n}.bk',str(N),f'rawst/{n}']+[e for e in extra if e!='--keep'],check=True);t=np.fromfile(f'rawst/{n}.tex',np.uint8).reshape(N,N,7)
Image.fromarray(t[:,:,:3]).save(f'rawst/{n}_c.webp',quality=int(__import__('os').environ.get('COLOUR','82')),method=6);Image.fromarray(t[:,:,3:6]).save(f'rawst/{n}_n.webp',quality=int(__import__('os').environ.get('FINE','84')),method=6)
subprocess.run(['node','src/packStudio.mjs',n],check=True)
if S=='./studio':subprocess.run(['node','src/lighten.mjs','pack',n],check=True);subprocess.run(['node','src/far.mjs',n],check=True)
print(n,'done',round(time.time()-t0),'s',flush=True)
