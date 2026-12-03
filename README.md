# Strobsy — Hugo scaffold

This is a from-scratch Hugo site: custom theme (no third-party theme dependency), dark/photography-forward design, no JavaScript required to run. It's a scaffold — nine sample posts stand in for the real archive, which still needs to be migrated from Blogger.

The homepage is a **daily dashboard**, not a chronological feed: it groups posts by what they are (warmup, project, assignment, assessment) and only shows what's currently relevant. The full chronological history lives on the Archive page (`/posts/`).

## Running it locally

1. Install Hugo (extended version): https://gohugo.io/installation/
2. From this folder: `hugo server -D`
3. Open http://localhost:1313

## Content model

Every post in `content/posts/` needs a `worktype` field in its front matter. This drives which dashboard section it can appear in:

| `worktype`   | Dashboard section               | How it leaves the dashboard |
|--------------|----------------------------------|------------------------------|
| `warmup`     | Today's Warmup (hero)           | Replaced automatically the next time you post a new warmup |
| `project`    | Current Projects → Still Open Projects | Moves from "Current" to "Still Open" automatically after `currentProjectDays` (set in `hugo.yaml`, default 4); only leaves the dashboard entirely when you set `closed: true` |
| `assignment` | Assignments                      | Drops off once its `due` date passes, or after `assignmentWindowDays` (default 10) if it has no `due` date, or immediately if you set `closed: true` |
| `assessment` | Assessments (section only appears when one is active) | Same rule as assignments, using `assessmentWindowDays` (default 5) |

Front matter fields:

- `title`, `date` — required
- `worktype` — required: `warmup`, `project`, `assignment`, or `assessment`
- `description` — optional, used as the card/hero excerpt (falls back to auto-summary if omitted)
- `due` — optional date (`YYYY-MM-DD`); for assignments/assessments this both displays a "Due ..." tag and controls when the item auto-expires from the dashboard
- `closed` — optional boolean; set `true` to manually pull a project/assignment/assessment off the dashboard early. It still stays in the public Archive — use this for "this one's done for the year, but the historical record stays up."
- `number` — optional integer identifying a recurring curriculum item (e.g. `15` for "Warmup 15"), independent of which year it's taught. Used to find and sort items in the bank (see below) — not shown publicly.
- `draft` — optional boolean, defaults to `false`. This is different from `closed`: `draft: true` makes Hugo exclude the post from the built site **entirely** — not just off the dashboard, but out of the Archive too. This is the "retired to the bank" state, covered next.
- `cover` — optional image path. Leave it unset and the first photo found in the body is used automatically as the card thumbnail everywhere (same behavior as the old Blogger template). Only set this explicitly if the first body photo is a bad thumbnail — in that case it's also shown as a hero image at the top of the single post page (since otherwise it wouldn't be visible there at all). When left unset, no separate hero is shown on the single post page, since the same photo already appears in place within the body text.

Every non-draft post stays in the public Archive forever regardless of the dashboard window rules above — those only control the homepage.

## The bank: reusing the same curriculum year after year

Since you teach largely the same sequence every year (Warmup 15 is usually Warmup 15 again next year, maybe tweaked), the workflow isn't "write every post fresh" — it's "pull it from the bank, re-date it, publish, and at year's end put it back."

**The bank is just last year's posts sitting with `draft: true`.** There's no separate library section to maintain — a "banked" post and a "published" post are the exact same kind of file, just with that one field flipped. See `content/posts/warmup-7-leading-lines.md` in this project for a worked example of what a banked entry looks like, including a comment explaining it.

The yearly cycle:

1. **Start of year:** for each post you're done with from last year, open it in the CMS and set its **Status** field to Draft (or set the date and leave it) — either way it drops out of the live site and becomes bank inventory.
2. **When a warmup/project comes up again:** in the CMS, filter by "In the bank (unpublished)", find it by its `number` (e.g. search/sort for `15`), open it, and use **Duplicate** to create a new entry pre-filled with the same title, body, images, and type.
3. On the duplicate: set `date` to today, set **Status** to Published, and edit the body if anything should change this year. Publish.
4. The old banked entry stays in the repo untouched as backup/history; the new one is what's live. Next year, repeat from step 1 using whichever is the most recent instance.

