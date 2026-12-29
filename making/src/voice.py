# The voice of all spoken lines. One place for how a word is said.
#   cd making && python3 src/voice.py learn            writes the sounds of new lines into said.json (needs misaki, see G2P below). READ THEM: is "live" lˈɪv, is nothing spelled as letters?
#                python3 src/voice.py again [PACK..]   says all lines (or those of the packs) again and puts them into ../sound/PACK.json; recordings and all else in the pack stay as they are
#                    faster: start four with different packs side by side, with CORES=1 before each
#                python3 src/voice.py show WORD        the lines with that word, and how they are said
# Never give plain text to Kokoro: its own reader (espeak) spells Brrr, Mmm and Shhh as letters, says "lives" like in "nine lives" and uses other signs than those the voice was trained with.
# Is a word wrong? Put it into SAY below (for all lines) or change it in said.json (for one line), then run "again". Signs: A as in day, I my, O go, W now, Y boy, T the soft t in water, ˈ before the loud vowel.
# {sh:.7} and {s:.8} are a long "shhh" and "sss", that many seconds, made from the voice's own hiss: Kokoro cannot hold a sound without a vowel.
import json,re,os,sys,hashlib,base64,subprocess
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE);SAID=os.path.join(ROOT,'said.json')
SAY=[('Brrr','bɹˈɜɹ'),('Shhh','{sh:.8}'),('Shh','{sh:.7}'),('Hisssss','hˈɪs{s:.8}'),('Rooaar','ɹˈɔːɹ'),('baa','bˈæː'),('meh','mˈɛː'),('T. rex','tˌi ɹˈɛks'),('catch','kˈæʧ'),('palm','pˈɑm'),('Parasaurolophus','pˌæɹəsɔɹˈɑləfəs')]
G2P=os.path.join(ROOT,'tts/g2p/bin/python') # python3.12 -m venv tts/g2p && tts/g2p/bin/pip install "misaki[en]" and the model en_core_web_sm 3.8 from github.com/explosion/spacy-models; if "torch.jit" fails: pip uninstall spacy-curated-transformers curated-transformers
said=json.load(open(SAID)) if os.path.exists(SAID) else {}
K=None
def lines(): # pack -> (smaller voice, speed, loudest, {name: text})
    sys.path[:0]=[HERE,ROOT+'/old'];from lines import W,C;import bed,plays,lost,island_sound,guide
    L={}
    for w,d in W.items():
        if w!='sea':L[w]=('56k',.92,.86,{w+'_hi':d['hi'],**{a['id']+'_'+k:a[k] for a in d['animals'] for k in 'nsfbx'},**{f't_{w}_{k}':t for k,t in d['things'].items()}})
    L['common']=('56k',.92,.86,C)
    for w in W: # animals that came later: worlds/farm.json and so on
        f=f'{ROOT}/worlds/{w}.json'
        if w!='sea' and os.path.exists(f):s=json.load(open(f));L[w][3].update({a['id']+'_'+k:a[k] for a in s.get('animals',[]) for k in 'nsfbx'});L[w][3].update({f't_{w}_{k}':t[1] for k,t in s.get('things',{}).items()})
    for w in('air','sea','desert','beach','dino','town'):
        s=json.load(open(f'{ROOT}/worlds/{w}.json'));L[w]=(s.get('voice','56k'),.92,.86,{w+'_hi':s['hi'],**{a['id']+'_'+k:a[k] for a in s['animals'] for k in 'nsfbx'},**{f't_{w}_{k}':t[1] for k,t in s['things'].items()},**s.get('extra',{})})
    L.update({p:('40k',.86,.70,t) for p,t in bed.LINES.items()});L.update({'play-'+p:('32k',.92,.86,t) for p,t in plays.G.items()});L.update({p:('40k',.92,.86,t) for p,t in lost.LINES.items()});L['island']=('56k',.92,.86,island_sound.LINES);L['wild']=('32k',.92,.86,guide.LINES);return L
def hiss(like,sec,rate): # noise with the colour of a hiss that the voice has made
    import numpy as np
    n=len(like);S=np.abs(np.fft.rfft(like*np.hanning(n)));S=np.convolve(S,np.ones(9)/9,'same');m=int(sec*rate);z=np.fft.rfft(np.random.default_rng(3).standard_normal(m));z*=np.interp(np.fft.rfftfreq(m,1/rate),np.fft.rfftfreq(n,1/rate),S);x=np.fft.irfft(z,m);return x*np.sqrt((like**2).mean())/np.sqrt((x**2).mean())
def noisy(x,rate): # the longest hiss in x: start and end
    import numpy as np
    n=rate//100;L=[];q=np.fft.rfftfreq(2*n,1/rate)
    for i in range(0,len(x)-2*n,n):f=x[i:i+2*n];S=np.abs(np.fft.rfft(f*np.hanning(2*n)))**2;L.append((S*q).sum()/(S.sum()+1e-12)>2500 and (f**2).mean()>1e-5)
    b=(0,0);i=0
    while i<len(L):
        j=i
        while j<len(L) and L[j]:j+=1
        if j-i>b[1]-b[0]:b=(i,j)
        i=j+1
    return b[0]*n,b[1]*n
