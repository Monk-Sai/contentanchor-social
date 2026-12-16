"""Dec 23 'Bento layout of the week' carousel: crops of the Hattie Rook demo page (Creative Grid, Paper)."""
import base64, io, sys
from PIL import Image
from playwright.sync_api import sync_playwright
NAVY="#14132B";ORANGE="#FF6B2C";CREAM="#FFF6EE";MUTED="#5B5A72"
V="/home/claude/contentanchor-social/showcase/2026-12-10-creative-grid-variants/variants/"
def uri(im):
    b=io.BytesIO(); im.save(b,"PNG"); return "data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()
paper=Image.open(V+"paper.png").convert("RGB")
crop=lambda box: uri(paper.crop(box))
CSS=f"""*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:1350px;font-family:'DM Sans',sans-serif;position:relative;overflow:hidden}}
.light{{background:{CREAM};color:{NAVY}}} .dark{{background:{NAVY};color:#fff}}
.blob{{position:absolute;right:-160px;top:-160px;width:520px;height:520px;border-radius:50%;background:{ORANGE};opacity:.12}}
.kicker{{font-size:30px;font-weight:700;color:{ORANGE};text-transform:uppercase;letter-spacing:3px;margin-bottom:26px}}
.top{{position:absolute;left:100px;right:100px;top:96px}}
.row{{display:flex;align-items:flex-end;gap:30px}}
.num{{font-family:'Poppins',sans-serif;font-size:150px;line-height:.9;font-weight:700;color:{ORANGE}}}
h2{{font-family:'Poppins',sans-serif;font-size:66px;line-height:1.06;font-weight:700;letter-spacing:-1.3px}}
h1{{font-family:'Poppins',sans-serif;font-size:84px;line-height:1.04;font-weight:700;letter-spacing:-2px}}
.sub{{font-size:36px;line-height:1.35;margin-top:24px;opacity:.82}}
.shot{{position:absolute;left:50%;transform:translateX(-50%);border-radius:34px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.28)}}
.shot img{{display:block;width:100%}}
.cap{{position:absolute;left:0;right:0;text-align:center;font-size:24px;font-weight:600;opacity:.6}}
.accent{{color:{ORANGE}}}
.brand{{position:absolute;left:100px;bottom:60px;font-size:30px;font-weight:700;display:flex;align-items:center;gap:14px}}
.dot{{width:22px;height:22px;border-radius:11px;background:{ORANGE}}}
.count{{position:absolute;right:100px;bottom:60px;font-size:28px;font-weight:600;opacity:.55}}
.grid{{position:absolute;left:100px;right:100px;top:420px;display:grid;grid-template-columns:repeat(4,1fr);gap:22px}}
.grid div{{text-align:center;font-size:26px;font-weight:700}}
.grid img{{width:100%;border-radius:22px;display:block;margin-bottom:14px;box-shadow:0 16px 40px rgba(0,0,0,.3)}}
.grid small{{display:block;font-size:22px;font-weight:500;opacity:.7}}
.phone{{position:absolute;right:100px;top:300px;width:400px;border-radius:44px;overflow:hidden;border:8px solid #0b0a1c;box-shadow:0 30px 80px rgba(0,0,0,.4)}}
.phone img{{width:100%;display:block}}
"""
N=8
def wrap(theme,body,i):
    return f"<!DOCTYPE html><html><head><meta charset='utf-8'><style>{CSS}</style></head><body class='{theme}'>{body}<div class='brand'><span class='dot'></span>ContentAnchor</div><div class='count'>{i}/{N}</div></body></html>"
def point(i,theme,num,title,sub,box,w):
    im=paper.crop(box); h=w*im.height/im.width
    if h>700: w=w*700/h; h=700
    top=470+(1200-470-h)/2
    return wrap(theme,f"""<div class='top'><div class='row'><div class='num'>{num}</div></div><h2 style='margin-top:20px'>{title}</h2><div class='sub'>{sub}</div></div>
<div class='shot' style='width:{w:.0f}px;top:{top:.0f}px'><img src='{uri(im)}'></div><div class='cap' style='top:{top+h+22:.0f}px'>Demo page for a made-up illustrator</div>""",i)
slides=[]
ph=paper.crop((0,0,1290,2796)).resize((430,932))
slides.append(wrap("dark",f"""<div class='blob'></div><div class='top' style='right:540px'><div class='kicker' style='font-size:26px;letter-spacing:2px'>Bento layout of the week</div>
<h1>An illustrator's page, <span class='accent'>block by block.</span></h1><div class='sub'>5 blocks you can copy for your own page.</div>
<div style='margin-top:70px;font-size:38px;font-weight:700;color:{ORANGE}'>Swipe &rarr;</div></div>
<div class='phone'><img src='{uri(ph)}'></div><div class='cap' style='left:580px;right:100px;top:1170px'>Demo page for a made-up illustrator</div>""",1))
slides.append(point(2,"light","1","Name and one line.","Who you are, what you make, where. Before anything else.",(70,70,1220,650),860))
slides.append(point(3,"dark","2","One big feature card.","The newest thing gets the biggest block, with the price right on it.",(80,670,822,1440),620))
slides.append(point(4,"light","3","Two small cards beside it.","The next two things to tap: shop prints and book a pet portrait.",(850,670,1215,1440),400))
slides.append(point(5,"dark","4","A row of 3 photos.","Three pieces side by side on a phone. Your style at a glance, no long scroll.",(80,1465,1215,1835),880))
slides.append(point(6,"light","5","Class and contact, side by side.","Seats and price on the class card. A short way to say hello next to it.",(80,1860,1215,2230),880))
cells="".join(f"<div><img src='{uri(Image.open(V+f+'.png').convert('RGB').resize((430,932)))}'>{n}<small>{t}</small></div>" for f,n,t in [("paper","Paper","Free theme"),("candy","Candy","Free theme"),("midnight","Midnight","Free theme"),("peach-sky","Peach Sky","Premium theme")])
slides.append(wrap("dark",f"""<div class='top'><div class='kicker'>Same page, 4 themes</div><h2>Switch the theme, keep the layout.</h2>
<div class='sub'>Text, links and photos stay put when you change themes.</div></div><div class='grid' style='top:520px'>{cells}</div>
<div class='cap' style='top:1150px'>Demo page for a made-up illustrator, built with ContentLinks</div>""",7))
out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1080,"height":1350})
    for k,h in enumerate(slides,1):
        pg.set_content(h); pg.wait_for_timeout(300); pg.screenshot(path=f"{out}/slide-{k:02d}.png")
    b.close()
