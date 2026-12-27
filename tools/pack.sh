#!/bin/sh
# engine/models holds the full-size characters. This squeezes them into game/life for the web
# needs meshoptimizer: npm i --no-save meshoptimizer, and Pillow for Python
cd "$(dirname "$0")/.." && rm -f game/life/* && for n in chipS lobboS novaS aceS; do FINE=1e-4 MS=8e-5 MN=.02 node tools/pack.mjs engine/models/$n.json game/life/$n.bin || exit 1; done
python3 - <<'P'
import glob,os
from PIL import Image
for f in glob.glob('engine/models/*.jpg'):Image.open(f).convert('RGB').save('game/life/'+os.path.basename(f)[:-3]+'webp',quality=88,method=6)
P
du -k game/life/*