def sound(ph,speed): # signs -> sound
    global K;import numpy as np
    if K is None:
        from kokoro_onnx import Kokoro;import onnxruntime as ort;o=ort.SessionOptions();o.intra_op_num_threads=int(os.environ.get('CORES',0));K=Kokoro.from_session(ort.InferenceSession(ROOT+'/tts/kokoro-v1.0.onnx',o,providers=['CPUExecutionProvider']),ROOT+'/tts/voices-v1.0.bin')
    R=24000;cut=lambda x,a=.04,b=.12:(lambda i:x[max(0,i[0]-int(a*R)):i[-1]+int(b*R)])(np.flatnonzero(abs(x)>.01));make=lambda p:cut(K.create(p,voice='af_heart',speed=speed,lang='en-us',is_phonemes=True)[0]).astype(float);out=[]
    for p in re.split(r'(\{\w+:[\d.]+\})',ph):
        m=re.match(r'\{(\w+):([\d.]+)\}',p)
        if m:
            sec=float(m[2]);x=make('wˈɑʃ.' if m[1]=='sh' else 'hˈɪs.');a,b=noisy(x,R);h=hiss(x[a:b],sec,R);t=np.arange(len(h))/R
            if m[1]=='sh':out+=[h*np.minimum(1,t/.09)*np.minimum(1,(sec-t)/.28)*1.25,np.zeros(int(.22*R))]
            else: # goes on where the word before ends in s
                y=out.pop();a,b=noisy(y[-int(.5*R):],R);a+=max(0,len(y)-int(.5*R));k=int(.03*R);h*=np.minimum(1,(sec-t)/.35);g=np.sqrt((y[a:a+3*k]**2).mean())/np.sqrt((h[:3*k]**2).mean());h*=np.interp(t,[0,.12],[g,max(g,.45*np.sqrt((y**2).mean())/np.sqrt((h[:3*k]**2).mean()))]);f=np.linspace(0,1,k);y=y[:a+2*k];y[-k:]=y[-k:]*(1-f)+h[:k]*f;out+=[np.concatenate([y,h[k:]])]
        elif re.search(r'\w',p):
            if out:out.append(np.zeros(int(.1*R)))
            out.append(make(p.lstrip('.,!?… ').strip()))
            if '{sh' in ph:out.append(np.zeros(int(.12*R)))
    return cut(np.concatenate(out)),R
def say(t,speed=.92,kb='56k',loud=.86): # -> the mp3 of a line, as text for a pack
    if t not in said:sys.exit(f'Not in said.json: {t}\nRun: python3 src/voice.py learn')
    os.makedirs(ROOT+'/tts/out',exist_ok=True);p=ROOT+'/tts/out/'+hashlib.md5(f'{said[t]}|{speed}|{kb}|{loud}'.encode()).hexdigest()[:12]+'.mp3'
    if not os.path.exists(p):
        import soundfile as sf
        x,r=sound(said[t],speed);w=f'{p}.{os.getpid()}.wav';sf.write(w,x/abs(x).max()*loud,r);subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-ar','24000','-b:a',kb,p],check=True);os.remove(w)
    return base64.b64encode(open(p,'rb').read()).decode()
READ='''
import sys,json
from misaki import en,espeak
g=en.G2P(trf=False,british=False,fallback=espeak.EspeakFallback(british=False));T=json.load(sys.stdin);print(json.dumps({t:g(q)[0].strip() for t,q in T}))'''
def learn():
    new=sorted({t for *_,D in lines().values() for t in D.values()}-set(said))
    mark={f'[Zq{chr(97+i)}](/{p.replace("{","").replace("}","").replace(":","_")}/)':p for i,(_,p) in enumerate(SAY)};ask=[]
    for t in new:
        q=t
        for (w,_),m in zip(SAY,mark):q=re.sub(r'\b'+re.escape(w)+r'(?!\w)',m,q)
        ask.append((t,q))
    r=json.loads(subprocess.run([G2P,'-c',READ],input=json.dumps(ask),capture_output=True,text=True,check=True).stdout)
    for t,x in r.items():
        for m,p in mark.items():x=x.replace(m.split('/')[1],p)
        said[t]=x;print(t,'|',x)
    keep={t for *_,D in lines().values() for t in D.values()};json.dump({t:said[t] for t in sorted(said) if t in keep},open(SAID,'w'),indent=0,ensure_ascii=False);print(len(new),'new lines')
if __name__=='__main__':
    c=sys.argv[1] if len(sys.argv)>1 else '';os.chdir(ROOT)
    if c=='learn':learn()
    elif c=='show':[print(t,'|',x) for t,x in said.items() if sys.argv[2].lower() in t.lower()]
    elif c=='again':
        for p,(kb,sp,loud,D) in lines().items():
            if len(sys.argv)>2 and p not in sys.argv[2:]:continue
            f=f'../sound/{p}.json';o=open(f).read();P=json.loads(o);a=len(o);P.update({k:say(t,sp,kb,loud) for k,t in D.items()});json.dump(P,open(f,'w'),separators=(',\n',':'));print(p,len(D),'lines',a>>10,'->',os.path.getsize(f)>>10,'KB',flush=True)
    elif c=='add': # only the lines a pack does not have yet
        for p,(kb,sp,loud,D) in lines().items():
            f=f'../sound/{p}.json';P=json.load(open(f));N={k:t for k,t in D.items() if k not in P}
            if N:P.update({k:say(t,sp,kb,loud) for k,t in N.items()});json.dump(P,open(f,'w'),separators=(',\n',':'));print(p,'+',len(N),'lines',os.path.getsize(f)>>10,'KB',flush=True)
    else:print(open(__file__).read().split('import json')[0])
