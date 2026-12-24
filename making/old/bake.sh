b(){ [ -f done_$1 ] && return; HEAD=$2 python3 src/studio.py $1 $3 $4 && touch done_$1; }
b cow 1.5 1024 15000; b horse 1.9 1024 15000; b sheep 1.35 1024 16000; b hen 1.42 1024 14000; b goat 1.5 1024 14000
b chick .9 512 6000; b calf 1.5 768 9000; b kid 1.5 768 9000
b lion 1.3 1024 17000; b elephant 1.6 1024 15000; b giraffe 2.8 1280 15000; b zebra 1.75 1280 14000; b hippo 1.0 1024 14000; b lioness 1.3 1024 13000; b ecalf 1.6 768 9000
echo ALLDONE
