import sys,os,json,base64,subprocess,glob,numpy as np;sys.path.insert(0,'src')
from scipy.signal import butter,sosfilt,fftconvolve;from lines import W,C;from tts import say
R=32000
def rd(f,a=0,d=None):
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',str(a)]+(['-t',str(d)] if d else [])+['-i',f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy();return x
bp=lambda x,lo,hi:sosfilt(butter(3,[lo,min(hi,R/2-100)],'band',fs=R,output='sos'),x)
def fade(x,a=.02,b=.12):x=x.copy();n=int(a*R);m=int(b*R);x[:n]*=np.linspace(0,1,n)**2;x[-m:]*=np.linspace(1,0,m)**2;return x
def nm(x,p=.8,rms=.17):x=x-x.mean();r=np.sqrt((x**2).mean())+1e-9;g=min(rms/r,3*p/abs(x).max());x=x*g;return np.tanh(x/p)*p if abs(x).max()>p else x
def pitch(x,k):i=np.arange(0,len(x)-1,k);return np.interp(i,np.arange(len(x)),x).astype(np.float32)
def room(x,s=.5,w=.18):n=int(s*R);h=np.random.default_rng(1).standard_normal(n)*np.exp(-np.arange(n)/R*7/s);h/=np.sqrt((h**2).sum());y=np.concatenate([x,np.zeros(n)]);return y+w*fftconvolve(y,h)[:len(y)]
def mp3(x,br='64k',pad=False):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-b:a',br,'/tmp/o.mp3'],input=np.asarray(x,np.float32).tobytes(),check=True);return base64.b64encode(open('/tmp/o.mp3','rb').read()).decode()
def loop(x,c=1.0):n=int(c*R);y=x[:-n].copy();t=np.linspace(0,1,n);y[:n]=y[:n]*np.sqrt(t)+x[-n:]*np.sqrt(1-t);return y
def cat(xs,c=.6):
    y=xs[0];n=int(c*R)
    for x in xs[1:]:t=np.linspace(0,1,n);y=np.concatenate([y[:-n],y[-n:]*np.sqrt(1-t)+x[:n]*np.sqrt(t),x[n:]])
    return y
T=lambda d:np.arange(int(d*R))/R;rng=np.random.default_rng(3)
def hippo():
    out=[]
    for d,f,g in[(.95,92,.12),(.34,118,.10),(.34,112,.10),(.32,106,.10),(.42,96,.3)]:
        t=T(d);f0=f*(1-.22*t/d)+4*np.sin(2*np.pi*7*t);ph=2*np.pi*np.cumsum(f0)/R;s=sum(np.sin(k*ph+k)/k**.75 for k in range(1,26))*(1+.35*np.sin(ph/2));s=1.1*bp(s,180,420)+.9*bp(s,60,160)+.55*bp(s,700,1150)+.15*bp(rng.standard_normal(len(t)),200,900);e=np.minimum(1,t/.05)*np.minimum(1,(d-t)/.12);out+= [np.tanh(s*e*1.1),np.zeros(int(g*R))]
    return room(np.concatenate(out),.5,.12)
def tractor():
    t=T(8.6);r=1-np.exp(-t*1.2);f=9+4.5*r;ph=np.cumsum(f)/R;k=ph%1;s=np.exp(-k*9)*np.sin(2*np.pi*62*k/f*1.0)*1.2+.35*bp(rng.standard_normal(len(t)),120,900)*np.exp(-k*6)+.12*np.sin(2*np.pi*np.cumsum(f*9)/R);return fade(s,.3,1.2)
hn=max((nm(rd(f)),f) for f in ['clips/hen_3-164216-A-6.wav'])[0] if False else rd('clips/hen_3-164216-A-6.wav')
hn=hn[:int(2.6*R)]
A={'cow':fade(rd('com/cow.ogg',.75,2.0),.15,.2),'horse':fade(rd('com/horse.ogg')),'sheep':fade(rd('com/sheep.ogg',.55,1.15)),'goat':fade(pitch(rd('com/baby/Bleat.ogg'),.80)),'hen':fade(hn),'rooster':fade(rd('com/rooster.ogg',2.5,1.8),.02,.3),'gallop':fade(rd('com/gallop.ogg',4.5,7.5),.6,1.8)*.8,
 'cow_kid':fade(rd('com/baby/Moo.ogg')),'horse_kid':fade(rd('com/baby/Whinny.ogg')),'sheep_kid':fade(rd('com/baby/Baa.ogg')),'goat_kid':fade(pitch(rd('com/baby/Bleat.ogg'),1.12)),'hen_kid':fade(np.concatenate([rd('com/baby/Peeps.ogg')]*2)),'tractor':tractor()}
