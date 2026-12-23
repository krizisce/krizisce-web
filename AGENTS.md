# AGENTS.md: krizisce.com website

## V2 checkpoint 1

Use the [V2 rulebook](content/Krizisce-Design-Rulebook-V2.md) and [ownership and release record](content/V2-CHECKPOINT.md) for Resources, Scripture Sets and Discovery Bible Study in both languages. These approved exceptions supersede older guidance for those pages. Keep the V1 guide for all other routes. Use informal Slovene inside meetings, formal Slovene for Resources and training, and retain Deli and Zapri. The public homepage's future V2 design uses informal Slovene, both themes and localized Resources links at launch. Leave the current homepage and legal pages alone. Keep the phone decision open, email fallback, noindex rules and review-only branch workflow. Do not merge or deploy without explicit approval.

> **Every session, before anything else:** run `git status`, then `git checkout main && git pull --rebase origin main`. Choose a route (straight to `main` for small edits, branch and pull request for bigger ones; see "Working at the same time"). When you finish, say in plain words what changed, whether it is live or waiting on a PR, and what a human should check. The person does not have to remind you of this.

Static website for Križišče (Krščansko društvo Novo življenje), live at https://krizisce.com.
No framework, no build step on the server, no database, no CMS. Read `README.md` for the full background; this file is the working rules for an agent.

## How it deploys (important)

- Hosted on Cloudflare as a Worker with static assets. `wrangler.jsonc` serves the `public/` folder; **only `public/` is published**.
- **Every commit pushed to `main` goes live on krizisce.com within 1–2 minutes.** There is no staging step and no CI. Pushing to `main` directly is allowed for the team, so check your work before you push.
- Pushes to other branches create a Cloudflare preview version (not the live site).
- You never run `wrangler` or touch Cloudflare yourself. Deploys are automatic from GitHub. DNS, nameservers, Cloudflare Web Analytics and the Tally form's settings are NOT in this repo and are not yours to change.

## Where things are

| Path | What it is |
|---|---|
| `public/index.html` | The homepage. Slovene text is in the page; the English text is in the `EN` dictionary in the script near the bottom. |
| `public/zasebnost.html` | Privacy notice (legal text; see rules below). |
| `public/assets/groups.js` | `existing` / `forming` lists of municipalities with groups. Drives the map. This is the most common edit. |
| `public/assets/site.js` | `formUrl` (Tally form link) and contact `email` (info@krizisce.com). |
| `public/assets/slovenia.js` | Map geometry (geoBoundaries data). Do not hand-edit. |
| `public/assets/fonts/`, `fonts.css` | Self-hosted fonts. Do not add Google Fonts or other third-party requests. |
| `public/_headers` | Cloudflare headers, including `noindex` rules for `/viri/*`, `/ITGM`, `/myfriends`. |
| `public/sitemap.xml`, `public/404.html` | Sitemap and 404 page. |
| `public/viri/` and `public/viri/en/` | Resources library (Slovene and English). **Generated**, see below. Hidden: noindex and not linked from the site. |
| `content/tools.json` | List of resource tools and their place in the Disciple-Making Pathway. Source for the `/viri/` index pages. |
| `content/tools/<id>.json` | Slovene and English text of one tool. Source for that tool's pages. |
| `scripts/` | Python generators and their CSS. |
| `PROPOSALS.md` | Agreed directions and to-dos that are not built yet. Read it before design work; add to it instead of starting side projects. Not published. |
| `email-svetopisemska-druzba.txt` | Draft courtesy email to the Slovene Bible Society. Not part of the site. |

Note: the README table lists `index.html` and `zasebnost.html` at the root; they actually live in `public/`.

## Common tasks

### Update which municipalities have groups
Edit `public/assets/groups.js`:

```js
window.KZ_GROUPS = {
  existing: ["Ljubljana", "Celje", "Maribor"],
  forming:  ["Vojnik", "Luče"]
};
```

