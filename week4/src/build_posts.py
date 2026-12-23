"""Write week4 posts.json and queue.json entries for 28-31 Dec (merge, never overwrite other items)."""
import json, os, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WK = ROOT / "week4"
IG, YT, PIN = "6b12fd1e8541f09ecb46b4bb", "6b12fdb88541f09ecb46b9ee", "6b1485ce8541f09ecb5ccfab"
BOARD = "962785295279754113"
END = "\n\nDemo page for a made-up business. Tap to see it live, then build your own link page at contentanchor.com"

def meta(folder):
    return json.loads((ROOT / "showcase" / folder / "meta.json").read_text())

def slides(day, alts):
    return [{"type": "image", "path": f"week4/dec{day}-slide-{i:02d}.png", "alt": a} for i, a in enumerate(alts, 1)]

def yt(title):
    return {"youtube": {"type": "short", "title": title, "categoryId": "26", "madeForKids": False, "privacy": "public"}}

def pin_meta(title, url):
    return {"pinterest": {"title": title, "url": url, "boardServiceId": BOARD}}

items = []
def add(id_, date, time, platform, text, assets, md, hook, showcase=None, made_with=None):
    ch = {"instagram": IG, "youtube": YT, "pinterest": PIN}[platform]
    it = {"id": id_, "date": date, "time": time, "platform": platform, "channel_id": ch, "text": text,
          "assets": assets, "metadata": md, "calendar_hook": hook, "showcase": showcase,
          "status": "made", "buffer_post_id": None}
    if made_with:
        it["made_with"] = made_with
    items.append(it)

def template_pin(day, folder, file, desc_body, theme_note):
    m = meta(folder)
    title = ("Free Link in Bio Template for " if m["tier"] == "free" else "Link in Bio Template for ") + m["niche"].title()
    title = title.replace(" And ", " and ")
    text = desc_body + " " + theme_note + END
    alt = f"Pin showing a demo {m['template']} template link page: {m['alt']}"
    url = m["demo_url"] or m["template_url"]
    add(f"dec{day}-pin-am", f"2026-12-{day}", "08:30", "pinterest", text,
        [{"type": "image", "path": f"week4/{file}", "alt": alt}], pin_meta(title, url), title, [folder])

D = lambda d: f"2026-12-{d}"
MR = "motion-reel"
def ig_post(): return {"instagram": {"type": "post", "shouldShareToFeed": True}}
def ig_reel(): return {"instagram": {"type": "reel", "shouldShareToFeed": True}}
def vid(p): return [{"type": "video", "path": p}]
def img(p, alt): return [{"type": "image", "path": p, "alt": alt}]

# ------------------------------------------------------------------ 28 Dec (Mon, Fix my bio)
template_pin("28", "2026-12-10-salon-mono", "pin-dec28-salon-mono.png",
    "A link in bio page for a barbershop: a Book a chair button, a services carousel with prices, opening hours with open now, and text and call buttons.",
    "Built with the free Salon template and Mono theme in ContentLinks.")
H = "Set up your 2027 link page in 5 steps"
add("dec28-ig-carousel", D(28), "12:30", "instagram",
    "Set up your 2027 link page in 5 steps:\n\n1. Cut the 2026 leftovers: holiday hours, ended sales, last year's giveaway\n2. Pick one thing for January and put it on top\n3. Rename every button: a verb plus what they get\n4. Put your hours, prices and contact right on the page\n5. Check your clicks in February and move the winner up\n\nTen minutes now, fewer \"is this still on?\" DMs later. Save this for 1 January.\n\nBuild your link page free at contentanchor.com\n\n#linkinbio #newyear #creatortips #smallbusinesstips #instagramtips",
    slides("28", [
        "Creator tips: set up your 2027 link page in 5 steps. Ten minutes before January gets busy.",
        "1. Cut the 2026 leftovers. Holiday hours, ended sales, last year's giveaway. If it's over, delete it. Example: Holiday sale (ended), struck out.",
        "2. Pick one thing for January. The link you most want tapped this month goes on top, and big. Example: New: book a January slot.",
        "3. Rename every button. A verb plus what they get, in 3 to 5 words. Click here becomes Get the January menu.",
        "4. Answer the DMs before they come. Opening hours, prices and how to reach you, right on the page.",
        "5. Check your clicks in February. Move the link people tap most to the top. Cut what nobody taps.",
        "One page, ready for 2027. Build your link page free at contentanchor.com.",
    ]), ig_post(), H)
