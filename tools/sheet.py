"""Contact sheets of screenshots: 3x2 per sheet, labelled. Usage: sheet.py <dir> <out prefix>"""
import sys, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
files = sorted(f for f in os.listdir(d) if f.endswith(".png"))
for s in range(0, len(files), 6):
    sheet = Image.new("RGB", (3 * 330, 2 * 262), "white")
    dr = ImageDraw.Draw(sheet)
    for i, f in enumerate(files[s:s + 6]):
        x, y = (i % 3) * 330, (i // 3) * 262
        sheet.paste(Image.open(os.path.join(d, f)).convert("RGB"), (x + 5, y + 18))
        dr.text((x + 5, y + 3), f, fill="black")
    sheet.save(f"{out}{s // 6 + 1}.png")
    print(f"{out}{s // 6 + 1}.png")
