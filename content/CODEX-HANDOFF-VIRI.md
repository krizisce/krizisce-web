# Handoff: building the next /viri tool pages (Slovene first)

You are continuing work on the Križišče resource library ("Viri") in this repo. Five tool pages are built (Slovene and English). Your job is to turn the remaining source PDFs into pages the same way, starting with Slovene. This file is the full brief. Read it, then read the three reference files below before writing anything.

## 1. How the site works (do not change the architecture)

- Static site. No framework, no build step on the host. Cloudflare serves `public/`. Generated HTML is committed.
- `/viri/*` is `noindex`, not linked from the site, and not in the sitemap (`public/_headers`). Keep it that way. Do not add links from the homepage, do not edit `sitemap.xml` or `robots.txt`.
- Each tool is **one JSON file** in `content/tools/<id>.json` holding both languages. Two scripts generate everything:
  - `python3 scripts/build_tool.py <id>` writes `public/viri/<slug>.html` (SL) and `public/viri/en/<slug>.html` (EN). A tool may have only `sl` or only `en`; the script skips the missing one.
  - `python3 scripts/build_viri.py` regenerates the two index pages (`/viri/`, `/viri/en/`) and the Disciple-Making Pathway diagram from `content/tools.json`.
- **Never hand-edit generated HTML.** Fix the JSON (or the script/CSS) and regenerate. Styles live in `scripts/tool.css`; it is inlined into each page.
- Needs `pdfinfo` (poppler) for the page-count/size line, and `pdftotext` for reading source PDFs.

### Reference files (read first)
1. `scripts/build_tool.py` – the block types and exactly which JSON fields each uses.
2. `content/tools/cas-z-bogom.json` (steps, groups, text) and `content/tools/pocitek-in-obnova.json` (text, list, steps, questions with `next`) – the pattern to copy.
3. `content/tools.json` – the master list: pathway movement/ring, titles, source filenames, `status`.

### Block types available
`text`, `triplet`, `cards`, `steps`, `list`, `groups`, `chips`, `questions`, `callout`. Fields per block are visible in `build_tool.py`. `**bold**` is the only inline markup. If a PDF truly needs a layout none of these can express, add a new block function to `build_tool.py` plus CSS in `tool.css`, using the existing tokens and `data-key` convention, and mention it in your summary. Prefer reusing existing blocks.

### JSON shape (per tool)
```
{ "id", "slug": {"sl","en"}, "pdf": {"sl","en"},
  "sl": { "title_plain", "title_html" (use <em> on the last word(s)), "desc", "og_desc",
          "kicker": "Orodje · <Movement>", "category": "<Movement>",
          "attribution"?: "Prirejeno po …", "verse"?: {"text","ref"},
          "blocks": [ … ] },
  "en": { same shape, kicker "Tool · <Movement>" } }
```
Every text element gets a `data-key` automatically (for later matching to a Google Sheet). Do not reorder blocks after the fact without regenerating.

## 2. Content rules (these were set in earlier sessions)

1. **Source of truth is the PDF.** Faithful to its content and order. Condense layout, not meaning. Do not invent teaching, examples, questions or Scripture references that are not in the PDF.
2. **Scripture:** Slovene quotations from Sveto pismo, Slovenski standardni prevod (SSP) – quote verbatim from the PDF, never paraphrase or retranslate. English is ESV. References in the Slovene form (`Luka 5,1–11`, `1 Mojzes 2,2–3`).
3. **Slovene voice:** plural-imperative "vi" form addressed to the reader (`Umirite se`, `Preberite odlomek`), warm, plain, no jargon. Slovene typographic quotes `»…«`. En dash `–` for ranges. Keep the established vocabulary: oikos, Prebivajmo / Sejmo / Ukoreninimo se / Rastimo / Žetev, Služimo / Oskrbujmo / Sodelujmo, Čas z Bogom, Pet služb. Check existing pages before choosing a term.
4. **Attribution:** if the PDF credits another organisation (e.g. KC Underground), set `attribution` ("Prirejeno po …" / "Adapted from …").
5. **Meta text:** `desc` ≈ one sentence (≤160 chars); `og_desc` ≈ one short sentence. Both in the page language.
6. **English:** only when the English PDF is supplied. Do not machine-translate the Slovene page to make an EN page; take it from the English PDF so wording matches the original.
7. No stories/photos/people's names (privacy; see README).

## 3. Per-tool procedure

