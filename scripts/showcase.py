"""Render Pinterest pins (1000x1500) and Instagram slides (1080x1350) from showcase/ folders.

Usage:
  python3 scripts/showcase.py pin   showcase/<folder> out.png [--theme light|dark]
  python3 scripts/showcase.py slide showcase/<folder> out.png --index 1 --total 8 [--theme light|dark]

The screenshot (phone.png) is shown in a phone frame. Text comes from meta.json:
tier decides "Free" vs "Premium", niche goes in the headline. Every image carries a
"Demo page" label so a made-up business is never mistaken for a customer.
"""
import argparse
import base64
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

NAVY = "#14132B"
ORANGE = "#FF6B2C"
CREAM = "#FFF6EE"
MUTED = "#5B5A72"


def data_uri(path):
    return "data:image/png;base64," + base64.b64encode(Path(path).read_bytes()).decode()


def tier_word(meta):
    return "Free" if meta["tier"] == "free" else "Premium"


def css(w, h, theme):
    bg, fg, sub = (CREAM, NAVY, MUTED) if theme == "light" else (NAVY, "#FFFFFF", "#C9C7DA")
    return f"""
* {{ margin:0; padding:0; box-sizing:border-box; }}
body {{ width:{w}px; height:{h}px; background:{bg}; color:{fg}; font-family:'DM Sans',sans-serif; overflow:hidden; position:relative; }}
.blob {{ position:absolute; right:-180px; top:-180px; width:560px; height:560px; border-radius:50%; background:{ORANGE}; opacity:.12; }}
.blob2 {{ position:absolute; left:-220px; bottom:120px; width:480px; height:480px; border-radius:50%; background:{ORANGE}; opacity:.08; }}
.head {{ position:absolute; left:80px; right:80px; top:78px; }}
.kicker {{ display:flex; gap:14px; align-items:center; margin-bottom:26px; }}
.tag {{ font-size:26px; font-weight:700; letter-spacing:2.5px; text-transform:uppercase; padding:10px 20px; border-radius:999px; }}
.tag.tier {{ background:{ORANGE}; color:#fff; }}
.tag.demo {{ border:2px solid {sub}; color:{sub}; }}
h1 {{ font-family:'Poppins',sans-serif; font-weight:700; letter-spacing:-1.5px; line-height:1.06; }}
.sub {{ font-size:30px; color:{sub}; margin-top:16px; }}
.sub b {{ color:{fg}; }}
.phone {{ position:absolute; left:50%; transform:translateX(-50%); background:#0B0A18; border-radius:72px; padding:16px;
          box-shadow: 0 40px 90px rgba(20,19,43,.35), 0 0 0 2px rgba(255,255,255,.08); }}
.phone img {{ display:block; width:100%; border-radius:58px; }}
.notch {{ position:absolute; top:30px; left:50%; transform:translateX(-50%); width:120px; height:34px; border-radius:20px; background:#0B0A18; }}
.bar {{ position:absolute; left:0; right:0; bottom:0; height:112px; background:{NAVY}; color:#fff; display:flex; align-items:center;
        justify-content:space-between; padding:0 80px; font-size:32px; font-weight:700; }}
.bar .brand {{ display:flex; align-items:center; gap:14px; }}
.dot {{ width:22px; height:22px; border-radius:11px; background:{ORANGE}; }}
.bar .url {{ color:{ORANGE}; }}
.count {{ font-size:28px; font-weight:600; opacity:.7; }}
"""


def page(meta, shot, w, h, theme, kind, index=None, total=None):
    tier = tier_word(meta)
    if kind == "pin":
        title = f"{'Free l' if tier == 'Free' else 'L'}ink in bio template for {meta['niche']}"
        size = 74 if len(title) < 44 else 64
        sub = f"<b>{meta['template']}</b> template · <b>{meta['theme']}</b> theme"
        phone_w, phone_top = 600, 400
        right = "contentanchor.com"
    else:
        title = meta["page_name"]
        size = 84 if len(title) < 18 else 70
        sub = f"<b>{meta['template']}</b> template · <b>{meta['theme']}</b> theme · {meta['niche']}"
        phone_w, phone_top = 540, 370
        right = f"<span class='count'>{index}/{total}</span>"
    return f"""<!DOCTYPE html><html><head><meta charset='utf-8'><style>{css(w, h, theme)}</style></head><body>
<div class='blob'></div><div class='blob2'></div>
<div class='head'>
  <div class='kicker'><span class='tag tier'>{tier} template</span><span class='tag demo'>Demo page</span></div>
  <h1 style='font-size:{size}px'>{title}</h1>
  <div class='sub'>{sub}</div>
</div>
<div class='phone' style='width:{phone_w}px; top:{phone_top}px'><img src='{data_uri(shot)}'><div class='notch'></div></div>
<div class='bar'><span class='brand'><span class='dot'></span>Made with ContentLinks</span><span class='url'>{right}</span></div>
</body></html>"""


def render(html, w, h, out):
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": w, "height": h})
        pg.set_content(html)
        pg.wait_for_timeout(300)
        # Keep the phone clear of the headline, however many lines it wraps to.
        pg.evaluate("""() => {
            const head = document.querySelector('.head').getBoundingClientRect().bottom;
            const ph = document.querySelector('.phone');
            const top = parseFloat(ph.style.top);
            if (head + 44 > top) ph.style.top = (head + 44) + 'px';
        }""")
        pg.screenshot(path=str(out))
        b.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("kind", choices=["pin", "slide"])
    ap.add_argument("folder")
    ap.add_argument("out")
    ap.add_argument("--theme", default="light", choices=["light", "dark"])
    ap.add_argument("--index", type=int)
    ap.add_argument("--total", type=int)
    a = ap.parse_args()
    folder = Path(a.folder)
    meta = json.loads((folder / "meta.json").read_text())
    w, h = (1000, 1500) if a.kind == "pin" else (1080, 1350)
    render(page(meta, folder / "phone.png", w, h, a.theme, a.kind, a.index, a.total), w, h, a.out)
    print(a.out)


if __name__ == "__main__":
    main()