add("dec28-yt-slides", D(28), "13:00", "youtube",
    "5 steps to set up your link in bio page for 2027: cut the 2026 leftovers, put one January thing on top, rename every button, add hours and contact, and check your clicks in February.\n\nBuild yours free: https://contentanchor.com",
    vid("week4/dec28-short-slides.mp4"), yt("Set Up Your 2027 Link in Bio Page in 5 Steps #shorts"), H)
HR = "Fix my bio for 2027: keep, cut or move up? (demo restaurant)"
add("dec28-ig-reel", D(28), "18:30", "instagram",
    "Fix my bio, new year edition: keep, cut or move up?\n\n8 links in, 4 out.\nCut: Christmas menu, Click here, Link 2, NYE party (sold out)\nKept: Book a table (moved to the top), Menu, Pasta classes, Opening hours\n\nTrattoria Pioggerella is a demo page for a made-up restaurant, built with the free Restaurant template and Gazette theme in ContentLinks.\n\nWhich link would you cut first?\n\n#linkinbio #fixmybio #restaurantmarketing #smallbusiness #linkinbioideas",
    vid("week4/reel-dec28-new-year-cleanup.mp4"), ig_reel(), HR, ["2026-12-08-restaurant-gazette"], MR)
add("dec28-yt-reel", D(28), "19:00", "youtube",
    "A new year link in bio cleanup: 8 links get sorted into keep, cut or move up. Out go the Christmas menu, Click here, Link 2 and a sold-out party. Book a table moves to the top. Trattoria Pioggerella is a demo page for a made-up restaurant, built with ContentLinks.\n\nClean up yours: https://contentanchor.com",
    vid("week4/reel-dec28-new-year-cleanup.mp4"), yt("Fix My Bio for 2027: Keep, Cut or Move Up? #shorts"), HR, None, MR)
T = "Link in Bio Ideas for Restaurants: Keep, Cut or Move Up for 2027"
add("dec28-pin-pm", D(28), "21:30", "pinterest",
    "New year link in bio cleanup for restaurants: cut the Christmas menu and vague links, keep the menu and classes, move Book a table to the top. Link page ideas for small business. Demo page for a made-up restaurant.",
    img("week4/pin-dec28-keep-cut-move-up.png", "Link in bio cleanup for Trattoria Pioggerella, a made-up restaurant. Cut: Christmas menu, Click here, Link 2, NYE party (sold out). Kept: Book a table in orange, Menu, Pasta classes, Opening hours. Beside it the real link page with the Reserve a table button outlined. Headline: Booking on top."),
    pin_meta(T, "https://contentanchor.com/demo-pioggerella"), T, ["2026-12-08-restaurant-gazette"], MR)

# ------------------------------------------------------------------ 29 Dec (Tue, Free tool demo)
template_pin("29", "2026-12-10-shop-pro-linen", "pin-dec29-shop-pro-linen.png",
    "A link in bio page for a bakery: a pre-order button, products with prices, a first-order discount code, opening hours with open now and swipeable menu photos.",
    "Built with the Shop Pro template and Linen theme, both Premium in ContentLinks.")
