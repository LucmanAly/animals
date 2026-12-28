# The guests of "Who is lost?" (island/lost.js): cd making && python3 src/lost.py          -> ../sound/lost-ID.json (lines and voice) and the sizes in ../data.json
# Their models are lighter copies: cp ../models/a/ID.json ../models/a/guest-ID.json && node src/lighten.mjs guest-ID 512 9000     (the penguin 7000)
import json,os,glob
from voice import say
TRY='Try the other picture!'
G={ # id: home world, the lines: hi, no, yes, here, fam, end
'penguin':('ice',"Oh! A penguin on the farm! It went for a very long walk. Where does the penguin live?","That is the jungle. It is warm there. The penguin likes the cold. "+TRY,"Yes! The penguin lives on the ice! Come along, penguin. Let's go to the train!","Here we are, on the ice! Let's go to the little penguin.","Look, the little penguin is over there!","The penguin is home again! Thank you for helping!"),
'tiger':('jungle',"Oh! A tiger in the desert! It went for a very long walk. Where does the tiger live?","That is the farm. Cows and hens live there. "+TRY,"Yes! This tiger lives in the jungle! Come along, tiger. Let's go to the train!","Here we are, in the jungle! Let's go to the little tiger.","Look, the little tiger is over there!","The tiger is home again! Thank you for helping!"),
'sheep':('farm',"Oh! A sheep in the savanna! It went for a very long walk. Where does the sheep live?","That is the ice. There is no grass for the sheep. "+TRY,"Yes! The sheep lives on the farm! Come along, sheep. Let's go to the train!","Here we are, on the farm! Let's go to the little lamb.","Look, the little lamb is over there!","The sheep is home again! Thank you for helping!"),
'camel':('desert',"Oh! A camel on the ice! It went for a very long walk. Where does the camel live?","That is the sea. The camel likes to walk on sand. "+TRY,"Yes! The camel lives in the desert! Come along, camel. Let's go to the train!","Here we are, in the desert! Let's go to the little camel.","Look, the little camel is over there!","The camel is home again! Thank you for helping!")}
ALL={'l_look':"Look! Somebody is far away from home!",'l_train':"Let's go to the train!"}
LINES={'lost-'+i:{**ALL,**{'l_'+k:t for k,t in zip(('hi','no','yes','here','fam','end'),L)}} for i,(_,*L) in G.items()}
if __name__=='__main__':
    for i,(home,*_) in G.items():
        P={k:say(t,.92,'40k') for k,t in LINES['lost-'+i].items()};P[i]=json.load(open(f'../sound/{home}.json'))[i];f=f'../sound/lost-{i}.json';json.dump(P,open(f,'w'),separators=(',\n',':'));print(i,os.path.getsize(f)>>10,'KB, with its model',(os.path.getsize(f)+os.path.getsize(f'../models/a/guest-{i}.json'))>>10,'KB')
    D=json.load(open('../data.json'));D['size'].update({os.path.basename(f)[:-5]:os.path.getsize(f) for f in glob.glob('../models/a/guest-*.json')});json.dump(D,open('../data.json','w'),indent=1)
