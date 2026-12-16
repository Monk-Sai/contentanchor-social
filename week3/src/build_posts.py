"""Write week3 posts.json and queue.json entries for 21-24 Dec (merge, never overwrite other items)."""
import json, os, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WK = ROOT / "week3"
IG, YT, PIN = "6b12fd1e8541f09ecb46b4bb", "6b12fdb88541f09ecb46b9ee", "6b1485ce8541f09ecb5ccfab"
BOARD = "962785295279754113"
END = "\n\nDemo page for a made-up business. Tap to see it live, then build your own link page at contentanchor.com"

def meta(folder):
    return json.loads((ROOT / "showcase" / folder / "meta.json").read_text())

def slides(day, alts):
    return [{"type": "image", "path": f"week3/dec{day}-slide-{i:02d}.png", "alt": a} for i, a in enumerate(alts, 1)]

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
        [{"type": "image", "path": f"week3/{file}", "alt": alt}], pin_meta(title, url), title, [folder])

# ------------------------------------------------------------------ 21 Dec (Mon, Fix my bio)
template_pin("21", "2026-12-10-author-journal", "pin-dec21-author-journal.png",
    "A link in bio page for a novelist: a shape header, a book card with a price, a free first chapter link, a quote in the author's words and topic tags.",
    "Built with the Author template and Journal theme, both Premium in ContentLinks.")
H21 = "Holiday link page checklist: gift guide, sale link, away note"
add("dec21-ig-carousel", "2026-12-21", "12:30", "instagram",
    "Is your link page ready for the last days of December?\n\n4 swaps:\n1. A gift guide at the top\n2. A sale link with the end date on the button\n3. Your last order day\n4. An away note that says when you're back\n\nThen swap it all back in January. Save this for later.\n\nBuild a link page that's easy to change at contentanchor.com\n\n#linkinbio #holidaymarketing #smallbusiness #creatortips #instagramtips",
    slides("21", [
        "Holiday link page checklist: get your link page holiday-ready. 4 swaps for the last days of December.",
        "1. A gift guide at the top: 3 to 5 things people can buy as gifts, with prices, above everything else.",
        "2. A sale link with an end date. Instead of Shop the sale, write Holiday sale, ends Sunday.",
        "3. Your last order day. Instead of Order now, write Last day to order: Friday.",
        "4. An away note. Instead of Contact me, write Back on 2 Jan. Orders still open.",
        "Then swap it all back in January. One page, easy to change. Build yours free at contentanchor.com.",
    ]), {"instagram": {"type": "post", "shouldShareToFeed": True}}, H21)
add("dec21-yt-slides", "2026-12-21", "13:00", "youtube",
    "4 link in bio swaps for the last days of December: a gift guide at the top, a sale link with an end date, your last order day and an away note. Then swap it all back in January.\n\nBuild yours: https://contentanchor.com",
    [{"type": "video", "path": "week3/dec21-short-slides.mp4"}], yt("Is Your Link Page Holiday-Ready? 4 Quick Swaps #shorts"), H21)
H21R = "Fix my bio: 11 vague buttons to 4 clear links (demo makeover)"
add("dec21-ig-reel", "2026-12-21", "18:30", "instagram",
    "Fix my bio: 11 grey buttons, no order, labels like \"Click here\" and \"Link 2\".\n\nThe fix:\n1. Newest recipe on top\n2. One clear button that says what you get\n3. 4 clear links instead of 11\n\nThimble Kitchen is a demo page for a made-up food blog, built with the free Social Links template and Gazette theme in ContentLinks.\n\nWhich of your buttons would you cut first?\n\n#linkinbio #fixmybio #creatortips #foodblogger #linkinbioideas",
    [{"type": "video", "path": "week3/reel-dec21-fix-my-bio.mp4"}], {"instagram": {"type": "reel", "shouldShareToFeed": True}},
    H21R, ["2026-12-10-social-links-gazette"], "motion-reel")
