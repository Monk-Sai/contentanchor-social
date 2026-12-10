"""Render a 1000x1500 Pinterest tip pin from a small JSON spec.

Usage:
  python3 scripts/tip_pin.py spec.json out.png [--theme light|dark]

spec.json:
  {"kicker": "Link in bio tips", "title": "3 link page mistakes that kill clicks",
   "points": ["Too many links", "Vague buttons", "Newest thing at the bottom"],
   "cta": "Save this for your next bio refresh"}

Light, editorial look (Pinterest's viral pins mostly avoid heavy brand colours).
Points: 2 to 5 short lines. Title: up to about 60 characters.
"""
import argparse
import html
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

NAVY = "#14132B"
ORANGE = "#FF6B2C"
CREAM = "#FFF6EE"
MUTED = "#5B5A72"


def page(spec, theme):
    bg, fg, sub, card = (CREAM, NAVY, MUTED, "#FFFFFF") if theme == "light" else (NAVY, "#FFFFFF", "#C9C7DA", "#22213F")
    e = html.escape
    pts = "".join(
        f"<div class='pt'><span class='n'>{i}</span><span>{e(p)}</span></div>"
        for i, p in enumerate(spec["points"], 1)
    )
    return f"""<!DOCTYPE html><html><head><meta charset='utf-8'><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1000px;height:1500px;background:{bg};color:{fg};font-family:'DM Sans',sans-serif;position:relative;overflow:hidden}}
.blob{{position:absolute;right:-160px;top:-160px;width:520px;height:520px;border-radius:50%;background:{ORANGE};opacity:.12}}
.wrap{{position:absolute;left:80px;right:80px;top:110px;bottom:250px;display:flex;flex-direction:column}}
.kicker{{font-size:30px;font-weight:700;color:{ORANGE};letter-spacing:3px;text-transform:uppercase;margin-bottom:34px}}
h1{{font-family:'Poppins',sans-serif;font-size:84px;line-height:1.05;letter-spacing:-2px;font-weight:700}}
.list{{flex:1;display:flex;flex-direction:column;justify-content:center;gap:28px}}
.pt{{display:flex;align-items:center;gap:30px;background:{card};border-radius:28px;padding:34px 36px;font-size:42px;font-weight:600;
box-shadow:0 14px 40px rgba(20,19,43,.08)}}
.n{{flex:none;width:72px;height:72px;border-radius:36px;background:{ORANGE};color:#fff;display:flex;align-items:center;justify-content:center;
font-family:'Poppins',sans-serif;font-size:38px;font-weight:700}}
.cta{{position:absolute;left:80px;right:80px;bottom:170px;font-size:36px;font-weight:700;color:{sub}}}
.bar{{position:absolute;left:0;right:0;bottom:0;height:112px;background:{NAVY};color:#fff;display:flex;align-items:center;justify-content:space-between;
padding:0 80px;font-size:32px;font-weight:700}}
.brand{{display:flex;align-items:center;gap:14px}}.dot{{width:22px;height:22px;border-radius:11px;background:{ORANGE}}}
.url{{color:{ORANGE}}}
</style></head><body><div class='blob'></div>
<div class='wrap'><div class='kicker'>{e(spec.get('kicker',''))}</div><h1>{e(spec['title'])}</h1><div class='list'>{pts}</div></div>
<div class='cta'>{e(spec.get('cta','Save this for later'))}</div>
<div class='bar'><div class='brand'><span class='dot'></span>ContentAnchor</div><div class='url'>contentanchor.com</div></div>
</body></html>"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("out")
    ap.add_argument("--theme", default="light", choices=["light", "dark"])
    a = ap.parse_args()
    spec = json.loads(Path(a.spec).read_text())
    if not 2 <= len(spec["points"]) <= 5:
        raise SystemExit("points: use 2 to 5 lines")
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1000, "height": 1500})
        pg.set_content(page(spec, a.theme))
        pg.wait_for_timeout(200)
        pg.screenshot(path=a.out)
        b.close()
    print(f"rendered {a.out}")


if __name__ == "__main__":
    main()
