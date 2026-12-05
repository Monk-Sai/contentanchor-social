# Showcase: demo link pages for Pinterest and Instagram

This folder holds screenshots of demo ContentLinks pages: sample pages built from ContentAnchor's own templates and themes, filled with fictional content, to show what's possible.

Two Claude sessions share this folder. They never talk to each other directly; this repo is the handoff.

| Role | Who | What it does |
|---|---|---|
| Builder | Claude Code, working in the ContentAnchor app codebase | Builds demo pages with a demo account, screenshots them, and pushes one folder per page here. |
| Publisher | The weekly social autopilot (a scheduled Claude task) | Reads new folders here, turns them into Pinterest pins and Instagram posts, schedules them in Buffer, and records what it posted. |

```
ContentAnchor codebase          contentanchor-social (this repo)          Buffer
+-------------------+  push    +---------------------------+  raw URLs  +-----------+
| Claude Code       | -------> | showcase/<date>-<t>-<th>/ | ---------> | Pinterest |
| builds + screen-  |          |   phone.png, meta.json    |            | Instagram |
| shots demo pages  |          +---------------------------+            +-----------+
+-------------------+                      ^  weekly: read, make pins, mark posted
                                           |
                                Social autopilot (Claude)
```

This repo is public, and Buffer downloads images from `https://raw.githubusercontent.com/Monk-Sai/contentanchor-social/main/<path>`. Anything pushed here is visible to anyone.

---

## For the builder (Claude Code)

### 1. Reach this repo from the codebase

The screenshots belong here, not in the app repo. Never commit them to the app codebase.

- **Claude Code on Sai's computer:** clone this repo next to the codebase. If `../contentanchor-social` exists, `git pull` instead. Sai's GitHub login works for both repos.
  ```
  git clone https://github.com/Monk-Sai/contentanchor-social ../contentanchor-social
  ```
- **Claude Code on the web:** a session can only reach repos attached to it. Attach `Monk-Sai/contentanchor-social` alongside the codebase when the session starts, or add it during the session.

Save temporary screenshots in a temp folder outside both repos, and copy only the finished files into `showcase/`.

### 2. Use the demo account only

- Build every page in a dedicated demo account, never Sai's real account or a customer's.
- Premium templates and themes are fine to use; the demo account should have Premium.
- Publish the pages if possible, so each pin can link to a live example. Put the public URL in `demo_url`.

### 3. What to build

Aim for variety in each batch of 6 to 12 pages:

- Mix free and premium templates, and pair them with different themes. Don't repeat a template + theme pair that already has a folder here; check `showcase/` first.
- Show what the builder can do: bento layouts with 1 to 4 columns, wallpapers, fonts, gradients and shadows on premium themes.
- Each page should look like a believable small business or creator in the template's niche (salon, podcast, musician, restaurant, real estate, coach, and so on).
- Make it beautiful. These pages are the ad, so spend time on photos, copy and spacing.

### 4. Content rules (strict)

Demo pages must never pass as real customers.

- **Fictional names only.** Invent business and creator names. Search to make sure no well-known real business uses the name.
- **No real contact details.** Phone numbers should be clearly fake (for example `+91 00000 00000` or `555-0100`). Emails use `@example.com`. Addresses are vague (city only) or invented.
- **No real social handles.** A real handle would point viewers at a stranger's account. Link social buttons to the demo page itself or to `example.com`.
- **Licensed images only:** your own, Unsplash or Pexels (their licences allow this), or illustrations. No celebrities, no real brand logos, no photos of private people.
- **No invented ContentAnchor numbers.** No "10,000 creators use this" or similar anywhere on the page.
- **Keep it family-friendly** and suitable for a shop window.

### 5. Screenshots

Take every screenshot of the public page as a visitor sees it, never the dashboard or editor. Account emails, menus and settings must not appear.

| File | Required | Spec |
|---|---|---|
| `phone.png` | yes | Viewport 430 x 932 at device scale factor 3, giving 1290 x 2796 px. Top of the page, as on a phone. |
| `full.png` | no | Full-page capture at the same width, for scroll videos. At most 8000 px tall. |
| `desktop.png` | no | 1440 x 900 at scale 2, only if the page has a strong desktop layout. |

- Wait for fonts and images to finish loading. Close cookie banners and pop-ups.
- No browser chrome, no device frame (the publisher adds its own frame), no watermark.
- PNG, each file under 8 MB.