add("dec21-yt-reel", "2026-12-21", "19:00", "youtube",
    "A before and after link page makeover: 11 vague grey buttons become one clear page with the newest recipe on top, one email button and 4 clear links. Thimble Kitchen is a demo page for a made-up food blog, built with ContentLinks.\n\nFix yours: https://contentanchor.com",
    [{"type": "video", "path": "week3/reel-dec21-fix-my-bio.mp4"}], yt("Fix My Bio: 11 Vague Buttons to 4 Clear Links #shorts"), H21R, None, "motion-reel")
T = "Link in Bio Ideas: Before and After Makeover for a Food Blog"
add("dec21-pin-pm", "2026-12-21", "21:30", "pinterest",
    "Link in bio before and after: 11 vague grey buttons became one clear link page with the newest recipe on top, one email button and 4 clear links. Link page layout ideas for food bloggers and creators. Demo page for a made-up food blog.",
    [{"type": "image", "path": "week3/pin-dec21-before-after.png", "alt": "Before and after link pages for Thimble Kitchen, a made-up food blog. Before: 11 grey buttons with vague labels like Click here and Link 2. After: a cream page with the newest recipe photo on top, a Get Sunday's recipe by email button and clear recipe links."}],
    pin_meta(T, "https://contentanchor.com/demo-thimble-kitchen"), T, ["2026-12-10-social-links-gazette"], "motion-reel")

# ------------------------------------------------------------------ 22 Dec (Tue, Free tool demo)
template_pin("22", "2026-12-10-business-card-mint", "pin-dec22-business-card-mint.png",
    "A link in bio page for a family dentist: a Book a cleaning button, call and text buttons, office hours with open now, an FAQ for new patients and a save contact card.",
    "Built with the free Business Card template and Mint theme in ContentLinks.")
H22 = "Print one QR code, update it all season (free QR Code Maker)"
add("dec22-ig-carousel", "2026-12-22", "12:30", "instagram",
    "Print one QR code for the whole holiday season.\n\nPoint it at your link page, not at one product. Then change the page, not the code: gift guide in December, sale in January.\n\nSwipe for the 5 steps, and test it with two phones before you print.\n\nFree QR Code Maker and a free link page at contentanchor.com\n\n#qrcode #smallbusiness #freetools #linkinbio #smallbusinesstips",
    slides("22", [
        "Free tool demo: print one QR code and update it all season, with a free QR Code Maker plus your link page.",
        "1. Point it at your link page, not at one product. Your link page address stays the same when what's on it changes.",
        "2. Make the code: open the free QR Code Maker at contentanchor.com, paste your link page address and get your code.",
        "3. Print it where people wait: shop counter, menu, gift tags, packaging, your market stall sign.",
        "4. Change the page, not the code: gift guide in December, sale in January. Same printed code, new top block.",
        "5. Test it before you print: scan it with two different phones, from arm's length, in the light where it will hang.",
        "A QR code and a link page that keeps up. QR Code Maker and ContentLinks, both at contentanchor.com.",
    ]), {"instagram": {"type": "post", "shouldShareToFeed": True}}, H22)
add("dec22-yt-slides", "2026-12-22", "13:00", "youtube",
    "Point one printed QR code at your link page, then update the page instead of reprinting: gift guide in December, sale in January. Made with the free QR Code Maker.\n\nTry it: https://contentanchor.com",
    [{"type": "video", "path": "week3/dec22-short-slides.mp4"}], yt("One QR Code for the Whole Holiday Season (Free Tool) #shorts"), H22)
