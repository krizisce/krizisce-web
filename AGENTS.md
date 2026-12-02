# AGENTS.md: krizisce.com website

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

Some older tool pages (e.g. `public/viri/en/fivefold-ministry.html`) are hand-built; check whether a `content/tools/<id>.json` exists before assuming a page is generated.

## Rules that must not be broken

1. **No personal data in the repo.** No names, phone numbers, personal emails, meeting addresses or photos of people. Public contact is `info@krizisce.com` only.
2. **No new third-party requests or trackers.** No Google Fonts, analytics scripts, cookies, embeds or CDNs. The site is cookie-free by design (that is what the privacy notice promises). Analytics is Cloudflare Web Analytics, enabled in the Cloudflare dashboard, not in code.
3. **`public/zasebnost.html` is legal text** (24-month data retention, controller details). Do not change it unless explicitly asked, and say clearly in your summary what you changed.
4. **Scripture quotations**: Slovene is the SSP translation (Slovenski standardni prevod) and English is the ESV. Keep quotations short (they are used under ZASP Art. 51 and Crossway's limits) and keep the footer credits intact. Do not paste long passages or switch translations.
5. **Hidden content stays hidden.** Stories ("Zgodbe s poti") and photographs are hidden until real content with written consent exists. Do not re-enable them.
6. **Keep it static and simple.** No build tools, bundlers, frameworks or npm dependencies. Plain HTML, CSS and JS in `public/`. Python 3 standard library only for scripts.
7. **Slovene and English stay in sync** on anything user-facing.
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

## People

- Contact for replies from the site is info@krizisce.com (Jordan or Rok answer within 24 hours; the site promises this).
- If a request is unclear or touches the legal text, personal data or scripture, ask a human before acting.
