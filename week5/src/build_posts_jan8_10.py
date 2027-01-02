"""Write week5 posts.json and queue.json entries for 8-10 Jan 2027 (merge, never overwrite other items)."""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WK = ROOT / "week5"
IG, YT, PIN = "6b12fd1e8541f09ecb46b4bb", "6b12fdb88541f09ecb46b9ee", "6b1485ce8541f09ecb5ccfab"
BOARD = "962785295279754113"
MR = "motion-reel"
TOOL = "https://contentanchor.com/link-in-bio-tool"
YTEND = "\n\nBuild yours free: https://contentanchor.com"

def slides(day, alts):
    return [{"type": "image", "path": f"week5/jan{day}-slide-{i:02d}.png", "alt": a} for i, a in enumerate(alts, 1)]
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

MF = ["2026-12-10-shop-pro-linen-blocks", "2026-12-10-shop-pro-linen"]
KET = ["2026-12-10-podcast-cobalt"]
FIVE = ["2026-12-08-salon-candy", "2026-12-08-creator-pro-neon", "2026-12-08-florist-peach-sky", "2026-12-08-creative-grid-poster", "2026-12-08-restaurant-gazette"]
MFURL = "https://contentanchor.com/demo-morning-fold"

# ------------------------------------------------------------------ 8 Jan (Fri, Small business use case)
H = "5 blocks that do a bakery's talking (demo bakery)"
add("jan08-ig-carousel", D("08"), "12:30", "instagram",
    "5 blocks that do a bakery's talking.\n\nCustomers ask the same things every morning. Let the link page answer:\n\n1. A pre-order button, first\n2. Products with prices\n3. A code for first orders\n4. Hours that say open now\n5. Photos people swipe\n\nMorning Fold is a demo page for a made-up bakery, built with the Shop Pro template and Linen theme (both Premium) in ContentLinks.\n\nThe same order works for a cafe, a cake studio or any shop that takes orders.\n\nSend this to a baker friend.\n\nBuild yours free at contentanchor.com\n\n#linkinbio #bakery #smallbusinesstips #linkinbioideas #bakerybusiness",
    slides("08", [
        "Small business use case: 5 blocks that do a bakery's talking. Pre-orders, prices, a code, hours and photos, on one link page. A phone shows the Morning Fold demo page for a made-up bakery.",
        "1. A pre-order button, first: a brown Pre-order Saturday pastries button, one tap to the pre-order page.",
        "2. Products with prices: a product card with a croissant photo, Croissant box of six, $24.00, and a Pre-order button.",
        "3. A code for first orders: a card that says 10% off your first pre-order with the code FIRSTFOLD, copied with one tap.",
        "4. Hours that say open now: a Bakery hours block with an Open now, closes 14:00 label and the hours for each day.",
        "5. Photos people swipe: a photo carousel showing Cardamom buns, $5 each, Saturdays only.",
        "Steal this order: 1 pre-order button, 2 products with prices, 3 first-order code, 4 hours, open now, 5 photo carousel, next to the whole Morning Fold page, a demo page for a made-up bakery.",
        "Let your page take the order. Build your own bakery, cafe or shop link page free at contentanchor.com.",
    ]), ig_post(), H, MF)
add("jan08-yt-slides", D("08"), "13:00", "youtube",
    "5 blocks for a bakery's link in bio page: a pre-order button first, products with prices, a code for first orders, hours that say open now and a photo carousel. Morning Fold is a demo page for a made-up bakery, built with ContentLinks." + YTEND,
    vid("week5/jan08-short-slides.mp4"), yt("5 Blocks for a Bakery Link in Bio Page #shorts"), "5 blocks for a bakery's link page (slideshow)")
HR = "A bakery link page that works like a vending machine (demo bakery)"
add("jan08-ig-reel", D("08"), "18:30", "instagram",
    "A link page that works like a vending machine.\n\nPick a block, get what you came for:\nA1 Pre-order button\nB1 Product card\nB2 Discount code\nC1 Opening hours\nC2 Photo carousel\n\nThen all 5 on one real page.\n\nMorning Fold is a demo page for a made-up bakery, built in ContentLinks.\n\nWhich block would you press first?\n\n#linkinbio #bakery #smallbusiness #linkinbioideas #smallbusinesstips",
    vid("week5/reel-jan08-bakery-vending-machine.mp4"), ig_reel(), HR, MF, MR)