H22R = "Turn your link page into a holiday gift guide in 30 seconds"
add("dec22-ig-reel", "2026-12-22", "18:30", "instagram",
    "Turn your link page into a holiday gift guide.\n\n5 blocks:\n1. Gift picks with prices\n2. One pre-order button\n3. A code people copy in one tap\n4. Opening hours that show if you're open now\n5. Swipeable photos, each with its own link\n\nMorning Fold is a demo page for a made-up bakery, built with the Shop Pro template and Linen theme in ContentLinks (Premium).\n\nSave this for your holiday update.\n\n#linkinbio #giftguide #smallbusiness #holidaymarketing #linkinbioideas",
    [{"type": "video", "path": "week3/reel-dec22-gift-guide.mp4"}], {"instagram": {"type": "reel", "shouldShareToFeed": True}},
    H22R, ["2026-12-10-shop-pro-linen-blocks", "2026-12-10-shop-pro-linen"], "motion-reel")
add("dec22-yt-reel", "2026-12-22", "19:00", "youtube",
    "5 link page blocks that make a holiday gift guide: gift picks with prices, a pre-order button, a discount code, opening hours and swipeable photos. Morning Fold is a demo page for a made-up bakery, built with ContentLinks.\n\nMake yours: https://contentanchor.com",
    [{"type": "video", "path": "week3/reel-dec22-gift-guide.mp4"}], yt("Turn Your Link Page Into a Holiday Gift Guide #shorts"), H22R, None, "motion-reel")
T = "Holiday Gift Guide Link in Bio Ideas: 5 Blocks for Small Business"
add("dec22-pin-pm", "2026-12-22", "21:30", "pinterest",
    "Holiday gift guide link in bio ideas for small business: gift picks with prices, one pre-order button, a discount code people copy in one tap, opening hours and swipeable photos. Blocks from a demo page for a made-up bakery.",
    [{"type": "image", "path": "week3/pin-dec22-gift-guide-blocks.png", "alt": "Five link page blocks from Morning Fold, a made-up bakery, arranged as a grid: a Pre-order Saturday pastries button, a croissant box product card at $24, a FIRSTFOLD discount code, bakery hours with open now, and a cardamom bun photo carousel."}],
    pin_meta(T, "https://contentanchor.com/demo-morning-fold"), T, ["2026-12-10-shop-pro-linen-blocks"], "motion-reel")

# ------------------------------------------------------------------ 23 Dec (Wed, Bento layout of the week)
template_pin("23", "2026-12-10-podcast-cobalt", "pin-dec23-podcast-cobalt.png",
    "A link in bio page for a podcast: the newest episode on top, where to listen links, a past episodes carousel and a Pitch a guest button.",
    "Built with the free Podcast template and Cobalt theme in ContentLinks.")
H23 = "Bento layout of the week: an illustrator's page, block by block"
add("dec23-ig-carousel", "2026-12-23", "12:30", "instagram",
    "Bento layout of the week: an illustrator's link page, block by block.\n\n1. Name and one line\n2. One big feature card for the newest print\n3. Two small cards beside it\n4. A row of 3 photos\n5. Class and contact, side by side\n\nPlus the same page in 4 themes: Paper, Candy and Midnight are free themes, Peach Sky is Premium.\n\nHattie Rook is a demo page for a made-up illustrator, built with ContentLinks. Steal the layout at contentanchor.com\n\n#bentolayout #linkinbio #illustrator #artistsoninstagram #linkinbioideas",
    slides("23", [
        "Bento layout of the week: an illustrator's page, block by block. A phone showing the Hattie Rook demo page for a made-up illustrator.",
        "1. Name and one line: the Hattie Rook header with a round photo and the line Watercolor foxes, hares and wildflowers. Portland, Maine.",
        "2. One big feature card: New print: Fox and Kit, signed A4 giclée, $40, over a watercolour of two foxes.",
        "3. Two small cards beside it: Shop prints from $25, and Pet portraits, booking spring.",
        "4. A row of 3 photos: Tulips, Red fox and Meadow watercolours side by side.",
        "5. Class and contact, side by side: Sunday watercolor class, six seats, $45, paints included, next to a Say hello card.",
        "Same page, 4 themes: Paper, Candy and Midnight are free themes, Peach Sky is a Premium theme. Text, links and photos stay put when you change themes.",
        "Steal this layout: feature card, two small cards, a photo row. Build your own bento link page free at contentanchor.com.",
    ]), {"instagram": {"type": "post", "shouldShareToFeed": True}}, H23, ["2026-12-10-creative-grid-variants"])
