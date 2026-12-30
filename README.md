# ContentAnchor social assets

Public media for ContentAnchor's scheduled social posts. Buffer pulls images and videos from the raw links of this repo, so files here must stay public and must not be renamed or deleted after their post is queued.

Raw link pattern: `https://raw.githubusercontent.com/Monk-Sai/contentanchor-social/main/<path>`

## Layout

- `weekN/`: one folder per calendar week (week 1 = 7 Dec 2026). Images are named `decDD-slide-NN.png`, videos `reel-decDD-<topic>.mp4`, captions in `posts.json`, X posts in `x-posts.md`.
- `scripts/carousel.py`: renders 1080x1350 carousel slides from a JSON spec. `python3 scripts/carousel.py spec.json out_dir`
- `scripts/video_render.py`: renders a 1080x1920, 30 fps video from an HTML page that exposes `window.render(t)`. `python3 scripts/video_render.py page.html out.mp4 SECONDS`, or `... --frames 2,8` to save stills to check first.
- `templates/`: working examples of both formats from week 1.
- `showcase/`: demo link page screenshots pushed by Claude Code from the app codebase, for Pinterest and Instagram. See `showcase/README.md`.

## Brand and style rules

- Colours: navy `#14132B`, orange `#FF6B2C`, cream `#FFF6EE`, muted text `#5B5A72`.
- Fonts: Poppins Bold for headlines, DM Sans for body.
- Carousels: cover slide with kicker, headline and "Swipe", one idea per slide with a big orange number, last slide is the CTA with `contentanchor.com`. Alternate light and dark slides.
- Videos: 12 to 20 seconds, silent, text on screen. Hook in the first 2 seconds at the top of the frame. Keep text out of the bottom 350 px and right 150 px (Instagram and YouTube buttons sit there). End on a short `contentanchor.com` card of at most 2 seconds. No watermarks.
- Captions: plain words, short lines, no em dashes, at most 5 hashtags. Teach first; ContentLinks is the example, not the ad.
- Accuracy: never invent user numbers, revenue, customer names, results or statistics. Tool claims must match what the tool really does.

## Motion Reel (from 15 Dec 2026)

Reels and the 21:30 Pinterest pins are made with the Motion Reel plugin (skill `motion-reel:motion-reel`) when a run has it. Film sources live in `motion/` (see `motion/README.md`).

- Work outside the repo (for example `/home/claude/reels`): `node <skill>/scripts/scaffold.mjs <film> --duration 15 --formats 9x16`, then `uv run <skill>/scripts/beats.py <film> --synth --flavor house|tabla|lofi`.
- Render with `--format 9x16` on every render.mjs call (the default is 16x9). Contact sheets: `render.mjs --film <film> --contact --format 9x16`.
- Real screens only: crop and move showcase screenshots, tool screenshots or carousel slides. Never draw a fake ContentLinks screen. Say on screen that demo pages are for made-up businesses.
- Hook on frame 0, something new every 2 to 4 s, end card with contentanchor.com held at least 1.5 s. Keep text inside the 9:16 safe area (x 72 to 930, y 250 to 1490).
- Three critique rounds on contact sheets before the final render (`--video-only`, then `sfx.mjs` and `mix.mjs`, which masters to -14 LUFS). Each film takes about 4 minutes to render.
- Copy `out/<film>/final.mp4` to `weekN/reel-decDD-<topic>.mp4` and the film source (no assets or audio) to `motion/<film>/`.
- Pinterest pins from a film: render a poster frame designed as an infographic or inspiration grid, crop the middle 1080x1620 to 2:3, resize to 1000x1500 and add a contentanchor.com footer. Pins should make people curious (ideas, anatomy, before and after, "which would you tap"), not just preview a template. Link each pin to the page it shows (the demo page) when there is one.
- If the plugin is not available in a run, fall back to `scripts/video_render.py` and `scripts/tip_pin.py`.

## Buffer

