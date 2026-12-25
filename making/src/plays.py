# The spoken lines of the games in the town (island/plays.js): cd making && python3 src/plays.py [road|shop|school|home|hospital]          -> ../sound/play-NAME.json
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
 'r_zoo':"A little penguin rides on its father's feet. We ride on the bus!"},
'shop':{
 's_hi':"Let's go shopping! We need some food.",
 's_open':"Good morning! The shop is open again. Let's go shopping!",
 's_van':"Look, the delivery van! It brings fresh food to the shop.",
 's_in':"We are in the shop. Look, so much food!",
 's_list':"This is our list. We need three things.",
 'n_apple':"Apples!",'n_banana':"Bananas!",'n_carrot':"Carrots!",'n_egg':"Eggs!",'n_melon':"Watermelon!",'n_bread':"Bread!",'n_milk':"Milk!",'n_cheese':"Cheese!",
 'f_apple':"Can you find the apples?",'f_banana':"Can you find the bananas?",'f_carrot':"Can you find the carrots?",'f_egg':"Can you find the eggs?",'f_melon':"Can you find the watermelon?",'f_bread':"Can you find the bread?",'f_milk':"Can you find the milk?",'f_cheese':"Can you find the cheese?",
 's_all':"We found everything! Now we go and pay.",
 's_pay':"We give the shopkeeper some money. Then the food is ours.",
 's_bag':"Thank you! Your food goes into the bag.",
 's_thanks':"Now we say thank you!",
 's_welcome':"You're welcome! Bye-bye!",
 's_zoo':"The cow finds her grass in the field. We find our food in the shop."},
'school':{
 'k_hi':"Let's go to school! Look, here comes the school bus.",
 'k_open':"Good morning! It is time for school. Look, here comes the school bus.",
 'k_bus':"The doors open. Say bye-bye, and hop in!",
 'k_bye':"Bye-bye! I will be here when you come back.",
 'k_sit':"Off we go to school!",
 'k_home2':"Look, a home!",'k_hospital':"Look, the hospital!",'k_fire':"Look, the fire station!",'k_shop':"Look, the shop!",
 'k_red':"The light is red. The school bus waits.",
 'k_there':"We are at school!",
 'k_in':"This is our classroom!",
 'k_bag':"First we hang up our bag. Our hook has a star!",
 'k_hung':"Now the bag has its place.",
 'k_hello':"The teacher and the children are here. Let's say hello!",
 'k_hello2':"Hello! Good morning! How nice that you are here!",
 'k_sing':"Now let's all sing together!",
 'k_sung':"That was a lovely song!",
 'k_share':"You have the toy train. Your friend wants to play, too. Let's share!",
 'k_give':"Thank you! Choo-choo!",
 'k_back':"And now it is your turn again. We share!",
 'k_home':"School is over. We take our bag and go home.",
 'k_bye2':"Bye-bye, everybody! See you soon!",
 'k_back2':"Look, the school bus is here!",
 'k_off':"The school bus takes us home.",
 'k_end':"We are back! Did you have fun at school?",
 'k_zoo':"Big meerkats teach their little ones. At school, our teacher teaches us!"},
'home':{
 'h_hi':"It is evening. Time to go home! Look, here is our family car.",
 'h_car':"Children sit in the back. Hop in!",
 'h_belt':"We put on our seat belts. Click! Now we can drive.",
 'h_look':"Look, that is our home!",
 'h_there':"We are home! Our car drives to its parking place.",
 'h_in':"It is warm inside. And it smells so good! Dinner is ready.",
 'h_wash':"But first, we wash our hands. Turn on the water!",
 'h_rub':"Rub, rub, rub! The soap makes bubbles.",
 'h_clean':"Now our hands are clean!",
 'h_eat':"We all sit down together. Now we eat!",
 'h_soup':"Mmm, warm soup!",
 'h_full':"That was yummy! Now our tummies are full.",
 'h_teeth':"After dinner, we brush our teeth. Take your toothbrush!",
 'h_brush':"Brush, brush, brush! Up and down, and round and round.",
 'h_white':"Look at that smile! Our teeth are clean.",
 'h_bed':"Now we are tired. The bed is soft and warm.",
 'h_sleep':"Turn off the light. It is time to sleep.",
 'h_night':"Good night! Sleep well.",
 'h_zoo':"The cow sleeps in the barn. We sleep in a house."},
