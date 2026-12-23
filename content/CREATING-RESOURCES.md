# Creating a bilingual resource

## V2 checkpoint 1

Use the [V2 rulebook](Krizisce-Design-Rulebook-V2.md) and [ownership and release record](V2-CHECKPOINT.md) for Resources, Scripture Sets and Discovery Bible Study in both languages. These approved exceptions supersede older guidance for those pages. Keep the V1 guide for all other routes. Use informal Slovene inside meetings, formal Slovene for Resources and training, and retain Deli and Zapri. The public homepage's future V2 design uses informal Slovene, both themes and localized Resources links at launch. Leave the current homepage and legal pages alone. Keep the phone decision open, email fallback, noindex rules and review-only branch workflow. Do not merge or deploy without explicit approval.

Read the [design rulebook](Krizisce-Design-Rulebook.md) and [editorial handoff](CODEX-HANDOFF-VIRI.md). Work on a preview branch. Keep the public homepage, Jordan’s proposal and service settings separate.

## Design at 390 px first

Space should serve the content. Prioritize reading, understanding, navigating and using the resource. Reduce unnecessary spacing and indentation while preserving readability, visual hierarchy, comfortable touch targets and the character of Križišče.

For new and revised pages, establish content order, reading width, hierarchy, controls and touch behavior at 390 CSS px before adapting to larger screens. Use the [shared scale](Krizisce-Design-Rulebook.md#type-and-space) from 320 through 430 px. Keep phone overrides in screen media below 768 px. Preserve the existing wider layouts and print rules.

For example, start with the 52 px header and 30 px logo. Leave 12 px to the breadcrumb, 16 px to a 30 px Newsreader title and 12 px to the first controls. Preserve the 16 px actions-to-introduction gap. On the Resources index leave 10 px between the Resources/Search row and panel. Use 25, 22 and 19 px headings, a 17 px toolcard title, 16 px body and inputs, 18 px Scripture and questions, and 14 px utility labels. Keep the training headline and registration action distinct.

Give 32 px utility pills a 44 px hit area and separate wrapped rows. Use 12 × 14 px toolcard padding, 5 px inside and 8 px between cards. Keep 16 px side gutters with safe areas. For sections, related blocks, paragraphs and general panel padding use 28, 16, 12 and 14 px respectively. Give each gap one owner. Keep the 24 px MyFriends practice gaps. Follow Time With God for step text and nested lists. Check real lines in both languages before removing any indentation.

## Choose a starter

Run Python from the repository root with `PYTHONPATH=scripts`. The [tool starter](../scripts/starters/resource.py) returns two dictionaries. Save the tool in `content/tools/<key>.json` and append its catalogue entry to `tools` in `content/tools.json`. Check for an existing key before writing. Supply approved Slovene and English copy. Each language needs title, description, category and intro. Supply an English slug and an optional PDF filename per language.

| Family | Input and options |
|---|---|
| general | Supply process, ordered steps with short headings and full instructions or questions in the supporting text, and optional application. Add native blocks for maps or diagrams. |
| meeting | Supply stages with prompts, notes_title and notes_intro. Choose record_responses, passage_ids for simple library sets or passages_from for a grouped set, notes_from and group tips as needed. Keep special guide features with their original sources. |
| overview | Supply groups with id, title and paragraphs for the five movement targets. For a practice graphic use a myfriends_overview block and a handbook with matching IDs. Use practice_numbers only for numbered practices. |
| reference | Supply sections with id, title and content. Use expandable for independent disclosures with an optional nav_intro. Use nav_label for jump buttons on visible sections with alternating bands. |
| library | Supply the library block with paired songs and search labels, or a categorized Scripture handbook. Preserve each library’s search model. Challenges also requires the published anchor registry and retired IDs. |
| training | Start with [Slovene HTML](../scripts/starters/training.html). Replace all placeholders with approved, escaped text, the route and the approved destination. Use the training workflow below. |

Consecutive teaching blocks with full headings start separate major sections automatically, as on Healthy Teams. The same applies to a titled list or triplet directly after opening prose, as on Gatherings. For a supporting list use `subheading` or set `major_start: false`. Mark other major teaching blocks with `major_start: true` in both languages. The renderer compares full-width surfaces before adding a divider. Keep review questions unboxed before an application. Use `action: true` with a custom callout label.

Define each localized passage collection once under its stable ID in Scripture Sets or reference the original tool with `source_tool`. Reuse those IDs in meetings. Supply `passages_title`, `passages_intro` and the `related` library link for the guide. Let the renderer populate both the guide and the picker.

Use a `topics` block for an always-open library like the gathering models or prayer issues. Give each item a stable `id`, a `title` and `paragraphs`. The renderer handles alternating bands and the transition to Next Steps. Use `scripture_heading` and `questions_heading` for the smaller labels within each model.

### Four-step example

The example uses disposable content. Run `python3 scripts/preview_resources.py` to see the real components in a local temporary site. Open the two printed URLs, try both languages, then press Ctrl+C. Use `--check` for a build without a server. Examples never enter the shipping catalogue.

```python
from preview_resources import example
from starters.resource import resource

copy = {lang: example(lang) for lang in ("sl", "en")}
copy["en"]["slug"] = "quiet-prayer"
tool, entry = resource("tiha-molitev", "general", "abide", copy)
```

Replace the example dictionaries with approved content before saving. Keep the stable key unchanged when editing a title. Use a movement or pass `None` with a network `ring`. Add three distinct existing keys to `content/related-tools.json`, excluding the new key. Use the catalogue card everywhere and use guide links for recommendations. The catalogue’s `start_here` mapping controls featured choices independently of order. The pathway paragraph marked `home_intro` supplies the homepage introduction.

### Training

Save the source as `public/<slug>.html`. Add a bilingual catalogue entry with family `training`, URLs `/<slug>` and `/en/<slug>`, and null movement and ring. Run `python3 scripts/build_training.py --list-copy <slug>`. Add the approved strings and any mail translations under the case-sensitive route name in `content/training-en.json`. Review language-specific destinations in `scripts/build_training.py`. Add the bilingual invitation, duration and action to the training section in `scripts/build_viri.py` when listing a new course. Follow [training forms](../TRAINING-FORMS.md) and [ITGM](../ITGM.md). Never infer dates, enable forms or change registration status as part of design work.

## MyFriends practice cards

Edit each practice in its parent tool’s `myfriends_overview.items` in `content/tools/prebivajmo-myfriends.json`, `sejmo-myfriends.json` or `ukoreninimo-se-myfriends.json`. Keep the same `id` in both languages and the matching handbook section. Use plain text in `h` (title) and `t` (short description). Keep numbers in `practice_numbers` and teaching in the handbook section.

`scripts/resource_cards.py` indexes these records by ID in `PRACTICES`. Challenges references a practice as `parent-slug#id`. Rebuild all tools so the introductory cards, panel summaries, Challenges and Scripture Sets stay in sync. Practices are separate from the homepage catalogue.

## Build and review

```sh
python3 scripts/build_tool.py
python3 scripts/build_viri.py
python3 scripts/build_training.py
python3 scripts/check_resources.py
python3 -m unittest discover -s scripts -p 'test_*.py'
git diff --check
```

The resource checker compares every linked toolcard in the generated pages, including search templates, with its language’s catalogue title and description. It uses `card_title_sl` or `card_title_en` when supplied. Start here labels and contextual links do not change the expected wording. A named subtool can use its own title and description when the source declares that section link and copy. A mismatch reports the page, line, destination, expected text and actual text. Correct the source and rebuild.

Change shared type, spacing and theme roles in [resource-design.css](../public/assets/resource-design.css). For example, change `--body-size` once for ordinary copy. Questions and Scripture have independent roles. The [theme control](../public/assets/resource-theme.js) follows the device by default. Keep generated HTML, source and checks together. Rebuild twice, review the diff, compare the rulebook checklist in both languages and present a branch preview before release.

### Browser checks and baseline

Record the starting main commit before editing. Use Python 3, Node 22+ and locally installed Chrome. Set `CHROME` to the executable if it is outside the standard macOS location. No package install is needed. The scripts use the extensionless local preview handler on loopback, a disposable browser profile and software rendering. Keep the review directory outside the repository. Use a fresh output directory for each capture.

```sh
base=$(git rev-parse origin/main)
review=$(mktemp -d)
git archive "$base" public | tar -xf - -C "$review"
node scripts/compare_resource_layout.mjs "$review/public" "$review/before"
```

After building, repeat all three generators and check that the diff is identical. Run the following in the same shell.

```sh
node scripts/test_resource_mobile.mjs
node scripts/test_resource_journeys.mjs
node scripts/compare_resource_layout.mjs public "$review/after" "$review/before"
```

The mobile runner checks the four references in both themes and languages, the catalogue and training pages, 700 px landscape, breakpoint neighbors and representative expanded panels with doubled text. Use `--references` or `--sweep` to isolate failures. The journeys runner includes `scripts/test_resource_interactions.js`, history, safe-area simulation, focus, temporary feedback and replay. Use disposable responses only. Never submit live forms.

Review phone PNGs and geometry side by side. The comparison fails on any changed desktop or print-media PNG or geometry record. Check real print preview too. Inspect differences before repeating a capture. Keep the starting commit fixed. Try the local interaction suite in Safari by running `python3 scripts/preview_resources.py`, opening a printed URL and running `scripts/test_resource_interactions.js` in the console of a disposable tab. Finish the [manual checklist](Krizisce-Design-Rulebook.md#review-before-extending-a-template), including actual phone keyboards, browser bars and orientation changes. Desktop browser frames and simulated insets cannot verify those behaviors.

### Checkpoint 1 build additions

Add the translated grid and action fields to tools.json and assign a licensed icon for each new visible tool. In V2, three columns are the default. Measure after fonts load and on resize at 13 px phone and 14 px desktop. Reflow to two columns when a title needs more than two lines. Keep enlarged text readable. Use stable IDs across languages. Never import handoff files into public/.

Run all three generators in the order above. The index build also regenerates the local search data. In addition to the V1 suites, run the following from the root.

```sh
python3 scripts/kz_icons.py
python3 scripts/preview_resources.py --check
node scripts/test_v2_search.cjs
node scripts/test_v2_journey.mjs
node scripts/test_v2_meeting.mjs
```

With a private copy of the kit, pass the unpacked folder as the first argument of test_v2_search.cjs to include the 20 reviewed finder requests, paired intents and frozen comparisons. Keep the resulting report outside the repository. Use `python3 scripts/preview_resources.py --site 8765` for the actual site without temporary sample tools.
