# The spoken lines of the games in the town (island/plays.js): cd making && python3 src/plays.py [road]          -> ../sound/play-NAME.json
# They are loaded only when the first game of that pack begins, so the town itself does not get heavier. A new pack: a line in G.
import json,base64,subprocess,hashlib,os,sys,numpy as np,soundfile as sf
G={'road':{
 'c_hi':"Let's cross the road together!",
 'c_red':"Stop! The light is red. Red means stop.",
 'c_left':"Now look this way. Is something coming?",
 'c_right':"And look the other way!",
 'c_car':"A car is coming. We wait.",'c_bus':"A big bus is coming. We wait.",'c_none':"Nothing is coming.",
 'c_hand':"Always hold a grown-up's hand.",
 'c_go':"Now the light is green for us, and the cars stop. Let's walk!",
 'c_end':"We are on the other side! Well done!",
 'c_zoo':"Little ducks walk close behind their mother. We hold hands.",
 'r_hi':"Let's ride the bus! We wait here, at the bus stop.",
 'r_comes':"Here comes the bus! Wave to the driver!",'r_here':"The bus is here! Wave to the driver!",
 'r_in':"The bus stops, and the doors open. In we go!",
 'r_sit':"We sit down. Off we go!",
 'r_red':"The light is red. The bus stops, too.",
 'r_home2':"Look, a home!",'r_hospital':"Look, the hospital!",'r_fire':"Look, the fire station!",'r_school':"Look, the school!",'r_home1':"Look, another home!",'r_shop':"Look, the shop!",
 'r_bell':"Press the bell! Then the bus stops for us.",
 'r_out':"The bus stops. Out we go!",
 'r_bye':"Thank you, driver! Bye-bye!",
 'r_zoo':"A little penguin rides on its father's feet. We ride on the bus!"}}
K=None;os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');os.makedirs('tts/out',exist_ok=True);os.makedirs('out',exist_ok=True)
def say(t):
    global K;p='tts/out/'+hashlib.md5((t+'0.9240k').encode()).hexdigest()[:12]+'.mp3'
    if not os.path.exists(p):
        if K is None:from kokoro_onnx import Kokoro;K=Kokoro('tts/kokoro-v1.0.onnx','tts/voices-v1.0.bin')
        x,r=K.create(t,voice='af_heart',speed=.92,lang='en-us');i=np.flatnonzero(abs(x)>.01);x=x[max(0,i[0]-int(.04*r)):i[-1]+int(.12*r)];sf.write('out/play.wav',x/abs(x).max()*.86,r);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','out/play.wav','-ac','1','-ar','24000','-b:a','40k',p],check=True)
    return base64.b64encode(open(p,'rb').read()).decode()
for n in sys.argv[1:] or G:
    f=f'../sound/play-{n}.json';json.dump({k:say(t) for k,t in G[n].items()},open(f,'w'),separators=(',\n',':'));print(n,len(G[n]),'lines',os.path.getsize(f)>>10,'KB')
