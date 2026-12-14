# Proposals and open decisions

A running list of agreed directions and to-dos that are not built yet. Not part of the published site (only `public/` is published).
Add new items at the top of a section. When something ships, delete it here and mention it in the commit message.

---

## Viri and DBS redesign (draft PR #96, branch `preview/viri-dbs-redesign`)

Reviewed 14 Dec 2026. Preview: `/viri/review/` on the branch preview.
Jordan's direction: keep the redesign. The decisions below are now the rules in `AGENTS.md` (Design guidelines).

### Decided (Jordan, 14 Dec 2026; recorded in AGENTS.md)

- **Palette:** the preview's palette is the right one. The old codes on the live site are out of date; switching them is "Site-wide" item 1 below.
  Preview → current: navy `#0F243F`/`#062541`, deep blue `#1F4064`/`#104167`, slate `#335C7D`/`#235D80`, orange `#C36F2D`/`#D06911`, gold `#DEA33A`/`#E9A009`, ivory `#F8F3E8`/`#F9F3E7`. Contrast is about the same in both.
- **Dark mode:** Viri and DBS follow the phone's system setting (light or dark). The homepage stays light for now.
- **Dark-mode logo:** recoloring stays off-limits in general, with one approved reversed version for navy backgrounds (B″, item 3). Use it everywhere the logo sits on navy: site, slides, print, merchandise.
- **Slovene address:** use formal *vi* everywhere (Viri, DBS, homepage, forms). The preview's Viri already uses *vi*; the homepage and the DBS questions still use *ti* and need a full pass by a Slovene speaker.
- **Pathway diagram:** not at the top of Viri. It can live further down or on its own page. Lead with what helps people, not with our process.
- **Fine as they are:** the ▶ markers on questions and the smaller logo in the Viri/DBS header.

### To do

1. **Done (14 Dec 2026):** Viri search finds "DBS" on the live site. Cards can carry search keywords (`keywords_sl` / `keywords_en` in `content/tools.json`); add them for other tools when people search with words that are not in the title or description.
2. **Slovene search should match word endings.** Partly done on the live site (14 Dec 2026): `public/viri/index-movements.js` drops the last two letters of longer search words, so `molitev` finds *Molitveni koledar* and `sveto pismo` finds *Odkrivanje Svetega pisma*. The redesign's search (PR #96) still needs the same.
   In the preview, `molitev` misses *Molitveni koledar* and *Molitveni sprehod*; `sveto pismo` misses *Odkrivanje Svetega pisma*.
   Options: match on word stems (for example the first 5 letters of each search word), and/or add a `keywords` field per tool in `content/tools.json` listing the common word forms. Apply to the live search too (item 1).
3. **Dark-mode logo: decided (B″).** Make `logo-dark.svg` on the redesign branch match, and add a dark-mode favicon if needed. Options considered:
   - A. As in the preview: navy and deep blue turn ivory; slate stays as is and is faint on navy (contrast 2.2:1).
   - B. Tonal lift (recommended): navy → ivory, deep blue → sky `#8FB3D1`, slate → `#5C82A3`. All five pieces stay distinct and keep their dark-to-light order.
   - C. Ivory keyline: true colors with a thin ivory outline. No recoloring, but busier at small sizes.
   - D. Light chip: the normal logo on a small ivory pill. No change to the logo at all.
   - Claude and Codex both ranked B first. Codex suggested lighter blues (upper left `#B1CCDD`, upper right `#719ABB`) and an all-ivory version (E).
   - **Chosen: B″ ("blend")**: lower left ivory `#F8F3E8`, upper left sky `#8FB3D1` (already in the palette), upper right `#719ABB`, orange and gold unchanged, wordmark ivory.
     Codex's lighter upper right fixes the weakest piece (contrast on navy goes from 3.9:1 to 5.2:1). Its paler upper left was not taken, because at small sizes it starts to merge with the ivory piece next to it.
   - Keep E (all ivory) as a one-colour version for uses where colour isn't possible (one-colour print, stamps, embroidery), not as the main dark-mode logo.
   - Once chosen, use the same reversed logo everywhere it sits on navy: the site, slides, print and merchandise.
