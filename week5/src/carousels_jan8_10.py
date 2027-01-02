"""8-10 Jan 2027 carousels. Text slides via scripts/carousel.py; image slides rendered here with the same brand CSS.
Usage: python3 carousels_jan8_10.py OUT_DIR  (writes OUT_DIR/janDD-slide-NN.png)"""
import base64, io, json, subprocess, sys, shutil
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
NAVY="#14132B";ORANGE="#FF6B2C";CREAM="#FFF6EE";MUTED="#5B5A72"
R=Path("/home/claude/contentanchor-social"); SC=R/"showcase"
OUT=Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
def uri(im):
    b=io.BytesIO(); im.convert("RGB").save(b,"PNG"); return "data:image/png;base64,"+base64.b64encode(b.getvalue()).decode()
CSS=f"""*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:1350px;font-family:'DM Sans',sans-serif;position:relative;overflow:hidden}}
.light{{background:{CREAM};color:{NAVY}}} .dark{{background:{NAVY};color:#fff}}
.blob{{position:absolute;right:-160px;top:-160px;width:520px;height:520px;border-radius:50%;background:{ORANGE};opacity:.12}}
.kicker{{font-size:30px;font-weight:700;color:{ORANGE};text-transform:uppercase;letter-spacing:3px;margin-bottom:26px}}
.top{{position:absolute;left:100px;right:100px;top:96px}}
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
.phone{{position:absolute;border-radius:44px;overflow:hidden;border:8px solid #0b0a1c;box-shadow:0 30px 80px rgba(0,0,0,.35)}}
.phone img{{width:100%;display:block}}
.lbl{{position:absolute;text-align:center;font-size:30px;font-weight:700}}
.cta-box{{margin-top:56px;background:{ORANGE};color:#fff;font-size:48px;font-weight:700;padding:34px 44px;border-radius:28px;display:inline-block}}
"""
def wrap(theme,body,i,n):
    return f"<!DOCTYPE html><html><head><meta charset='utf-8'><style>{CSS}</style></head><body class='{theme}'>{body}<div class='brand'><span class='dot'></span>ContentAnchor</div><div class='count'>{i}/{n}</div></body></html>"
def point_img(i,n,theme,num,title,sub,im,w,cap,maxh=700):
    h=w*im.height/im.width
    if h>maxh: w=w*maxh/h; h=maxh
    top=470+(1200-470-h)/2
    return wrap(theme,f"""<div class='top'><div class='num'>{num}</div><h2 style='margin-top:20px'>{title}</h2><div class='sub'>{sub}</div></div>
<div class='shot' style='width:{w:.0f}px;top:{top:.0f}px'><img src='{uri(im)}'></div><div class='cap' style='top:{top+h+22:.0f}px'>{cap}</div>""",i,n)

def run_spec(slides, tag):
    spec=OUT/f"{tag}.json"; spec.write_text(json.dumps({"slides":slides}))
    tmp=OUT/f"_{tag}"; subprocess.run([sys.executable,str(R/"scripts/carousel.py"),str(spec),str(tmp)],check=True)
    for k in range(1,len(slides)+1): shutil.move(str(tmp/f"slide-{k:02d}.png"), str(OUT/f"{tag}-slide-{k:02d}.png"))
    tmp.rmdir(); spec.unlink()

customs={}
BLK=SC/"2026-12-10-shop-pro-linen-blocks/blocks"
MF=Image.open(SC/"2026-12-10-shop-pro-linen/full.png")
capmf="Morning Fold: demo page for a made-up bakery"
# ---------------- Fri 8 Jan: Small business use case (bakery blocks)
jan08=[{"kind":"point","theme":"light","num":"","title":"x","sub":"x"} for _ in range(8)]
jan08[7]={"kind":"cta","theme":"light","kicker":"Small business use case","title":"Let your page <span class='accent'>take the order.</span>","sub":"Build your own bakery, cafe or shop link page free at","cta":"contentanchor.com"}
php=MF.crop((0,0,1290,2300)).resize((430,767))
customs[("jan08",1)]=lambda n: wrap("dark",f"""<div class='blob'></div><div class='top' style='right:540px'><div class='kicker' style='font-size:26px;letter-spacing:2px'>Small business use case</div>
<h1>5 blocks that do a <span class='accent'>bakery's talking.</span></h1><div class='sub'>Pre-orders, prices, a code, hours and photos, on one link page.</div>
<div style='margin-top:60px;font-size:40px;font-weight:700;color:{ORANGE}'>Swipe &rarr;</div></div>
<div class='phone' style='right:90px;top:200px;width:420px'><img src='{uri(php)}'></div><div class='cap' style='left:560px;right:70px;top:1010px'>{capmf}</div>""",1,n)
B=[("light","1","A pre-order button, first.","The thing you want tapped this week goes on top. One tap to the pre-order page.","preorder-button.png",860),
   ("dark","2","Products with prices.","A photo, a name, a price and an order button, so nobody has to ask how much.","product.png",420),
   ("light","3","A code for first orders.","Visitors copy the code with one tap.","discount.png",820),
   ("dark","4","Hours that say open now.","The week's hours, and whether you're open right now, in your own time zone.","hours.png",720),
   ("light","5","Photos people swipe.","A carousel where each photo has its own title, caption and link.","carousel.png",640)]
