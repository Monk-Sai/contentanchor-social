"""Write week5 posts.json and queue.json entries for 4-7 Jan 2027 (merge, never overwrite other items)."""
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

SPECK = ["2026-12-08-link-hub-midnight"]
HAT = ["2026-12-10-creative-grid-editor", "2026-12-10-creative-grid-variants"]
CASA = ["2026-12-08-boutique-hotel-atelier"]
FOUR = ["2026-12-08-salon-candy", "2026-12-08-creator-pro-neon", "2026-12-08-creative-grid-poster", "2026-12-08-florist-peach-sky"]

# ------------------------------------------------------------------ 4 Jan (Mon, Fix my bio)
T = "Link in Bio Ideas for Potters: Anatomy of a Clear Bio"
add("jan04-pin-am", D("04"), "08:30", "pinterest",
    "Link in bio ideas for potters and makers: say what you make, say where you are, put the newest drop first, then one clear button. Anatomy of a demo page for a made-up pottery studio, built in ContentLinks.",
    img("week5/pin-jan04-bio-anatomy.png", "The real page: the Speckle & Spin link page for a made-up pottery studio, with 4 numbered pins: 1 what you make and 2 where, under the line Mugs and bowls thrown by hand in Bengaluru, 3 the newest thing first on the Ragi Speckle mugs card, 4 one clear Shop the studio button."),
    pin_meta(T, "https://contentanchor.com/demo-speckle-spin"), T, SPECK, MR)
H = "Fix my bio: 4 edits to a vague bio (demo pottery studio)"
add("jan04-ig-carousel", D("04"), "12:30", "instagram",
    "This bio says nothing: \"just a girl who loves clay. based: everywhere lol. dm for orders. link below.\"\n\n4 edits fix it:\n1. Say what you make\n2. Say where you are\n3. Put the newest thing first\n4. One clear button that names where it goes\n\nSwipe for the before and after. Speckle & Spin is a demo page for a made-up pottery studio, built with a free template and theme.\n\nSend this to a friend whose bio needs it.\n\nFix yours free at contentanchor.com\n\n#linkinbio #instagrambio #fixmybio #smallbusiness #handmade",
    slides("04", [
        "Fix my bio: This bio says nothing. 4 edits fix it. A made-up pottery studio's bio, rewritten line by line.",
        "Edit 1, say what you make: just a girl who loves clay, crossed out, becomes Mugs and bowls thrown by hand.",
        "Edit 2, say where you are: based: everywhere lol, crossed out, becomes in Bengaluru.",
        "Edit 3, newest thing first: dm for orders, crossed out, becomes New drop: Ragi Speckle mugs.",
        "Edit 4, one clear button: link below, crossed out, becomes Shop the studio.",
        "After: the Speckle & Spin link page on a phone, a demo page for a made-up pottery studio, with what, where, the newest drop and one button at the top.",
        "Edit 5, read it out loud: if a stranger can't say what you sell and where after one read, edit again.",
        "Fix yours, free. Build a link page that says what you do at contentanchor.com",
    ]), ig_post(), H, SPECK)
add("jan04-yt-slides", D("04"), "13:00", "youtube",
    "Fix my bio: a vague bio rewritten in 4 edits. Say what you make, say where you are, put the newest thing first, and use one clear button. The bio is made up; Speckle & Spin is a demo page for a made-up pottery studio, built with ContentLinks." + YTEND,
    vid("week5/jan04-short-slides.mp4"), yt("Fix My Bio: 4 Edits That Make a Link in Bio Clear #shorts"), "Fix my bio: 4 edits (slideshow)")
H = "Watch a bio fix itself in 4 edits (demo pottery studio)"
add("jan04-ig-reel", D("04"), "18:30", "instagram",
    "Watch a bio fix itself in 4 edits.\n\nWhat you make. Where you are. The newest thing first. One clear button.\n\nThen the real page, and the before and after side by side.\n\nThe bio is made up and Speckle & Spin is a demo page for a made-up pottery studio, built in ContentLinks.\n\nWhich edit does your bio need?\n\n#linkinbio #fixmybio #instagrambio #smallbusiness #handmade",
    vid("week5/reel-jan04-fix-my-bio-edits.mp4"), ig_reel(), H, SPECK, MR)
