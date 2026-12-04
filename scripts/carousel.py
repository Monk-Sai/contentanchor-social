"""Render Instagram carousel slides (1080x1350) from a JSON spec with Playwright."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

NAVY = "#14132B"
ORANGE = "#FF6B2C"
CREAM = "#FFF6EE"
MUTED = "#5B5A72"

CSS = f"""
* {{ margin:0; padding:0; box-sizing:border-box; }}
body {{ width:1080px; height:1350px; font-family:'DM Sans', 'Inter', sans-serif; }}
.slide {{ width:1080px; height:1350px; padding:110px 100px; display:flex; flex-direction:column; position:relative; overflow:hidden; }}
.light {{ background:{CREAM}; color:{NAVY}; }}
.dark {{ background:{NAVY}; color:#fff; }}
.brand {{ position:absolute; left:100px; bottom:80px; font-size:30px; font-weight:700; letter-spacing:.5px; display:flex; align-items:center; gap:14px; }}
.dot {{ width:22px; height:22px; border-radius:11px; background:{ORANGE}; }}
.count {{ position:absolute; right:100px; bottom:80px; font-size:28px; font-weight:600; opacity:.55; }}
.kicker {{ font-size:34px; font-weight:700; color:{ORANGE}; text-transform:uppercase; letter-spacing:3px; margin-bottom:40px; }}
h1 {{ font-family:'Poppins','DM Sans',sans-serif; font-size:104px; line-height:1.05; font-weight:700; letter-spacing:-2px; }}
h2 {{ font-family:'Poppins','DM Sans',sans-serif; font-size:80px; line-height:1.08; font-weight:700; letter-spacing:-1.5px; }}
.sub {{ font-size:44px; line-height:1.35; margin-top:48px; color:inherit; opacity:.8; max-width:860px; }}
.big-num {{ font-family:'Poppins',sans-serif; font-size:260px; line-height:1; font-weight:700; color:{ORANGE}; margin-bottom:30px; }}
.swipe {{ margin-top:auto; margin-bottom:120px; font-size:40px; font-weight:700; color:{ORANGE}; }}
.cta-box {{ margin-top:56px; background:{ORANGE}; color:#fff; font-size:48px; font-weight:700; padding:34px 44px; border-radius:28px; display:inline-block; }}
.accent {{ color:{ORANGE}; }}
.example {{ margin-top:48px; display:flex; flex-direction:column; gap:22px; }}
.pill {{ font-size:38px; font-weight:600; padding:26px 36px; border-radius:24px; }}
.bad {{ background:#ECE6F0; color:{MUTED}; text-decoration:line-through; }}
.good {{ background:{ORANGE}; color:#fff; }}
.blob {{ position:absolute; right:-160px; top:-160px; width:520px; height:520px; border-radius:50%; background:{ORANGE}; opacity:.12; }}
"""


def slide_html(s, i, n):
    theme = s.get("theme", "light")
    body = ""
    kind = s["kind"]
    if kind == "cover":
        body = f"""<div class='blob'></div><div class='kicker'>{s.get('kicker','')}</div>
        <h1>{s['title']}</h1><div class='sub'>{s.get('sub','')}</div>
        <div class='swipe'>Swipe &rarr;</div>"""
    elif kind == "point":
        ex = ""
        if s.get("bad") or s.get("good"):
            ex = "<div class='example'>"
            if s.get("bad"):
                ex += f"<div class='pill bad'>{s['bad']}</div>"
            if s.get("good"):
                ex += f"<div class='pill good'>{s['good']}</div>"
            ex += "</div>"
        body = f"""<div class='big-num'>{s['num']}</div><h2>{s['title']}</h2>
        <div class='sub'>{s['sub']}</div>{ex}"""
    elif kind == "cta":
        body = f"""<div class='blob'></div><div class='kicker'>{s.get('kicker','')}</div><h2>{s['title']}</h2>
        <div class='sub'>{s.get('sub','')}</div><div><span class='cta-box'>{s['cta']}</span></div>"""
    return f"""<!DOCTYPE html><html><head><meta charset='utf-8'><style>{CSS}</style></head>
    <body><div class='slide {theme}'>{body}
    <div class='brand'><span class='dot'></span>ContentAnchor</div>
    <div class='count'>{i}/{n}</div></div></body></html>"""


def main(spec_path, out_dir):
    spec = json.loads(Path(spec_path).read_text())
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    slides = spec["slides"]
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1350})
        for i, s in enumerate(slides, 1):
            pg.set_content(slide_html(s, i, len(slides)))
            pg.wait_for_timeout(150)
            pg.screenshot(path=str(out / f"slide-{i:02d}.png"))
        b.close()
    print(f"rendered {len(slides)} slides to {out}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
