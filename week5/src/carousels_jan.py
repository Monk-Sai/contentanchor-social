"""4-7 Jan 2027 carousels. Text slides via scripts/carousel.py; image slides rendered here with the same brand CSS.
Usage: python3 carousels_jan.py OUT_DIR  (writes OUT_DIR/janDD-slide-NN.png)"""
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

customs={}   # (tag, index) -> html
# ---------------- Mon 4 Jan: Fix my bio
jan04=[
 {"kind":"cover","theme":"dark","kicker":"Fix my bio","title":"This bio says nothing. <span class='accent'>4 edits fix it.</span>","sub":"A made-up pottery studio's bio, rewritten line by line."},
 {"kind":"point","theme":"light","num":"1","title":"Say what you make.","sub":"Not who you are. What people can buy, book or watch.","bad":"just a girl who loves clay","good":"Mugs and bowls thrown by hand"},
 {"kind":"point","theme":"dark","num":"2","title":"Say where you are.","sub":"Local buyers and class students look for it first.","bad":"based: everywhere lol","good":"in Bengaluru"},
 {"kind":"point","theme":"light","num":"3","title":"Newest thing first.","sub":"The drop, the class or the booking that matters this week.","bad":"dm for orders","good":"New drop: Ragi Speckle mugs"},
 {"kind":"point","theme":"dark","num":"4","title":"One clear button.","sub":"Name the place it opens, and put it first.","bad":"link below","good":"Shop the studio"},
 {"kind":"point","theme":"light","num":"","title":"x","sub":"x"},
 {"kind":"point","theme":"dark","num":"5","title":"Read it out loud.","sub":"If a stranger can't say what you sell and where after one read, edit again."},
 {"kind":"cta","theme":"light","kicker":"Fix my bio","title":"Fix yours, <span class='accent'>free.</span>","sub":"Build a link page that says what you do at","cta":"contentanchor.com"},
]
ph=Image.open(SC/"2026-12-08-link-hub-midnight/phone.png").crop((0,0,1290,2000)).resize((430,667))
customs[("jan04",6)]=lambda n: wrap("light",f"""<div class='blob'></div><div class='top' style='right:560px'><div class='kicker'>After</div>
<h2>Same studio. <span class='accent'>Clear in one read.</span></h2><div class='sub' style='font-size:32px'>What, where, the newest thing and one button, right at the top.</div></div>
<div class='phone' style='right:100px;top:150px;width:440px'><img src='{uri(ph)}'></div>
<div class='cap' style='left:520px;right:60px;top:880px'>Speckle &amp; Spin: demo page for a made-up pottery studio. Free template and theme.</div>""",6,n)

# ---------------- Tue 5 Jan: Free tool demo (the ContentLinks theme switch)
jan05=[
 {"kind":"cover","theme":"dark","kicker":"Free tool demo","title":"New look for 2027? <span class='accent'>Check these 5 first.</span>","sub":"Switching your link page theme takes one tap in ContentLinks. Getting it right takes a minute more."},
 {"kind":"point","theme":"light","num":"","title":"x","sub":"x"},
 {"kind":"point","theme":"dark","num":"1","title":"Your header still reads.","sub":"Check your name and photo against the new background."},
 {"kind":"point","theme":"light","num":"2","title":"Your first button still pops.","sub":"It should be the easiest thing on the page to spot."},
 {"kind":"point","theme":"dark","num":"3","title":"Keep what you styled by hand.","sub":"The editor can keep blocks you restyled since the last theme. Tick it before you switch."},
 {"kind":"point","theme":"light","num":"4","title":"Check it on your phone.","sub":"That's where visitors see it. Scroll top to bottom once."},
 {"kind":"point","theme":"dark","num":"5","title":"Not you? Undo.","sub":"An Undo shows up right after the switch."},
 {"kind":"cta","theme":"light","kicker":"Free tool demo","title":"A new look, <span class='accent'>one tap away.</span>","sub":"Try the ContentLinks editor free at","cta":"contentanchor.com"},
]
V=SC/"2026-12-10-creative-grid-variants/variants"
pa=Image.open(V/"paper.png").crop((0,0,1290,2000)).resize((380,589)); pe=Image.open(V/"peach-sky.png").crop((0,0,1290,2000)).resize((380,589))
customs[("jan05",2)]=lambda n: wrap("light",f"""<div class='top'><div class='kicker'>One tap, whole page</div><h2>Same page. <span class='accent'>Two themes.</span></h2>
<div class='sub' style='font-size:32px'>Text, photos and links stay put. Every block picks up the new look.</div></div>
<div class='lbl' style='left:110px;width:380px;top:470px'>Paper</div><div class='lbl' style='left:590px;width:380px;top:470px;color:{ORANGE}'>Peach Sky</div>
<div class='phone' style='left:110px;top:520px;width:380px;border-width:6px;border-radius:34px'><img src='{uri(pa)}'></div>
<div class='phone' style='left:590px;top:520px;width:380px;border-width:6px;border-radius:34px'><img src='{uri(pe)}'></div>
<div class='cap' style='top:1140px'>Hattie Rook: demo page for a made-up illustrator. Both themes are Premium.</div>""",2,n)

