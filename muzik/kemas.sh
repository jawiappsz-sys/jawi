#!/bin/zsh
# WAV -> M4A (AAC 80 kbps, kekuatan disamakan) ke public/g/_muzik, dan panjang gelung ke src/muzik.json
# Guna: zsh muzik/kemas.sh <folder wav>   (lagu lain yang sudah ada dikekalkan)
set -e; cd "${0:A:h}/.."; mkdir -p public/g/_muzik
buat() { f=$1; n=${f:t:r}; i=$(ffmpeg -hide_banner -nostats -i $f -af ebur128 -f null - 2>&1 | awk '/I:/{v=$2} END{print v}'); g=$(( -18.0 - i )); ffmpeg -v error -y -i $f -af "volume=${g}dB,alimiter=limit=0.89:level=false:latency=true" -map_metadata -1 -c:a pcm_s16le ${f:r}.tmp.wav; afconvert -f m4af -d aac -b 80000 -q 127 ${f:r}.tmp.wav public/g/_muzik/$n.m4a; rm ${f:r}.tmp.wav; echo "$n $i LUFS" }
for f in $1/*.wav; do buat $f & (( ++k % 6 == 0 )) && wait; done; wait
python3 - $1 <<'P'
import wave,glob,json,os,sys
d=json.load(open("src/muzik.json"))
for p in sorted(glob.glob(sys.argv[1]+"/*.wav")):
    w=wave.open(p); d[os.path.basename(p)[:-4]]=round((w.getnframes()-2*int(.15*44100))/44100,6)
json.dump(dict(sorted(d.items())),open("src/muzik.json","w"),indent=1); print(len(d),"lagu")
P
