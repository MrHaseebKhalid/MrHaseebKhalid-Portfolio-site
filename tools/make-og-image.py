#!/usr/bin/env python3
"""
Redraw assets/og-image.png, the 1200x630 card that LinkedIn, X and chat
apps show when someone shares mrhaseebkhalid.com.

Usage (needs Pillow and the three variable fonts from Google Fonts):
    python3 tools/make-og-image.py . path/to/fonts assets/og-image.png

The fonts folder must hold BricolageGrotesque.ttf, InstrumentSans.ttf and
JetBrainsMono.ttf (the variable versions). Colors are the Black & Ember
palette from docs/brand.md. After changing the image, re-scrape the link
in LinkedIn's Post Inspector so it drops the cached old card.
"""
import base64, io, re, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

repo, fonts, out = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = 1200, 630
BLACK, VOID = (10, 10, 11), (5, 5, 5)
BONE, ASH, DUST = (244, 244, 245), (180, 180, 187), (133, 133, 141)
EMBER, MOLTEN = (255, 138, 61), (255, 94, 43)

img = Image.new('RGB', (W, H), BLACK)

# faint grid, like the LinkedIn banner
grid = Image.new('RGBA', (W, H), (0, 0, 0, 0))
g = ImageDraw.Draw(grid)
for x in range(0, W, 40):
    g.line([(x, 0), (x, H)], fill=(255, 255, 255, 9))
for y in range(0, H, 40):
    g.line([(0, y), (W, y)], fill=(255, 255, 255, 9))
img.paste(grid, (0, 0), grid)

# ember dawn glow from the bottom right
glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse([620, 380, 1400, 900], fill=MOLTEN + (90,))
glow = glow.filter(ImageFilter.GaussianBlur(120))
img.paste(glow, (0, 0), glow)

def font(name, size, axes=None):
    f = ImageFont.truetype(f'{fonts}/{name}.ttf', size)
    if axes:
        try:
            f.set_variation_by_axes(axes)
        except Exception:
            pass
    return f

d = ImageDraw.Draw(img)
# axes order in Bricolage: opsz, wght, wdth
display = font('BricolageGrotesque', 112, [96, 800, 75])
strike = font('BricolageGrotesque', 50, [48, 700, 75])
mono = font('JetBrainsMono', 22, [500])
body = font('InstrumentSans', 26, [100, 450])

x0 = 72
d.text((x0, 64), 'mrhaseebkhalid.com', font=mono, fill=EMBER)

# struck-through old line
d.text((x0, 128), 'I used to write the code.', font=strike, fill=DUST)
bb = d.textbbox((x0, 128), 'I used to write the code.', font=strike)
mid = (bb[1] + bb[3]) // 2 + 2
d.rounded_rectangle([x0 - 4, mid - 3, bb[2] + 4, mid + 3], radius=3, fill=EMBER)

d.text((x0, 190), 'Now I direct', font=display, fill=BONE)
d.text((x0, 295), 'the AI that does.', font=display, fill=BONE)

d.text((x0, 458), 'Haseeb Khalid · Generalist builder & AI orchestrator', font=body, fill=ASH)
d.text((x0, 496), 'CRMs, automations and AI systems for real businesses', font=body, fill=DUST)
d.rounded_rectangle([x0, 560, x0 + 120, 565], radius=3, fill=EMBER)

# portrait in an ember ring
svg = open(f'{repo}/assets/haseeb-photo-square.svg').read()
b64 = re.search(r'base64,([^"]+)"', svg).group(1)
photo = Image.open(io.BytesIO(base64.b64decode(b64))).convert('RGB')
size = 300
photo = photo.resize((size, size), Image.LANCZOS)
mask = Image.new('L', (size, size), 0)
ImageDraw.Draw(mask).ellipse([0, 0, size - 1, size - 1], fill=255)
cx, cy = 930, 300
ring = Image.new('RGBA', (W, H), (0, 0, 0, 0))
rd = ImageDraw.Draw(ring)
rd.ellipse([cx - 175, cy - 175, cx + 175, cy + 175], fill=EMBER + (70,))
ring = ring.filter(ImageFilter.GaussianBlur(28))
img.paste(ring, (0, 0), ring)
d = ImageDraw.Draw(img)
d.ellipse([cx - 160, cy - 160, cx + 160, cy + 160], outline=EMBER, width=6)
img.paste(photo, (cx - size // 2, cy - size // 2), mask)

img.save(out, optimize=True)
print('saved', out, img.size)