### 6. Folder and file layout

One folder per demo page:

```
showcase/<YYYY-MM-DD>-<template>-<theme>/
  phone.png
  full.png        (optional)
  desktop.png     (optional)
  meta.json
```

Use the build date, lowercase, words joined with hyphens. For example: `showcase/2026-12-08-salon-blush/`, `showcase/2026-12-08-podcast-midnight/`.

`meta.json`:

```json
{
  "template": "Salon",
  "theme": "Blush",
  "tier": "free",
  "niche": "salons",
  "page_name": "Bloom & Blade Studio",
  "fictional": true,
  "template_url": "https://contentanchor.com/templates/salons",
  "demo_url": "https://...",
  "features": ["services and prices", "book button", "WhatsApp button", "opening hours"],
  "alt": "Salon link page with a services list, prices, a book button and opening hours, in soft pink",
  "built_by": "claude-code",
  "posted": { "pinterest": null, "instagram": null }
}
```

| Field | Meaning |
|---|---|
| `template`, `theme` | Exact names as shown in the ContentLinks editor. |
| `tier` | `free` only if both the template and the theme are free; otherwise `premium`. Pins only say "free" when this is `free`. |
| `niche` | Who the page is for, in plain words. Used in pin headlines and hashtags. |
| `page_name` | The fictional name on the page. |
| `fictional` | Always `true`. |
| `template_url` | A real, working page on contentanchor.com for this template (its category page, or the templates page). Check that it loads. |
| `demo_url` | The live demo page, or `null` if not published. |
| `features` | 2 to 5 things the page shows, each true of this template. |
| `alt` | One sentence describing the screenshot, for accessibility. |
| `posted` | Leave both as `null`. Only the publisher writes here. |

### 7. Commit and push

- `git pull` first.
- Add only new `showcase/<folder>/` directories. Never edit, rename or delete existing files anywhere in this repo: live posts point to them.
- One commit per batch, for example `Add showcase: salon-blush, podcast-midnight, musician-neon`.
- Push to `main`.
- Check that a raw link returns 200:
  `curl -sI https://raw.githubusercontent.com/Monk-Sai/contentanchor-social/main/showcase/<folder>/phone.png`

### 8. Check before pushing

- [ ] Every name, phone, email and handle on the page is fictional.
- [ ] No dashboard, account email or real person in any screenshot.
- [ ] `phone.png` is 1290 x 2796 and fully loaded.
- [ ] `tier` is right, and `template_url` loads.
- [ ] No template + theme pair is repeated.
- [ ] Nothing outside the new showcase folders changed (`git status`).

---

## For the publisher (social autopilot)

Each weekly run:

1. Lists `showcase/*/meta.json` and picks folders where a platform's `posted` value is `null`.
2. **Pinterest** (once the channel is connected in Buffer): makes one 1000 x 1500 pin per folder. Each pin has a headline from `niche` and `tier` (for example "Free link in bio template for salons"), the `phone.png` screenshot in a phone frame, a small "Demo template" label and `contentanchor.com`. The pin links to `demo_url` if set, otherwise `template_url`. One pin a day, never more than 10 scheduled at once.
3. **Instagram**: groups 3 to 6 folders into a carousel ("One link page, 4 looks"), or uses `full.png` for a scroll-through Reel. Follows the brand rules in the main README.
4. Saves the rendered pins and posts in that week's `weekN/` folder, and writes the date and Buffer post id into `posted` in `meta.json`.
5. Never deletes or renames anything in `showcase/`.

Captions and pins describe these as demo or example pages, never as customers. They only claim the features listed in `features`, and they don't state template counts or prices unless Sai has confirmed them.

---

## Ready-to-paste prompt for Claude Code

```
Build a batch of demo ContentLinks pages for our social showcase.

1. Clone https://github.com/Monk-Sai/contentanchor-social to ../contentanchor-social
   (or git pull if it's already there) and read showcase/README.md. Follow it exactly.
2. Using the demo account, build 8 demo link pages: about half free templates,
   half premium, each with a different theme, all with fictional content.
   Make them genuinely beautiful.
3. Screenshot each public page as the README specifies, and write its meta.json.
4. Commit only the new showcase folders to contentanchor-social and push to main.
   Never commit screenshots to this app repo.
5. Tell me which pages you made, with their demo URLs, and anything you weren't sure about.
```