H = "Find any website's font in one hover (free Font Detector)"
add("dec29-ig-carousel", D(29), "12:30", "instagram",
    "Love the font on someone's website? Find it in one hover.\n\n1. Add the free Font Detector extension to Chrome\n2. Hover any text to see its font and size\n3. Keep two fonts: one for headlines, one for everything else\n4. Check the licence before it goes on your brand\n5. Use the same two fonts on your link page, thumbnails and carousels\n\nSave this for your 2027 brand refresh. Font Detector is free at contentanchor.com\n\n#freetools #branding #fonts #creatortips #contentcreator",
    slides("29", [
        "Free tool demo: love a site's font? Find it in one hover. A free Font Detector for Chrome, for your 2027 brand look.",
        "1. Add Font Detector to Chrome. It's a free Chrome extension. Find it at contentanchor.com.",
        "2. Hover any text. Point at a headline you like and see its font and size.",
        "3. Keep two fonts, not five. One for headlines, one for everything else. Write both down.",
        "4. Check the licence. Many fonts are free to use, some aren't. Look it up before it goes on your brand.",
        "5. Use them everywhere. Link page, thumbnails, carousels. The same two fonts, every time.",
        "Font Detector, free for Chrome. Plus a free link page for your bio. Both at contentanchor.com.",
    ]), ig_post(), H)
add("dec29-yt-slides", D(29), "13:00", "youtube",
    "Find the font on any website: add the free Font Detector extension to Chrome and hover any text to see its font and size. Then keep two fonts and use them everywhere.\n\nGet it free: https://contentanchor.com",
    vid("week4/dec29-short-slides.mp4"), yt("Find Any Website's Font in One Hover (Free Chrome Tool) #shorts"), H)
HR = "See which link actually gets clicked"
add("dec29-ig-reel", D(29), "18:30", "instagram",
    "Which link actually gets clicked? Stop guessing.\n\nCheck your clicks once a month, then make one of 3 moves:\n1. Most taps? Keep it on top.\n2. No taps? Rename it or cut it.\n3. Taps, but it sits low? Move it up.\n\nContentLinks pages have click analytics. Linden & Lather is a demo page for a made-up barbershop, built with the free Salon template and Mono theme.\n\nWhen did you last check yours?\n\n#linkinbio #creatortips #smallbusinesstips #barbershop #linkinbioideas",
    vid("week4/reel-dec29-click-check.mp4"), ig_reel(), HR, ["2026-12-10-salon-mono"], MR)
add("dec29-yt-reel", D(29), "19:00", "youtube",
    "Which link on your page actually gets clicked? Check your clicks once a month, then make one move: keep the most tapped link on top, rename or cut the one nobody taps, and move up the one that gets taps but sits low. Linden & Lather is a demo page for a made-up barbershop, built with ContentLinks.\n\nCheck yours: https://contentanchor.com",
    vid("week4/reel-dec29-click-check.mp4"), yt("See Which Link Actually Gets Clicked: 3 Moves #shorts"), HR, None, MR)
T = "Link in Bio Ideas for Barbers: 3 Moves After You Check Your Clicks"
add("dec29-pin-pm", D(29), "21:30", "pinterest",
    "Link in bio tips for barbers and small business: check your clicks once a month, keep the most tapped link on top, rename or cut what nobody taps, move up what sits low. Demo page for a made-up barbershop.",
    img("week4/pin-dec29-three-moves.png", "Infographic: One check a month, 3 moves. 1 Most taps? Keep it on top. 2 No taps? Rename it or cut it. 3 Taps, but low? Move it up. Beside it the Linden & Lather link page, a made-up barbershop, with the Book a chair button, Gift cards and Walk-ins welcome blocks numbered."),
    pin_meta(T, "https://contentanchor.com/demo-linden-and-lather"), T, ["2026-12-10-salon-mono"], MR)

# ------------------------------------------------------------------ 30 Dec (Wed, Bento layout of the week)
template_pin("30", "2026-12-10-streamer-arcade", "pin-dec30-streamer-arcade.png",
    "A link in bio page for a games streamer: a banner header with a round photo, an animated schedule heading, a merch product card and a discount code, in the Arcade theme with glow.",
    "Built with the Streamer template and Arcade theme, both Premium in ContentLinks.")