- Use the exact municipality names from the list in `README.md` ("Municipality names (212)"), with č, š, ž. Joint municipalities use " - " (e.g. "Hoče - Slivnica", "Gorenja vas - Poljane").
- A misspelled name is silently ignored (the browser console shows a warning). Double-check every name against the README list.
- This file is public: **never put names of people, phone numbers, emails or meeting addresses in it.** Municipality names only.
- All other municipalities automatically show the faint "something new could start here" marker.

### Change the contact form link or email
Edit `public/assets/site.js` (`formUrl`, `email`). If `formUrl` is `""`, contact buttons open an email to `email` instead.

### Change homepage text
Edit `public/index.html`. **Every visible text change must be made in both languages**: the Slovene text in the page and the matching entry in the `EN` dictionary near the bottom of the file. Slovene is the primary language. If you are not confident in the Slovene wording, say so and do not guess; flag it in your summary for a human to check.

### Edit or add a resource tool (`/viri/`)
For Resources and training, use the [design rulebook](content/Krizisce-Design-Rulebook.md) and [creation guide](content/CREATING-RESOURCES.md). Run the guide’s full build and checks for shared changes.

> Read the Resources rulebook before creating or restyling a resource. Use an existing component and its approved variations automatically. When a request would break a convention, briefly explain the difference and recommend the standard. Ask once before introducing an unapproved deviation. Honor an explicit exception and keep it scoped. Never silently introduce a conflicting style or make the user justify an already approved choice.

Never hand-edit the generated pages in `public/viri/`; your changes will be overwritten. Instead:

1. Edit `content/tools/<id>.json` (text) and/or `content/tools.json` (tool list and grouping).
2. From the repo root run, in this order:
   ```bash
   python3 scripts/build_tool.py <id>     # one tool; omit <id> to rebuild all tools
   python3 scripts/build_viri.py          # refreshes the two index pages
   ```
3. Commit the source JSON **and** the regenerated HTML together.
4. PDFs go in `public/viri/pdf/` (Slovene) and `public/viri/en/pdf/` (English).
5. All of `/viri/*` stays `noindex` (see `public/_headers`) and must not be linked from the main site until the team decides to publish it.

Fivefold Ministry is generated from `content/tools/pet-sluzb.json`. Regenerate the bilingual pages with `python3 scripts/build_tool.py pet-sluzb`.

## Rules that must not be broken

