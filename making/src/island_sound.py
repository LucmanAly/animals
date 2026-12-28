# voice lines and train sounds of the island: cd making && python3 src/island_sound.py   (whistle, chuff, bell, sea are made here; the burner is a recording)
import json,base64,subprocess,os,numpy as np,soundfile as sf
from voice import say
R=32000;rng=np.random.default_rng(4);T=lambda d:np.arange(int(d*R))/R
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=R,output='sos'),x)
LINES={'i_hi':"Welcome to Animal Island! Where shall we go?",'i_farm':"All aboard! Next stop, the farm!",'i_desert':"All aboard! Next stop, the desert!",'i_savanna':"All aboard! Next stop, the savanna!",'i_jungle':"All aboard! Next stop, the jungle!",'i_ice':"All aboard! Next stop, the ice!",'i_town':"All aboard! Next stop, the town!",'i_beach':"All aboard! Next stop, the beach!",'i_dino':"All aboard! Now we go back to long, long ago.",'i_today':"Now we come back to today.",'i_air':"All aboard! Up to the top of the mountain!",'i_sea':"All aboard the submarine! Down, down, under the sea!",'i_swim':"Let's go for a swim! Tap where you want to go.",'i_soon':"The train will go there soon!",'i_where':"Where shall we go?",'i_walk':"Let's go for a walk! Tap where you want to go."}
if __name__=='__main__':
    from scipy.signal import butter,sosfilt
    P={k:say(t,.92,'56k') for k,t in LINES.items()};os.makedirs('out',exist_ok=True)
    enc=lambda f:base64.b64encode(open(f,'rb').read()).decode()
    def out(k,x,p=.8):x=np.asarray(x,float);sf.write('out/c.wav',x/abs(x).max()*p,R);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','out/c.wav','-b:a','56k','out/c.mp3'],check=True);P[k]=enc('out/c.mp3')
    def toot(d):
        t=T(d);e=np.minimum(1,t/.07)*np.minimum(1,(d-t)/.16);v=1+.004*np.sin(2*np.pi*5.5*t);b=1-.10*np.exp(-t*14);ph=2*np.pi*np.cumsum(v*b)/R
        return e*(sum(a*np.sin(f*ph+.3*np.sin(2*f*ph)) for f,a in((466,1),(587,.8),(698,.65),(932,.25)))+.55*bp(rng.standard_normal(len(t)),900,4200))
    out('whistle',np.concatenate([toot(.34),np.zeros(int(.13*R)),toot(.95)]),.6)
    d=1.6;t=T(d);x=np.zeros(len(t));n=bp(rng.standard_normal(len(t)),180,2600)
    for i in range(4):u=t-i*.4;m=u>=0;x[m]+=n[m]*np.exp(-u[m]*11)*np.minimum(1,u[m]/.012)*(1.25 if i%2==0 else .85)
    for i in range(4):u=t-i*.4-.2;m=u>=0;x[m]+=.12*np.sin(2*np.pi*95*u[m])*np.exp(-u[m]*26)
    out('chuff',x,.42)
    t=T(1.6);out('bell',sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((1244,1,3),(2490,.5,5),(3730,.25,8),(1870,.3,6))),.5)
    d=12;t=T(d+2);w=bp(rng.standard_normal(len(t)),140,2400);e=sum(np.exp(-((t-c)/s)**2)*a for c,s,a in((1.6,1.1,1),(4.9,1.4,.8),(8.4,1.2,1),(11.6,1.3,.85)))+.25;y=w*e;n=2*R;f=np.linspace(0,1,n);y[:n]=y[:n]*np.sqrt(f)+y[-n:]*np.sqrt(1-f);out('amb_sea',y[:-n],.30)
    # the burner of the balloon is a real recording: https://freesound.org/people/Heigh-hoo/sounds/167896/ (CC BY 3.0)
    def burner():
        x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss','0.35','-t','2.1','-i','recordings/air-burner.mp3','-ac','1','-ar',str(R),'-af','highpass=f=70,lowpass=f=6000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float);t=np.arange(len(x))/R;return x*np.minimum(1,t/.18)*np.minimum(1,(t[-1]-t)/.8)
    out('burner',burner(),.5)
    # the submarine: its motor and the bubbles are those of the sea world
    sea=json.load(open('../sound/sea.json'));P['subgo']=sea['motor'];P['subdive']=sea['dive'];P['subup']=sea['splash']
    json.dump(P,open('../sound/island.json','w'),separators=(',\n',':'));print(len(P),'sounds',os.path.getsize('../sound/island.json')>>10,'KB')
