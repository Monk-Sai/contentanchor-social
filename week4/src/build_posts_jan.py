"""Write week4 posts.json and queue.json entries for 1-3 Jan 2027 (merge, never overwrite other items)."""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WK = ROOT / "week4"
IG, YT, PIN = "6b12fd1e8541f09ecb46b4bb", "6b12fdb88541f09ecb46b9ee", "6b1485ce8541f09ecb5ccfab"
BOARD = "962785295279754113"
MR = "motion-reel"
TOOL = "https://contentanchor.com/link-in-bio-tool"

def slides(day, alts):
    return [{"type": "image", "path": f"week4/jan{day}-slide-{i:02d}.png", "alt": a} for i, a in enumerate(alts, 1)]
def yt(title):
    return {"youtube": {"type": "short", "title": title, "categoryId": "26", "madeForKids": False, "privacy": "public"}}
def pin_meta(title, url):
    return {"pinterest": {"title": title, "url": url, "boardServiceId": BOARD}}
def ig_post(): return {"instagram": {"type": "post", "shouldShareToFeed": True}}
def ig_reel(): return {"instagram": {"type": "reel", "shouldShareToFeed": True}}
def vid(p): return [{"type": "video", "path": p}]
def img(p, alt): return [{"type": "image", "path": p, "alt": alt}]
D = lambda d: f"2027-01-{d}"

items = []
def add(id_, date, time, platform, text, assets, md, hook, showcase=None, made_with=None):
    ch = {"instagram": IG, "youtube": YT, "pinterest": PIN}[platform]
    it = {"id": id_, "date": date, "time": time, "platform": platform, "channel_id": ch, "text": text,
          "assets": assets, "metadata": md, "calendar_hook": hook, "showcase": showcase,
          "status": "made", "buffer_post_id": None}
    if made_with:
        it["made_with"] = made_with
    items.append(it)

DENT = ["2026-12-10-business-card-mint"]
REAL = ["2026-12-10-real-estate-paper"]
SIX = ["2026-12-10-author-journal", "2026-12-10-streamer-arcade", "2026-12-10-shop-pro-linen",
       "2026-12-10-salon-mono", "2026-12-10-business-card-mint", "2026-12-10-real-estate-paper"]

# ------------------------------------------------------------------ 1 Jan (Fri, Small business use case)
H = "A dentist's link page that answers first, block by block"
add("jan01-ig-carousel", D("01"), "12:30", "instagram",
    "A dentist's link page that answers first.\n\nPatients ask the same things before they book. Put the answers on the page:\n\n1. Name, area and one line\n2. One big Book button\n3. Cards for first visits and kids\n4. Urgent? Call or text, one tap each\n5. Hours that say open now\n6. An FAQ for new patients\n7. A contact card they can save\n\nClove & Mint Dental is a demo page for a made-up clinic, built with the free Business Card template and Mint theme in ContentLinks.\n\nThe same layout works for any appointment business: salons, physios, vets, tutors.\n\nBuild yours free at contentanchor.com\n\n#linkinbio #dentalmarketing #smallbusinesstips #linkinbioideas #dentist",
    slides("01", [
        "Small business use case: a dentist's link page that answers first. 7 blocks that answer patients before they call. A phone shows the Clove & Mint Dental demo page for a made-up clinic.",
        "1. Name, area, one line: Clove & Mint Dental, gentle family dentistry in Clintonville, Columbus.",
        "2. One big Book button: a New patients welcome photo card, then a Book a cleaning button.",
        "3. Answer the nervous ones: a First visit card (what to expect, and the forms) and a Kids' visits card (from the very first tooth).",
        "4. Urgent? Call or text: a Toothache card with same-day slots every weekday, Call us and Text us buttons, and a Payment plans card.",
        "5. Hours that say open now: an office hours block with an Open now, closes 19:00 label and the hours for each day.",
        "6. An FAQ for new patients: Do you take my insurance, I get nervous at the dentist, When should my child first come in, What if I chip a tooth.",
        "7. Save our number: a contact card with a Save our number button.",
        "Steal this layout: Book first, answer the rest. Clove & Mint Dental is a demo page for a made-up clinic. Build your own link page free at contentanchor.com.",
    ]), ig_post(), H, DENT)