add("dec23-yt-slides", "2026-12-23", "13:00", "youtube",
    "An illustrator's link page, block by block: name and one line, a big feature card, two small cards, a row of 3 photos, and class plus contact side by side. Demo page for a made-up illustrator, built with ContentLinks.\n\nBuild yours: https://contentanchor.com",
    [{"type": "video", "path": "week3/dec23-short-slides.mp4"}], yt("Steal This Bento Link Page Layout: An Illustrator's Page #shorts"), H23)
H23R = "Which would you tap? Same page, 4 themes (demo page)"
add("dec23-ig-reel", "2026-12-23", "18:30", "instagram",
    "Which one would you tap? A, B, C or D?\n\nPlot twist: it's the same page. One tap in the ContentLinks editor switches the theme, and the text, links and photos stay put.\n\nA Paper, B Candy, C Midnight (free themes), D Peach Sky (Premium).\n\nHattie Rook is a demo page for a made-up illustrator.\n\nTell me your pick below.\n\n#linkinbio #bentolayout #illustrator #creatortips #linkinbioideas",
    [{"type": "video", "path": "week3/reel-dec23-which-would-you-tap.mp4"}], {"instagram": {"type": "reel", "shouldShareToFeed": True}},
    H23R, ["2026-12-10-creative-grid-variants", "2026-12-10-creative-grid-editor"], "motion-reel")
add("dec23-yt-reel", "2026-12-23", "19:00", "youtube",
    "4 versions of one link page: Paper, Candy, Midnight and Peach Sky. Then the real editor switching the theme in one tap, with the text, links and photos kept. Demo page for a made-up illustrator, built with ContentLinks.\n\nPick your look: https://contentanchor.com",
    [{"type": "video", "path": "week3/reel-dec23-which-would-you-tap.mp4"}], yt("Which Link Page Would You Tap? Same Page, 4 Themes #shorts"), H23R, None, "motion-reel")
T = "Link in Bio Ideas for Illustrators: Which Theme Would You Tap?"
add("dec23-pin-pm", "2026-12-23", "21:30", "pinterest",
    "One link page, 4 looks: the same illustrator link page in the Paper, Candy, Midnight and Peach Sky themes. Bento link page layout ideas for artists and creators. Which would you tap? Demo page for a made-up illustrator.",
    [{"type": "image", "path": "week3/pin-dec23-which-would-you-tap.png", "alt": "Four versions of the same illustrator link page for Hattie Rook, a made-up artist, lettered A to D: Paper, Candy, Midnight and Peach Sky themes, each with a fox watercolour feature card, with the question So: A, B, C or D?"}],
    pin_meta(T, "https://contentanchor.com/demo-hattie-rook"), T, ["2026-12-10-creative-grid-variants"], "motion-reel")

# ------------------------------------------------------------------ 24 Dec (Thu, Creator tips)
template_pin("24", "2026-12-10-real-estate-paper", "pin-dec24-real-estate-paper.png",
    "A link in bio page for a real estate team: a just listed photo card, a Book a showing button, a listings carousel with prices, call and text buttons and a save contact card.",
    "Built with the free Real Estate template and Paper theme in ContentLinks.")