1. **No personal data in the repo.** No names, phone numbers, personal emails, meeting addresses or photos of people. Public contact is `info@krizisce.com` only.
2. **No new third-party requests or trackers.** No Google Fonts, analytics scripts, cookies, embeds or CDNs. The site is cookie-free by design (that is what the privacy notice promises). Analytics is Cloudflare Web Analytics, enabled in the Cloudflare dashboard, not in code.
3. **`public/zasebnost.html` is legal text** (24-month data retention, controller details). Do not change it unless explicitly asked, and say clearly in your summary what you changed.
4. **Scripture quotations**: Slovene is the SSP translation (Slovenski standardni prevod) and English is the ESV. Keep quotations short (they are used under ZASP Art. 51 and Crossway's limits) and keep the footer credits intact. Do not paste long passages or switch translations.
5. **Hidden content stays hidden.** Stories ("Zgodbe s poti") and photographs are hidden until real content with written consent exists. Do not re-enable them.
6. **Keep it static and simple.** No build tools, bundlers, frameworks or npm dependencies. Plain HTML, CSS and JS in `public/`. Python 3 standard library only for scripts.
7. **Slovene and English stay in sync** on anything user-facing.
   **Use American English (en-US)** for all website copy, including resource text, form labels, metadata, and content imported from Google Sheets. Use spellings such as *practice*, *neighbor*, and *organization*.
8. **Do not commit** `.DS_Store`, `*.zip`, secrets or API keys.
9. Do not edit `wrangler.jsonc` unless asked. The Worker name must stay `krizisce-web`.

## Before you push

1. If you changed `groups.js`, re-read every municipality name against the README list.
2. If you changed `index.html`, confirm the Slovene and `EN` text both changed.
3. If you changed anything under `content/`, you ran the build scripts and committed the output.
4. Preview locally if the change is visual: `cd public && python3 -m http.server 8000` and open http://localhost:8000. Check the language switch, a contact button and the municipality search/map. Check a phone-width window too.
5. Run `git status` and `git diff` and make sure only the files you meant to change are included.

## Git workflow

- Small, clear commits with plain-English messages (e.g. `Add Kranj to existing groups`).
- Commit directly to `main` for small content edits (the team allows this). For anything bigger or riskier (layout, scripts, `index.html` restructuring), use a branch, check the Cloudflare preview, then merge.
- `git pull --rebase` before you push so you do not overwrite a teammate's change.
- After pushing to `main`, wait 1–2 minutes and open https://krizisce.com to confirm the change is live. On a phone, check the language switch, a contact button and the map.
- To undo a bad deploy: `git revert <commit>` and push. Do not force-push `main`.

## Working at the same time (two or more people, each with an agent)

Several people and agents may be changing the site at once. Follow this every session.

### At the start of every session
1. Run `git status`. If there are uncommitted changes you did not make, stop and ask.
2. Run `git checkout main && git pull --rebase origin main` to get the latest site.
3. Read the task, then decide the route below before you start editing.

### Choose a route
- **Small change, straight to `main`:** `groups.js`, `site.js`, typos, short copy fixes kept in sync across both languages, small content edits. Make it, commit it, `git pull --rebase origin main`, then `git push origin main`. Do not create a branch for these.
- **Bigger or riskier change, branch and pull request:** restructuring `index.html`, new sections or pages, anything under `scripts/`, the hero, nav, logo, colours, map sequence, contact flow or privacy notice (see "Review before it goes live"). Use `git checkout -b short-name`, push with `git push -u origin short-name`, open a pull request, and tell a human the preview and PR link. Do not merge your own pull request unless asked.
- **If unsure which route applies, use a branch and a PR.**

### Habits that prevent collisions
- Keep changes small and push soon. Do not sit on unpushed work.
- Always run `git pull --rebase origin main` immediately before `git push`. If the push is rejected, pull with rebase again and retry.
- `public/assets/groups.js` and `public/index.html` are the files most likely to collide. If you are editing one of them for more than a quick edit, tell the human so they can warn the other person.
- If you change `content/`, rebuild with the scripts and commit the source and the generated HTML together. If generated files conflict, resolve the **source** JSON first, then re-run `python3 scripts/build_tool.py <id>` and `python3 scripts/build_viri.py`. Do not merge generated HTML by hand.

### If there is a conflict
Do not panic and do not delete work. Look at both sides, keep both people's intended changes, then run `git rebase --continue`. If you cannot tell what each side meant, run `git rebase --abort` and ask a human.

### Never
- Never `git push --force` (or `--force-with-lease`) to `main`.
- Never rewrite history on `main`.
- Never discard another person's uncommitted or unpushed work to make your own change fit.

### At the end of every session
Summarise in plain words: what changed, which files, whether it is live (pushed to `main`) or waiting on a branch/PR, and anything a human must check (for example Slovene wording you were not sure about).

## People

- Contact for replies from the site is info@krizisce.com (Jordan or Rok answer within 24 hours; the site promises this).
- If a request is unclear or touches the legal text, personal data or scripture, ask a human before acting.

## Design guidelines

Status: confirmed by the team, except any item still marked **(to confirm)**; if one of those affects your task, ask before deciding. Updated 14 Dec 2026 (Jordan): new palette, dark mode for Viri/DBS, the dark-mode logo, formal *vi* in Slovene, and the pathway's place in Viri. Background and open to-dos are in `PROPOSALS.md`.

### Feel and voice
- **Warm, grounded, inviting.** The page talks like a person at a kitchen table: "Srečujemo se za kuhinjsko mizo, na sprehodih in ob kavi." Plain, short sentences and everyday questions ("Velika vprašanja so čisto vsakdanja.", "Začne se preprosto.", "Spoznajmo se.").
- **Avoid:** anything that feels like a sales funnel or church marketing (urgency, countdowns, pop-ups, "join now" pressure, guilt, stock-photo religiosity, insider jargon). Also avoid corporate or startup polish. Contact buttons are an invitation, not a conversion goal.
- **Tone of copy:** "we are discovering together" (*skupaj odkrivamo*), not "we have the answers". Slovene is the source voice; English follows it.
- **Slovene address: formal *vi* everywhere** (Viri, DBS, homepage, forms, buttons): "Poiščite vir", "Pišite nam", "Kaj bi vam danes pomagalo?". Warm, not stiff: *vi* does not mean bureaucratic. Some older pages (the homepage, the DBS questions) still use *ti*; a full pass is planned in `PROPOSALS.md`. Write all new Slovene in *vi*, but do not convert only part of an existing page (that mixes *ti* and *vi* on one page); flag it in your summary instead. If you are not confident in the Slovene, say so for a human to check.

### Visual references (sections that carry the vibe)
- **Hero + rotating line** (`.hero`): big bold Poppins headline with an italic Newsreader line beneath. Bold meets soft, and the quote under it keeps it human.
- **Questions accordion** (`.qs`, `#odkrij`): editorial rows with hairline rules and one coloured symbol each. It is calm, text-led, and reads like a table of contents, not a card grid.
- **Map of Slovenia** (`#obcine`, `groups.js`): the navy "zoom" sequence from a table of three to the whole country. It is the one dramatic moment; the rest stays quiet.

**What feels most like us (the team's own words):** the municipality map, the smooth section-break animations with the logo shapes (`data-flow` / `.break`), and the person-to-person multiplication animation (`#naprej`, "Kar odkrijemo, podarimo naprej."). Match their feel (smooth, symbolic, built from the logo shapes, meaningful rather than decorative) when you add anything animated.

**What feels a bit off:** the "where two or three are gathered" quote (Mt 18,20), both as the block in `#skupine` ("Začne se preprosto.") and as a line in the hero rotation. It is the right idea but reads too churchy and quotation-heavy for a visitor who is not already inside the faith. Do not add more quote blocks in that style. If asked to improve it, prefer plain language from the group's own experience over a scripture block, and check with a human before removing the scripture itself, since scripture use is deliberate (see the rules above).

### Fixed (do not change without being asked)
- **Logo** (`public/assets/logo.svg`) and the five-colour symbol geometry in `public/assets/brand.js`. Never stretch or redraw it, and never recolour it except for the two approved versions below.
  - **Standard (light backgrounds):** lower left navy `#0F243F`, upper left deep blue `#1F4064`, upper right slate `#335C7D`, lower right orange `#C36F2D`, bottom gold `#DEA33A`; wordmark navy.
  - **Reversed (navy backgrounds and dark mode):** lower left ivory `#F8F3E8`, upper left sky `#8FB3D1`, upper right `#719ABB`, lower right orange `#C36F2D`, bottom gold `#DEA33A`; wordmark ivory. This is the official reversed logo everywhere it sits on navy: the site, slides, print and merchandise. (Chosen over turning both blues ivory, where the slate piece almost disappears.)
  - **One colour:** all ivory (or all navy), only where colour is impossible: one-colour print, stamps, embroidery.
- **Palette** (updated 14 Dec 2026). Core colours: navy `#0F243F` (text, primary buttons, dark-mode background), deep blue `#1F4064`, slate `#335C7D`, orange `#C36F2D` (accent, warm buttons), gold `#DEA33A` (replaces "ochre"), ivory `#F8F3E8` (light background). Supporting colours: paper `#F1E7D3`, sky `#8FB3D1`, soft ink `#3D4B5E` (re-check these against the core when the site is migrated). Use CSS variables; no other new colours, no pure white or black.
  - **Old codes, replaced on 14 Dec 2026; do not reintroduce them:** navy `#062541`, blue `#104167`, mid `#235D80`, orange `#D06911`, ochre `#E9A009`, ivory `#F9F3E7` (and their `rgba()` forms). Some CSS variables still carry old names (`--ochre`, `--blue`, `--mid`); the values are the new colours. `public/og.png` (the link-preview image) is a picture and still shows the old colours until it is re-exported.
- **Resources and training exception.** On the current Resources indexes, generated tools and training pages, the linked rulebook governs warm white cards, Dark A surfaces, orange training actions, upright Scripture and the footer System/Light/Dark control. Follow the device until the visitor chooses a preference. Keep the public homepage and legal pages light. These exceptions do not apply to Jordan’s separate proposal or its theme files.
- **Fonts**: Poppins (headings, bold/extra-bold, tight tracking), Newsreader (italic emphasis, quotes), Schibsted Grotesk (body, labels). Self-hosted in `public/assets/fonts/`. Do not add fonts or load any from the network.
- **Shapes and buttons**: pill buttons (`.btn`, `.btn.warm`, `.btn.ghost`), 20px card radius, small uppercase tracked labels with the orange symbol, 1240px max width, 12-column section heads, hairline rules instead of boxes or shadows.
- **Motion**: gentle, purposeful (the hero rotation, the zoom to the map, hover underlines). No autoplay carousels, parallax gimmicks, bouncing or attention-grabbing effects. Respect `prefers-reduced-motion`. The team is happy with the current motion; you may refine it, but keep its character.
- **Photography (future)**: none is published, and the team wants real photos at some point. Photo slots are placeholder gradients with art direction (`.photo`, `.ph-tag`), hidden until real photos exist with written consent from everyone shown. Style when they come: authentic, real-world, everyday life (a kitchen table, a walk, a coffee); clean and meaningful; not cheesy, not staged, not posed, no stock photography, no group-hug or hands-in-the-air clichés. Natural light, candid moments, ordinary settings. Rounded to the site's 20px radius, with short, plain captions. Never add or invent photos yourself; wait for real files, then compress them (web-sized, no huge originals).

### Flexible (you may adjust, then flag it in your summary)
- Spacing, padding and `clamp()` sizes, as long as the editorial rhythm and mobile layout stay intact.
- Small copy tweaks in Slovene and English, kept in sync.
- New sections or pages built from the existing parts (labels, `.head` grids, `.btn`, hairline rules, palette variables).
- Accessibility and performance improvements are always welcome: contrast, focus states (orange outline), alt text, tap targets, smaller images.
- Mobile behaviour: the site is phone-first in practice; always check a phone-width window.

### Priorities
1. **Who the site serves first:** a person who is not hostile toward Christianity: open, considering, and willing to think outside the institution. Probably on a phone, exploring, not ready to commit. **Also:** an experienced disciple-maker looking for more (resources, a pathway, others doing the same). Do not write for someone who is already sure, and do not talk down to either reader. Then: people who want to start a group in their municipality, then partner organisations.
2. **The easiest action:** reaching out through the contact button or the municipality map. It opens the Tally form (or an email). It must always be one tap away, never buried or hidden behind a modal.
3. **Clarity before cleverness.** If a change makes the page prettier but harder to read, understand or tap, do not make it.
4. **Lead with what helps people, not with our process.** In Viri, open with what a visitor needs (search, "what would help today", a few shortcuts, browse by need). The Disciple-Making Pathway diagram is supporting material: lower on the page, in the full guide or on its own page, not the first thing people see. Stage names (Abide, Sow, Root…) may appear as small labels.

### Review before it goes live
- **Preview first** (push a branch, check the Cloudflare preview), then get a human's OK, for: the hero, the navigation, the logo or colours, the map sequence, the contact/form flow, the privacy notice, and any new section or page.
- **Fine to push straight to `main`**: `groups.js` edits, `site.js` edits, typo fixes, and small copy fixes kept in sync across both languages.
- **(to confirm)** Anything else the team wants to review first.