add("jan01-yt-slides", D("01"), "13:00", "youtube",
    "7 blocks for a dentist's link in bio page: name and one line, one big Book button, cards for first visits and kids, call and text for urgent cases, hours that say open now, an FAQ for new patients and a contact card. Clove & Mint Dental is a demo page for a made-up clinic, built with ContentLinks.\n\nBuild yours free: https://contentanchor.com",
    vid("week4/jan01-short-slides.mp4"), yt("7 Blocks for a Dentist's Link in Bio Page #shorts"), "7 blocks for a dentist's link page (slideshow)")
HR = "5 questions this page answers before the phone rings (demo dental clinic)"
add("jan01-ig-reel", D("01"), "18:30", "instagram",
    "5 questions this page answers before the phone rings.\n\nHow do I book? One tap.\nCan I bring my kid? Kids' visits card.\nToothache, today? Same-day slots.\nAre you open right now? Open now label.\nDo you take my insurance? In the FAQ.\n\nYour link page is your front desk. Answer it before they ask.\n\nClove & Mint Dental is a demo page for a made-up clinic, built with ContentLinks.\n\nWhat do your customers ask most?\n\n#linkinbio #smallbusiness #dentalmarketing #linkinbioideas #smallbusinesstips",
    vid("week4/reel-jan01-front-desk.mp4"), ig_reel(), HR, DENT, MR)
add("jan01-yt-reel", D("01"), "19:00", "youtube",
    "5 questions a link page can answer before the phone rings: how to book, can I bring my kid, can you see me today, are you open now, do you take my insurance. Clove & Mint Dental is a demo page for a made-up clinic, built with ContentLinks.\n\nBuild your link page free: https://contentanchor.com",
    vid("week4/reel-jan01-front-desk.mp4"), yt("5 Questions Your Link Page Should Answer Before the Phone Rings #shorts"), HR, None, MR)
T = "Link in Bio Ideas for Dentists: 5 Questions to Answer Before They Call"
add("jan01-pin-am", D("01"), "08:30", "pinterest",
    "Link in bio ideas for dentists and clinics: answer the 5 questions patients ask before they call. How to book, kids' visits, same-day slots, open now, insurance. Demo page for a made-up dental clinic.",
    img("week4/pin-jan01-five-questions.png", "Headline: 5 questions this page answers before the phone rings. Message bubbles saying Are you open?, Insurance?, Can I bring my kid? and How do I book? float over the Clove & Mint Dental link page, a demo page for a made-up dental clinic."),
    pin_meta(T, "https://contentanchor.com/demo-clove-and-mint"), T, DENT, MR)
T = "Dental Office Link in Bio Ideas: Your Link Page Is Your Front Desk"
add("jan01-pin-pm", D("01"), "21:30", "pinterest",
    "Dental office link in bio idea: a link page that works like a front desk. Book button, kids' visits, same-day slots, open now hours and an insurance FAQ, mapped on one page. Demo page for a made-up clinic.",
    img("week4/pin-jan01-front-desk.png", "Infographic: Your link page is your front desk. Five numbered questions, How do I book?, Can I bring my kid?, Toothache. Today?, Open right now? and Insurance?, each with a line to the block that answers it on the full Clove & Mint Dental demo page for a made-up clinic."),
    pin_meta(T, "https://contentanchor.com/demo-clove-and-mint"), T, DENT, MR)

# ------------------------------------------------------------------ 2 Jan (Sat, Checklist to save; carousel row is Tool demo)
H = "12 free tools for creators in 2027"
add("jan02-ig-carousel", D("02"), "12:30", "instagram",
    "8 free tools to bookmark for 2027:\n\n1. Video Compressor: shrink a big video in your browser\n2. QR Code Maker: a code for your counter, menu or event\n3. Unlock a PDF you own\n4. Number your PDF pages\n5. Summarise a long PDF\n6. Meta Title Generator: page titles that get clicked\n7. SVG Editor: tweak icons and logos\n8. Font Detector: a free Chrome extension that shows any site's font\n\nSave this for the next time you need one. All free at contentanchor.com, plus a free link page for your bio.\n\n#freetools #creatortools #contentcreator #smallbusiness #productivity",
    slides("02", [
        "Free tools for creators: 8 free tools to bookmark for 2027. Jobs you'll do this year, no software to buy.",
        "1. Video Compressor: shrink a big video right in your browser. Your file never leaves your device.",
        "2. QR Code Maker: paste your link, get a QR code for your counter, menu or event.",
        "3. Unlock a PDF: unlock a PDF you own so you can work with it again.",
        "4. Number your PDF pages: add page numbers to a PDF before you send your media kit or guide.",
        "5. Summarise a long PDF: get the gist of a long document before you read it all.",
        "6. Meta Title Generator: write page titles that get clicked in Google.",
        "7. SVG Editor: tweak icons and logos without opening design software.",
        "8. Font Detector: hover any text on a website to see its font and size. A free Chrome extension.",
        "Save this for January. All free, all in one place, plus a free link page for your bio. contentanchor.com",
    ]), ig_post(), H)