H = "Bento layout of the week: a fitness coach's page, block by block"
add("dec30-ig-carousel", D(30), "12:30", "instagram",
    "Bento layout of the week: a fitness coach's link page, block by block.\n\n1. Name and one line\n2. One big promise\n3. Two plans side by side, priced\n4. A code for the first month\n5. About, in her own words, with tags\n6. A grid of freebies\n7. One last big button: a free intro call\n\nWren Halvorsen is a demo page for a made-up coach, built with the Fitness Coach template and Lavender theme (both Premium) in ContentLinks. Steal the layout at contentanchor.com\n\n#bentolayout #linkinbio #fitnesscoach #onlinecoach #linkinbioideas",
    slides("30", [
        "Bento layout of the week: a fitness coach's page, block by block. A phone showing the Wren Halvorsen demo page for a made-up coach.",
        "1. Name and one line: Wren Halvorsen, online strength coach in San Diego. Programs that fit a busy week.",
        "2. One big promise: a violet card that says 3 lifts a week. 45 minutes each.",
        "3. Two plans, side by side: Starter Plan $79.00 per month in the app, and 1:1 Coaching $189.00 per month with a weekly call, each with its own button.",
        "4. A code for the first month: 20% off your first month on any plan, code LIFTWITHWREN.",
        "5. About, in your own words: Hi, I'm Wren, I write strength programs for people with full lives. Tags underneath: Strength, Kettlebells, Mobility, Beginners welcome.",
        "6. Free stuff in a grid: Free kettlebell week, Sunday training notes and My home gym kit list.",
        "7. One last big button: Free 15 minute intro call. Tell me your goal.",
        "Steal this layout: promise, plans, code, one big button. Wren Halvorsen is a demo page for a made-up coach. Build your own bento link page free at contentanchor.com.",
    ]), ig_post(), H, ["2026-12-08-fitness-coach-lavender"])
add("dec30-yt-slides", D(30), "13:00", "youtube",
    "A fitness coach's link page, block by block: name and one line, one big promise, two priced plans, a first-month code, about, a grid of freebies and one big last button. Demo page for a made-up coach, built with ContentLinks.\n\nBuild yours: https://contentanchor.com",
    vid("week4/dec30-short-slides.mp4"), yt("Steal This Fitness Coach's Bento Link Page Layout #shorts"), H)
HR = "From blueprint to built: a coach's bento page (demo page)"
add("dec30-ig-reel", D(30), "18:30", "instagram",
    "From blueprint to built: a fitness coach's link page, block by block.\n\nHeader, one big promise, two priced plans, a first-month code, about, a paid form check, a grid of freebies, one big last button.\n\nSteal the blueprint. Swap in your own blocks.\n\nWren Halvorsen is a demo page for a made-up coach, built with the Fitness Coach template and Lavender theme, both Premium in ContentLinks.\n\n#bentolayout #linkinbio #fitnesscoach #creatortips #linkinbioideas",
    vid("week4/reel-dec30-blueprint-bento.mp4"), ig_reel(), HR, ["2026-12-08-fitness-coach-lavender"], MR)
add("dec30-yt-reel", D(30), "19:00", "youtube",
    "A link page drawn as a blueprint, then built block by block: header, promise, two priced plans, a first-month code, about, a paid form check, freebies and one big last button. Wren Halvorsen is a demo page for a made-up coach, built with ContentLinks.\n\nSteal the layout: https://contentanchor.com",
    vid("week4/reel-dec30-blueprint-bento.mp4"), yt("Bento Link Page Layout: From Blueprint to Built #shorts"), HR, None, MR)
