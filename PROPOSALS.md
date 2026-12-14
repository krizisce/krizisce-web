# Proposals and open decisions

A running list of agreed directions and to-dos that are not built yet. Not part of the published site (only `public/` is published).
Add new items at the top of a section. When something ships, delete it here and mention it in the commit message.

---

## Viri and DBS redesign (draft PR #96, branch `preview/viri-dbs-redesign`)

Reviewed 14 Dec 2026. Preview: `/viri/review/` on the branch preview.
Jordan's direction: keep the redesign. The items under "Decided" conflict with the current rules in `AGENTS.md`; update those rules (with the team) before the redesign is merged, so agents stop flagging them.

### Decided (Jordan, 14 Dec 2026; AGENTS.md not yet updated)

- **Palette:** the preview's palette is the right one. The old homepage palette may need updating to match.
  Preview → current: navy `#0F243F`/`#062541`, deep blue `#1F4064`/`#104167`, slate `#335C7D`/`#235D80`, orange `#C36F2D`/`#D06911`, gold `#DEA33A`/`#E9A009`, ivory `#F8F3E8`/`#F9F3E7`. Contrast is about the same in both.
- **Dark mode:** Viri and DBS follow the phone's system setting (light or dark). The homepage stays light for now.
- **Dark-mode logo:** recoloring stays off-limits in general, but dark mode needs an exception, because the navy and deep-blue pieces vanish on navy. Options are drafted below; pick one.
- **Slovene address:** use formal *vi* everywhere (Viri, DBS, homepage, forms). The preview's Viri already uses *vi*; the homepage and the DBS questions still use *ti* and need a full pass by a Slovene speaker.
- **Pathway diagram:** not at the top of Viri. It can live further down or on its own page. Lead with what helps people, not with our process.
- **Fine as they are:** the ▶ markers on questions and the smaller logo in the Viri/DBS header.

### To do

1. **Fix Viri search for "DBS" on `main` now (live bug, independent of the redesign).**
   On krizisce.com/viri/en/ and /viri/, searching `DBS` shows "No resources found". The preview finds it.
   Cause: `public/viri/index-movements.js` (hand-written, loaded by the generated index pages) only searches each card's title and description, and the card says "Discovery Bible Study" without "DBS".
   Fix: add the abbreviation to the card text (the tool's title/description in `content/`, then rebuild), or let the script also search a per-tool keywords attribute. Check both languages.
2. **Slovene search should match word endings.**
   In the preview, `molitev` misses *Molitveni koledar* and *Molitveni sprehod*; `sveto pismo` misses *Odkrivanje Svetega pisma*.
   Options: match on word stems (for example the first 5 letters of each search word), and/or add a `keywords` field per tool in `content/tools.json` listing the common word forms. Apply to the live search too (item 1).
3. **Dark-mode logo: choose an option** (mock-up: A–D below), then make `logo-dark.svg` match.
   - A. As in the preview: navy and deep blue turn ivory; slate stays as is and is faint on navy (contrast 2.2:1).
   - B. Tonal lift (recommended): navy → ivory, deep blue → sky `#8FB3D1`, slate → `#5C82A3`. All five pieces stay distinct and keep their dark-to-light order.
   - C. Ivory keyline: true colors with a thin ivory outline. No recoloring, but busier at small sizes.
   - D. Light chip: the normal logo on a small ivory pill. No change to the logo at all.
   - Claude and Codex both ranked B first. Codex suggested lighter blues (upper left `#B1CCDD`, upper right `#719ABB`) and an all-ivory version (E).
   - **Current recommendation: B″ ("blend")**: lower left ivory `#F8F3E8`, upper left sky `#8FB3D1` (already in the palette), upper right `#719ABB`, orange and gold unchanged, wordmark ivory.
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
9. **Update `AGENTS.md`** with the decisions above (palette, dark mode for Viri/DBS, dark-mode logo exception, *vi*, pathway placement) once the team agrees.
