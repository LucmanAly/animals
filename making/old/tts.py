import sys,os,json,hashlib,subprocess,numpy as np,soundfile as sf
sys.path.insert(0,'src');from lines import W,C
from kokoro_onnx import Kokoro
k=None;os.makedirs('tts/out',exist_ok=True)
def say(t,v='af_heart',sp=.92):
    global k
    h=hashlib.md5((t+v+str(sp)).encode()).hexdigest()[:12];p=f'tts/out/{h}.mp3'
    if not os.path.exists(p):
        if k is None:k=Kokoro('tts/kokoro-v1.0.onnx','tts/voices-v1.0.bin')
        a,r=k.create(t,voice=v,speed=sp,lang='en-us');n=np.abs(a)>.01;i=np.flatnonzero(n);a=a[max(0,i[0]-int(.04*r)):i[-1]+int(.12*r)];a=a/np.abs(a).max()*.86
        sf.write('/tmp/a.wav',a,r);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/a.wav','-ac','1','-ar','24000','-b:a','56k',p],check=True)
    return p
if __name__=='__main__':
    n=0
    for w in W.values():
        for t in [w['hi']]+[a[k_] for a in w['animals'] for k_ in 'nsfbx']+list(w['things'].values()):say(t);n+=1
    for t in C.values():say(t);n+=1
    print(n,'lines',sum(os.path.getsize('tts/out/'+f) for f in os.listdir('tts/out'))//1024,'KB')