add("jan02-yt-slides", D("02"), "13:00", "youtube",
    "8 free tools to bookmark for 2027: Video Compressor, QR Code Maker, unlock a PDF, number PDF pages, summarise a long PDF, Meta Title Generator, SVG Editor and the Font Detector Chrome extension.\n\nAll free: https://contentanchor.com",
    vid("week4/jan02-short-slides.mp4"), yt("8 Free Tools for Creators to Bookmark for 2027 #shorts"), "8 free tools to bookmark for 2027 (slideshow)")
HR = "The 3-second checklist: find these 4 on a link page (demo realtor)"
add("jan02-ig-reel", D("02"), "18:30", "instagram",
    "Play along: can you find these 4 things in 3 seconds?\n\n1. What they do\n2. What's new\n3. How to book\n4. How to reach them\n\nSave this checklist and test your own link page tonight. If one takes longer than 3 seconds, move it up.\n\nPorch & Pine Homes is a demo page for a made-up real estate team, built with the free Real Estate template and Paper theme in ContentLinks.\n\n#linkinbio #linkinbioideas #realestatemarketing #smallbusinesstips #creatortips",
    vid("week4/reel-jan02-three-second-checklist.mp4"), ig_reel(), HR, REAL, MR)
add("jan02-yt-reel", D("02"), "19:00", "youtube",
    "Play along: find what they do, what's new, how to book and how to reach them on this link page in 3 seconds. Then save the checklist and test your own page. Porch & Pine Homes is a demo page for a made-up real estate team, built with ContentLinks.\n\nBuild yours free: https://contentanchor.com",
    vid("week4/reel-jan02-three-second-checklist.mp4"), yt("The 3-Second Link in Bio Checklist: Can You Find These 4? #shorts"), HR, None, MR)
T = "Link in Bio Ideas for Realtors: Find These 4 Things in 3 Seconds"
add("jan02-pin-am", D("02"), "08:30", "pinterest",
    "Link in bio ideas for realtors: a stranger should find what you do, what's new, how to book a showing and how to reach you in 3 seconds. Real estate link page example. Demo page for a made-up team.",
    img("week4/pin-jan02-find-these-4.png", "Find these 4 in 3 seconds: a ticked checklist, What they do, What's new, How to book, How to reach them, next to the Porch & Pine Homes link page with each answer outlined and numbered. A demo page for a made-up realtor."),
    pin_meta(T, "https://contentanchor.com/demo-porch-and-pine"), T, REAL, MR)
T = "Link in Bio Checklist: 4 Things to Put on Your Link Page First"
add("jan02-pin-pm", D("02"), "21:30", "pinterest",
    "Link in bio checklist to save: what you do, what's new, how to book and how to reach you, all on the first screen of your link page. If one takes longer than 3 seconds, move it up. Link page ideas for small business.",
    img("week4/pin-jan02-three-second-checklist.png", "Save this: the 3-second checklist. Four ticked rows: What you do, What's new, How to book, How to reach you. Underneath: On the first screen of your page? If one takes longer, move it up."),
    pin_meta(T, TOOL), T, REAL, MR)