add("jan04-yt-reel", D("04"), "19:00", "youtube",
    "A vague bio fixes itself in 4 edits: what you make, where you are, the newest thing first, one clear button. Then the real link page and a before and after. The bio is made up; Speckle & Spin is a demo page for a made-up pottery studio, built with ContentLinks." + YTEND,
    vid("week5/reel-jan04-fix-my-bio-edits.mp4"), yt("Watch This Bio Fix Itself in 4 Edits #shorts"), H, None, MR)
T = "Bio Ideas for Small Business: Before and After a 4 Edit Fix"
add("jan04-pin-pm", D("04"), "21:30", "pinterest",
    "Instagram bio ideas for small business, before and after: a vague bio with no product, no place and a link below button, next to a link page that says what, where, the newest drop and one button. Demo page for a made-up pottery studio.",
    img("week5/pin-jan04-before-after.png", "Same studio. Clearer bio. 4 edits. Before: a made-up bio card with every line crossed out, just a girl who loves clay, based: everywhere lol, dm for orders, link below. After: the real Speckle & Spin link page with its newest drop and a Shop the studio button."),
    pin_meta(T, "https://contentanchor.com/demo-speckle-spin"), T, SPECK, MR)

# ------------------------------------------------------------------ 5 Jan (Tue, Free tool demo)
T = "Link Page Design Ideas: How Long Does a New Look Take?"
add("jan05-pin-am", D("05"), "08:30", "pinterest",
    "How long does a whole new look take for your link page? Guess first, then watch the real ContentLinks editor switch an illustrator's page from Paper to Peach Sky. Link page design ideas; demo page for a made-up illustrator, Premium themes.",
    img("week5/pin-jan05-guess-how-long.png", "Tool demo, guess first: How long does a whole new look take? A 10 seconds, B 10 minutes, C an afternoon, over the ContentLinks editor showing the Hattie Rook demo page for a made-up illustrator."),
    pin_meta(T, "https://contentanchor.com/demo-hattie-rook"), T, HAT, MR)
H = "New look for 2027? 5 checks before you switch your link page theme"
add("jan05-ig-carousel", D("05"), "12:30", "instagram",
    "New look for 2027? Switching your link page theme takes one tap in ContentLinks. Check these 5 things first:\n\n1. Your header still reads\n2. Your first button still pops\n3. Keep the blocks you styled by hand (there's a tick box for it)\n4. Check it on your phone\n5. Not you? Undo is right there\n\nSlide 2 is the same demo page in two themes, Paper and Peach Sky, both Premium. Hattie Rook is a made-up illustrator.\n\nSave this for your next refresh.\n\nTry the editor free at contentanchor.com\n\n#linkinbio #linkinbioideas #brandrefresh #contentcreator #smallbusiness",
    slides("05", [
        "Free tool demo: New look for 2027? Check these 5 first. Switching your link page theme takes one tap in ContentLinks.",
        "Same page, two themes: the Hattie Rook demo page for a made-up illustrator in Paper and in Peach Sky, both Premium. Text, photos and links stay put.",
        "Check 1, your header still reads: check your name and photo against the new background.",
        "Check 2, your first button still pops: it should be the easiest thing on the page to spot.",
        "Check 3, keep what you styled by hand: the editor can keep blocks you restyled since the last theme.",
        "Check 4, check it on your phone: that's where visitors see it. Scroll top to bottom once.",
        "Check 5, not you? Undo: an Undo shows up right after the switch.",
        "A new look, one tap away. Try the ContentLinks editor free at contentanchor.com",
    ]), ig_post(), H, HAT)
add("jan05-yt-slides", D("05"), "13:00", "youtube",
    "Changing your link page theme takes one tap. Before you do: check your header, keep your first button easy to spot, keep blocks you styled by hand, look at it on your phone, and know where Undo is. Hattie Rook is a demo page for a made-up illustrator; Paper and Peach Sky are Premium themes in ContentLinks." + YTEND,
    vid("week5/jan05-short-slides.mp4"), yt("Before You Change Your Link Page Theme: 5 Checks #shorts"), "New look? 5 checks (slideshow)")