cr=lambda n,a=0,d=None:rd(glob.glob(f'clips/*{n}*')[0],a,d)
def amb(xs,g=.055,lo=250):return loop(cat([bp(nm(x,.9,g*1.6),lo,9000) for x in xs]),1.2)*1.0
A['amb_farm']=amb([cr('1-54918-A-14'),cr('1-54918-B-14'),cr('2-108761-A-14')]);night=amb([cr('1-57316-A-13'),cr('1-57318-A-13')],.045,600)
A2={'lion':fade(room(rd('com/lion.ogg',.25,2.3),.6,.15),.03,.4),'elephant':fade(rd('com/elephant.mp3',3.5,2.9),.03,.3),'giraffe':fade(bp(rd('com/giraffe.oga',2.4,5.6),70,3000),.3,.8),'zebra':fade(bp(rd('com/zebra.ogg',.05),300,9000)),'hippo':hippo()}
x=[bp(nm(cr('2-108760-A-14'),.9,.05),300,9000),bp(nm(cr('2-108760-B-14'),.9,.05),300,9000)];c=bp(nm(cr('1-9841-A-13'),.9,.03),1500,9000);x=cat(x);x[:len(c)]+=c[:len(x)][:len(c)];A2['amb_savanna']=loop(x,1.2)
fx=json.load(open('sea/seafx.json'));sm=json.load(open('fx/small.json'));b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
A3={'whale':fade(room(rd('com/whale2.mp3',5.9,5.4),1.2,.3),.2,1.0),'dolphin':fade(np.concatenate([rd('com/dolphin_cry_0.ogg'),rd('com/dolphin_clicks_0.ogg')]))}
raw3={'octopus':fx['bubbles0'],'shark':fx['bubbles2'],'turtle':fx['bubbles1'],'chestopen':fx['chest'],'ink':fx['ink'],'pearl':fx['pearl'],'motor':fx['motor'],'plop':fx['plop'],'splash':fx['splash'],'amb_sea':b('fx/tune_sea.mp3'),'dive':fx['dive']}
os.makedirs('app/sound',exist_ok=True);DB={}
from scipy.signal import resample_poly
def pack(w,snds,raw={}):
    P={}
    for k,x in snds.items():P[k]=mp3(x if k.startswith(('amb','sloth')) else nm(x,.85,.19 if k!='gallop' else .15),'56k')
    P.update(raw);d=W[w];P[w+'_hi']=b(say(d['hi']))
    for a in d['animals']:
        for q in 'nsfbx':P[a['id']+'_'+q]=b(say(a[q]))
    for k,t in d['things'].items():P[f't_{w}_{k}']=b(say(t))
    open(f'app/sound/{w}.json','w').write('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v) for k,v in P.items())+'\n}');print(w,len(P),os.path.getsize(f'app/sound/{w}.json')>>10,'KB')
pack('farm',A,{'splash':fx['splash']});pack('savanna',A2,{'splash':fx['splash']});pack('sea',A3,raw3)
Q=lambda f,a=0,d=None:rd('com2/'+f,a,d)
gap=lambda t:np.zeros(int(t*R),np.float32)
fx1=np.concatenate([fade(bp(Q('fox1.mp3',t,.75),400,9000),.02,.15) for t in(5.6,8.45,10.85)])
def clean(x,k=1.6,floor=.08):
    from scipy.signal import stft,istft
    f,t,Z=stft(x,R,nperseg=1024);m=abs(Z);n=np.quantile(m,.35,axis=1,keepdims=True);g=np.clip((m-k*n)/(m+1e-9),floor,1);from scipy.ndimage import uniform_filter;return istft(Z*uniform_filter(g,(3,3)),R)[1][:len(x)].astype(np.float32)