# ------------------------------------------------------------------ 3 Jan (Sun, Demo page roundup)
H = "Same builder, 6 looks (demo pages)"
add("jan03-ig-carousel", D("03"), "12:30", "instagram",
    "Same builder. 6 looks.\n\nAn author, a streamer, a bakery, a barber, a dentist and a realtor. Six demo pages for made-up businesses, all built in ContentLinks:\n\nOdessa Vane: Author template, Journal theme\nCometCozy: Streamer template, Arcade theme\nMorning Fold: Shop Pro template, Linen theme\nLinden & Lather: Salon template, Mono theme\nClove & Mint Dental: Business Card template, Mint theme\nPorch & Pine Homes: Real Estate template, Paper theme\n\nWhich one is closest to you?\n\nBuild yours free at contentanchor.com\n\n#linkinbio #linkinbioideas #bentolayout #smallbusiness #contentcreator",
    slides("03", [
        "Demo page roundup: Same builder. 6 looks. Author, streamer, bakery, barber, dentist, realtor. Which one is you?",
        "Odessa Vane, a demo page for a made-up novelist: Author template, Journal theme, Premium. Cream and amber, with fanned book pages and her new book for sale.",
        "CometCozy, a demo page for a made-up streamer: Streamer template, Arcade theme, Premium. Dark arcade style with a pixel art comet and a live schedule.",
        "Morning Fold, a demo page for a made-up bakery: Shop Pro template, Linen theme, Premium. A croissant photo header, a pre-order button and product cards.",
        "Linden & Lather, a demo page for a made-up barbershop: Salon template, Mono theme, free. Black and white with a Book a chair button and a carousel of cuts.",
        "Clove & Mint Dental, a demo page for a made-up clinic: Business Card template, Mint theme, free. Mint green with a Book a cleaning button.",
        "Porch & Pine Homes, a demo page for a made-up real estate team: Real Estate template, Paper theme, free. A just listed farmhouse and a Book a showing button.",
        "Pick a look, then make it yours. All demo pages for made-up businesses, built in ContentLinks. Build your link page free at contentanchor.com.",
    ]), ig_post(), H, SIX)
add("jan03-yt-slides", D("03"), "13:00", "youtube",
    "One link page builder, 6 different looks: an author, a streamer, a bakery, a barber, a dentist and a realtor. All demo pages for made-up businesses, built with ContentLinks.\n\nBuild yours free: https://contentanchor.com",
    vid("week4/jan03-short-slides.mp4"), yt("Same Link Page Builder, 6 Different Looks #shorts"), "Same builder, 6 looks (slideshow)")
HR = "Guess the business from one detail: 6 demo pages"
add("jan03-ig-reel", D("03"), "18:30", "instagram",
    "Guess the business from one detail.\n\nFanned book pages. A pixel comet. A croissant. A barber's chair. Pick an answer before the page appears.\n\nThen the payoff: 6 businesses, one builder.\n\nAll demo pages for made-up businesses, built in ContentLinks.\n\nHow many did you get?\n\n#linkinbio #linkinbioideas #smallbusiness #contentcreator #bentolayout",
    vid("week4/reel-jan03-guess-the-look.mp4"), ig_reel(), HR, SIX, MR)
add("jan03-yt-reel", D("03"), "19:00", "youtube",
    "Guess the business from one close-up, then see the whole link page: an author, a streamer, a bakery and a barber, then a dentist and a realtor. 6 businesses, one builder. All demo pages for made-up businesses, built with ContentLinks.\n\nBuild yours free: https://contentanchor.com",
    vid("week4/reel-jan03-guess-the-look.mp4"), yt("Guess the Business From One Detail (6 Link Pages) #shorts"), HR, None, MR)
T = "Link in Bio Ideas for Authors: Guess the Business From One Detail"
add("jan03-pin-am", D("03"), "08:30", "pinterest",
    "Guess the business from one detail: fanned book pages. Florist, author or hotel? Tap to see the full link page. Link in bio ideas for authors and writers. Demo page for a made-up novelist, built in ContentLinks.",
    img("week4/pin-jan03-guess-the-business.png", "Guess the business: a close-up of fanned book pages with three answers to pick from, Florist, Author and Hotel. Caption: Tap for the answer, a demo page for a made-up business."),
    pin_meta(T, "https://contentanchor.com/demo-odessa-vane"), T, ["2026-12-10-author-journal"], MR)
