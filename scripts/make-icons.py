# Draws the Commfree app icon into the generated Android project.
# Run from the project folder after "npx cap add android".
import os
from PIL import Image, ImageDraw, ImageFont

RES = 'android/app/src/main/res'
BLUE = (3, 105, 161, 255)
WHITE = (255, 255, 255, 255)
LEGACY = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
FOREGROUND = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def letter(img, frac):
    d = ImageDraw.Draw(img)
    s = img.size[0]
    f = font(int(s * frac))
    b = d.textbbox((0, 0), 'C', font=f)
    d.text(((s - (b[2] - b[0])) / 2 - b[0], (s - (b[3] - b[1])) / 2 - b[1]), 'C', font=f, fill=WHITE)


for dens in LEGACY:
    folder = f'{RES}/mipmap-{dens}'
    if not os.path.isdir(folder):
        continue
    n = LEGACY[dens]
    sq = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    ImageDraw.Draw(sq).rounded_rectangle((0, 0, n - 1, n - 1), radius=int(n * 0.22), fill=BLUE)
    letter(sq, 0.62)
    sq.save(f'{folder}/ic_launcher.png')
    rd = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    ImageDraw.Draw(rd).ellipse((0, 0, n - 1, n - 1), fill=BLUE)
    letter(rd, 0.58)
    rd.save(f'{folder}/ic_launcher_round.png')
    m = FOREGROUND[dens]
    fg = Image.new('RGBA', (m, m), (0, 0, 0, 0))
    letter(fg, 0.46)
    fg.save(f'{folder}/ic_launcher_foreground.png')

os.makedirs(f'{RES}/values', exist_ok=True)
with open(f'{RES}/values/ic_launcher_background.xml', 'w') as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0369A1</color>\n</resources>\n')
print('icons written')
