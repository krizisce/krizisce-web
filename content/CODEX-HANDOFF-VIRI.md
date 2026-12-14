# Resources handoff

Start with the [rulebook](Krizisce-Design-Rulebook.md) and [creation guide](CREATING-RESOURCES.md). The initial PDF batches have been built. Check the current catalogue and related links before adding a tool. Preserve the existing bilingual journeys, language-specific features and public IDs.

## Sources and generation

Cloudflare serves the checked-in static files in `public/`. Keep Resources hidden under the existing indexing rules. Preserve source scripts alongside generated pages. Never edit generated HTML by hand. Fivefold Ministry comes from `content/tools/pet-sluzb.json`. Training starts with the Slovene HTML and uses the English translation map.

Use the creation guide for starters, source formats, rebuilds, validation and review. For PDF-based work, verify the approved translation against the original, including diagrams and numbered steps. Use `pdftotext -layout` if useful. Keep prepared files in `public/viri/pdf/` and `public/viri/en/pdf/`. Print is the fallback where no prepared PDF exists.

## Editorial guidance for PDF-based tools

1. **Source of truth is the PDF.** Faithful to its content and order. Condense layout, not meaning. Do not invent teaching, examples, questions or Scripture references that are not in the PDF.
2. **Scripture:** Slovene quotations from Sveto pismo, Slovenski standardni prevod (SSP) – quote verbatim from the PDF, never paraphrase or retranslate. English is ESV. References in the Slovene form (`Luka 5,1–11`, `1 Mojzes 2,2–3`).
3. **Slovene voice:** plural-imperative "vi" form addressed to the reader (`Umirite se`, `Preberite odlomek`), warm, plain, no jargon. Slovene typographic quotes `»…«`. En dash `–` for ranges. Keep the established vocabulary: oikos, Prebivajmo / Sejmo / Ukoreninimo se / Rastimo / Žetev, Služimo / Oskrbujmo / Sodelujmo, Čas z Bogom, Pet služb. Check existing pages before choosing a term.
4. **Attribution:** if the PDF credits another organisation (e.g. KC Underground), set `attribution` ("Prirejeno po …" / "Adapted from …").
5. **Meta text:** `desc` ≈ one sentence (≤160 chars); `og_desc` ≈ one short sentence. Both in the page language.
6. **English:** only when the English PDF is supplied. Do not machine-translate the Slovene page to make an EN page; take it from the English PDF so wording matches the original.
7. No stories/photos/people's names (privacy; see README).

## Editorial exceptions awaiting review

- Four Slovene Challenges cards retain their existing POUK wording. Use the catalogue for new cards. Resolve the legacy wording with the editor before consolidating these four.
- Preserve the existing MyFriends Details text until the revised bilingual wording is confirmed.

## Questions to flag for Jordan

- A source PDF that is missing, unreadable, or has text that conflicts with the `title_sl`/movement in `tools.json`.
- Scripture text in a PDF that does not look like SSP, or looks incorrect.
- Tools whose pathway placement notes say "could be …" (`duhovniska-molitev`, `diagram-treh-krogov`, `mestna-cerkev`, `zdrave-ekipe`, `kolegialni-coaching`): keep the current placement and list the doubts in your summary.
- Any new block type, CSS change, or copy that goes beyond the PDF.

## Original sources

The original collections are on Google Drive, including the English folder ENG. Catalogue fields `file_sl` and `file_en` record source filenames where available. Keep working files outside published assets. Do not infer copy from a title.

## Historical follow-ups to confirm before starting

- [ ] Three Circles: revisit the name, animation, and overall flow in Slovene and English.
- [ ] Discovery Bible Study: review and update the guide in both languages once the requested changes are confirmed.
- [ ] DBS Bookmark: remove duplication with the full DBS guide across the Slovene and English web pages while keeping the printable bookmark easy to find.