add("jan08-yt-reel", D("08"), "19:00", "youtube",
    "A bakery link page that works like a vending machine: pick a block and see what it does. Pre-order button, product card, discount code, opening hours and a photo carousel, then all 5 on one real page. Morning Fold is a demo page for a made-up bakery, built with ContentLinks." + YTEND,
    vid("week5/reel-jan08-bakery-vending-machine.mp4"), yt("This Bakery Link Page Works Like a Vending Machine #shorts"), HR, None, MR)
add("jan08-pin-am", D("08"), "08:30", "pinterest",
    "Link in bio ideas for bakeries: a pre-order button, product cards with prices, a first-order discount code, opening hours that say open now and a photo carousel. Demo page for a made-up bakery. Tap to see it live, then build your own link page at contentanchor.com",
    img("week5/pin-jan08-vending-machine.png", "A link page that works like a vending machine: a cream vending machine drawn around 5 real blocks from the Morning Fold demo page for a made-up bakery, in slots A1, B1, B2, C1 and C2: a pre-order button, a product card, a discount code, opening hours and a photo carousel."),
    pin_meta("Link in Bio Ideas for Bakeries: 5 Blocks That Work Like a Vending Machine", MFURL),
    "Link in Bio Ideas for Bakeries: 5 Blocks That Work Like a Vending Machine", MF, MR)
add("jan08-pin-pm", D("08"), "21:30", "pinterest",
    "Bakery link in bio ideas: the anatomy of a link page that takes pre-orders. Pre-order button, product cards, discount code, opening hours, photo carousel. Demo page for a made-up bakery, built in ContentLinks.",
    img("week5/pin-jan08-bakery-anatomy.png", "5 blocks, one link page: the whole Morning Fold demo page for a made-up bakery with 5 numbered callouts: pre-order button, one tap to order; product cards, photo, price, order; discount code, copied in one tap; opening hours, open now at a glance; carousel, swipe then tap."),
    pin_meta("Bakery Link in Bio Ideas: Anatomy of a Link Page That Takes Pre-orders", MFURL),
    "Bakery Link in Bio Ideas: Anatomy of a Link Page That Takes Pre-orders", MF, MR)

# ------------------------------------------------------------------ 9 Jan (Sat, Checklist to save)
H = "Before you post your link in bio: 7 checks"
add("jan09-ig-carousel", D("09"), "12:30", "instagram",
    "Before you post your link in bio, run these 7 checks:\n\n1. Say what you do in one line\n2. Newest thing on top\n3. Every button says where it goes\n4. Tap every link on your phone\n5. One easy way to reach you\n6. Dates and hours still right\n7. Cut what's expired\n\nSave this for the next time you change your link.\n\nBuild a link page that passes, free at contentanchor.com\n\n#linkinbio #instagramtips #creatortips #smallbusinesstips #linkinbioideas",
    slides("09", [
        "Checklist to save: before you post your link in bio, 7 checks. Run it every time you change your link.",
        "1. Say what you do in one line. A stranger should know what you sell, make or teach after one read.",
        "2. Newest thing on top. This week's drop, episode or booking goes first, not last.",
        "3. Every button says where it goes. People tap what they understand. Click here, crossed out, becomes Listen on Spotify.",
        "4. Tap every link on your phone. Open each one yourself. A broken link loses the visit.",
        "5. One easy way to reach you. An email, a call or a WhatsApp button that works.",
        "6. Dates and hours still right. Old hours and past events make people doubt the rest of the page.",
        "7. Cut what's expired. Sold out, ended, last season: take it down or move it to the bottom.",
        "Save this. Post it with confidence. Build a link page that passes, free at contentanchor.com.",
    ]), ig_post(), H)