Nothing is ever retyped unless you want to change it, and because every year's publish is a distinct new entry, the Archive naturally accumulates a permanent public record of every year a given item was actually taught — while the bank (draft posts) stays invisible to visitors.

Example — a new project:

```yaml
---
title: "Portrait Lighting Project"
date: 2026-11-29
worktype: project
description: "Three-light setup: key, fill, and rim. Due at the end of the unit."
---
```

Example — an assignment with a hard deadline:

```yaml
---
title: "Contact Sheet Annotations"
date: 2026-11-28
worktype: assignment
due: 2026-12-04
description: "Print a contact sheet from your film roll and annotate your picks in grease pencil."
---
```

Tuning the windows (in `hugo.yaml` under `params`):

```yaml
currentProjectDays: 4     # how many days a project counts as "Current" before becoming "Still Open"
assignmentWindowDays: 10  # how many days an assignment with no due date stays visible
assessmentWindowDays: 5   # same, for assessments
```

## Archive pages

Besides the full chronological Archive (`/posts/`, every type mixed together), there are two narrower archives:

- **`/warmups/`** — just `worktype: warmup`, newest first.
- **`/projects/`** — `worktype: project` and `worktype: assignment` together, grouped into a vertical timeline by month.

Both pages have a List/Card toggle in the top-left (small bit of vanilla JS, `static/js/view-toggle.js` — the rest of the site has none). The chosen view is remembered per-page in the browser's `localStorage`, so it's a per-visitor preference, not something that needs publishing. Warmups default to Card view; Projects & Assignments default to the Timeline (its "list" view).

These are driven by the same `content/posts/` files as the dashboard and full archive — there's nothing new to post or maintain, they just slice the same data differently. `content/warmups.md` and `content/projects.md` are empty stub pages that only exist to point Hugo at the `warmups` and `timeline` layouts; there's no body content for them in the CMS.

## Site navigation and new pages

The header/footer links are no longer hardcoded in `hugo.yaml` — they live in `data/nav.yml`, a small `name`/`url` list, and are editable from the CMS admin under the **Navigation** entry. Click into its "Site Navigation" file and use the **Links** list field's Add button to add a new link — the URL can be an internal path (`/warmups/`) or a full external address (`https://example.com`); both work. Reorder, rename, or remove links there and it updates the live nav on the next CMS-triggered rebuild.

**About Page** is intentionally a fixed, single-entry collection (a Sveltia/Decap "files" collection) — it only ever edits `content/about.md`, so there's no "Add new" button there, by design.