T = "Link in Bio Ideas: 6 Link Page Layouts for Small Business and Creators"
add("jan03-pin-pm", D("03"), "21:30", "pinterest",
    "6 link in bio ideas from one builder: an author, a streamer, a bakery, a barber, a dentist and a realtor. One page website ideas and link page layouts to copy. Demo pages for made-up businesses, built in ContentLinks.",
    img("week4/pin-jan03-six-looks.png", "6 businesses. One builder. A grid of six link pages tagged Author, Streamer, Bakery, Barber, Dentist and Realtor: Odessa Vane, CometCozy, Morning Fold, Linden & Lather, Clove & Mint Dental and Porch & Pine Homes, all demo pages for made-up businesses."),
    pin_meta(T, TOOL), T, SIX, MR)

# ------------------------------------------------------------------ checks
errs = []
for it in items:
    t = it["text"]
    if "\u2014" in t or "\u2013" in t: errs.append(f"{it['id']}: dash")
    for a in it["assets"]:
        if a["type"] == "image":
            if not a.get("alt"): errs.append(f"{it['id']}: no alt")
            if "\u2014" in a["alt"] or "\u2013" in a["alt"]: errs.append(f"{it['id']}: dash in alt")
            if len(a["alt"]) > 500: errs.append(f"{it['id']}: alt {len(a['alt'])}")
        if not (ROOT / a["path"]).exists(): errs.append(f"{it['id']}: missing {a['path']}")
    if it["platform"] == "instagram":
        if len(re.findall(r"#\w+", t)) > 5: errs.append(f"{it['id']}: >5 hashtags")
        if len(t) > 2200: errs.append(f"{it['id']}: caption too long")
        print(f"  {it['id']}: caption {len(t)}, hashtags {len(re.findall(r'#\w+', t))}")
    if it["platform"] == "youtube":
        ti = it["metadata"]["youtube"]["title"]
        if len(ti) >= 100 or not ti.endswith("#shorts"): errs.append(f"{it['id']}: yt title {len(ti)}")
        if not t.endswith("https://contentanchor.com"): errs.append(f"{it['id']}: yt desc end")
        print(f"  {it['id']}: yt title {len(ti)}, desc {len(t)}")
    if it["platform"] == "pinterest":
        ti = it["metadata"]["pinterest"]["title"]
        if len(ti) >= 100: errs.append(f"{it['id']}: pin title {len(ti)}")
        if len(t) >= 500: errs.append(f"{it['id']}: pin desc {len(t)}")
        print(f"  {it['id']}: pin title {len(ti)}, desc {len(t)}")
    s = json.dumps(it, ensure_ascii=False)
    if "\u2014" in s or "\u2013" in s: errs.append(f"{it['id']}: dash somewhere")
print("items:", len(items))
if errs:
    print("ERRORS:\n" + "\n".join(errs)); raise SystemExit(1)

# ------------------------------------------------------------------ merge into queue.json
qp = WK / "queue.json"
q = json.loads(qp.read_text()) if qp.exists() else []
have = {x["id"] for x in q}
for it in items:
    if it["id"] in have:
        print("kept existing", it["id"])
    else:
        q.append(it)
qp.write_text(json.dumps(q, indent=1, ensure_ascii=False) + "\n")

pp = WK / "posts.json"
p = json.loads(pp.read_text()) if pp.exists() else {}
for k in ("instagram", "youtube", "pinterest"):
    p.setdefault(k, [])
for it in items:
    lst = p[it["platform"]]
    if any(x.get("id") == it["id"] for x in lst):
        continue
    e = {"id": it["id"], "date": it["date"], "time": it["time"], "status": "made", "assets": [a["path"] for a in it["assets"]]}
    if it["platform"] == "instagram":
        e.update(type="reel" if it["metadata"]["instagram"]["type"] == "reel" else "carousel",
                 caption=it["text"], alts=[a.get("alt") for a in it["assets"] if a["type"] == "image"])
    elif it["platform"] == "youtube":
        e.update(title=it["metadata"]["youtube"]["title"], description=it["text"])
    else:
        e.update(title=it["metadata"]["pinterest"]["title"], description=it["text"], url=it["metadata"]["pinterest"]["url"],
                 alt=it["assets"][0]["alt"])
    lst.append(e)
pp.write_text(json.dumps(p, indent=1, ensure_ascii=False) + "\n")
print("wrote", qp, pp)