4. **DBS step bar takes too much of the phone screen.**
   The bar pinned to the bottom (the step dots 1-2-3 plus the "Next" button) is 113px tall: about 13% of a 390×844 phone and more on a small iPhone, so less of each question is visible.
   Idea: put the dots and the button on one row, or shrink the dots to a thin progress line; keep the button at least 44px tall.
5. **DBS on desktop** (rarely seen, but should not look broken).
   Now: one section card at the top, a large empty area, the step bar stuck to the bottom of the screen.
   Ideas: from about 900px wide, show all three sections side by side or stacked and drop the step bar; or keep one section but put the steps in a left column next to the card; cap the page width so the card and step bar sit together.
6. **Show the passage inside DBS** (direction not decided yet).
   Today the leader picks a passage ("Selected passage: Matthew 5:21–26") but the text itself is not shown. Constraints: SSP (Slovene) and ESV (English) are used under short-quotation limits, and the site adds no third-party embeds.
   Options to weigh: (a) a plain "Read it" link to the passage on the publishers' websites (a link, not an embed); (b) ask the Slovene Bible Society and Crossway for permission to show full DBS passages (see `email-svetopisemska-druzba.txt`); (c) a "Read from your Bible" prompt with the reference large enough to read out loud.
7. **Pathway diagram: find its new home.**
   Candidates: the bottom of Viri (where "See the pathway map" is now), the "Full guide" area, or a separate `/viri/pot` page for people who want the bigger picture.
   "Lead a team → Network / Mreža" reads like a sixth step when the diagram is not visible; consider a short note or a different label.
8. **Small polish.**
   The "Off" / "Ne" label next to the "First meeting" switch repeats what the switch shows; the switch itself is 40×24px, so make sure tapping its label also toggles it.

---

## Site-wide

1. **Switch the live site to the new palette (the old hex codes are wrong).** In progress: done on branch `claude/dreamy-mayer-5c57u1` (preview: https://claude-dreamy-mayer-5c57u1-krizisce-web.round-limit-2389.workers.dev/), waiting for a human's OK before merging. Still open after that: re-export `public/og.png` (link-preview image) in the new colours, and the PDFs if wanted.
   Old → new: navy `#062541` → `#0F243F`, blue `#104167` → `#1F4064`, mid `#235D80` → `#335C7D`, orange `#D06911` → `#C36F2D`, ochre `#E9A009` → gold `#DEA33A`, ivory `#F9F3E7` → `#F8F3E8`. Also the `rgba(6,37,65,…)` and `rgba(208,105,17,…)` values derived from the old navy and orange.
   Where the old codes are (14 Dec 2026): `public/index.html` (CSS variables), `public/assets/logo.svg`, `favicon.svg`, `brand.js`, `kit.js`, `municipality-map.js`, `resources-layout.css`, the SVG diagrams in `public/assets/` and `public/viri/images/`, `public/404.html`, `public/zasebnost.html` (colours only; leave the legal text alone), `public/ITGM.html`, `public/myfriends.html` and their `/en/` copies, and the generators `scripts/build_tool.py`, `scripts/build_viri.py`, `scripts/tool_qr.py` (about 80 generated `/viri/` pages follow from a rebuild).
   Do it as one branch with a Cloudflare preview (logo and colours need review), and change the generators and rebuild rather than editing generated pages. Re-check paper `#F1E7D3`, sky `#8FB3D1` and soft ink `#3D4B5E` against the new core while doing it. Coordinate with PR #96 so the two do not collide.
2. **Slovene: switch from *ti* to *vi* across the site.**
   The homepage (`public/index.html`: e.g. "Izberi", "piši"), the DBS questions, the tool pages in `content/tools/*.json`, the 404 page and anything else user-facing. One page at a time is fine, but each page should be fully converted, never half. Needs a Slovene speaker to review the wording; English is unaffected.