T = "Bento Link Page Layout Ideas for Fitness Coaches: Blueprint vs Built"
add("dec30-pin-pm", D(30), "21:30", "pinterest",
    "Bento link page layout idea for fitness coaches: a blueprint of the page next to the built version. Header, one big promise, two priced plans side by side. Link in bio ideas for coaches. Demo page for a made-up coach.",
    img("week4/pin-dec30-blueprint-vs-built.png", "Two versions of the top of a fitness coach link page side by side. Left, a blueprint: outlined blocks labelled Header: name and one line, Promise, Plan and price, Plan and price. Right, the built Wren Halvorsen demo page with a kettlebell header, 3 lifts a week card and two priced plans. Headline: Steal the blueprint."),
    pin_meta(T, "https://contentanchor.com/demo-wren-halvorsen"), T, ["2026-12-08-fitness-coach-lavender"], MR)

# ------------------------------------------------------------------ 31 Dec (Thu, Creator tips)
T = "Bio Ideas for Streamers: What You Do + When You're Live"
add("dec31-pin-am", D(31), "08:30", "pinterest",
    "Bio formula for streamers and creators who go live: what you do plus when to find you. Example from a demo page: cozy games, soft music and a very kind chat, live Tuesday, Thursday and Saturday. Instagram bio ideas for 2027.",
    img("week4/pin-dec31-bio-formula-streamers.png", "A slot machine landed on the bio formula What you do + when, for creators who go live. Below it the CometCozy header from a made-up streamer's link page: Cozy games, soft music and a very kind chat. Live Tuesday, Thursday and Saturday."),
    pin_meta(T, "https://contentanchor.com/demo-cometcozy"), T, ["2026-12-10-streamer-arcade"], MR)
H = "New year, new bio: 5 bios to fill in"
add("dec31-ig-carousel", D(31), "12:30", "instagram",
    "New year, new bio. 5 bios to fill in:\n\n1. What you make + where\n2. What you do + when\n3. Who you help + what they get\n4. What's new + where to get it\n5. One line only you could write\n\nThen put whatever your bio promises at the top of your link page.\n\nSave this for 1 January. Build your link page free at contentanchor.com\n\n#instagrambio #linkinbio #newyear #creatortips #instagramtips",
    slides("31", [
        "Creator tips: new year, new bio. 5 bios to fill in. Copy one, swap in your words.",
        "1. What you make plus where: [What you make] in [your town]. Example: Sourdough and croissants, baked in Minneapolis.",
        "2. What you do plus when: [What you do]. [When to find you]. Example: Cozy games, kind chat. Live Tue, Thu and Sat.",
        "3. Who you help plus what they get: [Your job] for [who]. [What they get]. Example: Strength coach for busy parents. Plans for 3 days a week.",
        "4. What's new plus where to get it: New: [this month's thing]. [Where to tap]. Example: New: January class dates. Book at the link below.",
        "5. One line only you could write: [What you do], [a detail only you'd say]. Example: Watercolor foxes and wildflowers, painted in Maine.",
        "Then match your link page: whatever your bio promises goes first. Build yours free at contentanchor.com.",
    ]), ig_post(), H)
add("dec31-yt-slides", D(31), "13:00", "youtube",
    "5 Instagram bio formulas to fill in for 2027: what you make plus where, what you do plus when, who you help plus what they get, what's new plus where to get it, and one line only you could write.\n\nThen build the page: https://contentanchor.com",
    vid("week4/dec31-short-slides.mp4"), yt("5 Instagram Bio Formulas to Fill In for 2027 #shorts"), H)
HR = "New year, new bio: 3 bio formulas that get clicks"
add("dec31-ig-reel", D(31), "18:30", "instagram",
    "New year, new bio: 3 formulas, 3 examples.\n\n1. What you make + where\n\"Fades, beards and hot towel shaves in Lawrenceville, Pittsburgh\"\n\n2. What you do + when\n\"Cozy games, soft music and a very kind chat. Live Tuesday, Thursday and Saturday.\"\n\n3. Who you are + what they get\n\"Online strength coach in San Diego. Programs that fit a busy week.\"\n\nAll three are demo pages for made-up businesses, built with ContentLinks.\n\nWhich formula is yours?\n\n#instagrambio #linkinbio #creatortips #newyear #instagramtips",
    vid("week4/reel-dec31-bio-formulas.mp4"), ig_reel(), HR,
    ["2026-12-10-salon-mono", "2026-12-10-streamer-arcade", "2026-12-08-fitness-coach-lavender"], MR)
