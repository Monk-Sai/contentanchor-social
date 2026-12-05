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

## Buffer

- Organization: "My organization".
- Instagram @contentanchor channel `6b12fd1e8541f09ecb46b4bb`: posts at 18:30 IST. Carousels are `type: post`, videos `type: reel` with `shouldShareToFeed: true`.
- YouTube "Content Anchor" channel `6b12fdb88541f09ecb46b9ee`: Shorts at 19:00 IST, `type: short`, `categoryId: 26`, `madeForKids: false`, title ends with `#shorts`.
- Free plan: at most 10 scheduled posts per channel at a time.