A4={'bear':fade(bp(clean(Q('griz.mp3',8.9,5.2)),70,9000),.15,.5),'bear_kid':fade(bp(Q('cubs.mp3',.35,1.9),200,9000),.05,.25),'penguin':np.concatenate([fade(Q('penguin1.ogg')),gap(.12),fade(Q('penguin2.ogg')),gap(.12),fade(Q('penguin1.ogg'))]),'seal':fade(bp(Q('n_Pagr-call-NPI-Van-Parijs-02-harp-seal-clip.mp3',.8,4.9),250,9000),.05,.3),'walrus':fade(Q('n_Odro-Multisound-DFO-Sjare-04-walrus-clip.mp3',.3,6.6),.05,.3),'fox':fx1}
A4['penguin_kid']=np.concatenate([fade(pitch(Q('penguin2.ogg'),1.9)),gap(.1),fade(pitch(Q('penguin1.ogg'),2.0))]);w=Q('wind.mp3',0,14);A4['amb_ice']=loop(nm(w,.9,.075),2.0)
t=T(10.5);y=np.zeros(len(t));nt=[523.25,587.33,783.99,880,1046.5];r2=np.random.default_rng(5)
for k in range(13):
    f=nt[r2.integers(5)]*(1 if k%3 else .5);a=.6+k*.68;m=t>a;u=t[m]-a;y[m]+=np.sin(2*np.pi*f*u)*np.exp(-u*1.5)*np.minimum(1,u/.02)*.5+.25*np.sin(4*np.pi*f*u)*np.exp(-u*2.6)
pad=sum(np.sin(2*np.pi*f*t+p)*(.5+.5*np.sin(2*np.pi*t/5.25+p)) for f,p in((130.8,0),(196,1),(261.6,2),(329.6,3)))*.18
A4['amb_lights']=loop(room(y*.35+pad,1.2,.35)[:len(t)]*.35+nm(w,.9,.03)[:len(t)],1.5)
A5={'monkey':cat([fade(clean(bp(Q('capu.mp3',a,d),1100,9000),2.2,.04),.03,.15) for a,d in((108.15,2.9),(144.9,2.7))],.1),'tiger':fade(room(np.tanh(Q('tg_hq.mp3',5.15,1.85)*1.1),.6,.10),.12,.4),'parrot':fade(Q('macaw.mp3',0,3.3)),'snake':fade(bp(Q('snake2.mp3',.25,2.7),500,12000),.1,.4),'tiger_kid':fade(pitch(Q('tg_hq.mp3',3.05,.8),1.8),.03,.15),'parrot_kid':fade(pitch(Q('macaw.mp3',0,1.6),1.6)),'snake_kid':fade(pitch(bp(Q('snake2.mp3',.25,2.0),500,12000),1.4),.1,.3)}
j=Q('jungle.mp3',12,14);j=j-.75*bp(j,2700,3700)-.6*bp(j,5200,7200);bd=cat([nm(cr('1-54918-A-14'),.9,.05),nm(cr('1-100038-A-14'),.9,.05),nm(cr('2-108761-A-14'),.9,.05)]);y=nm(j,.9,.05)[:len(bd)];y=y+bd[:len(y)];A5['amb_jungle']=loop(y,1.6)
jn=Q('junglenight.mp3',1,15);A5['amb_jnight']=loop(nm(jn,.9,.06),1.6);A5['sloth']=fade(y[:int(4*R)]*2.2,.6,1.2);A5['fall']=fade(bp(rng.standard_normal(int(4.5*R)),300,6000)*.3,.4,1.6)
hl=rd(say(C['hello'],'af_heart',1.05));A5['hello']=fade(np.tanh(pitch(hl,1.42)*(1+.5*np.sin(2*np.pi*58*np.arange(len(pitch(hl,1.42)))/R))*1.8)*.6)
fr_=os.popen("ls clips | grep 15689").read()
import urllib.request
if not os.path.exists('com2/frog.wav'):urllib.request.urlretrieve('https://raw.githubusercontent.com/karolpiczak/ESC-50/master/audio/'+[l for l in open('snd/esc.csv') if l.startswith('1-15689-A')][0].split(',')[0],'com2/frog.wav')
A5['frog']=fade(Q('frog.wav',0,2.6))
pack('ice',A4,{'splash':fx['splash'],'plop':fx['plop'],'dive':fx['dive']});pack('jungle',A5,{'splash':fx['splash']})
K={k:sm[k] for k in('boing1','button','drop','pop0','pop1','pop2','snap','star1','swish0','swish1','swish2','swish3','tick','giggle')};K['crunch']=b('fx/crunch.mp3');K['win']=b('fx/right0.mp3');K['amb_night']=mp3(night,'48k')
for k,t in C.items():K[k]=b(say(t))
open('app/sound/common.json','w').write('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v) for k,v in K.items())+'\n}');print('common',os.path.getsize('app/sound/common.json')>>10,'KB')
