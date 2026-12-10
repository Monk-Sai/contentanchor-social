"""Turn carousel slides into a vertical YouTube Short (1080x1920, 30 fps).

Usage:
  python3 scripts/slideshow.py out.mp4 "Hook text for the top" slide1.png slide2.png ... [--per 2.2]

Layout: hook text at the top, each 1080x1350 slide shown at 900x1125 in the middle,
a slide counter, then a 1.5 s contentanchor.com end card. Text stays out of the bottom
350 px and right 150 px. Total length = slides x per + 1.5 s; keep it 15 to 25 s.
"""
import argparse
import base64
import html
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent


def data_uri(path):
    return "data:image/png;base64," + base64.b64encode(Path(path).read_bytes()).decode()


def build_page(hook, slides, per):
    imgs = "".join(f"<img id='s{i}' src='{data_uri(p)}'>" for i, p in enumerate(slides))
    n = len(slides)
    return f"""<!DOCTYPE html><html><head><meta charset='utf-8'><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1080px;height:1920px;overflow:hidden;background:#14132B;color:#fff;font-family:'DM Sans',sans-serif}}
.hook{{position:absolute;left:80px;right:150px;top:120px;height:270px;display:flex;align-items:center;justify-content:center;text-align:center;
font-family:'Poppins',sans-serif;font-weight:700;font-size:72px;line-height:1.08;letter-spacing:-1px}}
.frame{{position:absolute;left:90px;top:420px;width:900px;height:1125px;border-radius:36px;overflow:hidden;box-shadow:0 30px 90px rgba(0,0,0,.45)}}
.frame img{{position:absolute;inset:0;width:100%;height:100%;opacity:0}}
.count{{position:absolute;left:0;right:150px;top:1560px;text-align:center;font-size:34px;font-weight:700;color:#FF6B2C}}
.end{{position:absolute;inset:0;background:#FF6B2C;display:none;flex-direction:column;align-items:center;justify-content:center;gap:30px}}
.end .big{{font-family:'Poppins',sans-serif;font-size:92px;font-weight:700}}
.end .small{{font-size:46px;font-weight:600;background:#14132B;padding:22px 40px;border-radius:24px}}
</style></head><body>
<div class='hook'>{html.escape(hook)}</div><div class='frame'>{imgs}</div><div class='count' id='c'></div>
<div class='end' id='end'><div class='big'>ContentLinks</div><div class='small'>contentanchor.com</div></div>
<script>
const N={n}, PER={per};
window.render=function(t){{
  const end=document.getElementById('end');
  if(t>=N*PER){{end.style.display='flex';end.style.opacity=Math.min(1,(t-N*PER)/0.3);return;}}
  end.style.display='none';
  const i=Math.min(N-1,Math.floor(t/PER)), lt=t-i*PER;
  for(let k=0;k<N;k++){{const e=document.getElementById('s'+k);e.style.opacity=0;}}
  const e=document.getElementById('s'+i);e.style.opacity=Math.min(1,lt/0.25);
  e.style.transform='scale('+(1.0+0.02*Math.min(1,lt/PER))+')';
  if(i>0&&lt<0.25){{const p=document.getElementById('s'+(i-1));p.style.opacity=1-lt/0.25;}}
  document.getElementById('c').textContent=(i+1)+' / '+N;
}};
window.render(0);
</script></body></html>"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("hook")
    ap.add_argument("slides", nargs="+")
    ap.add_argument("--per", type=float, default=2.2)
    ap.add_argument("--frames", default=None, help="comma-separated times: save stills to <out> as a folder instead")
    a = ap.parse_args()
    dur = round(len(a.slides) * a.per + 1.5, 2)
    if not a.frames and not (12 <= dur <= 30):
        sys.exit(f"total length {dur}s: adjust --per so it lands between 15 and 25 s")
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "slideshow.html"
        page.write_text(build_page(a.hook, a.slides, a.per))
        cmd = [sys.executable, str(HERE / "video_render.py"), str(page), a.out, str(dur)]
        if a.frames:
            cmd += ["--frames", a.frames]
        subprocess.run(cmd, check=True)
    print(f"{a.out}: {dur}s")


if __name__ == "__main__":
    main()
