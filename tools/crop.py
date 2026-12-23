"""Crop simrun.js page screenshots to the 2x game screen (x 90, y 18, 320x240).
Usage: tools/.venv/bin/python tools/crop.py <pages dir> <out dir>"""
import sys, os
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
for f in sorted(os.listdir(src)):
    if f.endswith(".png"):
        Image.open(os.path.join(src, f)).crop((90, 18, 410, 258)).save(os.path.join(dst, f.replace("_p0", "")))
