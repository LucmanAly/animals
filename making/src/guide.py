# What is spoken in the big jungle besides the lines of the jungle, and the song of the guide bird (island/guide.js): cd making && python3 src/guide.py      -> ../sound/wild.json
# A new line first needs: python3 src/voice.py learn
import json,os
from voice import say
LINES={
 'g_hi':"Welcome to the big jungle! Tap the little bird. It shows you the way!",
 'g_tap':"Tap the little bird!",
 'g_go':"Let's follow the little bird!",
 'g_look':"Look who is here!",
 'g_where':"Who do you want to visit?",
 'g_home':"Let's go back to the tree house!",
 'g_here':"Here we are, at the tree house!",
 'g_round':"You walked all the way around the jungle! Well done!",
 'g_river':"Look, a river! Can you find the frog?",
 'g_hollow':"Look, giant mushrooms! Tap one!",
 't_jungle_treehouse':"Knock, knock! This is our tree house. The little bird lives here too.",
 **{'g_'+i:f"Let's visit the {n}!" for i,n in dict(monkey='monkey',tiger='tiger',parrot='parrot',snake='snake',sloth='sloth',gorilla='gorilla',toucan='toucan',frog='frog',shrooms='giant mushrooms').items()}}
# a real canary: https://freesound.org/people/ReadeOnly/sounds/85404/ (CC0)
SONG={'tweet':('wild-canary.mp3',.40,.90,900,12000,48),'song':('wild-canary.mp3',.40,2.55,900,12000,48)}
if __name__=='__main__':
    from plays import clip
    os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');os.makedirs('out',exist_ok=True)
    P={k:say(t,.92,'32k') for k,t in LINES.items()};P.update({k:clip(*q) for k,q in SONG.items()});json.dump(P,open('../sound/wild.json','w'),separators=(',\n',':'));print(len(P),'sounds',os.path.getsize('../sound/wild.json')>>10,'KB')
