# The spoken lines of bedtime (island/bed.js): cd making && python3 src/bed.py          -> ../sound/bed.json and one ../sound/bed-PLACE.json for each place, loaded only at bedtime
# A new place needs its animals here: parent, little one. What stands in SAY is said instead of "Good night, X. Good night, little Y."
import json,base64,subprocess,hashlib,os,numpy as np,soundfile as sf
ALL={'b_soon':"Look, the sun is going down. Soon it is bedtime.",'b_map':"Let's go and say good night to the animals.",'b_town':"Let's go and say good night in the town.",'b_time':"It is night now. It is bedtime on Animal Island.",'b_train':"The train goes home. Good night, train!",'b_gas':"The balloon flies home. Good night, balloon!",'b_sub':"The submarine goes home. Good night, submarine!",'b_tired':"The animals are so tired. Look, they are yawning!",'b_end':"Good night, animals. Good night, little friend. Sleep well.",'b_shh':"Shh. The animals are sleeping. Good night."}
P={'farm':{'cow':'calf','horse':'foal','sheep':'lamb','hen':'chicks','goat':'goat'},'desert':{'camel':'camel','fennec':'fox','meerkat':'meerkat','ostrich':'ostrich','tortoise':'tortoise'},'savanna':{'lion':'lion','elephant':'elephant','giraffe':'giraffe','zebra':'zebra','hippo':'hippo'},
'jungle':{'monkey':'monkey','tiger':'tiger','parrot':'parrot','snake':'snake','sloth':'sloth'},'beach':{'sealion':'pup','flamingo':'chick','pelican':'chick','redcrab':'crab','hermit':'hermit crab'},'ice':{'bear':'bear','penguin':'penguin','seal':'seal','walrus':'walrus','fox':'fox'},'dino':{'trex':'T. rex','trike':'Triceratops','brachio':'Brachiosaurus','stego':'Stegosaurus','ankylo':'Ankylosaurus'},'air':{'eagle':'eagle','owl':'','bat':'','butterfly':'caterpillar','bee':''},'sea':{'dolphin':'dolphin','whale':'whale','shark':'shark','octopus':'ones','turtle':'turtles'}}
NAME={'trex':'T. rex','trike':'Triceratops','brachio':'Brachiosaurus','stego':'Stegosaurus','ankylo':'Ankylosaurus','sealion':'sea lion','redcrab':'crab','hermit':'hermit crab','fennec':'fennec fox','bear':'polar bear','fox':'arctic fox','turtle':'sea turtle'}
SAY={'flamingo':"A flamingo can sleep on one leg. Good night, flamingo. Good night, little chick.",'horse':"The big horse sleeps standing up. Good night, horse. Good night, little foal.",'snake':"A snake sleeps with open eyes. Good night, snake.",'owl':"The owl is awake at night. Hello, owl!",'bat':"The bat is awake at night too. Hello, bat!",'bee':"Good night, bee. Good night, little baby bee."}
K=None;os.makedirs('tts/out',exist_ok=True);os.makedirs('out',exist_ok=True)
def say(t):
    global K;p='tts/out/'+hashlib.md5((t+'0.8640k').encode()).hexdigest()[:12]+'.mp3' # a little slower than the other lines
    if not os.path.exists(p):
        if K is None:from kokoro_onnx import Kokoro;K=Kokoro('tts/kokoro-v1.0.onnx','tts/voices-v1.0.bin')
        x,r=K.create(t,voice='af_heart',speed=.86,lang='en-us');i=np.flatnonzero(abs(x)>.01);x=x[max(0,i[0]-int(.04*r)):i[-1]+int(.12*r)];sf.write('out/a.wav',x/abs(x).max()*.70,r);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','out/a.wav','-ac','1','-ar','24000','-b:a','40k',p],check=True);print(round(len(x)/r,1),'s',t)
    return base64.b64encode(open(p,'rb').read()).decode()
def save(n,L):f=f'../sound/{n}.json';json.dump({k:say(t) for k,t in L.items()},open(f,'w'),separators=(',\n',':'));print(n,os.path.getsize(f)>>10,'KB')
save('bed',ALL)
for w,A in P.items():save('bed-'+w,{'b_'+a:SAY.get(a) or f"Good night, {NAME.get(a,a)}. Good night, little {k}." for a,k in A.items()})
# the town: people, not animals (island/nighttown.js). b_end and b_shh take the place of the ones for the animals
save('bed-town',{'b_people':"The people are so tired. Look, they are yawning!",'b_shop':"The shop is closed now. Good night, shop!",'b_fire':"The fire station stays awake all night. Good night, fire truck!",'b_hospital':"The hospital stays awake too. Good night, doctors and nurses!",
'b_home':"The cow sleeps in the barn. We sleep at home, in a warm bed.",'b_end':"Good night, town. Good night, little friend. Sleep well.",'b_shh':"Shh. The town is sleeping. Good night."})