for k,(th,num,t,sub,f,w) in enumerate(B, start=2):
    customs[("jan08",k)]=(lambda th,num,t,sub,f,w,k: (lambda n: point_img(k,n,th,num,t,sub,Image.open(BLK/f),w,capmf,maxh=640)))(th,num,t,sub,f,w,k)
pfull=MF.crop((0,0,1290,4900)).resize((300,1139))
customs[("jan08",7)]=lambda n: wrap("dark",f"""<div class='top' style='right:470px'><div class='kicker'>Steal this order</div>
<h2>Order first, <span class='accent'>questions next.</span></h2>
<div class='sub' style='font-size:34px;line-height:1.5'>1. Pre-order button<br>2. Products with prices<br>3. First-order code<br>4. Hours, open now<br>5. Photo carousel</div></div>
<div class='phone' style='right:110px;top:90px;width:316px'><img src='{uri(pfull)}'></div><div class='cap' style='left:100px;right:520px;top:1120px;text-align:left'>{capmf}. Premium template.</div>""",7,n)

# ---------------- Sat 9 Jan: Checklist to save
jan09=[
 {"kind":"cover","theme":"dark","kicker":"Checklist to save","title":"Before you post your link in bio: <span class='accent'>7 checks.</span>","sub":"Run it every time you change your link."},
 {"kind":"point","theme":"light","num":"1","title":"Say what you do in one line.","sub":"A stranger should know what you sell, make or teach after one read."},
 {"kind":"point","theme":"dark","num":"2","title":"Newest thing on top.","sub":"This week's drop, episode or booking goes first, not last."},
 {"kind":"point","theme":"light","num":"3","title":"Every button says where it goes.","sub":"People tap what they understand.","bad":"Click here","good":"Listen on Spotify"},
 {"kind":"point","theme":"dark","num":"4","title":"Tap every link on your phone.","sub":"Open each one yourself. A broken link loses the visit."},
 {"kind":"point","theme":"light","num":"5","title":"One easy way to reach you.","sub":"An email, a call or a WhatsApp button that works."},
 {"kind":"point","theme":"dark","num":"6","title":"Dates and hours still right.","sub":"Old hours and past events make people doubt the rest of the page."},
 {"kind":"point","theme":"light","num":"7","title":"Cut what's expired.","sub":"Sold out, ended, last season: take it down or move it to the bottom."},
 {"kind":"cta","theme":"dark","kicker":"Save this","title":"Post it <span class='accent'>with confidence.</span>","sub":"Build a link page that passes, free at","cta":"contentanchor.com"},
]

# ---------------- Sun 10 Jan: Demo page roundup (5 ideas)
jan10=[{"kind":"point","theme":"light","num":"","title":"x","sub":"x"} for _ in range(7)]
jan10[0]={"kind":"cover","theme":"dark","kicker":"Demo page roundup","title":"5 link pages.<br><span class='accent'>1 idea to steal from each.</span>","sub":"All demo pages for made-up businesses, built with ContentLinks."}
jan10[6]={"kind":"cta","theme":"light","kicker":"Steal an idea","title":"Pick one. <span class='accent'>Build yours.</span>","sub":"Make your own link page free at","cta":"contentanchor.com"}
RR=[("light","1","Put prices on the photos.","People see the price while they look at the work.","2026-12-08-salon-candy",(60,880,1230,1840),560,"Taffy + Tint: demo page for a made-up nail salon"),
   ("dark","2","Dates people can act on.","Every show date sits right above a Get tickets button.","2026-12-08-creator-pro-neon",(60,4030,1230,4830),760,"Koel Static: demo page for a made-up musician"),
   ("light","3","A first-order code up top.","New visitors see the offer before they scroll.","2026-12-08-florist-peach-sky",(60,780,1230,1620),760,"Sorrel &amp; Plum: demo page for a made-up florist"),
   ("dark","4","Mix big and small tiles.","One big photo leads, small tiles point to the rest.","2026-12-08-creative-grid-poster",(60,660,1230,1850),600,"Maren Tolliver: demo page for a made-up photographer"),
   ("light","5","One clear button under the photo.","The photo sets the mood. The button under it takes the booking.","2026-12-08-restaurant-gazette",(60,660,1230,1860),600,"Trattoria Pioggerella: demo page for a made-up trattoria")]
for k,(th,num,t,sub,d,box,w,cap) in enumerate(RR, start=2):
    customs[("jan10",k)]=(lambda th,num,t,sub,d,box,w,cap,k: (lambda n: point_img(k,n,th,num,t,sub,Image.open(SC/d/"full.png").crop(box),w,cap,maxh=680)))(th,num,t,sub,d,box,w,cap,k)

LENS={"jan08":len(jan08),"jan09":len(jan09),"jan10":len(jan10)}
for tag,sl in [("jan08",jan08),("jan09",jan09),("jan10",jan10)]:
    run_spec(sl,tag)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1080,"height":1350})
    for (tag,k),fn in customs.items():
        pg.set_content(fn(LENS[tag])); pg.wait_for_timeout(300); pg.screenshot(path=str(OUT/f"{tag}-slide-{k:02d}.png"))
    b.close()
print("done")