- Organization: "My organization".
- Instagram @contentanchor channel `6b12fd1e8541f09ecb46b4bb`: posts at 18:30 IST. Carousels are `type: post`, videos `type: reel` with `shouldShareToFeed: true`.
- YouTube "Content Anchor" channel `6b12fdb88541f09ecb46b9ee`: Shorts at 19:00 IST, `type: short`, `categoryId: 26`, `madeForKids: false`, title ends with `#shorts`.
- Free plan: at most 10 scheduled posts per channel at a time.
- **YouTube is paused (Sai, 30 Dec 2026).** Buffer's Free plan stopped publishing to YouTube: posts fail at publish on the "daily posting limit" even with nothing else sent that day, and create_post refuses with "Automatic publishing to YouTube is not available on the Free plan right now". The daily queuer no longer queues YouTube. The makers keep making Shorts; they wait in queue.json (status `made`, or `failed` on the daily limit) until Sai upgrades Buffer or chooses another way to post them. The rule below applies again once YouTube is resumed.
- YouTube takes only 1 post a day, and posts less than 24 h apart fail. So YouTube gets exactly one Short a day at 13:00 IST, in strict order: each free day goes to the oldest unposted YouTube item (status `made`, or `failed` on the daily limit), whatever its own date. A rolled item keeps its own `date` and gets `rescheduled_to: "YYYY-MM-DDT13:00"`. Since the makers make 2 Shorts a day, the wait grows by about one Short a day (Sai chose this on 23 Dec 2026).

## Two posts a day (from week of 21 Dec 2026)

Instagram, YouTube and Pinterest each get 2 posts a day (42 a week). Plan and reasoning: the Claude Doc "ContentLinks social plan: competitor analysis and 2 posts a day" (https://claude.ai/artifact/L7Z951Ra31Vj8iWyNYYGCx).

Daily slots (IST), all cut from one carousel and one video made each day:

| Platform | Time | Post | Made from |
| --- | --- | --- | --- |
| Pinterest | 08:30 | Template pin | `scripts/showcase.py pin` from an unposted showcase folder; if none, `scripts/tip_pin.py` with the day's carousel title |
| Instagram | 12:30 | Carousel, 6 to 10 slides | `scripts/carousel.py` |
| YouTube | 13:00 | Short | `scripts/slideshow.py` from the day's carousel slides |
| Instagram | 18:30 | Reel, 12 to 20 s | `scripts/video_render.py` |
| YouTube | 19:00 | Short | same video as the Reel |
| Pinterest | 21:30 | Tip pin, 1000x1500 | `scripts/tip_pin.py` with the carousel's key points |

Weekly themes: Mon Fix my bio, Tue Free tool demo, Wed Bento layout of the week, Thu Creator tips, Fri Small business use case, Sat Checklist to save, Sun Demo page roundup.

New scripts:
- `python3 scripts/slideshow.py out.mp4 "Hook text" slide1.png slide2.png ... --per 2.4` (add `--frames 1,5,15` to save stills to a folder first). Total length must land between 15 and 25 s.
- `python3 scripts/tip_pin.py spec.json out.png --theme light|dark` with spec `{"kicker", "title", "points": [2 to 5 lines], "cta"}`.

### Queue file: `weekN/queue.json`

The makers write every finished post here; the daily queuer reads it and schedules posts 2 days ahead in Buffer (the free plan holds at most 10 scheduled posts per channel, so a week can no longer be queued at once).

```json
[
  {
    "id": "dec21-ig-carousel",
    "date": "2026-12-21", "time": "12:30", "platform": "instagram",
    "channel_id": "6b12fd1e8541f09ecb46b4bb",
    "text": "caption, or the YouTube description, or the pin description",
    "assets": [{"type": "image", "path": "week3/dec21-slide-01.png", "alt": "alt text"}],
    "metadata": {"instagram": {"type": "post", "shouldShareToFeed": true}},
    "calendar_hook": "the Hook / topic text of its calendar row",
    "showcase": null,
    "status": "made",
    "buffer_post_id": null
  }
]
```

- `status`: `made` (ready), `needs_sai` (has [placeholders]; never queued), `queued` (in Buffer), `failed`.
- `metadata` is exactly what Buffer's create_post takes for that platform (YouTube: type short, title ending #shorts, categoryId 26, madeForKids false, privacy public; Pinterest: title, url, boardServiceId of "Link in bio templates").
- Asset paths are repo paths; the queuer turns them into raw URLs and checks each returns HTTP 200.
