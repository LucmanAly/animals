import sys,glob,os,subprocess,numpy as np,matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fs=sys.argv[2:];n=len(fs);c=5;r=-(-n//c);fig,ax=plt.subplots(r,c,figsize=(20,2.6*r));ax=np.array(ax).reshape(-1)
for a,f in zip(ax,fs):
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','22050','-f','f32le','-t','14','-'],capture_output=True).stdout,np.float32);a.specgram(x+1e-9,NFFT=512,Fs=22050,noverlap=256,vmin=-120,vmax=-30);a.set_ylim(0,7000);a.set_title(f"{os.path.basename(f)[:28]} {len(x)/22050:.1f}s pk{abs(x).max():.2f}",fontsize=9);a.tick_params(labelsize=6)
plt.tight_layout();plt.savefig(sys.argv[1],dpi=60)