# ---------------- Wed 6 Jan: Bento layout of the week (Casa Laterita)
F=Image.open(SC/"2026-12-08-boutique-hotel-atelier/full.png").convert("RGB")
cap="Casa Laterita: demo page for a made-up hotel"
jan06=[{"kind":"point","theme":"light","num":"","title":"x","sub":"x"} for _ in range(9)]
jan06[8]={"kind":"cta","theme":"dark","kicker":"Steal this layout","title":"Rooms, code, chat, <span class='accent'>answers.</span>","sub":"Casa Laterita is a demo page for a made-up hotel, in a Premium template. Build your own bento link page free at","cta":"contentanchor.com"}
php=Image.open(SC/"2026-12-08-boutique-hotel-atelier/phone.png").resize((430,932))
customs[("jan06",1)]=lambda n: wrap("dark",f"""<div class='blob'></div><div class='top' style='right:540px'><div class='kicker' style='font-size:26px;letter-spacing:2px'>Bento layout of the week</div>
<h1>A hotel's page, <span class='accent'>block by block.</span></h1><div class='sub'>7 blocks to copy for direct bookings.</div>
<div style='margin-top:70px;font-size:38px;font-weight:700;color:{ORANGE}'>Swipe &rarr;</div></div>
<div class='phone' style='right:100px;top:200px;width:400px'><img src='{uri(php)}'></div><div class='cap' style='left:580px;right:100px;top:1100px'>{cap}</div>""",1,n)
B=[("light","1","Hero photo and name.","Show the place first, then one line on what and where.",(0,0,1290,1480),560),
   ("dark","2","Three quick facts.","Small tags people scan in a second: pool, breakfast, airport pickup.",(60,1480,1230,1630),880),
   ("light","3","Rooms, priced.","Each room card shows its price per night and its own book button.",(60,1640,1230,2640),740),
   ("dark","4","One swipeable photo.","A carousel for the feel of the place, each photo with its own caption.",(60,2640,1230,3625),760),
   ("light","5","A code and a deposit.","A book-direct code visitors copy, next to a card that takes a deposit.",(60,3630,1230,4220),880),
   ("dark","6","WhatsApp, one tap.","Questions go straight to a chat, not a contact form.",(60,4225,1230,4420),880),
   ("light","7","Your words, then answers.","A short quote from the host, then the questions guests always ask.",(60,4430,1230,5790),600)]
for k,(th,num,t,sub,box,w) in enumerate(B, start=2):
    customs[("jan06",k)]=(lambda th,num,t,sub,box,w,k: (lambda n: point_img(k,n,th,num,t,sub,F.crop(box),w,cap)))(th,num,t,sub,box,w,k)

# ---------------- Thu 7 Jan: Creator tips (myths)
jan07=[
 {"kind":"cover","theme":"dark","kicker":"Creator tips","title":"5 link in bio myths <span class='accent'>to drop in 2027.</span>","sub":"Swipe. How many did you believe?"},
 {"kind":"point","theme":"light","num":"1","title":"\"More links get more clicks.\"","sub":"Myth. A long list makes people choose. Lead with the one link you want tapped.","bad":"14 buttons, all the same size","good":"1 big button, then the rest"},
 {"kind":"point","theme":"dark","num":"2","title":"\"Set it up once, then forget it.\"","sub":"Myth. Put this week's thing on top: the new drop, the next date, open bookings.","bad":"Same page since last year","good":"This week's thing, on top"},
 {"kind":"point","theme":"light","num":"3","title":"\"Click here\" is fine.","sub":"Myth. Say what's behind the button, so people know before they tap.","bad":"Click here","good":"Book a shoot"},
 {"kind":"point","theme":"dark","num":"4","title":"\"Link pages are for big creators.\"","sub":"Myth. Salons, florists and bakeries use one page for bookings, prices and hours.","bad":"Only for big accounts","good":"Book, prices, hours, in one place"},
 {"kind":"point","theme":"light","num":"5","title":"\"Looks matter more than words.\"","sub":"Myth. A pretty page with vague buttons still loses people. Clear labels first, then the look.","bad":"Pretty page, vague buttons","good":"Clear labels, then the look"},
 {"kind":"cta","theme":"dark","kicker":"Creator tips","title":"Bust them all, <span class='accent'>free.</span>","sub":"Build a clear link page at","cta":"contentanchor.com"},
]
for tag,sl in [("jan04",jan04),("jan05",jan05),("jan06",jan06),("jan07",jan07)]:
    run_spec(sl,tag)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":1080,"height":1350})
    for (tag,k),fn in customs.items():
        n={"jan04":len(jan04),"jan05":len(jan05),"jan06":len(jan06),"jan07":len(jan07)}[tag]
        pg.set_content(fn(n)); pg.wait_for_timeout(300); pg.screenshot(path=str(OUT/f"{tag}-slide-{k:02d}.png"))
    b.close()
print("done")