H = "How long does a whole new look take? Real editor, real stopwatch"
add("jan05-ig-reel", D("05"), "18:30", "instagram",
    "How long does a whole new look take? A) 10 seconds B) 10 minutes C) an afternoon.\n\nThe stopwatch runs in real time over a real screen recording of the ContentLinks editor: Settings, Themes, one tap on Peach Sky. Every block restyled. This one took 11 seconds.\n\nHattie Rook is a demo page for a made-up illustrator. Paper and Peach Sky are Premium themes.\n\nWhat did you guess?\n\n#linkinbio #linkinbioideas #contentcreator #smallbusiness #tooldemo",
    vid("week5/reel-jan05-new-look-timer.mp4"), ig_reel(), H, HAT, MR)
add("jan05-yt-reel", D("05"), "19:00", "youtube",
    "Guess first: 10 seconds, 10 minutes or an afternoon? A real screen recording of the ContentLinks phone editor switching a page from Paper to Peach Sky, with a real-time stopwatch. This one took 11 seconds. Hattie Rook is a demo page for a made-up illustrator; both themes are Premium." + YTEND,
    vid("week5/reel-jan05-new-look-timer.mp4"), yt("How Long Does a New Link Page Look Take? (Real Time) #shorts"), H, None, MR)
T = "Link Page Theme Ideas for Illustrators: Paper vs Peach Sky"
add("jan05-pin-pm", D("05"), "21:30", "pinterest",
    "Link page theme ideas for illustrators and artists: the same page in Paper and in Peach Sky. One tap restyles every block; text, photos and links stay. Which would you pick? Demo page for a made-up illustrator, both themes Premium.",
    img("week5/pin-jan05-paper-vs-peach.png", "One tap. New look. Text, photos and links stay. The Hattie Rook demo page for a made-up illustrator in the ContentLinks editor, side by side in the Paper theme and the Peach Sky theme, with a Peach Sky applied note. Both themes are Premium."),
    pin_meta(T, "https://contentanchor.com/demo-hattie-rook"), T, HAT, MR)

# ------------------------------------------------------------------ 6 Jan (Wed, Bento layout of the week)
T = "Hotel Link in Bio Ideas: What Goes First on Your Link Page?"
add("jan06-pin-am", D("06"), "08:30", "pinterest",
    "Hotel link in bio ideas: a hero photo, quick facts, rooms with prices, a swipeable photo, a book-direct code, WhatsApp and FAQs. Which block goes first? Tiles from a demo page for a made-up boutique hotel, built in ContentLinks.",
    img("week5/pin-jan06-what-goes-first.png", "Bento layout of the week: Steal this hotel's link page. What goes first? Ten real blocks from the Casa Laterita demo page for a made-up hotel, scattered around an empty page outline: hero photo, quick facts, two room cards with prices, a courtyard photo, a host quote, a discount code and a deposit card."),
    pin_meta(T, "https://contentanchor.com/demo-casa-laterita"), T, CASA, MR)