add("jan09-yt-slides", D("09"), "13:00", "youtube",
    "7 checks before you post your link in bio: say what you do in one line, newest thing on top, buttons that say where they go, tap every link on your phone, one easy way to reach you, dates and hours still right, and cut what's expired." + YTEND,
    vid("week5/jan09-short-slides.mp4"), yt("7 Checks Before You Post Your Link in Bio #shorts"), "7 checks before you post your link (slideshow)")
HR = "Pre-flight check: 5 checks before you post your link in bio (demo podcast)"
add("jan09-ig-reel", D("09"), "18:30", "instagram",
    "Pre-flight check before you post your link in bio.\n\nSays what it is.\nNewest on top.\nButtons say where they go.\nEvery link tested.\nEasy to reach you.\n\nCleared to post.\n\nThe Kettle Hour is a demo page for a made-up podcast, built in ContentLinks.\n\nSave this for your next update.\n\n#linkinbio #creatortips #podcasting #instagramtips #linkinbioideas",
    vid("week5/reel-jan09-preflight-check.mp4"), ig_reel(), HR, KET, MR)
add("jan09-yt-reel", D("09"), "19:00", "youtube",
    "A pre-flight check for your link in bio, run on a real page: says what it is, newest on top, buttons that say where they go, every link tested, easy to reach you. Cleared to post. The Kettle Hour is a demo page for a made-up podcast, built with ContentLinks." + YTEND,
    vid("week5/reel-jan09-preflight-check.mp4"), yt("Pre-Flight Check for Your Link in Bio #shorts"), HR, None, MR)
add("jan09-pin-am", D("09"), "08:30", "pinterest",
    "Link in bio checklist for podcasters and creators: say what it is, put the newest episode on top, use buttons that say where they go, test every link and make it easy to reach you. Demo page for a made-up podcast. Tap to see it live, then build your own link page at contentanchor.com",
    img("week5/pin-jan09-preflight-check.png", "Pre-flight check, 5 checks before you post your link in bio: The Kettle Hour demo page for a made-up podcast next to a checklist, with Says what it is, Newest on top and Buttons say where ticked, and Every link tested and Easy to reach you still open."),
    pin_meta("Link in Bio Checklist for Podcasters: 5 Checks Before You Post", "https://contentanchor.com/demo-the-kettle-hour"),
    "Link in Bio Checklist for Podcasters: 5 Checks Before You Post", KET, MR)
add("jan09-pin-pm", D("09"), "21:30", "pinterest",
    "Link in bio checklist to save: says what it is, newest on top, buttons that say where they go, every link tested, easy to reach you. Run it before you post. Link page ideas for creators and small business.",
    img("week5/pin-jan09-cleared-to-post.png", "Cleared to post: all 5 link in bio checks ticked, says what it is, newest on top, buttons say where, every link tested, easy to reach you, with a CLEARED TO POST stamp over The Kettle Hour demo page for a made-up podcast. Save this for your next update."),
    pin_meta("Link in Bio Checklist: 5 Checks Before You Post Your Link Page", TOOL),
    "Link in Bio Checklist: 5 Checks Before You Post Your Link Page", KET, MR)

# ------------------------------------------------------------------ 10 Jan (Sun, Demo page roundup)
H = "5 link pages, 1 idea to steal from each (demo pages)"
add("jan10-ig-carousel", D("10"), "12:30", "instagram",
    "5 link pages. 1 idea to steal from each.\n\n1. Put prices on the photos\n2. Dates people can act on, right above a tickets button\n3. A first-order code up top\n4. Mix big and small tiles\n5. One clear button under the photo\n\nAll 5 are demo pages for made-up businesses: a nail salon, a musician, a florist, a photographer and a trattoria, built with ContentLinks.\n\nWhich one are you stealing?\n\nBuild yours free at contentanchor.com\n\n#linkinbio #linkinbioideas #smallbusiness #creatortips #webdesign",
    slides("10", [
        "Demo page roundup: 5 link pages, 1 idea to steal from each. All demo pages for made-up businesses, built with ContentLinks.",
        "1. Put prices on the photos: the Taffy + Tint demo page for a made-up nail salon, with Script nail art, from $70, written on the photo.",
        "2. Dates people can act on: the Koel Static demo page for a made-up musician, with 3 show dates right above a Get tickets button.",
        "3. A first-order code up top: the Sorrel & Plum demo page for a made-up florist, with the code PLUMFIRST right under the header.",
        "4. Mix big and small tiles: the Maren Tolliver demo page for a made-up photographer, with one big photo tile and smaller tiles for a shoot, prints and 3 photo series.",
        "5. One clear button under the photo: the Trattoria Pioggerella demo page for a made-up trattoria, with a Reserve a table button under the pasta photo.",
        "Steal an idea. Pick one, build yours. Make your own link page free at contentanchor.com.",
    ]), ig_post(), H, FIVE)