add("dec31-yt-reel", D(31), "19:00", "youtube",
    "3 bio formulas, each with an example from a demo link page: what you make plus where, what you do plus when, and who you are plus what people get. All three are demo pages for made-up businesses, built with ContentLinks.\n\nWrite yours, then build the page: https://contentanchor.com",
    vid("week4/reel-dec31-bio-formulas.mp4"), yt("New Year, New Bio: 3 Bio Formulas to Copy #shorts"), HR, None, MR)
T = "Instagram Bio Ideas: 3 Bio Formulas With Examples for 2027"
add("dec31-pin-pm", D(31), "21:30", "pinterest",
    "Instagram bio ideas for 2027: 3 bio formulas with real examples from demo link pages. What you make plus where, what you do plus when, who you are plus what they get. Bio ideas for small business and creators.",
    img("week4/pin-dec31-bio-formulas.png", "3 bio formulas to copy for 2027, each next to a header from a made-up business's link page: What you make plus where, Linden & Lather barbershop. What you do plus when, CometCozy streamer. Who you are plus what they get, Wren Halvorsen strength coach."),
    pin_meta(T, "https://contentanchor.com/link-in-bio-tool"), T,
    ["2026-12-10-salon-mono", "2026-12-10-streamer-arcade", "2026-12-08-fitness-coach-lavender"], MR)

# ------------------------------------------------------------------ checks
errs = []
for it in items:
    t = it["text"]
    if "—" in t or "–" in t: errs.append(f"{it['id']}: dash")
    for a in it["assets"]:
        if a["type"] == "image":
            if not a.get("alt"): errs.append(f"{it['id']}: no alt")
            if "—" in a["alt"]: errs.append(f"{it['id']}: dash in alt")
        if not (ROOT / a["path"]).exists(): errs.append(f"{it['id']}: missing {a['path']}")
    if it["platform"] == "instagram":
        if len(re.findall(r"#\w+", t)) > 5: errs.append(f"{it['id']}: >5 hashtags")
        if len(t) > 2200: errs.append(f"{it['id']}: caption too long")
    if it["platform"] == "youtube":
        ti = it["metadata"]["youtube"]["title"]
        if len(ti) >= 100 or not ti.endswith("#shorts"): errs.append(f"{it['id']}: yt title {len(ti)}")
        if not t.endswith("https://contentanchor.com"): errs.append(f"{it['id']}: yt desc end")
        if len(t) > 5000: errs.append(f"{it['id']}: yt desc long")
    if it["platform"] == "pinterest":
        ti = it["metadata"]["pinterest"]["title"]
        if len(ti) >= 100: errs.append(f"{it['id']}: pin title {len(ti)}")
        if len(t) >= 500: errs.append(f"{it['id']}: pin desc {len(t)}")
        print(f"  {it['id']}: pin title {len(ti)}, desc {len(t)}")
    for k in ("metadata",):
        s = json.dumps(it[k], ensure_ascii=False)
        if "—" in s: errs.append(f"{it['id']}: dash in metadata")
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

# posts.json (captions), same shape as week2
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
        e.update(type=it["metadata"]["instagram"]["type"] if it["metadata"]["instagram"]["type"] == "reel" else "carousel",
                 caption=it["text"], alts=[a.get("alt") for a in it["assets"] if a["type"] == "image"])
    elif it["platform"] == "youtube":
        e.update(title=it["metadata"]["youtube"]["title"], description=it["text"])
    else:
        e.update(title=it["metadata"]["pinterest"]["title"], description=it["text"], url=it["metadata"]["pinterest"]["url"],
                 alt=it["assets"][0]["alt"])
    lst.append(e)
pp.write_text(json.dumps(p, indent=1, ensure_ascii=False) + "\n")
print("wrote", qp, pp)
