"""Jan 1 'Small business use case' carousel: crops of the Clove & Mint Dental demo page (Business Card, Mint)."""
import base64, io, sys
from PIL import Image
from playwright.sync_api import sync_playwright
NAVY="#14132B";ORANGE="#FF6B2C";CREAM="#FFF6EE";MUTED="#5B5A72"
V="/home/claude/contentanchor-social/showcase/2026-12-10-business-card-mint/"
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
    if h>680: w=w*680/h; h=680
    top=480+(1200-480-h)/2
    return wrap(theme,f"""<div class='top'><div class='row'><div class='num'>{num}</div></div><h2 style='margin-top:20px'>{title}</h2><div class='sub'>{sub}</div></div>
<div class='shot' style='width:{w:.0f}px;top:{top:.0f}px'><img src='{uri(im)}'></div><div class='cap' style='top:{top+h+20:.0f}px'>Demo page for a made-up clinic</div>""",i)
slides=[]
ph=Image.open(V+"phone.png").convert("RGB").resize((430,932))
slides.append(wrap("dark",f"""<div class='blob'></div><div class='top' style='right:540px'><div class='kicker' style='font-size:26px;letter-spacing:2px'>Small business use case</div>
<h1 style='font-size:76px'>A dentist's link page that <span class='accent'>answers first.</span></h1><div class='sub'>7 blocks that answer patients before they call.</div>
<div style='margin-top:60px;font-size:38px;font-weight:700;color:{ORANGE}'>Swipe &rarr;</div></div>
<div class='phone'><img src='{uri(ph)}'></div><div class='cap' style='left:580px;right:100px;top:1170px'>Demo page for a made-up clinic</div>""",1))
slides.append(point(2,"light","1","Name, area, one line.","Who you are and where, before anything else.",(60,60,1230,660),880))
slides.append(point(3,"dark","2","One big Book button.","New patients welcome, then the button. No hunting.",(60,1200,1230,1830),880))
slides.append(point(4,"light","3","Answer the nervous ones.","First visit and Kids' visits get their own cards.",(60,1880,1230,2215),880))
slides.append(point(5,"dark","4","Urgent? Call or text.","Toothache gets its own card, with call and text one tap away.",(60,2230,1230,3030),880))
slides.append(point(6,"light","5","Hours that say open now.","Today's hours and an open now label, so nobody has to ring and ask.",(60,3030,1230,3830),880))
slides.append(point(7,"dark","6","An FAQ for new patients.","Insurance, nerves, kids, a chipped tooth. Answered on the page.",(60,3850,1230,4575),880))
slides.append(point(8,"light","7","Save our number.","A contact card patients can save to their phone in one tap.",(60,4630,1230,5010),880))
slides.append(wrap("dark",f"""<div class='blob'></div><div class='top' style='top:300px'><div class='kicker'>Steal this layout</div>
<h1>Book first. <span class='accent'>Answer the rest.</span></h1><div class='sub' style='font-size:40px;margin-top:40px'>Clove &amp; Mint Dental is a demo page for a made-up clinic. Build your own link page free at</div>
<div style='margin-top:56px'><span style='background:{ORANGE};color:#fff;font-size:52px;font-weight:700;padding:34px 48px;border-radius:28px;display:inline-block'>contentanchor.com</span></div></div>""",9))
out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1080,"height":1350})
    for k,h in enumerate(slides,1):
        pg.set_content(h); pg.wait_for_timeout(300); pg.screenshot(path=f"{out}/jan01-slide-{k:02d}.png")
    b.close()