H = "Bento layout of the week: a boutique hotel's page, block by block"
add("jan06-ig-carousel", D("06"), "12:30", "instagram",
    "Bento layout of the week: a boutique hotel's link page, block by block.\n\n1. Hero photo and name\n2. Three quick facts\n3. Rooms, priced, each with its own book button\n4. One swipeable photo\n5. A book-direct code and a deposit card\n6. WhatsApp in one tap\n7. The host's own words, then answers to the usual questions\n\nCasa Laterita is a demo page for a made-up hotel, built with a Premium template and theme in ContentLinks.\n\nSave it for when you build yours.\n\nBuild your own free at contentanchor.com\n\n#linkinbio #bentolayout #boutiquehotel #smallbusiness #linkinbioideas",
    slides("06", [
        "Bento layout of the week: A hotel's page, block by block. 7 blocks to copy for direct bookings. The Casa Laterita demo page on a phone.",
        "Block 1, hero photo and name: a sunny pool courtyard with Casa Laterita and one line, Twelve rooms around a pool in Assagao, Goa.",
        "Block 2, three quick facts: tags for Saltwater pool, Breakfast included and Airport pickup.",
        "Block 3, rooms, priced: two room cards, Jardim room and Balcao suite, each with a price per night and its own book button.",
        "Block 4, one swipeable photo: a courtyard breakfast photo in a carousel with a caption.",
        "Block 5, a code and a deposit: a book-direct discount code card next to a deposit card with a Pay the deposit button.",
        "Block 6, WhatsApp, one tap: a WhatsApp button with a placeholder number.",
        "Block 7, your words, then answers: a quote from the host, then a Good to know list of guest questions.",
        "Steal this layout: rooms, code, chat, answers. Casa Laterita is a demo page for a made-up hotel. Build your own bento link page free at contentanchor.com",
    ]), ig_post(), H, CASA)
add("jan06-yt-slides", D("06"), "13:00", "youtube",
    "Bento layout of the week: a boutique hotel's link page, block by block. Hero photo, quick facts, rooms with prices, a swipeable photo, a book-direct code and deposit, WhatsApp, the host's words and FAQs. Casa Laterita is a demo page for a made-up hotel, built with ContentLinks." + YTEND,
    vid("week5/jan06-short-slides.mp4"), yt("Steal This Hotel's Link Page Layout, Block by Block #shorts"), "Steal this hotel's link page (slideshow)")
H = "Build order: a hotel link page, tile by tile (demo page)"
add("jan06-ig-reel", D("06"), "18:30", "instagram",
    "Steal this hotel's link page. What goes first?\n\nWatch it come together tile by tile: hero photo, quick facts, rooms with prices, a swipeable photo, a book-direct code and deposit, WhatsApp, the host's words, then the FAQ.\n\nIt ends on the full anatomy. Screenshot it.\n\nCasa Laterita is a demo page for a made-up hotel, built in ContentLinks with a Premium template.\n\n#linkinbio #bentolayout #boutiquehotel #smallbusiness #linkinbioideas",
    vid("week5/reel-jan06-bento-build-order.mp4"), ig_reel(), H, CASA, MR)
add("jan06-yt-reel", D("06"), "19:00", "youtube",
    "A boutique hotel's link page built tile by tile in the order that works: hero photo, quick facts, rooms with prices, a swipeable photo, code and deposit, WhatsApp, the host's words, FAQs. Ends on the full anatomy. Casa Laterita is a demo page for a made-up hotel, built with ContentLinks." + YTEND,
    vid("week5/reel-jan06-bento-build-order.mp4"), yt("Build Order: A Hotel Link Page, Tile by Tile #shorts"), H, None, MR)
T = "Anatomy of a Hotel Link Page: Link in Bio Ideas for Boutique Hotels"
add("jan06-pin-pm", D("06"), "21:30", "pinterest",
    "Anatomy of a hotel link page: 1 hero and name, 2 quick facts, 3 rooms priced, 4 swipe photo, 5 code and deposit, 6 WhatsApp, 7 host's words, 8 FAQ. Link in bio and one page website ideas for small hotels. Demo page for a made-up hotel.",
    img("week5/pin-jan06-hotel-anatomy.png", "Anatomy of a hotel link page: the whole Casa Laterita demo page for a made-up hotel in two columns with 8 numbered badges, and a legend: hero and name, quick facts, rooms priced, swipe photo, code and deposit, WhatsApp, host's words, FAQ."),
    pin_meta(T, "https://contentanchor.com/demo-casa-laterita"), T, CASA, MR)