'hospital':{
 'a_hi':"Ouch! We fell down, and now the knee hurts.",
 'a_tell':"When something hurts, tell a grown-up!",
 'a_call':"Good that you told me! Now we get help.",
 'a_comes':"Listen, the siren! Here comes the ambulance.",
 'a_in':"The doors open. Let's hop in!",
 'a_belt':"We put on our belts. Click!",
 'a_ride':"The ambulance takes us to the hospital. Its blue and red lights flash!",
 'a_look':"Look, there is the hospital!",
 'a_there':"Here we are! Doctors and nurses help us here.",
 'a_in2':"Hello! Come in! We will look at your knee.",
 'a_heart':"First, a check-up! The doctor listens to your heart.",
 'a_beat':"Boom-boom, boom-boom. Can you hear it? That is a heart!",
 'a_strong':"Your heart beats well!",
 'a_plaster':"Now the knee. First we make it clean, and then it gets a bandage.",
 'a_clean':"Soft and gentle. All clean!",
 'a_done':"Look, a bandage with a star! It keeps the knee clean, and the knee gets well.",
 'a_jump':"How does it feel now? Let's try a little jump!",
 'a_better':"Hop, hop, hop! That feels much better.",
 'a_home':"Say thank you to the doctor and the nurse. Then we go home.",
 'a_bye':"You're welcome! Bye-bye, and get well soon!",
 'a_car':"Look, here comes our car. It takes us home.",
 'a_drive':"Belts on, and off we go!",
 'a_end':"We are home again, and the knee feels better!",
 'a_zoo':"When a baby elephant falls down, the big elephants help it up. When we are hurt, doctors and nurses help us."}}
# recordings: pack: { name: (file, from, seconds, lowest, highest) }. Both CC0: https://freesound.org/people/clubmydia+/sounds/584168/ and https://freesound.org/people/rightpurdy/sounds/243517/
REC={'shop':{'till':('shop-till.mp3',1.4,2.9,90,9000),'coin':('shop-coin.mp3',2.0,.95,200,9000)},'school':{'abc':('town-abc.mp3',0,24.8,120,9000)},'home':{'water':('home-water.mp3',.5,8.0,120,9000),'teeth':('home-teeth.mp3',3.6,7.2,150,9000),'cardoor':('home-cardoor.mp3',4.3,1.1,60,9000)},'hospital':{'siren':('town-siren.mp3',3.72,7.7,300,2600),'beat':('hospital-heart.mp3',.2,6.6,45,1500),'cardoor':('home-cardoor.mp3',4.3,1.1,60,9000)}} # hospital, both CC0: https://freesound.org/people/brunoboselli/sounds/469363/ https://freesound.org/people/modusmogulus/sounds/831630/   home, all CC0: https://freesound.org/people/miacx/sounds/614487/ https://freesound.org/people/Jofae/sounds/362257/ https://freesound.org/people/NachtmahrTV/sounds/556690/
# abc, CC0: https://freesound.org/people/CHallSmith/sounds/870616/
def clip(f,a,d,lo,hi):
    R=32000;x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',str(a),'-t',str(d),'-i','recordings/'+f,'-ac','1','-ar',str(R),'-af',f'highpass=f={lo},lowpass=f={hi}','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
    x-=x.mean();x=np.tanh(x*min(.17/(np.sqrt((x**2).mean())+1e-9),2.4/(abs(x).max()+1e-9))/.8)*.8;m=int(.25*R);x[:320]*=np.linspace(0,1,320);x[-m:]*=np.linspace(1,0,m);sf.write('out/c.wav',x,R);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','out/c.wav','-b:a','56k','out/c.mp3'],check=True);return base64.b64encode(open('out/c.mp3','rb').read()).decode()
K=None;os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');os.makedirs('tts/out',exist_ok=True);os.makedirs('out',exist_ok=True)
def say(t):
    global K;p='tts/out/'+hashlib.md5((t+'0.9240k').encode()).hexdigest()[:12]+'.mp3'
    if not os.path.exists(p):
        if K is None:from kokoro_onnx import Kokoro;K=Kokoro('tts/kokoro-v1.0.onnx','tts/voices-v1.0.bin')
        x,r=K.create(t,voice='af_heart',speed=.92,lang='en-us');i=np.flatnonzero(abs(x)>.01);x=x[max(0,i[0]-int(.04*r)):i[-1]+int(.12*r)];sf.write('out/play.wav',x/abs(x).max()*.86,r);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','out/play.wav','-ac','1','-ar','24000','-b:a','40k',p],check=True)
    return base64.b64encode(open(p,'rb').read()).decode()
for n in sys.argv[1:] or G:
    f=f'../sound/play-{n}.json';P={k:say(t) for k,t in G[n].items()};P.update({k:clip(*q) for k,q in REC.get(n,{}).items()});json.dump(P,open(f,'w'),separators=(',\n',':'));print(n,len(P),'sounds',os.path.getsize(f)>>10,'KB')
