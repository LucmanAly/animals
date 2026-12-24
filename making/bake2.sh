b(){ [ -f done_$1 ] && return; HEAD=$2 python3 src/studio.py $1 $3 $4 && touch done_$1; }
b bear 1.25 1024 15000; b penguin 1.4 1024 11000; b seal .55 1024 12000; b walrus .9 1024 14000; b fox 1.0 1024 15000
b pchick .95 512 7000; b sealpup .55 768 9000; b wcalf .9 768 9000
b tiger 1.3 1280 14000; b monkey 1.15 1024 16000; b parrot 1.1 1024 13000; b snake .02 1280 11000; b sloth .85 1024 16000
echo ALLDONE