H24 = "Rename your link buttons: 6 vague labels and what to write instead"
add("dec24-ig-carousel", "2026-12-24", "12:30", "instagram",
    "Rename your link buttons. 6 swaps:\n\n\"Click here\" to \"Get the free meal plan\"\n\"Link 2\" to \"Watch the new video\"\n\"Shop\" to \"Shop the winter prints\"\n\"NEW!!!\" to \"New: Sunday's recipe\"\n\"My website\" to \"Book a 20-minute call\"\n\"More links\" to nothing. Delete it.\n\nThe rule: a verb plus what they get, in 3 to 5 words.\n\nSave this for your next bio update. Make a link page with clear buttons at contentanchor.com\n\n#linkinbio #creatortips #instagramtips #contentcreator #linkinbioideas",
    slides("24", [
        "Creator tips: rename your link buttons, 6 swaps. Vague labels get skipped. Say what happens when they tap.",
        "1. Say what they get: Click here becomes Get the free meal plan.",
        "2. Drop the numbers: Link 2 becomes Watch the new video.",
        "3. Name what's in the shop: Shop becomes Shop the winter prints.",
        "4. New what? NEW!!! becomes New: Sunday's recipe.",
        "5. Skip the homepage: My website becomes Book a 20-minute call.",
        "6. Cut the overflow: if you need a More links button, the page has too many links. Delete it.",
        "The rule: a verb plus what they get, in 3 to 5 words. Make a link page with clear buttons, free at contentanchor.com.",
    ]), {"instagram": {"type": "post", "shouldShareToFeed": True}}, H24)
add("dec24-yt-slides", "2026-12-24", "13:00", "youtube",
    "Vague link labels get skipped. 6 swaps, from Click here to Get the free meal plan. The rule: a verb plus what they get, in 3 to 5 words.\n\nMake yours: https://contentanchor.com",
    [{"type": "video", "path": "week3/dec24-short-slides.mp4"}], yt("Rename Your Link in Bio Buttons: 6 Swaps That Get Taps #shorts"), H24)
H24R = "Mascot: drowning in 14 links, saved by one page"
add("dec24-ig-reel", "2026-12-24", "18:30", "instagram",
    "POV: your link in bio, one button at a time.\n\n14 links later, nobody knows what to tap. One page with the newest thing on top and clear labels fixes it.\n\nThe Kettle Hour is a demo page for a made-up podcast, built with the free Podcast template and Cobalt theme in ContentLinks.\n\nHow many links are in your bio right now?\n\n#linkinbio #creatortips #podcaster #contentcreator #linkinbioideas",
    [{"type": "video", "path": "week3/reel-dec24-drowning-in-links.mp4"}], {"instagram": {"type": "reel", "shouldShareToFeed": True}},
    H24R, ["2026-12-10-podcast-cobalt"], "motion-reel")
add("dec24-yt-reel", "2026-12-24", "19:00", "youtube",
    "14 vague links in your bio vs one clear link page: the newest episode on top and 4 clearly labelled places to listen. The Kettle Hour is a demo page for a made-up podcast, built with ContentLinks.\n\nMake one page: https://contentanchor.com",
    [{"type": "video", "path": "week3/reel-dec24-drowning-in-links.mp4"}], yt("Drowning in Links? Try One Page #shorts"), H24R, None, "motion-reel")
T = "Too Many Links in Your Bio? Link Page Ideas for Podcasters"
add("dec24-pin-pm", "2026-12-24", "21:30", "pinterest",
    "Drowning in links? Swap a pile of vague buttons for one clear link page: the newest episode on top and 4 clearly labelled places to listen. Link in bio ideas for podcasters and creators. Demo page for a made-up podcast.",
    [{"type": "image", "path": "week3/pin-dec24-drowning-in-links.png", "alt": "An orange cartoon blob buried in a pile of grey link buttons labelled Click here, Link 2 and NEW!!!, next to a phone showing The Kettle Hour, a made-up podcast's link page with the newest episode on top. Headline: Drowning in links? Try one page."}],
    pin_meta(T, "https://contentanchor.com/demo-the-kettle-hour"), T, ["2026-12-10-podcast-cobalt"], "motion-reel")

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