# ------------------------------------------------------------------ 7 Jan (Thu, Creator tips)
T = "Link in Bio Tips: Myth or Fact? More Links Get More Clicks"
add("jan07-pin-am", D("07"), "08:30", "pinterest",
    "Link in bio tips for creators: myth or fact, more links get more clicks? Pick before the stamp, then see what to do instead, with real demo pages for a salon, a musician, a photographer and a florist. Made-up businesses, built in ContentLinks.",
    img("week5/pin-jan07-myth-or-fact.png", "Link in bio myths, play along: Myth or fact? A card reads More links get more clicks, with MYTH and FACT buttons and a countdown ring."),
    pin_meta(T, TOOL), T, None, MR)
H = "5 link in bio myths to drop in 2027"
add("jan07-ig-carousel", D("07"), "12:30", "instagram",
    "5 link in bio myths to drop in 2027:\n\n1. More links get more clicks\n2. Set it up once, then forget it\n3. \"Click here\" is fine\n4. Link pages are for big creators\n5. Looks matter more than words\n\nAll myths. Swipe for what to do instead.\n\nHow many did you believe? Send this to a creator friend.\n\nBuild a clear link page free at contentanchor.com\n\n#linkinbio #creatortips #instagramtips #contentcreator #smallbusiness",
    slides("07", [
        "Creator tips: 5 link in bio myths to drop in 2027. Swipe. How many did you believe?",
        "Myth 1, more links get more clicks: a long list makes people choose. Lead with the one link you want tapped. 14 buttons, all the same size, crossed out; 1 big button, then the rest.",
        "Myth 2, set it up once, then forget it: put this week's thing on top, like the new drop, the next date or open bookings.",
        "Myth 3, Click here is fine: say what's behind the button, like Book a shoot.",
        "Myth 4, link pages are for big creators: salons, florists and bakeries use one page for bookings, prices and hours.",
        "Myth 5, looks matter more than words: a pretty page with vague buttons still loses people. Clear labels first, then the look.",
        "Bust them all, free. Build a clear link page at contentanchor.com",
    ]), ig_post(), H)
add("jan07-yt-slides", D("07"), "13:00", "youtube",
    "5 link in bio myths to drop in 2027: more links get more clicks, set it once and forget it, Click here is fine, link pages are only for big creators, and looks matter more than words. What to do instead, in 20 seconds." + YTEND,
    vid("week5/jan07-short-slides.mp4"), yt("5 Link in Bio Myths to Drop in 2027 #shorts"), "5 link in bio myths (slideshow)")
H = "Link in bio myths: myth or fact? Play along (demo pages)"
add("jan07-ig-reel", D("07"), "18:30", "instagram",
    "Myth or fact? Pick before the stamp.\n\nMore links get more clicks. Set it up once, then forget it. \"Click here\" is a fine label. Link pages are for big creators.\n\nEach one gets busted with a real demo page: a salon, a musician, a photographer and a florist, all made-up businesses built in ContentLinks.\n\nHow many did you get right?\n\n#linkinbio #creatortips #instagramtips #contentcreator #smallbusiness",
    vid("week5/reel-jan07-myth-or-fact.mp4"), ig_reel(), H, FOUR, MR)
add("jan07-yt-reel", D("07"), "19:00", "youtube",
    "Play along: myth or fact? Four link in bio myths, each busted with a real demo page for a made-up salon, musician, photographer and florist, built with ContentLinks. How many did you get right?" + YTEND,
    vid("week5/reel-jan07-myth-or-fact.mp4"), yt("Link in Bio Myths: Myth or Fact? Play Along #shorts"), H, None, MR)
T = "4 Link in Bio Myths Busted: Link Page Ideas for Creators and Small Business"
add("jan07-pin-pm", D("07"), "21:30", "pinterest",
    "4 link in bio myths, busted: lead with one link, put the newest thing on top, use labels that say what they open, and yes, small shops use link pages too. Link page ideas from demo pages for made-up businesses, built in ContentLinks.",
    img("week5/pin-jan07-myths-busted.png", "4 link in bio myths, busted: four cards stamped MYTH, each with a demo page crop and a fix. Taffy + Tint salon, lead with one link. Koel Static musician, newest thing on top. Maren Tolliver photographer, say what it opens. Sorrel & Plum florist, small shops use one."),
    pin_meta(T, TOOL), T, FOUR, MR)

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