For each tool, in order:
1. Put the PDFs where the build expects them: `public/viri/pdf/<slug>.pdf` (SL) and `public/viri/en/pdf/<en-slug>.pdf` (EN). The slug is lowercase ASCII kebab-case from the title, dropping a leading "The" (`Pet služb` → `pet-sluzb`, `The Fivefold Ministry` → `fivefold-ministry`). The SL slug is already given as `slug_sl` in `content/tools.json`; derive the EN slug the same way from `title_en`.
2. `pdftotext -layout <pdf> -` to read it. Look at the PDF visually too if layout carries meaning (tables, diagrams, numbered flows).
3. Write `content/tools/<id>.json` (`id` = `slug_sl`).
4. `python3 scripts/build_tool.py <id>`; open the output and check it against the PDF line by line (diacritics č š ž, numbering, Scripture references, nothing dropped).
5. In `content/tools.json` set that tool's `status` to `"built (sl)"` or `"built (sl + en)"`, add `url_sl` (`/viri/<slug>`) and `url_en` (`/viri/en/<en-slug>`), and note "Built from content/tools/<id>.json" in `notes`.
6. After a batch: `python3 scripts/build_viri.py`.

## 4. What to process next (in this order)

Built already, do not redo: `cas-z-bogom`, `zemljevid-oikos`, `molitveni-koledar`, `pet-sluzb`, `pocitek-in-obnova`.

**Batch 1 – Prebivajmo / Sejmo (prayer and sowing)**
`sveti-duh-poslusanje`, `molitev-preobrazbe`, `vizija`, `molitveni-sprehod-post`, `duhovniska-molitev`
(Note: `sveti-duh-poslusanje` English counterpart is unconfirmed; build SL only if no EN PDF is supplied.)

**Batch 2 – Ukoreninimo se**
`odkrivanje-svetega-pisma`, `dbs-zaznamek`, `diagram-treh-krogov`
(`dbs-zaznamek` is a one-page bookmark and `diagram-treh-krogov` is a diagram: for the diagram, rebuild it as inline SVG or as steps/list text, in the logo palette; do not embed a screenshot.)

**Batch 3 – Rastimo**
`druzinska-miza`, `mestna-cerkev`, `molitev-za-svobodo`, `mentorski-coaching`

**Batch 4 – Žetev and the outer rings**
`zdrave-ekipe`, `srecanja`, `skupni-cas-molitve`, `kolegialni-coaching`
For ring tools the `kicker`/`category` is the ring name (Služimo / Oskrbujmo / Sodelujmo), not a movement.

**Batch 5 – overview and finder pages (ask before building)**
`pot-delanja-ucencev` (start-here overview), `pot-voditeljstva` (explains the outer rings), `izzivi` (situation → tool finder), `moji-naslednji-koraki` (closing reflection). These are not ordinary tool pages. `izzivi` should link to the built tool pages, and the overviews should probably reuse the pathway diagram. Propose a layout and the new block(s) needed, then wait for approval before building.

Do one batch per branch/PR so each can be reviewed and previewed (branch previews are enabled in `wrangler.jsonc`).

## 5. Checks before you finish a batch

- Both scripts run clean; `git status` shows only: the new `content/tools/*.json`, generated `public/viri/**` pages, copied PDFs, `content/tools.json`, regenerated index pages (plus `scripts/` only if you added a block).
- Every page: correct `<html lang>`, working SL/EN switch, working "Prenesi PDF" link (file exists), `noindex` present, no broken internal links.
- Look at one page at phone width (~390px) and at desktop; text must not overflow.
- The index pages now show the new tools in the right pathway segment/ring.
- Spell-check Slovene: č š ž, `ko/ki` agreement, quotation marks, consistent terminology.

## 6. Things to flag to Jordan rather than decide yourself

- A source PDF that is missing, unreadable, or has text that conflicts with the `title_sl`/movement in `tools.json`.
- Scripture text in a PDF that does not look like SSP, or looks incorrect.
- Tools whose pathway placement notes say "could be …" (`duhovniska-molitev`, `diagram-treh-krogov`, `mestna-cerkev`, `zdrave-ekipe`, `kolegialni-coaching`): keep the current placement and list the doubts in your summary.
- Any new block type, CSS change, or copy that goes beyond the PDF.

## 7. Source PDFs

The source PDFs are **not in this repo**. The Slovene set and the English set (Drive folder "ENG") are in Google Drive; the filenames are in `content/tools.json` (`file_sl`, `file_en`). Ask Jordan to drop the batch you are working on into a local folder (outside `public/`) before you start, then copy the finished PDFs to the paths in section 3.1. Do not guess content from titles alone.

## 8. Roadmap after Batch 4

- [ ] Three Circles: revisit the name, animation, and overall flow in Slovene and English.
- [ ] Discovery Bible Study: review and update the guide in both languages once the requested changes are confirmed.
- [ ] DBS Bookmark: remove duplication with the full DBS guide across the Slovene and English web pages while keeping the printable bookmark easy to find.
