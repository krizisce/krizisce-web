# V2 review · 23 December 2026

Checkpoint 1 is a branch preview. Stop here for Jay's review. Next is ITGM, followed by representative resource families, then the existing bilingual public home. No release approval has been given.

| Language | Resources | Scripture Sets | Discovery Bible Study |
| --- | --- | --- | --- |
| Slovene | /viri/ | /viri/svetopisemski-sklopi | /viri/odkrivanje-svetega-pisma |
| English | /viri/en/ | /viri/en/scripture-sets | /viri/en/discovery-bible-study |

Run `python3 scripts/preview_resources.py --site 8765` from the repository. Open [Viri](http://127.0.0.1:8765/viri/) or [Resources](http://127.0.0.1:8765/viri/en/). Try Jn 3,16 or John 3:16. Select the marked reading, switch to Three pages, visit Full guide and use Back twice. Use disposable responses only. Do not send forms.

### Ownership

| Source | Consumers |
| --- | --- |
| Krizisce-Design-Rulebook-V2.md, public/assets/resource-v2.css | Page, band, card, ink, secondary ink and accent roles, movement pairs, tap sizes, typography, two-column limits, safe areas, disclosure and reduced motion on the six pages |
| icons/manifest.json, licensed SVGs and scripts/kz_icons.py | Inline symbols in the V2 shell, invitations, cards, meeting and picker controls |
| tools.json | Localized catalogue titles, descriptions, grid names, short actions, family, movement and paths. List leads, featured search, repeated cards and introductions resolve these fields. Training actions and grid names are intentionally absent. |
| tools/*-myfriends.json overview items and practice_numbers | Eleven practice links and previews, parent sections, Challenges, Scripture Sets, training practice cards and finder |
| tools/izzivi.json, tools/pesmarica.json, section-links.json | Current prompts, song titles, section search labels and language anchor mappings. The first Challenges entry uses the original getting-started answer once. |
| tools/svetopisemski-sklopi.json and its source_tool references | Categories, set IDs, passages, bilingual row pairs and practice links. build_tool.library_set resolves Time With God and Acts 2 before building the library, picker and search index. |
| tools/odkrivanje-svetega-pisma.json and resource-labels.json | Stages, questions, guidance, examples, shared controls and meeting-only wording. Continuous scroll, Three pages and Full guide reuse one rendered set of questions. |
| search-aliases.json and destination records | scripts/resource_v2.py builds public/viri/catalog.js. public/viri/search.js owns parsing, matching, caps and ordering. The finder, library and picker share it. |
| scripts/resource_v2.py and public/viri/resource-v2.js | Header, footer, dialogs, contact, sharing, sticky offsets, disclosure, filtering and history hooks. finder.js owns library state. meeting.js owns meeting controls, tab drafts and optional bookmarks. |
| public/assets/site.js, public/viri/contact.js and public/assets/resource-theme.js | Existing localized Tally routing, direct email and System, Light and Dark preferences. Preserve published interest values exactly. |
| content/related-tools.json, scripts/build_tool.py, public/viri/pdf and public/viri/en/pdf | Next Steps, notices, translated references, print downloads and bookmarks. |

### Boundaries

Keep V1 on every other family until its review. Catalogue and practice edits propagate into generated V1 cards including MyFriends training. Keep existing legal content, public home, photos, stories, registration behavior, indexing and infrastructure unchanged. Challenges retains its V1 layout with the starter brought to the top. Keep searches out of navigation state, URLs, telemetry and web storage. Restore only safe state if a page is discarded. Responses stay in the tab and are shared only by an explicit recap action. Device bookmarks store only set ID and reference.

Use formal Slovene vi for Resources and training. Use informal ti inside meetings and on the eventual public home. Preserve group plurals, dialogue, Scripture, Deli and Zapri. Check the facilitator wording with a Slovene reader. The eventual V2 homepage supports both themes and includes Viri or Resources in both navigation layouts at approved launch. Keep the existing public homepage untouched at this checkpoint.

### Checks and remaining review

* The baseline matches aa0939234dfdfa48ebc5777257a5593579c97374. The production build succeeded and seven sampled pages matched the tracked bytes. Resources and ITGM returned noindex, nofollow in metadata and HTTP headers in both languages.
* A local archive branch and verified ZIP cover 366 tracked files. Use `git worktree add --detach ../v1-recovery archive/pre-viri-v2-20261223-044629` in the original clone or use the full SHA in another clone. Review any eventual revert separately. Never force-push main.
* The private kit checks passed. The review inventory has 40 tools, 31 Challenges, 92 sections, 78 sets and 31 songs. The current finder uses revised descriptions, aliases and everyday needs. Compare the frozen 122 queries separately. Keep the originals unchanged.
* Run the creation guide checks and V2 suites. The localized fixture rebuild, source checks, Chrome phone/desktop matrix, passage identity, first meeting precedence, double Back, grid and disclosure state, dummy responses, unsupported storage, wake failure, QR creation and keyboard and touch simulation have been exercised locally.
* The exact layout comparator will report deliberate differences. Six routes changed design. Long descriptions and practice copy on preserved pages can change line breaks and move content below them. Compare print separately. No global screenshot replacement.
* Open for review are natural Slovene, desktop and phone movement timing, real iPhone safe areas and keyboard, Safari, physical QR scanning, print/PDF output, successful device wake and bookmark use with facilitators. Confirm the live form appearance without submitting a test.
* **Release hold** for Web row 650. Jay and Jordan's decision, allowed placements, date and verification are pending. Use email only on new pages. If declined, remove the phone from affected V2 output. If approved, check both languages and sizes, footer, map, contact panel and fallback links. No production change before separate approval.

### Checkpoint 1 revision · 23 December

The comparison starts at `0dbff1e`. Recheck the six routes above before ITGM. Use `node scripts/test_v2_revision.mjs` alongside the creation guide suites. It checks picker contrast, selection, bookmark separation, both directions of history, a changed viewport, a second reading, the meeting stage, category counts, practice links and the optional passage fields. The recorded Back comparison used Chrome with its back/forward cache disabled. Ordinary cache restoration also needs to keep the reader's place.

* Search keeps the reviewed names and intents. A shared Bible-reading request leads to DBS in Facilitate. In a passage-only context it offers the two sets recommended by DBS. A general request for the Scripture Sets collection opens the catalogue. Explicit learning requests retain Full guide. The requested short **Show less** control uses a new `ui/show-less` label. The reviewed challenge-specific label stays in the source.
* Chrome measured picker text at or above 4.83 to 1 in the two themes. At phone and desktop sizes check that the gold bar indicates a match, the check identifies the chosen passage and the bookmark is independent. Test the reading offset on a real phone with Safari's bars changing height.
* The revised capture comparison against the first review branch flagged only the six migrated routes. Keep the older frozen search and visual expectations for reference. Review printed pages, real devices, Slovene wording and facilitator use before release. The existing telephone and indexing holds remain in effect.

### Checkpoint 1 design review 2 · 23 December

Compared with `62ff3de` and Resources V8 at the content viewport. Keep the 496 px finder, 48 px gap and 416 px library. Reserve scrollbar space outside the column. Closed rows share the space above the controls. Open headings and full cards grow with translations and text size.

* Only the two Resources invitations use the alternate section surface at rest and the card surface on interaction. Their desktop actions align right. The larger two-color illustrations live in the icon manifest as variants. Other pages keep the standard small icons.
* List and grid use the same 39 tools. Show each MyFriends parent once and keep all eleven practices in search, training and the original parent anchors. Challenges remains available from the invitation and search.
* Run `node scripts/test_v2_fidelity.mjs` alongside the existing suites. It measures the settled fills, drawing sizes, column width, controls, language focus, keyboard interaction, coaching parameters, set sharing and phone prompts. It opens all eleven practice destinations per language with external requests blocked.
* Leave ITGM and production pending review. Keep the existing phone hold, email fallback, form routes and indexing policy.

### Checkpoint 1 shared components · Round 3

Baseline `62f3ca5`. Visual sign-off is pending. No new screenshot baselines were approved. Leave ITGM and the other families on their existing templates.

* `scripts/resource_v2.py` owns the bilingual shell, full footer, dialog slots, Share, stage headings, picker, settings and response actions. The library and picker resolve the same passage records. A selected passage shows the topic and reference. Share carries the set ID and reference. Never infer the set on a reference-only link.
* `public/assets/resource-v2.css` owns the responsive surfaces, separators, controls, stage columns and shared Browse tracks. Jay’s Round 3 decision aligns compact Browse children with the lead. The phone parent headings, training and meeting prompts keep full-width targets.
* `public/viri/resource-v2.js` owns modal entry, exit, focus and scroll lock, disclosure sizing, first-line rules and reveal in each scroll area. `finder.js` owns finder focus and Browse state. `meeting.js` owns passage selection, bookmarks, disclosure handoff, recording and stage visibility. Completed animations retire before later navigation can cancel them.
* Resolved in Round 4. Use Schibsted Grotesk Regular (400) at 18 px for all meeting questions to match the approved render. Retain 500 for other reflection questions and leave the site font registrations intact.
* Register each future migrated template, routes, variants and its own guide expectations in `scripts/resource_v2_templates.mjs`. Run `node scripts/test_v2_components.mjs` with native and overlay scrollbars and the fidelity, meeting, revision and journey suites. Keep the completed and interrupted slide regressions when onboarding a meeting guide.
* Before release, migrate `/zasebnost` to the bilingual V2 shell. Keep the URL and legal text, land in the originating language, respect theme choice and offer a clear return to Resources. This checkpoint leaves the legal page untouched. The Web row 650 telephone decision and physical-device review remain open.

### Checkpoint 1 · Round 4

Baseline `f3d0a59`. Review branch only. Visual sign-off remains open.

* `scripts/resource_v2.py` generates the shared notices, home link, theme controls and localized recorder. `resource-theme.js` keeps device preferences and the direct V2 switch with a System reset. Older templates retain their own selector.
* `resource-v2.css` owns the scoped question weight, block-axis disclosure clipping, picker surfaces, rail and sticky recorder. `resource-v2.js` coordinates alignment with disclosure height and moves original picker nodes between recommended sets, categories and search results.
* `finder.js` measures the desktop library range for the draggable indicator. `meeting.js` owns the shared stage travel distance, clipped window, reversible editor movement, focus and draft handling.
* `scripts/v2_motion_checks.mjs` extends the component and meeting suites with geometry, hit tests, font checks, interruption and localized navigation. Check a physical iPhone and review the arrow before wider reuse. Privacy remains the separate prelaunch follow-up above.

### Checkpoint 1 · Round 6

Reviewed baseline `8468ca6`. Keep Checkpoint 1 open for Jay’s visual sign-off. Retain the 400 meeting face and automatic selection sharing.

* Measure the real phone document after font loading. Check 375 and 390 usable pixels, 320, enlarged type and the viewer’s 390 × 844 phone. Hide ordinary mobile and sheet rails while retaining keyboard scrolling and contrast fallbacks. Verify Language, devices reset and sun/moon in one row on all six routes.
* Verify near-edge nested help from the visible trigger and preserve the owning question when it fits. Read less returns directly to the measured short summary. Test pointer, keyboard, reduced motion and reversal.
* On phones hide invitations during any search. Restore Browse state on clear and the selected view on language change. Keep three 13 px columns where they fit and fall back after reclaiming decorative space. Test title matches, possessives, prayer-calendar requests and localized references. Loose “joh 3 16” matching remains a follow-up pending false-positive checks.
* The shared passage renderer covers 78 sets per language, including 14 longer introductions and 28 subgroup headings. Show a single primary description on open, keep the hint secondary and give unpaired phone readings the free width. Test scoped end controls, the sticky category, independent bookmarks, language continuity and Back.
* On phones measure all three prompts before sizing the recorder. Keep the permission disclosure on one line at default size and retain entry position across expansion. Verify the 768–999 px stacked layout, Continuous divider and 1000 px Three pages split. Review the compact selection and read-only Full guide reference.

* The six generated pages share the three-row footer, closing heading, contact disclosure and outlined actions. Full guide uses the shared reading layout. Its ending is Conversation Tips, Tips for groups, Scripture Sets and Next steps. Keep the two Facilitate layouts distinct.
* The picker keeps original nodes and native scrolling. The draggable library indicator uses the measured scroll range. Forced colors and increased contrast retain native scrollbars. Only explicit public DBS changes replace the address. Verify reload, language handoff, first meeting and Back with a selected reading.
* Use [standalone Resources](https://codex-viri-v2-checkpoint-1-krizisce-web.round-limit-2389.workers.dev/viri/en/) or the [review viewer](https://codex-viri-review-krizisce-web.round-limit-2389.workers.dev/viri/review/#page=dbs&view=desktop&theme=dark&lang=en&variant=pages). Copy the fragment to the local approved viewer to match settings. The review toolbar reads the actual frame state. It serializes only page, device, theme, language and DBS view.
* Keep `review/viewer.html` outside the published tree. For later previews, update the reviewed route list, merge the checkpoint branch into the disposable `codex/viri-review` branch, then copy the viewer to `public/viri/review/index.html` **only on that disposable branch**. Never merge that branch into the site. Check that the framed pages and assets match the reviewed SHA byte for byte. The separate preview origin keeps the site's same-origin frame policy and isolates preferences. Do not upload the reference bundle.
* Browser checks cover responsive geometry, keyboard, reduced motion and disposable state. Physical iOS keyboard, safe areas, wake behavior, real touch, camera scanning and printed output remain device checks. Privacy localization and the phone release hold remain open.

## Round 7 · Checkpoint 1 visual review

Reviewed baseline `327db7c`. Keep the six localized routes on the draft branch, and the same route files plus the toolbar on the disposable viewer branch. Hold the next template for Jay.

* Search now distinguishes the passage action from teaching links. Verify [Choose a Bible passage](https://codex-viri-v2-checkpoint-1-krizisce-web.round-limit-2389.workers.dev/viri/en/discovery-bible-study?mode=facilitate#b1-picker) and [Izberi svetopisemski odlomek](https://codex-viri-v2-checkpoint-1-krizisce-web.round-limit-2389.workers.dev/viri/odkrivanje-svetega-pisma?mode=facilitate#b1-picker) from Resources, both layouts and old guide links. Check the three teaching stages, all 78 library destinations per locale and Back to the query row. A localized clear-and-browse action ends empty searches.
* **Dedicated search follow-up.** Review bilingual phrasing, alternate word order, inflection, ambiguous intent and ranking across result kinds. Compare “Rad bi začel skupino za branje Svetega pisma” (reported zero results) with “Želim začeti skupino za odkrivanje Svetega pisma” (DBS). Keep this language work separate from visual approval. Include reference false positives. Keep the focused study, reading, starting a group, prayer and listening requests alongside the frozen fixtures.
* Review the proposed 1.16 invitation emphasis, 1.2 training response and round marks through reversal. Test an overflowing coaching invitation and a delayed resize while preserving user scroll, source, intent and the frame.
* Compare library, picker, recommendations, filtered matches and embedded readings. Desktop cards have 8 px above each band and a 608 px list in a 640 px column. Check phone category edges, one pinned separator, practice links, nested hover and the unpainted tail. Collapse closes a set. Collapse all / Strni vse closes only the named category and its children.
* The pencil opens the recorder. The adjacent +/× shows the shared consent text inline. Keep 400-weight prompts, keyboard-visible settings focus, 4 px desktop paint insets and right-aligned secondary actions including Remove entry and Add a person. Verify the last note restores the 6 px header and 8 px sheet gaps where space permits. Shrink after editing the second person’s final field. At desktop width the question card and tips retain their own 12 px gap through four people.
* Run `node scripts/test_v2_interactions.mjs` alongside the journey, search, reading, fidelity, component and meeting suites. Use synthetic responses. Confirm keyboard, safe areas, wake, camera scanning and physical print separately on devices before release.

## Round 8 · Checkpoint 1 visual review

Baseline `f2da275` and viewer `dd07951`. Keep the standalone draft, separate comparison toolbar and current three templates. The next template waits for Jay’s review.

* In the library compare Being a Disciple of Jesus, Foundations of Faith and a filtered result at 375 and 390 px. Track the first title line against its own header through opening, closing and reversal. Preserve both edge fills, the reading inset, visible focus, Share, local Collapse and category Collapse all.
* At desktop width verify one reference column per card across all groups and match previews. Include The Book of Acts (52 English rows), Self-Worth, Foundations of Faith, Seven Signs of John, Acts 2 and Disciple-Making Lifestyle. A set with tools keeps that layout even in Grow. On phones empty tool slots release their space. Check Krst at 44 × 44 px or larger.
* Check the 4 px gaps at desktop dividers and the 50 px one-line text-only set results. Test Show all and Self-Worth, Acts 2, the picker and Jn 3,16 → Novo rojstvo. Repeat Back and Forward with and without the browser page cache. The restored clear control must work on the first tap.
* On a phone, open the recorder, the first Looking Forward note and its example. Scroll manually, reverse the fold and close only the example. Keep the note in context, the last prompt about 8 px above the sheet and the footer out of the way. Repeat in Continuous scroll and Three pages. Retain the initial position, edited field on shrink and independent desktop tips column.
* Run `node scripts/test_v2_set_layout.mjs`, `node scripts/test_v2_history.mjs` and the extended interactions and reading tests with the existing suites. Physical keyboard, safe areas, wake, camera scanning and print still need device review.
