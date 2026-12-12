import base64, sys
from playwright.sync_api import sync_playwright
NAVY="#14132B";ORANGE="#FF6B2C";CREAM="#FFF6EE";MUTED="#5B5A72"
R="/home/claude/contentanchor-social/showcase/"
slides=[
 ("2026-12-08-salon-candy","Salon","Salon: the booking button.","Right under the name, before a single photo.",(0.05,0.228,0.95,0.30),"dark"),
 ("2026-12-08-restaurant-gazette","Restaurant","Restaurant: a reason to come tonight.","One photo of the food, then Reserve a table.",(0.05,0.585,0.95,0.655),"light"),
 ("2026-12-08-creator-pro-neon","Musician","Musician: the new release.","The new single first, with stream links and vinyl right below.",(0.05,0.47,0.95,0.565),"dark"),
 ("2026-12-08-florist-peach-sky","Florist","Florist: a code for first-timers.","New visitors see a first-order code before the bouquets.",(0.22,0.47,0.78,0.555),"light"),
 ("2026-12-08-link-hub-midnight","Maker","Maker: the new drop.","Marked NEW, with a big Shop button straight after.",(0.04,0.212,0.96,0.607),"dark"),
]
def page(i,n,s):
    folder,niche,title,sub,(x0,y0,x1,y1),theme=s
    bg,fg,mut=(NAVY,"#fff","#C9C7DA") if theme=="dark" else (CREAM,NAVY,MUTED)
    img="data:image/png;base64,"+base64.b64encode(open(R+folder+"/phone.png","rb").read()).decode()
    PW=400; PH=PW*2796/1290
    return f"""<!DOCTYPE html><html><head><meta charset='utf-8'><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:1350px;background:{bg};color:{fg};font-family:'DM Sans',sans-serif;position:relative;overflow:hidden}}
.blob{{position:absolute;right:-160px;top:-160px;width:520px;height:520px;border-radius:50%;background:{ORANGE};opacity:.12}}
.txt{{position:absolute;left:100px;top:150px;width:470px}}
.tag{{display:inline-block;font-size:24px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:10px 18px;border-radius:999px;border:2px solid {ORANGE};color:{ORANGE};margin-bottom:40px}}
.num{{font-family:'Poppins',sans-serif;font-size:200px;line-height:1;font-weight:700;color:{ORANGE};margin-bottom:24px}}
h2{{font-family:'Poppins',sans-serif;font-size:58px;line-height:1.1;font-weight:700;letter-spacing:-1.2px}}
.sub{{font-size:38px;line-height:1.35;margin-top:34px;color:{mut}}}
.phone{{position:absolute;left:{1080-100-PW}px;top:190px;width:{PW}px;height:{PH:.0f}px;border-radius:44px;overflow:hidden;
box-shadow:0 30px 80px rgba(0,0,0,.35);border:8px solid #0b0a1c}}
.phone img{{width:100%;display:block}}
.hl{{position:absolute;left:{x0*100}%;top:{y0*100}%;width:{(x1-x0)*100}%;height:{(y1-y0)*100}%;border:6px solid {ORANGE};border-radius:18px;box-shadow:0 0 0 4000px rgba(20,19,43,.28)}}
.demo{{position:absolute;left:{1080-100-PW}px;width:{PW}px;top:{190+PH+18:.0f}px;text-align:center;font-size:22px;font-weight:600;color:{mut}}}
.brand{{position:absolute;left:100px;bottom:80px;font-size:30px;font-weight:700;display:flex;align-items:center;gap:14px}}
.dot{{width:22px;height:22px;border-radius:11px;background:{ORANGE}}}
.count{{position:absolute;right:100px;bottom:80px;font-size:28px;font-weight:600;opacity:.55}}
</style></head><body><div class='blob'></div>
<div class='txt'><div class='tag'>Demo page · {niche}</div><div class='num'>{i-1}</div><h2>{title}</h2><div class='sub'>{sub}</div></div>
<div class='phone'><img src='{img}'><div class='hl'></div></div>
<div class='demo'>Made-up business, built with ContentLinks</div>
<div class='brand'><span class='dot'></span>ContentAnchor</div><div class='count'>{i}/{n}</div></body></html>"""
out=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1080,"height":1350})
    for k,s in enumerate(slides):
        i=k+2; pg.set_content(page(i,7,s)); pg.wait_for_timeout(300)
        pg.screenshot(path=f"{out}/slide-{i:02d}.png")
    b.close()
