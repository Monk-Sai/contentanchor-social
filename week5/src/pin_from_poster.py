"""(week5: caption sits on a navy band so it never covers the frame.)
Cut a 1000x1500 Pinterest pin from a 1080x1920 Motion Reel poster frame.
Usage: python3 pin_from_poster.py poster.png out.png "caption line" [crop_top]"""
import sys
from PIL import Image, ImageDraw, ImageFont
src, out, cap = sys.argv[1], sys.argv[2], sys.argv[3]
top = int(sys.argv[4]) if len(sys.argv) > 4 else 150
im = Image.open(src).convert("RGB").crop((0, top, 1080, top + 1620)).resize((1000, 1500), Image.LANCZOS)
d = ImageDraw.Draw(im)
bold = ImageFont.truetype("/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf", 34)
ui = ImageFont.truetype("/usr/share/fonts/truetype/google-fonts/ofl/dmsans/DMSans[opsz,wght].ttf", 26)
try: ui.set_variation_by_axes([14, 500])
except Exception: pass
if cap:
    band = Image.new("RGBA", (1000, 70), (20, 19, 43, 225))
    im.paste(band, (0, 1500 - 112 - 70), band)
    w = d.textlength(cap, font=ui)
    d.text(((1000 - w) / 2, 1500 - 112 - 52), cap, font=ui, fill="#C9C8DC")
d.rectangle([0, 1500 - 112, 1000, 1500], fill="#14132B")
d.ellipse([60, 1500 - 67, 82, 1500 - 45], fill="#FF6B2C")
d.text((98, 1500 - 78), "Made with ContentLinks", font=bold, fill="#FFFFFF")
w = d.textlength("contentanchor.com", font=bold)
d.text((1000 - 60 - w, 1500 - 78), "contentanchor.com", font=bold, fill="#FF6B2C")
im.save(out)
print(out)
