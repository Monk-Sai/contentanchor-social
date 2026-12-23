"""Dec 30 'Bento layout of the week' carousel: crops of the Wren Halvorsen demo page (Fitness Coach, Lavender)."""
import base64, io, sys
from PIL import Image
from playwright.sync_api import sync_playwright
NAVY="#14132B";ORANGE="#FF6B2C";CREAM="#FFF6EE";MUTED="#5B5A72"
V="/home/claude/contentanchor-social/showcase/2026-12-08-fitness-coach-lavender/"
def uri(im):
    b=io.BytesIO(); im.save(b,"PNG"); return "data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()
paper=Image.open(V+"full.png").convert("RGB")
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
N=9
def wrap(theme,body,i):
    return f"<!DOCTYPE html><html><head><meta charset='utf-8'><style>{CSS}</style></head><body class='{theme}'>{body}<div class='brand'><span class='dot'></span>ContentAnchor</div><div class='count'>{i}/{N}</div></body></html>"
def point(i,theme,num,title,sub,box,w):
    im=paper.crop(box); h=w*im.height/im.width
    if h>700: w=w*700/h; h=700
    top=470+(1200-470-h)/2
    return wrap(theme,f"""<div class='top'><div class='row'><div class='num'>{num}</div></div><h2 style='margin-top:20px'>{title}</h2><div class='sub'>{sub}</div></div>
<div class='shot' style='width:{w:.0f}px;top:{top:.0f}px'><img src='{uri(im)}'></div><div class='cap' style='top:{top+h+22:.0f}px'>Demo page for a made-up coach</div>""",i)
slides=[]
ph=Image.open(V+"phone.png").convert("RGB").resize((430,932))
slides.append(wrap("dark",f"""<div class='blob'></div><div class='top' style='right:540px'><div class='kicker' style='font-size:26px;letter-spacing:2px'>Bento layout of the week</div>
<h1>A fitness coach's page, <span class='accent'>block by block.</span></h1><div class='sub'>7 blocks to copy before the January rush.</div>
<div style='margin-top:70px;font-size:38px;font-weight:700;color:{ORANGE}'>Swipe &rarr;</div></div>
<div class='phone'><img src='{uri(ph)}'></div><div class='cap' style='left:580px;right:100px;top:1170px'>Demo page for a made-up coach</div>""",1))
slides.append(point(2,"light","1","Name and one line.","Who you are, where, and what people get. Before anything else.",(0,700,1290,1230),880))
slides.append(point(3,"dark","2","One big promise.","Say what the plan asks of people, in one line they can picture.",(70,1250,1220,1650),880))
slides.append(point(4,"light","3","Two plans, side by side.","Price and what's included right on each card, with its own button.",(70,1650,1220,2620),620))
slides.append(point(5,"dark","4","A code for the first month.","A discount code visitors can copy, under the plans it works on.",(70,2640,1220,3020),880))
slides.append(point(6,"light","5","About, in your own words.","Who it's for and how you work. Tags underneath for a fast scan.",(70,3030,1220,3800),880))
slides.append(point(7,"dark","6","Free stuff in a grid.","Two photo cards and two small cards: freebies people save for later.",(70,4420,1220,5210),760))
slides.append(point(8,"light","7","One last big button.","End on the easiest yes: a free intro call.",(70,5215,1220,5615),880))
out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1080,"height":1350})
    for k,h in enumerate(slides,1):
        pg.set_content(h); pg.wait_for_timeout(300); pg.screenshot(path=f"{out}/slide-{k:02d}.png")
    b.close()