add("jan10-yt-slides", D("10"), "13:00", "youtube",
    "5 link in bio ideas from 5 demo pages: prices on the photos, dates above a tickets button, a first-order code up top, big and small tiles, and one clear button under the photo. All demo pages for made-up businesses, built with ContentLinks." + YTEND,
    vid("week5/jan10-short-slides.mp4"), yt("5 Link Pages, 1 Idea to Steal From Each #shorts"), "5 link pages, 1 idea each (slideshow)")
HR = "Endless zoom: 5 link in bio ideas to steal (demo pages)"
add("jan10-ig-reel", D("10"), "18:30", "instagram",
    "Keep watching. It doesn't stop.\n\n5 link pages, 1 idea to steal from each:\nPrices on the photos.\nDates with a tickets button.\nA first-order code up top.\nBig and small tiles.\nOne button under the photo.\n\nAll demo pages for made-up businesses, built in ContentLinks.\n\nWhich idea are you taking?\n\n#linkinbio #linkinbioideas #smallbusiness #creatortips #webdesign",
    vid("week5/reel-jan10-idea-zoom.mp4"), ig_reel(), HR, FIVE, MR)
add("jan10-yt-reel", D("10"), "19:00", "youtube",
    "An endless zoom through 5 link pages, with 1 idea to steal from each: prices on the photos, dates with a tickets button, a first-order code up top, big and small tiles, one button under the photo. All demo pages for made-up businesses, built with ContentLinks." + YTEND,
    vid("week5/reel-jan10-idea-zoom.mp4"), yt("Endless Zoom: 5 Link in Bio Ideas to Steal #shorts"), HR, None, MR)
add("jan10-pin-am", D("10"), "08:30", "pinterest",
    "Link page ideas for florists and small shops: put a first-order discount code right under your header, so new visitors see it before they scroll. Demo page for a made-up florist. Tap to see it live, then build your own link page at contentanchor.com",
    img("week5/pin-jan10-first-order-code.png", "Idea 3 of 5, a first-order code up top: the Sorrel & Plum demo page for a made-up florist, with an orange box round the line New here? 10% off your first bouquet and the code PLUMFIRST, under a peony photo header."),
    pin_meta("Link Page Ideas for Florists: Put a First-Order Code Up Top", "https://contentanchor.com/demo-sorrel-plum"),
    "Link Page Ideas for Florists: Put a First-Order Code Up Top", ["2026-12-08-florist-peach-sky"], MR)
add("jan10-pin-pm", D("10"), "21:30", "pinterest",
    "5 link in bio ideas to steal: prices on the photos, dates with a tickets button, a first-order code up top, big and small tiles, one button under the photo. Link page layout ideas from demo pages for made-up businesses.",
    img("week5/pin-jan10-five-ideas.png", "5 ideas to steal, a list of 5 real crops from demo pages for made-up businesses: prices on the photos, a nail salon; dates with a tickets button, a musician; a first-order code up top, a florist; big and small tiles, a photographer; one button under the photo, a trattoria."),
    pin_meta("5 Link in Bio Ideas to Steal: Link Page Layout Ideas for Small Business", TOOL),
    "5 Link in Bio Ideas to Steal: Link Page Layout Ideas for Small Business", FIVE, MR)

# ------------------------------------------------------------------ checks
errs = []
for it in items:
    t = it["text"]
    for a in it["assets"]:
        if a["type"] == "image":
            if not a.get("alt"): errs.append(f"{it['id']}: no alt")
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
