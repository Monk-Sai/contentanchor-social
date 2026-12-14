# Motion Reel films

Source for the Reels made with the Motion Reel plugin (skill `motion-reel:motion-reel`): canvas films that are a pure function of time, with a synthesized score and SFX, rendered at 1080x1920, 60 fps.

Each folder holds `film.js`, `film.json`, `index.html`, `beats.json`, `lib/motion.js` and `docs/` (shot list and critique rounds). Screenshots and audio are not committed: copy the page screenshots from `showcase/<folder>/phone.png` or `full.png` into `<film>/assets/` with the names `film.js` loads, and regenerate audio with the skill's `beats.py`.

| Film | Used for | Idea |
|---|---|---|
| `guess-the-business` | Reel 15 Dec 12:30, pin 15 Dec 21:30 | Close-up of a demo page detail, pull back to reveal the page and the business; ends on a grid of 8 pages |
| `link-page-anatomy` | Reel 16 Dec 12:30, pin 16 Dec 21:30 | Camera walks down one full demo page, numbered callouts; pulls back to an annotated "anatomy" infographic |
| `three-second-test` | Reel 16 Dec 18:30 | Play-along countdown: find the booking button in 3 seconds on two demo pages |

To reuse one: scaffold a new film with the skill, then copy `film.js` over the scaffolded one and change the content. Never overwrite a folder that has already been posted.
