"""Render a 1080x1920 30fps vertical video from an HTML page exposing window.render(t).

Frames are piped straight into ffmpeg as JPEGs (no PNG per frame on disk).
Usage: python3 video_render.py page.html out.mp4 duration_seconds [--frames t1,t2,...]
With --frames, saves full-size stills at those times instead of rendering.
"""
import subprocess
import sys
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

W, H, FPS = 1080, 1920, 30


def main():
    page_path = Path(sys.argv[1]).resolve()
    out = Path(sys.argv[2])
    dur = float(sys.argv[3])
    stills = None
    if len(sys.argv) > 5 and sys.argv[4] == "--frames":
        stills = [float(x) for x in sys.argv[5].split(",")]

    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": W, "height": H})
        pg.goto(page_path.as_uri())
        pg.wait_for_timeout(400)
        if stills:
            out.mkdir(parents=True, exist_ok=True)
            for t in stills:
                pg.evaluate(f"window.render({t})")
                pg.screenshot(path=str(out / f"still-{t:05.2f}.png"))
            b.close()
            print("stills saved")
            return
        tmp = out.with_name(out.stem + ".part.mp4")
        ff = subprocess.Popen([
            "ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS),
            "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(tmp)], stdin=subprocess.PIPE)
        n = int(round(dur * FPS))
        for i in range(n):
            pg.evaluate(f"window.render({i / FPS})")
            ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
        ff.stdin.close()
        code = ff.wait()
        b.close()
        if code == 0:
            os.replace(tmp, out)
            print(f"rendered {n} frames -> {out}")
        else:
            sys.exit(f"ffmpeg failed: {code}")


if __name__ == "__main__":
    main()