To create brand-new standalone pages (a syllabus, a policies page, anything that isn't a post or the About page), use the **Pages** collection instead — it does have an "Add new" button. Give it a title and, optionally, a URL Path (e.g. `/syllabus/`) to control exactly where it publishes; leave the URL Path blank and it lands under `/pages/<title>/`. New pages aren't added to the nav automatically — add a link to them from the Navigation entry above once published.

Collections in the CMS sidebar appear in the order they're listed in `static/admin/config.yml` — reorder that file's `collections:` blocks to reorder the sidebar itself.

## Project layout

- `content/posts/` — one Markdown file per post (see content model above)
- `content/about.md` — the About page (singleton, not CMS-creatable — see above)
- `content/pages/` — CMS-creatable standalone pages (syllabus, policies, etc.)
- `content/warmups.md`, `content/projects.md` — stub pages for the two narrower archives (see above)
- `data/nav.yml` — site navigation links, CMS-editable
- `layouts/` — all custom templates (no theme folder — everything lives here directly)
  - `layouts/index.html` — the dashboard logic
  - `layouts/posts/single.html` — the individual post page. This lives under `layouts/posts/`, not `layouts/_default/`, on purpose: in this Hugo version `_default/page.html` (used for About and anything in `content/pages/`) otherwise wins over `_default/single.html` for every page, posts included — keeping the post template section-scoped is what makes it actually take priority for posts.
  - `layouts/_default/warmups.html`, `layouts/_default/timeline.html` — the two narrower archive pages
  - `layouts/partials/view-toggle.html`, `layouts/partials/archive-row.html`, `layouts/partials/timeline-item.html` — shared bits for the archive pages
  - `layouts/partials/card-cover.html`, `layouts/partials/explicit-cover.html` — resolve a post's cover image (see Content model above)
  - `layouts/partials/project-bucket.html` — Current vs. Still Open logic
  - `layouts/partials/is-active.html` — Assignment/Assessment active-or-expired logic
  - `layouts/partials/type-chip.html` — the colored label on each card
- `static/css/style.css` — the entire design in one file
- `static/js/view-toggle.js` — List/Card toggle for the two narrower archive pages
- `hugo.yaml` — site config, dashboard window params

## Deploying to Cloudflare Pages

1. Push this folder to a new GitHub repository.
2. In the Cloudflare dashboard: Workers & Pages → Create → Pages → Connect to Git → select the repo.
3. Build settings:
   - Framework preset: Hugo
   - Build command: `hugo --minify`
   - Build output directory: `public`
   - Environment variable: `HUGO_VERSION` = `0.123.7` (or your installed version — run `hugo version` to check)
4. Deploy. Cloudflare gives you a free `*.pages.dev` URL immediately.
5. Once it looks right, go to the project's Custom Domains tab and add `strobsy.com` / `www.strobsy.com`, then follow Cloudflare's DNS instructions at your registrar (GoDaddy) to point the domain at Pages.

## Daily posting with the CMS admin (Sveltia CMS)

A content editor lives at `/admin/` once this is deployed — a real web form for Title, Date, Type (dropdown), Description, Due Date, Closed, an optional Cover Photo, and the post body, instead of hand-editing Markdown front matter. It writes directly to your GitHub repo, which triggers a Cloudflare rebuild automatically, same as any other push.

This needs two one-time setup steps under your own GitHub and Cloudflare accounts — I can't create these for you since they require your login:

**1. Create a GitHub OAuth App** (this is what lets the admin page log you in with GitHub):
   - GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
   - Homepage URL: `https://www.strobsy.com`
   - Authorization callback URL: `https://sveltia-cms-auth.<your-subdomain>.workers.dev/callback` (use the Worker URL from step 2 — you can create the OAuth App first with a placeholder and edit the callback URL after deploying the Worker)
   - Save the generated **Client ID** and **Client Secret**

**2. Deploy the auth proxy as a Cloudflare Worker** (GitHub's OAuth flow needs a server-side secret, which can't live in the static site itself):
   - Use Sveltia's own ready-made Worker for this: https://github.com/sveltia/sveltia-cms-auth
   - In the Cloudflare dashboard: Workers & Pages → Create → deploy that Worker's code (follow that repo's README — it's a single file)
   - Set two environment variables on the Worker: `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` from step 1
   - Optionally set `ALLOWED_DOMAINS` to `www.strobsy.com,strobsy.com` plus your `*.pages.dev` preview domain
   - Note the Worker's URL (e.g. `sveltia-cms-auth.yourname.workers.dev`)

**3. Update `static/admin/config.yml` in this project:**
   - `repo:` → your actual `github-username/strobsy`
   - `base_url:` → the Worker URL from step 2
   - Commit and push

Once deployed, visit `https://www.strobsy.com/admin/`, log in with GitHub, and you'll have a form-based editor. Your daily routine becomes: log in once, click "New Post," pick "Daily Warmup" from the Type dropdown, write it, hit publish — the site rebuilds itself within moments. A new project works the same way, just with "Project" selected instead.

## Not done yet (next steps)

- Migrating the real post archive from Blogger (content + images)
- Real photography replacing the placeholder gradient cards
- A way to publish new posts without hand-editing Markdown + git push (the serverless/custom-CMS phase)
