# Križišče Resources | Design rulebook V2

**23 December 2026 · Public homepage, shared controls, general tools, meeting guides, interactive overviews, reference guides, searchable libraries and ITGM · English and Slovene**

Start with [the public homepage](#public-homepage), [the Resources homepage](#resources-homepage), [the palette](#color-guide) and [the icons](#icon-guide). The original [website rulebook](https://github.com/krizisce/krizisce-web/blob/main/content/Krizisce-Design-Rulebook.md) remains available for the existing site. Keep it intact.

**Scope.** Apply [shared behavior](#4-show-what-is-interactive) and [components](#shared-components) wherever they occur in Resources. Each of the [six page families](#six-page-families) governs its content order and local features. The [Resources homepage](#resources-homepage) is the main index for the [searchable library](#5-searchable-library). Its view controls and ranking stay local to it. V2 governs shared styles when a prototype differs. Apply the shared footer and navigation rules to every template. Otherwise keep the existing layout for families awaiting review and change only routes in the current brief. The [public homepage](#public-homepage) shares the system and has its own implementation pass. Use the reviewed Web snapshot for copy, matched by ID. The V2 master prompt defines the migration stages. Production release remains separate.

**Language.** Use informal singular *ti* for the reader on the public homepage and inside meetings, formal *vi* for Resources and training prose. Keep reviewed short commands such as Deli and Zapri. Preserve genuine group plurals, dialogue, quotations and approved proper names. A shared component uses the surrounding page’s register. Store purposeful alternatives on the same record, including the public and Resources variants of shared map and contact messages. Preserve exact external form routing labels independently of visible text.

**Release.** Show Resources in desktop navigation and in the mobile menu on the public V2 preview. Enable those links at the approved launch. Preserve current noindex and nofollow settings for Resources and ITGM. Linking and indexing are separate decisions. The public homepage supports both themes. Keep the existing legal page untouched.

## Color guide

**Use page colors to organize content, movement colors to identify resources and accent colors to draw attention.** Make the meaning clear with a label, shape or icon as well as color. Both modes share [11 colors](#5-all-11-colors). Keep the five movement colors fixed in each mode. Use only the mixes and opacity settings below for interface colors.

### 1. Build the page

| Where | Light mode | Dark mode |
|---|---|---|
| Page | Warm Ivory | Navy |
| Alternating section, including the Process | Warm White | Dark Blue |
| Card or inset box | Light Cool Gray | Deep Blue |
| Titles, regular reading text and entered text | Navy | Warm Ivory |
| Subtitles, descriptions, hints, counts and passage metadata | Slate Blue | Sky Blue |
| Forward arrows, disclosure symbols and compact text actions | Slate Blue | Sky Blue |
| Instructional numbers, process lines, large quotation marks and teaching triangles | Burnt Orange | Golden Yellow |

**Surfaces.** Start on the page color. Alternate full-width sections where a change helps structure the page. A card uses the same fill on either surface.

**Reading and scanning.** Use primary ink for headings, instructions, questions and other reading text. Use secondary ink at full opacity for card descriptions, list subtitles and subordinate search results, including linked statements and references. Keep that hierarchy on hover. Check the immediate surface and a minimum 4.5:1 for small text.

### 2. Choose the movement

Follow the destination’s movement wherever its link appears. Keep the movement fill fixed within each theme. The stroke usually matches the main page color, even on an inset card. Harvest always uses Navy strokes. Use these pairs on open [movement headings](#movement-headings) in Resources and Challenges. Plain headings beside colored markers keep primary ink.

| Movement | Light tile → stroke | Dark tile → stroke | Contrast, light / dark |
|---|---|---|---|
| Abide | Navy → Warm Ivory | Warm Ivory → Navy | 14.12 / 14.12 |
| Sow | Deep Blue → Warm Ivory | Sky Blue → Navy | 9.61 / 7.09 |
| Root | Slate Blue → Warm Ivory | Light Slate Blue → Navy | 6.39 / 3.85 |
| Grow | Burnt Orange → Warm Ivory | Burnt Orange → Navy | 3.37 / 4.19 |
| Harvest | Golden Yellow → Navy | Golden Yellow → Navy | 7.00 / 7.00 |

**When the tile disappears**, the bare drawing takes the movement fill. The one exception is light-mode Harvest. Its drawing stays Navy because exposed gold on ivory is only 2.02:1. Dark-mode Harvest becomes gold. Keep the same zoom for all five movements in each view. Never darken the gold or add another orange.

**Headings and decoration.** On a movement fill, use the tile foreground for headings at least 19 px and 700 weight. Put small labels, body text and subtitles outside the movement band. Keep Grow orange in both modes. A triangle that identifies the current movement uses its movement color. A triangle that teaches or introduces a point uses the instructional accent. Decorative movement artwork can use any movement color when the label also conveys the meaning. Teaching marks follow the instructional accent.

**Other tools** use their [assigned drawing](#approved-icon-assignments) in primary ink without a tile. In Healthy Teams and Fivefold, color the markers and keep the names in primary ink. An unknown icon requires review. A deliberately empty assignment stays empty.

**Logo and divider mark.** Use the five tile colors on the mark. Abide is lower left, Sow upper left, Root upper right, Grow lower right and Harvest at the bottom. The wordmark follows Abide. Use the light version on light backgrounds and the reversed version on dark backgrounds. On the reversed mark, use Sky Blue at upper left and Light Slate Blue at upper right. Keep the original shapes.

### 3. Choose a panel or button

| Purpose | Light mode | Dark mode |
|---|---|---|
| Scripture, prayer, feature panel or standalone prepared PDF button | Warm Ivory on Navy | Warm Ivory on Deep Blue |
| Primary action | Warm Ivory on Navy | Navy on Warm Ivory |
| Training or highlighted action | Navy on Golden Yellow | Navy on Golden Yellow |
| Secondary action | Navy text and outline | Warm Ivory text and outline |

Choose text and outlines for the immediate surface. Keep existing primary and secondary pill shapes. Use Poppins Bold for training actions. Movement colors stay fixed.

**Reading check.** Ordinary text needs 4.5:1. Meaningful icons, essential control outlines and large text need 3:1 against their immediate background. Large means 19 px bold (700 or heavier) or 24 px regular and up. All ten movement pairs clear 3:1. None of the 11 colors reaches 4.5:1 on Burnt Orange or Light Slate Blue.

**Instructional accents.** Use one shared color for prominent step numbers, meeting stage tiles, their lines, large quotation marks and teaching triangles. Set it to Burnt Orange in light mode and Golden Yellow in dark mode. Keep body-size numbers in primary ink. Use primary ink when an accent lacks contrast. Movement markers keep their assigned colors.

### 4. Show what is interactive

Use one component per action across Resources. Choose the symbol by what happens on tap. Choose its color by the surface behind it.

| Action | Use everywhere |
|---|---|
| Follow a link, tap a passage or open a picker | A forward arrow on a row, card or compact link. Inline prose links stay underlined. Grid cells, primary buttons and paired passage and tool links need no arrow. |
| Show or hide content here | One bare **+** that turns 45° into a heavier **×** when open. Apply it to headings, Scripture Set, exercises, examples and local search results. |
| Confirm or change a longer choice | Right-align **Select →** / **Izberi →** or **Change →** / **Zamenjaj →** below its text. |
| Clear an inline selection with a close control | Put a bare **×** at the upper right beside its title. Close clears the choice and restores the picker trigger. Include the item name in the accessible label. |
| Fold a long section from its end | Right-align **Collapse ↑** / **Strni ↑**. Return focus to the heading control and keep it in view. Keep +/× on the heading. Reserve **Close** / **Zapri** for × controls. |
| Dismiss a dialog or bottom sheet | Keep the Navy **×** on a 27 px Golden Yellow circle. On hover, press or visible keyboard focus, invert to a Golden Yellow **×** on Navy. Only the circle and × change color. Leave the 44 px target transparent. Keyboard focus follows the circle. Keep the localized name, focus trap, Escape and focus return. |
| Change view, filter, expand all or perform another named action | Use its assigned control icon. Keep selection, switches and navigation distinct from a single disclosure. |

**Color.** Use Slate Blue on light surfaces and Sky Blue on dark ones for arrows, plus signs, bare disclosure crosses and compact action labels. Use primary ink for the title of a row and secondary ink for its supporting copy. Preserve the movement icon and brand artwork. Keep instructional accents separate from controls.

**Dialogs and bottom sheets.** Share, settings, filters and pickers use one responsive dialog. Below 768 px, slide it up from the bottom in 240 ms ease-out. Fill the width, round only the top corners (22 px) and extend the fill behind the safe area. Keep controls clear of the safe area. From 768 px, center it in the available view with four 22 px corners. Allow up to 540 px for ordinary dialogs and 640 px for the passage picker. Leave at least 22 px above and below. Fade in with a 16 px rise over 210 ms and reverse on dismissal. Skip motion when reduced motion is requested. Keep the underlying page still and let long content scroll inside. Dismiss with the circle, Escape or the dimmed backdrop. Restore focus and scroll position on dismissal. On selection or navigation, bring the result into view and focus it.

**Backdrop.** In light mode use a 60% Navy overlay. In dark mode use Navy at 28% brightness and 78% opacity. Dim only the page behind the sheet. Use Warm Ivory for light sheets and Deep Blue for dark sheets. Pickers use the same fill as their inline cards in both themes.

**Compact actions.** Finish secondary actions at the bottom right of the block they affect. This includes Change, Collapse, Collapse all, Remove entry and Add a person. Keep questions, input labels, paired primary actions and split navigation in their established positions. Right-align **Read more / Read less**, **Show N more / Show less** and equivalent actions such as **Browse Scripture Sets** below their content. Align to the full group’s right edge, even when the text above is indented. Use Schibsted Grotesk 15 px semibold, a 6 px gap to the symbol, 8 px vertical and 12 px horizontal padding and a 10 px radius. Keep at least a 44 × 44 px hit area. Tint the whole label and symbol together with 9% of the action color on hover, focus or press. Keep the right edge and padding fixed in both states. Allow translated text to wrap. A persistent toolbar may arrange its own controls.

**Motion.** On hover, keyboard focus or press, grow small help icons and disclosure symbols to 120% around their center. Move arrows 6 px in their pointing direction. Use 180 ms ease-out. Apply this to the whole control, including a Scripture Set header or a search result. Leave the text and target still. Use a 23 px symbol in rows and a 19 px symbol in compact actions. Use a 1.9 stroke for the plus and 2.95 for the open ×. Apply zoom to the symbol wrapper and rotation to the drawing so the × keeps its angle. A movement tile uses its [own reveal](#three-ways-to-show-one-tool) once. A trailing plus or arrow still responds. Reduced motion keeps the tint, focus and final symbol without travel or zoom. Never delay the first tap.

**Cards.** Start on Light Cool Gray or Deep Blue. For hover, press and keyboard focus, choose the fill from the section **behind** the card. Swap between the two page surfaces. Keep the card borderless, with no added outline or shadow on hover. Use this for interactive cards, help buttons and Scripture Set headings. When a panel contains separate actions, highlight only the active control.

| Section behind the card | Active card in light mode | Active card in dark mode |
|---|---|---|
| Main page (Warm Ivory / Navy) | Warm White | Dark Blue |
| Alternate section (Warm White / Dark Blue) | Warm Ivory | Navy |

**Flat rows and grid cells.** Highlight the whole clickable area. On light page surfaces use Light Cool Gray. On Navy use Dark Blue, and on Dark Blue use Navy. For interactive rows within a card, use the same active fill as the card would use on its surrounding surface. Keep persistent search matches distinct from hover. Keep the copy legible and exposed movement icons on a contrasting surface. Preserve the separate keyboard focus indicator.

**Access.** Use native buttons for actions and links for destinations. Provide 44 × 44 px minimum targets, localized names and a 3 px focus outline with a 3 px gap in the action color. Keep focus visible at clipped edges. Give disclosures `aria-expanded` and `aria-controls`. Remove closed content from the tab order. Keep independent sections open together. A single-choice picker previews one item at a time. Disable unavailable controls, show them at 55% opacity and suppress hover. Keep any explanation at full opacity.

**Buttons.** Copy link and Connect with us are primary. Download PDF, Download bookmark PDF, Print, All resources and Share recap share a transparent outlined button with primary ink for the label, icon and border. Keep Clear recap in secondary ink. On hover, keyboard focus or press, shift primary buttons to Warm Ivory on Deep Blue in light mode and Navy on Sky Blue in dark mode. Tint outlined controls by 9% of their ink. Transition the fill in 180 ms ease-out, immediately with reduced motion. Keep the label, outline and icon in place. Retain the keyboard focus ring.

**Other components.** Tint standalone toolbar icons by 9% of their ink. Use a 14 px radius for toolbar highlights. Mix 15% Warm Ivory into highlighted training buttons and 14% into standalone prepared PDF buttons. Mix in sRGB. Fields use the action color for borders, primary ink for entries and secondary ink for hints. Show a mark or position for selection, and explain errors in text.

**Dividers.** Use 15% Navy over light surfaces, solid Slate Blue on Navy and 24% Warm Ivory over other dark surfaces. Skip the divider when a full-width background change already separates sections.

### 5. All 11 colors

Use these exact sRGB values. The first eight belong to the brand. The last three complete the page backgrounds. Use shared names for colors so every page follows the same rules.

| Color | Hex | Main use |
|---|---|---|
| Navy | `#0F243F` | Dark pages, light-mode text and light-mode Abide |
| Deep Blue | `#1F4064` | Dark cards and light-mode Sow |
| Slate Blue | `#335C7D` | Light-mode Root, light focus and divider lines on Navy |
| Sky Blue | `#8FB3D1` | Dark-mode Sow and dark focus |
| Light Slate Blue | `#5C82A3` | Dark-mode Root |
| Burnt Orange | `#C36F2D` | Grow and graphic accents |
| Golden Yellow | `#DEA33A` | Harvest and highlighted actions |
| Warm Ivory | `#F8F3E8` | Light pages, dark-mode text and dark-mode Abide |
| Warm White | `#FFFDF9` | Alternating light sections |
| Light Cool Gray | `#E6EAEC` | Light cards |
| Dark Blue | `#173252` | Alternating dark sections |

## Icon guide

**The picture identifies the resource. The color identifies its movement.** Keep both wherever the card appears, in both languages. A control shows an action. Look up the [approved icon assignments](#approved-icon-assignments) before adding or changing one.

### Five movements

| Movement | Drawing | Approved icon |
|---|---|---|
| Abide | A heart resting in a hand | `l:hand-heart` |
| Sow | A sprout | `t:seeding` |
| Root | A single broad tree | `p:tree` |
| Grow | Two trees | `t:trees` |
| Harvest | An ear of wheat | `l:wheat` |

Keep the broad tree. Its shape bridges the sprout and the pair of trees. Keep these five drawings available for movement illustrations. The library uses the Križišče triangles for movement headings. Within each movement, use the tool’s own drawing in its [movement colors](#2-choose-the-movement). Freedom Prayer uses the bird in flight on a Sow tile, Warm Ivory on Deep Blue in light mode and Navy on Sky Blue in dark mode.

### Keep the connections

- **MyFriends.** Keep the same two people on the Abide, Sow and Root overview cards. Their colors change with the movement. Love, Pray and Care use a heart, folded hands and a handshake inside a heart. Experience, Gather and City Church progress from two to three to four people with square shoulders. Commit adds a heart to the link from Connect.
- **Prayer.** Show what the practice involves. Listening uses an ear, walking uses a walker, Priestly Prayer uses a shield with a heart and Freedom Prayer uses a flying bird. Reserve folded hands for the Pray step.
- **Rhythm and healing.** The pulse is the heartbeat of a church in 2–2–2 Rhythm. Keep the pulse **inside a heart** for Transformational Prayer.
- **Sharing.** The MyFriends Share step uses a speech bubble. The Share action uses an arrow leaving a tray. Use the rectangular bubble for Contact us. Keep the Oikos network distinct from the checked pair of people for Healthy Teams.
- **Intentional blanks.** “No icon” means leave the content or action label as it is. Keep structural bullets, step numbers and disclosure controls. The three training exercises have no separate icon. If a link opens the corresponding MyFriends practice, use that practice’s card.

### Use the set

1. **Look up the destination or action.** Use the same ID in English and Slovene. For example, `tool/pouk` covers both MAWL and POUK. Use the practice or named section ID when the card points to that specific practice or section. A label, translation or letter case change never chooses a new drawing.
2. **Use one drawing.** Use the assigned icon in the card’s symbol position. Omit a second movement icon in that position. Keep the brand mark, divider, teaching triangles, diagrams and animations separate. Existing control placement and text labels still apply. The extras are available for later use.
3. **Choose color by role.** Use the existing movement pairs on tiles. For a tool outside the movements, use its assigned drawing in the normal text color. Use the [shared action colors](#4-show-what-is-interactive) for controls. A tile is decorative inside the labeled card. Keep hover and focus on the parent control or link.
4. **Keep the artwork intact.** Use Tabler Outline for controls and as the first choice for new content. Keep the listed Lucide, Phosphor and Križišče exceptions. Reuse an existing symbol when the meaning matches. Use the supplied proportions and line weights. Never add a stroke to the filled Root drawing.
5. **Make the action clear.** Hide a redundant SVG from assistive technology. Give an icon-only button or link a localized accessible name and at least a 44 × 44 px hit area. Keep keyboard focus on the interactive element. The Expand and Collapse icon assignments describe the heading toggle. The separate end action uses Collapse ↑ as specified in [shared controls](#4-show-what-is-interactive).

### Files for implementation

The current implementation bundle includes the editable V2 icon kit. Use this rulebook for colors and states. The older picker and catalogue illustrate the drawings only. Keep the editable sources in `content/icons/` beside the website’s content. The [assignment list](#approved-icon-assignments) records the approved decisions. Its machine-readable counterpart is `content/icons/manifest.json`. Read it by stable ID when generating a page. An explicit empty assignment and an unknown ID mean different things. Leave the first empty and flag the second during the build.

Each drawing has **one local SVG**. Reuse it across pages, languages and themes. Inline only the drawings the page uses so they inherit CSS `currentColor`. Keep the bundled licenses with the artwork and carry the notices into the published site when implementing. The picker is for exploration. Use the saved SVGs for production.

## Start at 390 CSS pixels

Design and review new and revised pages at 390 px first. Establish content order, reading width, controls, touch behavior and hierarchy there. Then adapt to larger screens. Space should serve the content. Prioritize reading, understanding, navigating and using the resource. Reduce unnecessary spacing and indentation while preserving readability, visual hierarchy, comfortable touch targets and the character of Križišče.

Use the phone values from 320 through 430 px at standard text size. Let labels, headings and controls grow for enlarged text. Apply phone sizing on screen and transition to the desktop scale by 768 px. Apply the reviewed reading layout below where approved. Preserve other desktop layouts and print specifications until reviewed. Use the shared sources in `public/assets/resources-layout.css`, `resource-design.css` and `resource-cards.css`. Check the generator’s base layer for local spacing that bypasses these roles.

## When someone asks for a new tool

Choose the page family, give it a stable ID and supply the content in both languages. Choose its place in the catalogue, its full title, grid name, list action and full description in each language, [icon assignment](#icon-guide), related resources and any optional features. Let the template handle typography, colors, spacing, controls, responsive layout and printing.

**The test of success** is that a new prayer tool with an introduction, four steps and one application can be built without copying a finished page, writing CSS or deciding where to put Share. Changing the shared body size later should update the introduction, paragraphs and steps together.

### How Codex should handle exceptions

1. **Use the standard automatically.** Choose the closest existing component and its normal placement.
2. **Use an established variation automatically.** A shorter action inside a practice, an optional diagram or a guide without Scripture selection needs no special permission.
3. **Flag a real departure once.** Name the convention, explain the consequence in plain language and recommend the existing option. Ask before adding an unapproved exception. If the person already explicitly chose the exception, honor it.
4. **Keep the exception local.** Record the reason beside the relevant setting. Reconsider the global rule only if the need recurs or the user requests it.

**What belongs where.** Store page content, order, destinations and available features in the page record. Share rendering and behavior. A named example illustrates a rule and adds no special styling.

## One set of defaults

### Type and space

Use self-hosted fonts. Keep semantic heading levels independent of visual size. Use ordinary body type for introductions. The desktop column gives the approved scale for general tools, interactive overviews and Scripture Sets. Test it on other reading pages. Use the meeting, training and homepage sections for their own layouts. Preserve branded training headlines.

| Purpose | Phone | Desktop | Where it belongs |
|---|---:|---:|---|
| General tool, overview, reference, Challenges or Scripture Sets title | 30 px | 39–52 px | Poppins ExtraBold (800). The homepage finder has its own display treatment. |
| Large | 25 px | 36 px | Major teaching sections such as Our Roles in Disciple-Making, Practice Together with MyFriends and The Prayer Wheel |
| Medium | 22 px | 30 px | Next Steps and equivalent sections, including Your First Step, Keep Going and This Week |
| Process step | 22 px | 24 px | Numbered steps in general tools, Poppins Bold |
| Small | 19 px | 24 px | Open MyFriends practice titles, leadership roles, meeting stages and comparable subheadings |
| Card title | 17 px | 20 px | Poppins Bold (700) for toolcard titles and the three MyFriends training exercise buttons |
| Reading text | 16 px | 18 px | Schibsted Grotesk, regular, line height around 1.55 |
| Form text | 16 px | 16 px | Schibsted Grotesk, regular |
| Grid name | 13 px | 14 px | Poppins Bold at 1.25, two lines at default size |
| Tool subtitle | 16 px | 16 px | Schibsted Grotesk Regular, secondary ink at 1.35 line height |
| Spoken prompts, readings and example conversations | 19 px | 21 px | Newsreader upright, line height around 1.4. Use the large opening mark for quoted prompts. |
| Scripture and other prayer text | 18 px | 18 px | Newsreader, regular upright, line height around 1.5 |
| Meeting question, plain or expandable | 18 px | 18 px | Schibsted Grotesk Regular (400), both Facilitate layouts and Full guide |
| Other reflection question | 18 px | 18 px | Schibsted Grotesk Medium (500) |
| Facilitator note | 16 px | 16 px | Same regular weight and spacing as the introductory facilitator explanation |
| Challenge statement | 20 px | 20 px | Newsreader, regular upright |
| Utility pill | 14 px | 14 px | Existing utility rows. For text below content, use the [compact action](#4-show-what-is-interactive). |

Use Poppins for standard headings. Scale headings smoothly between the endpoints. Use the card title size for compact component labels. Use the three heading sizes for sections. Keep long titles readable in Slovene and let them wrap.

**Reviewed resource titles.** Place the assigned icon beside the title. Use the movement tile where applicable, 56 px with a 31 px drawing at 390 px. At 365 px and below use 26 px type and a 48 px tile with a 28 px drawing. Other resources use the bare icon in primary ink. Let long titles wrap naturally. Keep the same alignment for one line. Leave out estimated duration and decorative title panels.

**Reading layout.** Use 16 px phone gutters and protect safe areas. Let the available content width determine the layout. Use one reading column through tablet size, capped at 640 px from 768 px. Keep existing widths on unreviewed layouts.

- **From 1000 px.** Center a 960 px reading layout with at least 32 px outside it. Give the text up to 640 px, leave 48 px between columns and use the remaining space for labels, up to 272 px. Allow for the scrollbar. At enlarged sizes, stack before words or controls get squeezed. The desktop title uses 5.2% of available width, clamped to 39–52 px, beside a 66 px icon area.
- **Desktop proportions.** Use equal halves for two peers and equal thirds for three. For a heading or short list beside longer material, use the reading layout above in either direction. The 48 px gap is part of the narrow third. Keep the wide column aligned with the rest of the prose. The wider Next Steps row still uses equal thirds.
- **Exceptions.** Use a different width only to protect a specific reading or interaction need. Record what the split protects, where it applies and when it stacks. The interactive overview illustration and the ITGM details and enrollment panels have explicit reasons below. Inside a component, let reference tables, translated actions and fields fit their content.
- **Reading order.** Pair the left heading with the first line of the right text. Hang quotation marks and teaching triangles in the gap so that the words align. Keep prose in one continuous column. Give preparation, notes and open reference entries the same alignment. Keep +/× at the top right of the column it controls, in the same position in both states. Reserve room for it. Let each long entry own its full background through the end of its content.
- **Introduction.** For pages with Read more, keep both lengths at the same left edge and reading width. For an expanded introduction with several paragraphs, put Introduction / Uvod in the right margin with a quiet line leading into it. Also label the single expanded DBS paragraph on desktop. Omit the label for other brief expansions and all stacked layouts. Keep Read more and Read less on the right.
- **Next steps.** The three full cards may span 1200 px, with equal widths and 12 px gaps. Stack when space is tight. Keep the prose width independent of the card grid.

| Space | Phone → desktop |
|---|---|
| Related lines and list items | 6 px for teaching lists and step lines, 4–8 px elsewhere |
| Ordinary paragraphs | 12–16 px |
| Full toolcard padding | 15 px → 16 px vertical and 18 px horizontal on desktop |
| Full toolcard title to description / adjacent cards | 8 px / 12 px |
| General panel padding | 14–24 px |
| Related blocks | 16–32 px |
| Major section padding, each side | 28–72 px |

Give each gap one owner. Use these spacing defaults unless a component specifies its own. Leave about 16 px after a utility row on phones, up to 38 px on desktop. Keep 16 px between application copy and a following action. Give animated dividers room to finish without touching the next control.

### Headings with a trailing line

Whenever a bold heading has a trailing line, center the line vertically on the **first line of text**. Start just after the words and extend to the outer text margin. Continuation lines start under the first word and may use the full text column beneath the line. Align a leading number to the first baseline.

- Keep one line when it fits. Otherwise break at a natural phrase, avoiding a lone final word. At 390 px, “Explain who the Lord’s Supper is for” breaks after **who**. “Our Commitments to One Another” breaks after **Commitments**.
- Use the actual font and available width. Reflow after loading fonts, changing language, resizing or enlarging text. Prefer a shorter first phrase when it lets the next phrase stay together. If space runs out, shorten or omit the decorative line. Never shrink or clip the words to fit it.
- Keep optional phrase hints with the translation. Preserve one complete, accessible heading and its links. Keep layout breaks out of source wording, search, sharing and print. Share this layout across Resources. Never select a layout by matching the heading text.

| Purpose | Line |
|---|---|
| Section | 1 px in the [divider color](#4-show-what-is-interactive), 12 px after the words |
| Process step | 2 px in the [instructional accent](#3-choose-a-panel-or-button), 10 px after the words |

Leave plain headings, card titles and +/× rows free of trailing lines. A short stroke **above** a label is a separate cue.

### Section boundaries

Use one separator between major sections. A full-width background change is enough at a section boundary. On a continuous surface use the Križišče divider between major sections. Keep it out of lists and their bulk controls. Compare visible full-width sections, ignoring inset boxes and hidden content. Keep ordinary rows together.

**Within a section.** Separate consecutive substantial numbered blocks on one surface with a single quiet 1 px divider from text margin to text margin. Leave 20 px above and below each divider on phones. Ordinary lists and compact embedded tools use spacing. The [general tool process](#1-general-tool) uses a page-color gap between full steps instead.

#### Expanded sections

**A long entry to read or use** gets one continuous full-width background from the open heading through the last paragraph, card or action. Switch to the other page surface and keep the text gutters. Use one inset divider beneath the title. Highlight the open heading with the card fill on hover, focus or press. Return to the list surface **before Collapse ↑** so adjacent open entries have a clear break. Keep the ordinary list divider below Collapse where the list uses one. Use the actual surrounding surface for [card interactions](#4-show-what-is-interactive).

**A group of choices** keeps its existing surface, even when it offers Collapse ↑. Highlight the open heading and let each long entry own its background. A movement, set category, safeguarding group or issue index can contain introductory text and still be a group.

**One level at a time.** Keep short reveals, embedded help and nested instructions on their parent surface. Use spacing, an inset line or the existing card within it. A process, picker or card already defines its own extent. The presence of Collapse alone never triggers another background change.

**Next steps.** Always switch between the page and alternating section colors after the last visible full-width section, even a collapsed reference heading. Keep that change on expansion. End the [heading line](#headings-with-a-trailing-line) with three rounded Križišče triangles. Reserve their space on the first row. Omit an extra divider. Apply the [card hover rule](#4-show-what-is-interactive) for that surface.

### Numbers and Križišče bullets

| Context | Treatment |
|---|---|
| Numbered heading | Put a Poppins ExtraBold numeral without a period beside the first line. Align their baselines, allow a 12 px gap and use the [instructional accent](#3-choose-a-panel-or-button). Use a number 1.5 times the heading size for primary process steps, 33 px beside 22 px on phones and 36 px beside 24 px on desktop. Keep the first baseline even when a title wraps. Use the [general tool layout](#1-general-tool) for primary steps and the [compact scale](#4-reference-guide) for a guided sequence inside a longer topic or practice. |
| Numbered practice toolcard | Use the practice icon in its movement colors. Use the normal title size, weight and text color for the entire label, including the number and period, as in **1. Share**. |
| Short sequence within the text | Keep ordinary ordered-list numbers and periods at body size. When the item opens with a bold instruction or label, make its marker bold as well. Keep the remaining text regular. Keep ordinary prose lists and passage numbering separate. |
| Križišče bullet | Center the triangle vertically on the first line of its own label. When the label wraps, keep the triangle beside the first line and align continuation lines with the text. |

Keep the heading words in primary ink. Start the explanation on a new line. Give paragraphs, lists and quoted prompts the full reading width below the number. Align the quote mark or bullet with the number’s left edge. Indent its own text just once. Preserve genuine nested lists. Announce each number once, through list semantics or the heading text.

Use 11 px teaching triangles in a column wide enough for their rotation. Align each with the first line, including on wrapped exercises, and keep the disclosure control centered. V2 toolcards use their assigned icon. Movement markers keep their assigned colors.

**Numbered process headings.** On phones, draw the trailing line from 22% to full width over 300 ms ease-out as the heading enters the upper three quarters of the visible reading area. Use the same time for every length. Keep the numeral and words still. Replay in either direction only after the whole heading has left the screen. Skip the draw on direct jumps, history restoration, print and reduced motion.

In the wide reading layout, keep the heading in the left column. Let it stick 12% of the usable reading height below the sticky header, bounded by its step. Leave the line fully drawn. Use a static heading at intermediate widths or when there is too little height. Keep ordinary lists, practice labels and reference strokes independent.

**Three decorative arrows.** Wherever the three rounded Križišče triangles appear together, use the local accent at 50%, 75% and 100% opacity from left to right. Briefly dim and restore each in sequence, starting 290 ms apart every 4.1 seconds. Keep size and position fixed. Leave the resting progression in print and reduced motion. Keep individual bullets and interactive arrows separate.

### Utility controls and theme settings

**Reviewed header.** On the Resources homepage, general tools, meeting guides, interactive overviews, reference guides, Challenges and Scripture Sets, use one sticky 52 px row plus safe area. Link the 30 px logo and italic Resources or Viri together to the localized library. Set the label in 29 px Newsreader, secondary ink, 7 px from the logo, optically aligned at the bottom. Fit the pair together on narrow screens. Keep Share alone at the right behind a thin divider. Omit the repeated breadcrumb and utility row. Offset anchors, sticky search and focus by the header height, counting the safe area once.

**When a page repeats its primary action in the sticky header.** Show the shortcut once the bottom of the first matching button passes behind the header. Hide it as soon as the button reappears. Ignore later copies. Measure the button after reflow, language changes and direct jumps. Use the same destination and current state as the opening action. Add this shortcut only where the template calls for it.

**Footer on every page.** Keep the footer in normal flow with one quiet top border. Use a 12 px row gap, 16 px column gap, 20 px top padding and 28 px bottom padding plus safe area. Link the 27 px high lockup without a hover fill. Use the Tabler language glyph alone with the destination in its accessible name. Keep Language, System and sun/moon in that keyboard and visual order on one row. Show the Tabler devices glyph alone during an override with a localized System name and tooltip. Row two contains the credit at 13 px regular, 1.5 leading and up to 640 px wide. Row three contains Privacy in 14 px secondary ink. Retain the home-linked Križišče logo, Privacy / Zasebnost, existing page-specific links and notices, and the original Scripture attribution wherever applicable (ESV in English, SSP in Slovene). In the first footer row, align the linked logo left and the language and theme buttons right, together with Back to top where present. Allow wrapping at enlarged type sizes. The previews abbreviate this footer. Keep it unpinned in all layouts. The only persistent bottom navigation is the narrow-screen stage bar in [Three pages](#2-meeting-guide). Respect the bottom safe area and 44 px tap targets. Switch directly between English and Slovene with one tap. Preserve the equivalent page, mode, choice and reading position. On a library language change restore the open IDs and prefer the visible or most recently used set when the footer is in view. Keep this state out of shared URLs. Follow the device until a theme is chosen. Remember the choice across Resources and handle unavailable storage. Use a direct sun or moon button and offer System to clear an override. Include the full localized ESV or SSP credit on both Resources indexes too. Keep print light.

**Navigation and previews.** Omit the “On this page” / “Na tej strani” index and its trigger on every template. Retain direct section links, linked graphics and actions that lead to a specific task. Temporary sheets and the response editor appear only on request. For design review, duplicate the language and theme controls beside the guide selector outside the simulated phone. The preview controls stay out of production.

**Embedded forms.** Check actual labels, entered text, fields and controls on both page and panel backgrounds. Transparent contact, registration and interest forms need light text in dark mode. Apply the theme to the existing embed without reloading it or changing its destination, preselection, or entered values. Check the form again after switching back to light mode.

### Shared components

**One shared library.** Give each reusable design decision, behavior and piece of content one editable owner. Use the existing generators and shared assets. Keep colors, type, spacing, motion and icons in shared definitions. Build headers, footers, toolcards, controls, disclosures, sheets, search and return navigation from shared components. Use the same component in both languages and themes, with data and named variants for approved differences. Resolve a shared label by meaning, so unrelated phrases that happen to match can still be translated independently.

Before adding a component, find its owner. If a second page needs a local pattern, move the common part into the library and reference it from both. Keep genuinely unique behavior local. Generate static HTML, search data, print views and small page bundles as needed. Fix drift at the source and rebuild every consumer. Never hand-edit generated copies or fork a component to change a default.

**One source for repeated text.** Give each reusable item one owner and a stable key shared across languages. Map localized anchors to the same key. Resolve each localized field from that owner for pages, search, pickers, selected items and print. A view can omit fields or change presentation. Rebuild dependent views after an edit. Never maintain a second editable copy. Keep the seven issues in Transformational Prayer, the five steps in Freedom Prayer and each passage list in its owning set or tool.

| Component | Rule |
|---|---|
| Existing header on unreviewed pages | Use a 52 px sticky row plus the safe area and a naturally proportioned 30 px logo with 11 px above and below. Allow the training header to fit its extra action. Use the shared header height for anchors, focus and sticky search. Count the top inset once. Leave 12 px below the header, 16 px from breadcrumb to title and 12 px from title to utilities or first guide controls. Preserve the linked breadcrumb, title, compact actions and current page-specific extras. Use the same short movement label across tools in that movement, including Sow / Sejmo for Multiply App. Link it directly to the relevant part of the tool library. |
| Existing actions on unreviewed pages | Keep the localized PDF or Print action, then Share at the right. Use the utility sizing above with an 8 px gap and 16 px between wrapped rows. Shorten to PDF and Share or localized equivalents before wrapping. Keep full accessible names. Omit the language, page-count and file-size line. |
| Share dialog | Use the shared responsive dialog. Center the page or section title over the QR code. Reserve equal space on both sides so the close control at the upper right never shifts the title. Let long titles wrap. Below the link, put Download PDF if prepared in this language, otherwise Print, on the left and Copy link on the right. Use 14 px utility text, 44 px minimum targets and an 8 px gap. Reserve enough width for the copied state. Use equal columns in English and a 44/56 split in Slovene. When space is tight, drop both decorative icons before reducing type size (Slovene at 350 px and below). Keep both actions in one row and let enlarged labels wrap. Build links from the canonical page or section and explicitly supported public choices such as a meeting mode or selected passage. Show what the link includes. Keep the QR code, displayed link and copy action identical. Omit private entries and unrelated query parameters. |
| Buttons and links | Follow the [shared control rules](#4-show-what-is-interactive) and [button colors](#3-choose-a-panel-or-button). Let translated labels wrap without clipping. |
| Expandable content | Keep the label, any icon and summary, and +/× in one disclosure button. Apply the [expanded section rule](#expanded-sections) to open content. Apply one active fill to the whole button. When section sharing is available, show Share only on expansion as a separate adjacent button with its own section link. Leave at least 12 px between the end of the text column and the edge of the Share target. Reserve adjacent 44 × 44 px spaces for Share and ×. Let the title wrap within its column in both languages and keep the gap at narrow widths. Keep page Share in the reviewed header. |
| Deep links | Use persistent content IDs. Link to the view that supports the intended task. Open the required parent sections before scrolling, including when only the fragment changes or the reader uses Back. Allow for the fixed header. Preserve old targets, sharing, language switching and browser history. Keep the destination available to assistive technology. Opening a link, including from another page, must leave the target heading or disclosure free of a highlight box. |
| Keyboard navigation | Keep focus clearly visible when tabbing. Use the [focus ring for the surrounding surface](#4-show-what-is-interactive), including on the header, footer selector, search and Share controls. Preserve normal focus when scripting is unavailable. |
| Linked headings | Keep the heading in its usual color after a jump. Preserve position and focus. Show the keyboard ring when navigating by keyboard. |
| Standard lists | Use disc, circle and square for levels of an ordinary prose list. Number short sequences simply. Use the process treatment for instructions the reader follows step by step. |
| Križišče triangles | Use the [first-line alignment](#numbers-and-križišče-bullets) for teaching points, principles and reflective prompts. Keep the same marker throughout a teaching list, including examples and signs of growth. |
| Scripture, prayer and speech | Keep the distinctive quotation treatment. Scripture has its reference below. Prayer has its title above. For a conversation example, put any scene in body text and the spoken turns in the [spoken prompt style](#type-and-space) with bold speaker names. Use one continuous 2 px instructional accent line beside the exchange. Store the speaker and the words separately so each language can reuse its speaker labels. Use the [reference guide format](#4-reference-guide) for call and response. |
| Toolcards | Use the [three card variants](#three-ways-to-show-one-tool) with one [assigned icon](#approved-icon-assignments) and one bilingual record per resource. Keep canonical titles and descriptions in `content/tools.json`, with grid and list wording keyed to the same entry. MyFriends practice copy belongs to its parent source and anchor. Keep context-specific destinations and Start here labels where applicable. Use the full variant for Next steps. |
| Shared passage card | Use one localized list in the library, tools, meetings and pickers. Use Light Cool Gray or Deep Blue, 15 px side padding and 16 px text on phones. Use the shared rules for inset corners and picker dialogs. Inset lines between passages to the text margins. Leave headings free of lines. Keep introductions outside the card. In a picker, keep the prompt and close control visible, show the selected row on reopening and return the choice to the reading step. |
| Application | Use the shared rounded, borderless panel with ordinary body text and 14–24 px padding. Use the card color on both the page and alternating sections. A practice can use a smaller inset version. Preserve meaningful local headings and existing copy. Give action headings such as **This week** and **Put it into practice** the [section line](#headings-with-a-trailing-line). Keep preparatory instructions in the normal page flow. Reserve the closing application panel for the action itself. Keep a review checklist in the normal flow, even if it is a separate list component. Give the closing application one full section gap after the preceding content, including when a reference guide ends in plain text. Avoid two consecutive application panels. Never invent an application to fill a slot. |
| Next Steps | When present, show three distinct related resources as full cards. Exclude the current tool. In-answer suggestions on Challenges are a separate feature. |
| Next Steps buttons | Align Connect with us left. Expand the existing contact form below the actions on the same page. Pass the localized source path and language to the form. Exclude private selections and search terms. Link **All resources** / **Vsi viri** on the right to the localized library. Keep them together where they fit and allow wrapping on small screens or with enlarged text. |

**Inset panels.** When an expandable section sits inside the page margins, use the same 17 px corners on its title highlight and its expanded outer surface. Join the header and body cleanly. Keep full-width bands square where they meet the screen edges. Dialogs retain their own radius.

**Dividers and targets.** On desktop leave 4 px of clear surface on each side of a horizontal rule before painting a rounded highlight. Inset the paint within the full target. Keep the text, +/× and 44 px hit area steady through opening and closing. Keep intentional edge-to-edge phone fills. Show the keyboard ring and use keyboard-visible focus for switch label emphasis. A checked switch retains its state after the pointer leaves, while the label returns to resting ink.

**Expanded heading clearance.** On hover, keyboard focus and press, leave space between a heading’s highlight and the first line beneath it. Where none exists, add 12 px on phones or 15–16 px on desktop at the start of the body. Count existing panel padding or a paragraph gap once. Keep the space in the resting state too, so hovering moves nothing.

**Coordinated movement.** Match a sequence transition to the direction of its controls. Keep the surrounding title and controls steady and move the active marker with the content. Use one continuous movement when a panel and its surroundings move together.

**When something opens.** Apply this to individual disclosures on every page, in a scrolling column and inside a dialog or sheet. If the heading and expanded content fit in the visible area, stay still. For nested guidance or an example, measure the owning question with its answer first. If it fits, keep the unit in view and align its top only if needed. If too tall, use the smaller unit containing the trigger and start of the answer. Align the chosen heading within its own scroll area below any pinned controls. A child action never realigns the whole category. Leave a small gap (6 px in the reference). Stop at the natural end of the content. A long section follows the same rule.

Measure expanded bounds and usable space before starting. Include the keyboard, safe areas and pinned bars. Start alignment with the fold and wipe, using the same eased progress over 240 ms and clamping as the scroll range grows. Preserve the full heading hit area and focus ring throughout. Reverse over 190 ms from the painted height to the measured closed height, including restored summary copy. Clearing temporary styles must leave the following content stationary. Keep stationary map choices, bulk actions and the 330 ms recorder movement independent. Move only the nearest scrolling container. Keep focus on the control. Cancel pending movement if the reader scrolls, closes the section or makes another choice. Use the same destination instantly for reduced motion. A collapse keeps the reader’s place where possible. Explicit navigation, history restoration and bulk actions retain their own targets.

**Returning to a page.** Restore the place the visitor left on Back, a back swipe and Forward. This applies to every template, including a tool opened from a search and a passage opened from a tool. Keep each history entry independent. Preserve the browse view, query as typed, filters, visible result groups and limits, expanded parents and children, active meeting stage or selection and the last item’s position relative to the sticky header. Clearing search returns to the preceding browse view. Do not add history stops for typing or each disclosure.

Prefer native browser restoration. When rebuilding a view, restore its controls and open sections before positioning the stable target. Keep its offset after fonts and layout settle. Restore focus without stealing scroll, reopening the keyboard or replaying entrance motion. Use a nearby surviving heading if an item disappears. A fresh shared link opens its own destination with no unrelated history. Match translated destinations by stable ID.

Keep private searches in the live page’s memory. Never serialize search text or responses into navigation state, URLs, analytics or persistent storage. Respect the separate meeting draft rules. If the browser discards the page and cannot restore the query, recover the safe view and nearest available anchor without inventing a search.

**Expand all and Collapse all.** Place the control at the right after its list, or in the library toolbar. Use the assigned icons and **Expand all** / **Razširi vse** if any entry is closed, **Collapse all** / **Strni vse** otherwise. Recalculate after each change or deep link. Include child rows that belong to a nested list. Leave optional examples, Scripture and separate help controls independent. Use a single quiet line above the control on a continuous list surface. Card stacks already have a boundary. Preserve history and keyboard access. Keep the control visible after collapsing a list unless the page specifies a return to the top.

### Guidance and choices

Keep guidance and choices where the reader needs them. When help offers an existing setting, use the same underlying setting and update both controls. Preserve the reader’s place and other choices.

| Reader needs | Behavior |
|---|---|
| A guide, note or example | Open it inline with +/× beside the relevant instruction. Show the complete working sequence of an embedded tool. Use its icon, title and short action. Link its name in prose to the standalone page. Keep short notes and examples beside their question. Offer an example where hearing the words helps someone act. Inside an existing note, use a compact See an example +/× and keep the dialogue on that surface. Leave essential instructions visible when the example is closed. |
| One item to use now | Open the [responsive dialog](#4-show-what-is-interactive). Tap a passage directly. For longer choices, start collapsed, preview one at a time and confirm with Select. Dismissing the sheet preserves the prior choice. |
| The selection in context | Return the passage and reference or the full chosen instructions to the originating step. Reopening the picker identifies the current choice. For a selected instruction block, use its title without a decorative icon, × at the top right and Change → below. A short passage reference can reopen the picker in one tap. |
| A collection to browse | When provided below the process, start collapsed. Use a medium heading and +/× for a topic section inside a tool. Keep its long entries in body type. Inside it, start long entries closed and allow several open together. Offer the same selection there. A link opens the parent and target. Keep a Scripture Set’s direct passage rows. |

**Selection feedback.** When a picker inserts a new choice into the guide, briefly accent the new primary text together, including the title and any primary instructions. For an untitled passage use its reference. Keep secondary text, controls and background steady. Use Golden Yellow on dark or a 70% Burnt Orange and 30% Navy mix on light, checking contrast against the immediate surface. Hold for the first 22% of a 420 ms ease-out animation and fade to primary ink. Skip on cancellation, reopening the same choice, restored state or reduced motion. Ordinary disclosures and links retain their usual feedback.

Use [the standard actions](#4-show-what-is-interactive) for placement, motion, dismissal and focus. A linked toolcard navigates. A heading or card with +/× expands. A picker returns a choice.

### Three ways to show one tool

Use the same localized resource, icon and movement across presentations. Keep the destination appropriate to the context. The homepage offers list and grid. The page chooses when to feature a full card.

| Presentation | Copy at 390 px | Icon at rest → active |
|---|---|---|
| List | Tool title first in 17 px Poppins Bold. Put one short action below in 16 px Schibsted Grotesk, line height 1.35. Keep a trailing arrow and an inset divider between rows. | 38 px tile, 23 → 38 px drawing. Bare 27 → 35 px, first link 26 → 35 px. |
| Grid | A single flat grid in library order. Center Poppins Bold in three equal columns. Use the measured two-column fallback below. No headers, actions or arrows. | 56 px tile, 31 → about 49 px drawing. Bare 35 → 43 px. |
| Full | Use for a lead tool in a browse group, a unique named tool in search and related resources in Next steps. Icon beside the title, arrow at the right. Full description below in 16 px secondary ink at 1.35 line height. | 40 px tile, 24 → 40 px drawing. Limit bare drawings to about 1.29×. |

**Wording.** Keep one title, short grid name, list action and full description per language per resource. Keep any deliberate grid break with that translation. Aim for 14–16 characters per grid line, 30–34 characters for an action and 95–110 for a description, counting spaces. These are writing aids. Test actual words in both languages. Preserve the approved labels and line breaks. Measure the three-column candidate in the actual library width at 13 px on phones and 14 px in the desktop library. At 375–390 usable pixels keep three columns by reclaiming tile padding, using 4 px gaps and borrowing a few pixels from the outer gutter where needed. If any name still overflows or needs more than two lines, switch the whole grid to two equal columns at the same type size. Recheck the three-column candidate after font loading, language changes and resize so the layout can recover. Avoid oscillation by measuring independently of the active column count. Allow extra lines as needed with enlarged type or very narrow layouts. Never shrink every label to fit one word. Never clip a title or a search match. Measure every full toolcard description after fonts load, language changes and resize. Over three lines, show the list action instead. Recheck the full text when space returns.

**Tile shape.** Round the upper left, upper right, lower right and lower left corners in that order. Use 11/11/11/3 px for the list, 16/16/16/4 px for the grid and 12/12/12/4 px for full cards.

**Interaction.** Give each destination one complete target. A single destination owns the whole card, row or cell. Separate passage and tool links each own their part of the row. For a closed card that opens content in place, use the list icon, title and short action on the card fill. When it opens a [long entry](#expanded-sections), the same control becomes the full-width heading. Use +/× for both disclosure states. Keep the same icon response, including for a tool embedded in a step. Extend homepage list hover to both page edges. Use the [shared active fill and arrow motion](#4-show-what-is-interactive) for links and closed cards. Fade out the tile and enlarge its drawing in 180 ms without rotation. Use the [movement colors](#2-choose-the-movement) for the exposed stroke. Bare icons retain normal ink.

### Shared search behavior

**One local engine.** The homepage, libraries and every meeting picker use the same bilingual records, stable IDs and matching module. Own normalization, aliases, everyday phrases, title recognition, common spellings, typo fallback and Bible parsing there. Preserve the visitor’s wording and keep queries private. Recognize distinctive names inside requests such as “I want to make a prayer calendar”. Keep ambiguous topics broad.

**Each page sets its scope.** The homepage [ranks across kinds](#how-search-works). A library prefers exact names within its own collection. A passage picker offers sets and selectable readings. The same eligible item has the same match evidence everywhere. Each page chooses how to present it and where a selection leads.

**Chapter names and passages.** Check both localized titles as well as readings. For a whole chapter such as Acts 2 or Apd 2, put the set named for that chapter first among sets, then include sets containing matching passages. Show each set once by ID. A title alone opens the set without inventing a passage. For a verse or range require actual overlap in the same book and chapter range. Never reinterpret Matt 6:25 as Matthew 25. Support both languages, abbreviations, books alone and unfinished input such as John 3: and Jn 3,16.

**Fix once.** Add each reported miss to one regression suite. Run it against every relevant search entry point in both languages before accepting the change. Compare stable IDs and matching references before local filters or result limits. Check the first useful destination after ranking.

## Public homepage

The public homepage introduces Križišče and invites people to take part. Give the logo, questions, group, multiplication, map, personal invitation and contact their own rhythm. Let sections grow with the text, language and viewport. Use the existing desktop halves and thirds within 960 px. A 272 px heading column, 48 px gap and 640 px reading column fill the standard wide layout. The map gets a full screen of Navy in either theme. Its search sits at upper left on desktop. Keep the bottom summary clear.

Keep the large wordmark until it scrolls out of sight, then reveal the header wordmark. Pick up Start a group separately as its original action leaves. Put Resources / Viri in the desktop header and the mobile menu. Keep the menu attached to the top, full width with rounded lower corners. It is the navigation variation of the shared sheet. Leave sharing and content pickers on their normal responsive pattern. Opening More about Križišče can retain the divider and its heading together in view. Never force a scroll between moments.

Use light Newsreader italic for the discovery line and regular editorial italics around weight 350 for brief brand phrases. Use upright 18 px regular Newsreader for Scripture. Keep the gold mark on the final movement. Set its phrase in Navy on Ivory and gold on Navy. Retain the opening rotation, shorter first hold, full later holds and the small arrow landing on the map. A static opening and direct access to every phrase and verse must work with reduced motion.

### Shared lessons from the public homepage

- **Contact.** Expand the same localized form inline at the invitation. Carry the visible intent, language and localized source path. Only an explicit map invitation adds the selected place. Show that place in an editable field. Keep the fallback email visible. The phone fallback requires confirmation from Jay and Jordan before launch. While pending, do not add the number to new forms, pages or shared defaults. Preserve existing published content until the decision. Record the outcome and test it before release. Keep search terms, private responses and unrelated choices out of the form URL.
- **Map.** Use one map and one set of group data on the public homepage and Who We Are. At country scale, highlight and name whole regions and show active groups only. Reveal empty marks near the end of the region zoom. Select a municipality or Ljubljana district within the region. Keep the page still during selection and allow the map to extend behind its controls. Search can go directly to a place.
- **Content.** Every repeated Scripture quotation, reference, group status, form label and editorial phrase has one source per language. The hero and gathering section both read Matthew 18:20 from the same record.
- **Motion.** Keep decorative sequences independent of control feedback. The existing interaction timings, target sizes, focus, contrast and reduced-motion behavior still apply. The five-mark Križišče divider signals a change of purpose. Keep the three inline arrows for progression. Choose one treatment at a given break.

## Six page families

### 1. General tool

Use Time With God for a simple process and Transformational Prayer for one with supporting material. Keep the main instructions visible in reading order. Include optional content only when the tool supplies it.

1. **Title.** Use the [reviewed header](#utility-controls-and-theme-settings) and [shared title](#type-and-space).

2. **Introduction.** Reuse the full toolcard description. If a longer introduction exists, Read more replaces the short text in place and Read less restores it. Use the shared body style for both lengths. Preserve preparation, diagrams, exercises and maps where useful.
3. **Process.** Use the alternate surface and separate steps with 11 px of page color. Apply the [primary number ratio and first baseline](#numbers-and-križišče-bullets) beside a short Poppins Bold heading. Apply the [process heading line](#headings-with-a-trailing-line). Use the same [instructional accent](#3-choose-a-panel-or-button) for numbers, lines, quotation marks and teaching triangles. In a single column let body text use the full width under the number. On desktop use the [reading layout](#type-and-space). Use [simple numbering](#numbers-and-križišče-bullets) inside a step. An embedded tool keeps compact bold headings, numbered with periods, and full-width body text below.
4. **Spoken prompts.** Use the [spoken prompt scale](#type-and-space) with the large opening mark for each spoken question, including both alternatives in Check. Keep connecting words and instructions in body type. A reflection list uses the 18 px question style. Meeting questions follow the meeting guide.
5. **Help within a step.** Place full-width **Need a passage?**, **Choose an issue** and **See an example** controls at the end of the relevant instruction. Follow [guidance and choices](#guidance-and-choices). In Pray, embed the five numbered Freedom Prayer steps alone. The introduction and notes remain on the linked tool. Keep Common Issues of the Heart available as a separate reference below the process.
6. **Closing.** Keep optional reference material and application in the supplied order. Use the [shared Next steps transition](#section-boundaries) and full cards.

**Content details to preserve.** These affect page content and placement only. Use existing components.

- Use the small heading style for a supporting list title, including the ordinary rhythms in Priestly Prayer. Keep each Fivefold question below its short heading. Keep the five movement-colored markers in 12 px columns with 12 px gaps, primary text and the existing illustration and finger labels.
- On Vision, keep Put Your Vision into Words with its sentence starter in the ordinary flow. On Healthy Teams, retain the section break after Decide, Act, and Learn and the seven questions in the flow. Both use Your First Step as their single closing application.
- On Multiply App, retain the Open Multiply action near the beginning and the closing Start with one person panel. On Movement Tracking, keep the Geographic Framework panel with its directory. Inline MAWL references can point to the process.

### 2. Meeting guide

DBS, Family Table, Mentor Coaching, Peer Coaching and City Church share a meeting structure. Keep each guide’s supported features, stage order and labels. Keep the meeting view simple. Open notes using the small control beside the question. Use the same 16 px styling for the introductory explanation, individual notes and nested note text. Keep the actual questions at 18 px. Spoken dialogue inside a note uses the shared [conversation treatment](#shared-components).

**Linking to meetings.** Choose the destination at the source of each link. Preserve the language and set the mode explicitly. Do not rely on the referring page or the previous visitor’s settings.

| Where the reader starts | Where the link opens |
|---|---|
| Resources card, ordinary tool search such as DBS or OSP, or invitation to lead a meeting now | Facilitate (`?mode=facilitate`). A bare meeting URL also opens Facilitate. |
| Challenge, Next Steps, training explanation, or explicit request to learn the method | Full guide (`?mode=guide`). |
| Specific facilitator’s note, example or tip | Full guide with the named fragment. Reveal the requested content using the [shared link rule](#shared-components). |
| Explicit invitation to start a first DBS | Use `?mode=facilitate&first=1`. Open Looking Back with First meeting on, even if a passage is included. |
| Passage selected in Scripture Sets | DBS Facilitate with the stable set ID (`set`) and localized passage reference (`ref`) selected. In Three pages, show Looking Up. |
| Shared meeting | Respect the shared mode and the current public passage. Never include a response draft. |

**Meeting controls.** Use the [reviewed header](#utility-controls-and-theme-settings) with Share. Align the settings gear at the bottom right of the title row. Keep its full touch target. Group Facilitate / Full guide, layout in Facilitate only, First meeting where supported and Keep screen awake in one responsive dialog. Align explanatory text with the labels. On hover or keyboard focus, highlight enabled switch labels in gold on dark and orange on light. The switch itself always shows the actual state. Leave preview controls out of production. Full guide then adds the short introduction, Read more, any coaching invitation, the section heading with its quiet line and the blue Facilitator’s notes key.

**DBS Full guide invitation.** In Facilitate, show one right-aligned, 16 px secondary text action with the usual arrow. In Continuous scroll, keep it under Conversation Tips. In Three pages, end the Looking Back panel after the final visible question. Place the invitation on the page background, Navy in dark mode and Warm Ivory in light mode. Let the change of color mark the end of the questions. Omit the line above the invitation. Use one localized label in both layouts. It opens Full guide at the introduction using the existing mode switch. Keep First meeting, the preferred layout, open notes, passage and draft intact. Omit the invitation from Full guide, other stages, coaching and print.

**DBS stage icons.** Use Tabler history, Tabler book and Lucide footprints on the rail and beside the three headings. Reserve chevrons for navigation. Grow only the glyph to 1.13× on hover and shorten it on press. Respect reduced motion.

**DBS conversation tips.** Use one shared list. End Full guide with Looking Forward, Conversation Tips, Tips for groups, Scripture Sets and Next steps in that order. Use the same ruled headings, 272 px left label, 48 px gap and 640 px right column for guidance and sets. Split the tips titles into two lines in the margin. Stack them and retain the first-line rule on phones. Place the compact facilitator control and padded opening note at the right. Keep coaching invitations on coaching guides. In Continuous scroll, place it after Looking Forward. In Three pages with bottom navigation, keep it under Looking Up only. With vertical navigation, keep a single list below all three stages. Reserve the height of the localized Looking Up card with its notes closed. Longer questions and open notes push the tips down naturally.

**Stages.** Stage icons serve the same purpose as process numbers. Box them in Golden Yellow on dark or Burnt Orange on light, with the page color for the strokes. Use the same accent for the stage heading line. The tool’s own title icon retains its movement color. A facilitator can read every question without tapping. Never infer the active question from scrolling.

**Meeting layouts.** Use the approved DBS Desktop V2 pattern for all five guides. Drive both Facilitate layouts and Full guide from one set of localized stages, prompts, icon IDs and notes per guide. Default to Continuous scroll. Offer Three pages in Settings and remember the choice for this tab. Full guide remains continuous. Keep the active stage, passage, First meeting choice, open notes and draft when switching layouts or resizing. Keep the title and gear in the same position.

**Continuous scroll and Full guide.** At 1000 px and above use the shared 960 px reading layout. Place each stage icon, heading and fixed-length accent line on the left, bounded by the stage as it scrolls. Keep questions and notes together on the right, with a consistent control edge. Below 1000 px stack each stage under its heading. Keep notes with their question in every layout.

**Guide-specific content.** Use each guide’s own stage names and order, including the coaching stages and City Church’s particular structure. Enable passage choice, response recording, first-meeting options, downloads and coaching invitations only where supplied. Keep the DBS tips, invitation, examples and handoff with DBS. Guides without tips should size to their own content.

**Three pages with bottom navigation.** Below 1000 px, use Back / Up / Forward or Nazaj / Navzgor / Naprej on the DBS bar. Keep the complete stage names in headings and accessible labels. Coaching keeps its own labels. Show one stage at a time with the same boxed icon, title, line and spacing as in Continuous scroll. Only in this Facilitate layout, pin a slim text-only bar with three equal stage buttons to the bottom of the viewport. Mark the current stage with primary ink, an accent line along the top and `aria-current="step"`. Support taps, arrow keys and horizontal swipes. Keep the header, title and stage controls steady. Slide the outgoing and incoming pages side by side for one page width, moving left to advance and right to return. Move the accent line to the destination with the same timing and easing. A tap or key takes 340 ms. Follow the finger during a swipe, then settle or return together. Preserve vertical scrolling and browser edge gestures. With reduced motion, switch instantly. Omit the upper stage selector and previous/next arrows. Allow 48 px plus the safe area, growing for wrapped labels. Hide the pinned bar while recording responses and restore it when the editor closes. Omit it from print.

**Three pages with side navigation.** At 1000 px and wider, put full stage names and boxed icons on the left. Keep the title, stage controls and any shared tips steady. The side navigation replaces the bottom bar. Place the selected questions in a rounded panel on the right. Move the questions up to advance and down to return. Move both panels as a pair through one clipped window, keeping adjoining edges together and interpolating the window height over 340 ms. Reserve at least the closed reading height for tips. Use the first-line rule on Conversation Tips. Move the 3 px marker over a continuous 1 px left track in the same time. Only the current navigation tile has an accent fill. Transition inactive tiles and labels to the secondary colors. Keep process boxes accented within the guide. Support up and down arrow keys and skip animation for reduced motion.

**Footer in Three pages.** Give each stage at least the full reading height below the sticky header, allowing for safe areas and any pinned stage navigation. Leave at least 32 px of page background after the last question, action, invitation or tips. Let this space grow to fill the remaining height on short stages. Put the complete site footer after that space, reachable by scrolling and keyboard, below the first screen even when the title has scrolled away. Recalculate with the available space as the screen, type or content changes. Keep the usual footer spacing in Continuous scroll, Full guide and print.

**First meeting.** On DBS, offer “Turn on First meeting” inside each of the two Looking Back notes about last week. Use the same switch state as Settings. Hide both returning questions together. Keep the choice local to this meeting. Ease changed questions into place over about 240 ms. Keep unchanged questions still. Apply the final state immediately with reduced motion.

**DBS handoff.** Inside the existing note for “When are we meeting next?” (`#dbs-next-meeting`), invite someone to facilitate the entire next meeting and offer to prepare with them. Use the same note in both views. Keep the invitation optional.

**Passage picker.** Use one scrolling body with edge-to-edge open surfaces for recommendations and categories. Keep nested sets inset. Use 15 px inside each passage button and a separate 44 px bookmark. Preserve native keyboard and touch scrolling. Hide the ordinary scrollbar and use a native fallback with forced colors or increased contrast. Keep selection context visible during filtering. Reset pinned results directly below the sticky bar.

**Passage bookmark trial.** In Choose a passage, promote recommended sets by stable ID and omit them from the grouped list. Search and category filters restore each matching original once. Use a secondary magnifier on both library fields. Highlight the full picker row, keep text inset and turn the triangle 90° on expansion. Keep nested readings on the open set surface with inset separators, title-aligned text and individual 44 px bookmark targets. Let the facilitator save and remove multiple passages on this device. Save only a set ID and passage reference, without cookies, group names or response data. Do not select the last group’s passage automatically. If storage is blocked, the picker still works.

**Choosing and sharing.** Dismiss the picker on selection using the shared responsive dialog motion. Use the shared [selection feedback](#guidance-and-choices) on the returned passage. Give the bookmark a small pulse when saved. Respect reduced motion. In either Facilitate layout place the title and reference on the left, with separate 44 px bookmark and × controls on the right. Show Change below on the right. A reference without a set omits the bookmark. In Full guide show the selection read-only in Looking Up. When sharing DBS, include the selection automatically. Put the set name when known and reference in subtitle type above the rounded white QR field. Preserve square modules and a complete quiet zone. Preserve the selected set and reference together. For a typed or linked reference matching several sets, display the reference alone until the facilitator chooses a set. Include `first=1` when sharing a first meeting. Use the same public URL for QR, copy, language handoff and reopening, translating references for language changes. Replace the current history entry when changing mode or selection, clear stale note fragments and leave clean links clean on arrival. Exclude searches, saved items and responses.

**Printed DBS bookmark.** In Share, put Download bookmark PDF on its own full-width row beneath Download PDF and Copy link. Use the download icon and the localized print file. Reserve the bookmark icon for saving a passage on this device.

Place facilitator guidance 8 px below the question. Put the expanded note in one quiet rounded panel with a contrasting theme surface, 12–16 px padding and legible 16 px text. Keep the question and its small toggle outside. Use this treatment for the introductory explanation as well. Use the same panel for any nested guidance. The conversation line belongs to the spoken turns only. Closed notes take no extra space. Several notes may remain open together.

**DBS examples for testing.** Attach three optional exchanges to their existing notes. Use the same records in Facilitate and Full guide, both layouts and both languages. In Looking Back, model a kind response to a missed commitment. In Looking Up, use Luke 15 to return to the text, even when the meeting has a different passage selected. In Looking Forward, help someone name a specific “I will” step. Close the example with its parent. First meeting hides the returning question and its example together. Keep other guides free of placeholder examples.

**Record responses.** Where supported in Facilitate, place the pencil and a separate +/× after the last question and a stationary divider. The pencil opens the recorder. The + reveals the facilitator note below the row. Close this note on entry to the recorder. Its consent and temporary storage text comes from the same localized record as the disclosure inside the editor. Extend the reminder highlight beyond the copy and leave 4 px below the heading rule. Below 768 px, open a temporary editor below the sticky header. Place the first prompt 6 px below the header and the editor 8 px beneath the third prompt, allowing the stage title to scroll away. Measure the prompts and visual viewport again when either changes. Coordinate guide alignment with the sheet through note opening, closing and reversal. A new manual gesture takes priority over an animation in progress. Each later disclosure, including an example inside a note, can align again. When a long example closes, move back only enough to remove space below the prompts. Keep the example control in context where possible. Keep the footer below the sheet throughout recovery. Keep a usable form and independent scrolling when the prompts or keyboard need extra space. Expand up to the header, retaining rounded top corners. Restore the same height when reduced, allowing for the keyboard and changes in available space. Closing preserves the tab’s draft. In Three pages, return to the previous reading position, keeping the footer below the main view. Keep the permission reminder on one line at ordinary phone sizes with detail inside the disclosure. Allow wrapping for enlarged type.

**Recording on desktop.** From 768 px, let the page scroll normally and omit Expand. Keep one persistent divider and its spacing below the questions in stacked layouts. In Continuous scroll, unfold the editor below that divider while aligning the response stage just below the header once. Coordinate both movements over 330 ms with the same `cubic-bezier(.22,.7,.25,1)` easing as the side-by-side transition. In Three pages at 1000 px and above, keep the page title and outer edges steady. Slide the question card left over the stage navigation, narrow it and bring the editor in from the right over 330 ms. Use equal widths for questions and responses with a 24 px gap. Match the top edges and keep the original right edge. Flow the questions and tips together in one independent column with a 12 px gap. Adding people changes only the editor height. At 768–999 px, stack the editor beneath the questions. Close restores the controls. Keep the same form, tab draft and open notes through layout changes.

**Recorder controls.** Measure all three prompts on short screens. Use Tabler arrows-maximize and arrows-minimize with the expanded state. Keep the last active field below the sticky heading and above the usable lower edge throughout shrinking. Recheck at the final height and after reversals, allowing for keyboard and safe area. In ordinary contrast hide native rails on phones, sheets, picker lists and the response editor while preserving scrolling and visible keyboard focus. Restore native rails for forced colors or increased contrast. Center the title above a quiet rule. Pin the solid heading immediately below the measured header on desktop or at the internal top on phones. Use the permission reminder as the disclosure label. Put filled Copy recap first, outlined Share recap only when native sharing is available, and a separate quiet Clear recap below on the right. Drop decorative recap icons on narrow phones before wrapping labels. Request confirmation before clearing. Reverse the opening movement on dismissal, preserving draft, focus and reading position.

**Changing meetings.** If the tab contains a response or next-meeting details, ask before selecting a different passage, removing one or accepting a new first-meeting link. Offer Keep recap, Clear recap and continue, and Cancel. Keep carries the draft forward. Clear removes the draft and its undo history before continuing. Cancel and × preserve the existing passage and notes. Apply the same rule to incoming passage links.

**Response entries.** With the editor closed, show Responses · N when at least one person has a nonblank field. Count each person once. Exclude empty rows, meeting details and the passage. Show no names or answers. Offer Undo for the last populated entry removed while editing, for up to 12 seconds. Restore it in place. Keep confirmation for clearing the whole draft. Keep one outer Record responses panel. Right-align Remove entry within each person and Add a person below the list. Keep the user-minus and user-plus icons beside their labels and keep Next meeting aligned with the other inputs. Retain the input outlines and semantic grouping. Separate people with a single quiet 1 px line and place one more line above Add a person when at least one entry is present. Avoid individual panel fills, rounded frames and extra insets.

Keep ground rules at the bottom with a quiet link where applicable. Link existing tool names in notes sparingly. Preserve City Church’s particular structure. Keep first-meeting options, passage selection and responses only where supported. Only the explicit Copy recap or Share recap action includes responses. Keep temporary recovery and clearing available. Avoid a global last-passage setting or a next-facilitator field.

**Meeting language switches.** Keep the mode and any First meeting choice. Carry the selected passage using the bilingual Scripture set rows, including local verse numbering. Keep an unmatched valid reference visible. A cleared passage stays empty even if the other language has a draft. Keep responses, names, notes and commitments out of navigation, public links and analytics. Preserve each visit on Back.

### 3. Interactive overview

Use the [reviewed header](#utility-controls-and-theme-settings), [title and icon](#type-and-space), full introduction, linked graphic and content. Show the complete introduction on arrival. The introduction and graphic teach the overview together. General tools can shorten the introduction to bring the working steps into view. Use the full toolcard description when it is the only introduction. Omit a repeated summary, an Introduction label and Read more. Keep the existing [Next steps transition](#section-boundaries) and full cards.

**Opening layout.** Align the title, introduction and graphic within the [960 px reading layout](#type-and-space). On wide screens, place the linked diagram on the right at 40% of the available reading width and preserve its proportions. This lets people read the labels and select diagram regions while leaving room for a useful line of introductory text. At full width this leaves 528 px for the text, a 48 px gap and 384 px for the graphic. Let the remaining lines use the full reading width below the diagram. The graphic scrolls away with the introduction. Stack the complete introduction above the diagram on phones and whenever the pair becomes cramped.

**Orientation in long entries.** In the [wide reading layout](#type-and-space), keep the current role or practice label beside its own teaching at the shared 12% sticky position. Release it before Collapse and the following entry. Keep the disclosure and Share controls at the section start. When the label and × are apart, only the hovered element responds. Hovering × keeps the label and marker still. Hovering the label keeps × still. Keep one keyboard disclosure with visible focus. In a stacked layout, keep the heading in the reading flow. Retain the existing expansion behavior for each page.

| Page | Visible on arrival | On selection |
|---|---|---|
| Disciple-Making Pathway | Five open movements in order. Use a movement-colored triangle, a medium Poppins heading in primary ink and the full paragraph. Leave 24 px above and below each movement on phones, with one text-width divider between movements. | Jump to the heading. Keep the conclusion after the five movements. |
| Leadership Pathway | Under **Our Roles in Disciple-Making**, show eight rows. Put the role in the small heading style and its movement or service label below in secondary ink. Use the five movement triangles followed by three circle markers. | Open the role introduction and all four teaching sections together, with section Share beside the heading. |
| MyFriends | Under the movement heading, show one card per practice with its assigned icon, localized title and short action. | Open the teaching as one section. Keep its icon and title, hide the summary and reveal section Share. |

**Navigation.** Use the same [stable IDs](#shared-components) for the graphic, search and sharing. Roles and practices start closed and open independently. Treat roles and practices as [long entries](#expanded-sections). For these two lists, place Expand all after the last entry and return to the first entry on expansion. Preserve open sections across languages. Print all teaching and examples once, including closed content. Omit controls and preview furniture.

**Pathway graphics.** Keep Disciple-Making together in the title when space permits. Use Navy lettering on the gold and orange segments of the Leadership graphic. Provide the full labels in the rows below. Reserve the graphic’s space through playback and replay. With reduced motion show the final linked artwork immediately. Give each segment a localized accessible name, a visible focus outline and an equivalent text destination. Use the [movement wipe](#movement-headings) only for the five movement groups on Resources home and Challenges.

**Leadership.** Separate rows with quiet text-width lines. Keep the movement or service label visible when open. Use small headings with [section lines](#headings-with-a-trailing-line), teaching triangles for signs of growth and a spoken prompt for the affirmation. Put each role’s final section in an inset panel with its original heading.

**MyFriends.** Keep one vertical stack at every width. Place the stack below the opening graphic and let it grow naturally. Keep the two-person icon for the page. Use [card interactions](#three-ways-to-show-one-tool), the card title size when closed and the small heading size when open. Use the parent practice record for the label, action, teaching, links and print. After the practices and any closing teaching, keep **This week**, the training invitation when supplied and Next steps separate, in that order.

- **Number once.** Abide has no number. Sow runs from **1. Share** to **4. Release**. Root continues from **5. Gather** to **8. Commit**. Keep the number and period in the title’s weight and ink in both states. Localize the title, keep the same number in both languages and leave the artwork and link IDs intact.
- **End an open practice.** Put one quiet 1 px divider from text margin to text margin **below Collapse ↑**. It belongs to the expanded content, including the last practice. Closed cards have no divider. Add no extra line above the bulk action.
- **Inside a practice.** Show only the Scripture, teaching, examples, application and related tools supplied by the page. Leave 24 px on phones and 32 px on desktop between major blocks, with 12–16 px between paragraphs. Apply each gap once. Omit absent blocks. Use Križišče triangles for teaching lists and the [compact numbered blocks](#4-reference-guide) for guided instructions. Keep the sequence inside the open practice with a heading and text-width dividers. Give untitled steps a number and full instruction without inventing a heading.
- **Sow content order.** In Share and Experience, put the example just after the guided sequence. In Connect and Release, follow the opening paragraph with the example, then the remaining explanation, application, linked guidance and related cards. Store this order in the page content. Place the explanation about sowing and the Scripture disclosure after the bulk action.
- **Graphic.** Preserve the arrows between practices on all three rings. Each local practice opens its own card. Each other movement links to the top of its page through one continuous hit area, including the gaps. Use one keyboard stop and one outline following that band.

### 4. Reference guide

Readers come here to look something up or follow a practice. Keep short explanations visible. Let them open longer topics independently and use the instructions in place. Start with the [reviewed header](#utility-controls-and-theme-settings) and [shared title](#type-and-space). Finish with the [Next steps transition](#section-boundaries) and full cards when supplied.

**Choose the layout by what the reader needs.**

| Content | Presentation |
|---|---|
| A continuous document | Keep the text open. Alternate the two page surfaces by major section. Keep subsections on their parent surface. |
| A collection of topics | Use the topic headings themselves as the index. Start closed. Use one full-width [disclosure](#4-show-what-is-interactive) per topic, quiet inset dividers and no duplicate jump list. Keep +/× in the shared action color in both states. Follow [expanded sections](#expanded-sections) for long entries and groups. |
| Three related ideas | Use three independent medium headings. On phones stack the controls. Put a short rounded instructional stroke above each label. Start closed. Each heading opens its own content. Keep a single set of labels and anchors at every width, including a wider graphic layout. |
| A practice within a topic | Keep the explanation first. Offer a right-aligned link near the start that jumps down to the instructions. Keep the instructions on the open topic’s surface with a medium heading and numbered steps. Keep the whole sequence visible together once the topic opens. |
| A text to read together | Give each complete reading its own static card. Use the normal card fill, 17 px corners, a centered small heading and a small decorative icon between two short lines. Keep explanations outside when they introduce several readings. The card itself has no hover, arrow or tap action. |

**Three related ideas.** Use a 3 px stroke, 42 px at rest, 72 px on hover, focus or press and 102 px when open. Use the shared 180 ms transition for interactions. For a scroll cue, briefly extend and return a closed stroke as it enters view. Never move the text or open a section on scroll. With reduced motion, show the final state immediately. Keep the standard +/× and avoid a second rule beside the words.

**Numbered blocks.** Use the [shared numeral and full-width body](#numbers-and-križišče-bullets) with [text-width dividers](#section-boundaries). At phone size use 22 px numerals. Use 18 px bold for practice rows and their step titles, 17 px for nested rows. Only the step titles get a [process line](#headings-with-a-trailing-line). For a commitment use the 19 px small heading without a process line. Keep the words in primary ink. Give numbers and teaching triangles the same instructional accent. Keep an [embedded tool](#1-general-tool) compact, with ordinary numbered labels.

**Reading aloud.** Set spoken words in the shared [spoken prompt style](#type-and-space). Give each quoted question its own opening mark. Keep facilitator cues, including how someone may respond, in regular 16 px body text. In a call and response, label both voices in secondary ink, group each exchange and emphasize the reply. Keep editorial notes visually subordinate.

**Guide content.** Use stable IDs and [one source](#shared-components) for each section, its links and its printed version. The examples below specify content and order.

- **Microchurch Practices.** Keep the short introduction. Give the Apostles’ Creed and Nicene Creed one reading card each with the book drawing. Present the repeated liturgy as a dialogue card with the messages drawing, separate from the teaching list. Use the practice sequence for baptism and the Lord’s Supper. Preserve both the overview and direct how-to links. Group the safeguarding introduction and its four topics behind one closed heading. Opening it reveals the introduction and four independently collapsed rows. Put the shared bulk action after the last practice, including the safeguarding group.
- **2–2–2 Rhythm.** Reuse the full toolcard description with Read more when a longer introduction exists. The three closed labels are **2 Worship**, **2 Community**, **2 Mission** or **2 Slavljenje**, **2 Skupnost**, **2 Poslanstvo**. Show the full localized heading in the same control on expansion, including **2 Wider Community** or **2 Širša skupnost**. Keep the existing anchors. Link the first mention of Discovery Bible Study in Worship to the localized Full guide. Preserve the final section, Your First Step and attribution.
- **Who We Are.** Use the [shared map and inline contact](#shared-lessons-from-the-public-homepage) with search, region and municipality navigation. Keep the surrounding sections. Use the same three controls for Our Network DNA, with the brief stroke animation on entry. Keep the introduction without repeating the three labels in it.
- **Covenant of Partnership.** Collapse only the contents list. Keep all seven commitments visible in order, with the normal teaching bullets and numbered block dividers. Preserve the partnership invitation and its destination.

Follow the [shared link rules](#shared-components) through every level of a topic. Preserve other open topics on arrival and across language changes. Print all sections once with full headings, including collapsed material. Omit navigation, controls and the simulated phone.

### 5. Searchable library

The [Resources homepage](#resources-homepage), Challenges, Scripture Sets and Hymnal share search behavior. Each page keeps its own purpose and layout.

| Page | What stays visible while scrolling | What people browse |
|---|---|---|
| Resources homepage | The reviewed header and ordinary page footer. The finder scrolls away. Keep V16’s category strip for large searches. | The existing list, grid and [ranked results](#how-search-works) |
| Challenges | Search field, topic control and count below the header | Five movements, then individual situations |
| Scripture Sets | Search field, category control and count below the header | Categories, then sets, then passages |
| Hymnal | Keep the search field out of the lyrics as the reader scrolls. | Preserve the current song pairings, index and lyrics layout. Further changes are deferred. |

**Search across the family.** Use [shared search behavior](#shared-search-behavior). Give the field an accessible label independent of its hint. Match as people type. Prefer an exact name within the current library. Support both languages, common phrases, abbreviations and everyday synonyms. Keep a direct route to the specific result. Announce result counts, offer Clear, and let Escape clear the field when no dialog is open. If nothing matches, hide instructions that need a result and offer a localized reset that returns focus to search. Keep the homepage’s ranking, limits and grid controls on the homepage.

**Rotating questions.** On the homepage and Challenges, fade one short example at a time while the empty field is idle. Use a 750 ms fade about every 6.75 seconds. Skip or shorten examples that would wrap. Keep them out of the input value and live announcements. Pause on focus, typing or an open sheet. With reduced motion leave one example still. Use the existing ten examples on the homepage. On Challenges start with “Where do you see God at work?” and “Where do you feel stuck?” Follow with concrete questions about sharing faith and reading the Bible with friends. Keep Scripture Sets’ simple hint about title, topic or reference.

**Browse in Challenges and Scripture Sets.** Use the [reviewed header](#utility-controls-and-theme-settings), tool title, short introduction and Read more. Begin with groups closed. On phones each heading has a first-line Križišče triangle, 19 px bold title, 16 px secondary explanation and the [shared disclosure](#4-show-what-is-interactive). The whole row toggles. Hide the explanation on opening and restore it on closing. Allow independent groups and entries. Keep quiet text-width dividers. Treat answers and individual sets as [long entries](#expanded-sections), including the starter answer. Use [shared Share spacing](#shared-components).

**Find and return.** The filter opens the shared dialog with localized names, counts for the current search and an All option. Keep the filter available while typing. A search or filter opens matching groups straight away, once per group. Keep individual answers and sets closed until chosen. Clearing restores browsing. When showing all results again, preserve the visitor’s place where possible. Do not replay opening animations on every keystroke. A direct link opens its parents and target. Offset the result and keyboard focus below both sticky rows. Keep query, filter, expanded items and reading position on Back. Switch language using the active entry’s stable ID. Keep the original search on its history entry.

#### Movement headings

Only the five actual movement headings on the homepage and Challenges use the expanding pathway arrow. Use the [movement colors](#2-choose-the-movement) and one localized title. Grow the resting triangle from 0.76× to 1.08× on interaction. On opening, extend it across the words in 240 ms. Keep the title legible throughout, using the movement foreground inside the shape. Size the arrow to wrapped titles and keep × outside. Reverse in 190 ms. Respect reduced motion. Keep other groups on their usual disclosure treatment.

#### Challenges

- Write each movement subtitle in the first person so readers can recognize a situation. Present individual statements in 20 px upright Newsreader. If a search matches the answer or its resources and the statement alone lacks context, show up to two relevant resource names in secondary text below it. Use the linked titles from the answer. Hide this line when open and omit it in ordinary browsing.
- Open the answer in place. Keep relevant inline links. Show **Try this first** using full-card spacing, fill, 17 px title and 16 px secondary copy. This instruction stays readable in full. Give it a small triangle in the containing movement’s color. Leave off the icon tile, navigation arrow, border and stripe. On hover, press or focus within, use the shared card fill change. Over 180 ms, grow the triangle to 1.22× and move it 2 px toward the title. With reduced motion, change only the fill. Keep only the inline links interactive. The triangle is decorative. The heading and action carry the meaning. Follow with up to two linked list cards in their own destination colors. Offer preselected coaching where supplied.
- Before Abide, **Just getting started?** uses the first movement’s triangle and **Try one small step** as its subtitle. It opens the same `getting-started` guidance, action and tools as Sow directly underneath. Follow the shared opening rule. Use the local marker color and the original Challenge share target. Count, print and index that answer once. This shortcut stays out of filtered results.

#### Scripture Sets

- Use an audience or situation to explain each category. Keep its ordinary teaching triangle. On phones use 18 px bold set titles with secondary descriptions when closed. In the library, use a full-width header and edge-to-edge interaction fill for both states. Align the first title line and description to the 16 px gutter or larger safe inset. Keep title coordinates stable within 1 px relative to the header throughout each fold and reversal. Align + and × with the first title line. Reserve Share space on that line’s title block only. Keep the description full width and the reading card inset. Preserve nested picker margins. Open the band to both screen edges. Reserve Share and × space only on the title row. Show the long introduction if supplied, otherwise the short description, once in 16 px primary ink across the body. Keep the instruction secondary. Restore the short summary on collapse.
- Apply [shared search behavior](#shared-search-behavior). Show genuine passage matches immediately under the set title in place of its description. Keep the description for a title-only match. Opening the set reveals its full sequence with matches marked. Show the instruction to select a passage where links first appear, with a block gap below. A passage opens localized DBS in Facilitate with the reference already selected.
- Use the [shared passage card](#shared-components) across the library, tools, meetings and pickers. Keep introductions and hints outside one rounded readings card. Put each subgroup heading and first-line triangle inside it with extra space between groups and inset rules only between passages. Preserve specialized table columns. Center topic and reference side by side where space permits. On phones stack the reference beneath the topic and align left. A single destination gets the whole row and an arrow. In a picker, select the passage directly and keep the tool link out of the selection target.
- In an embedded set, show its title once. For a simple set give the title a Križišče triangle. When there are subheadings, keep the title plain and use 11 px first-line triangles beside the card-size subheadings. Keep library disclosure titles separate from embedded titles.

**Category controls.** Use one rule under the pinned search bar, with breathing room before the first visible category even after filtering. On phones extend each category highlight to both screen edges with the usual text inset. End the category outside its own band with a straight divider across the content and a right-aligned **Collapse all ↑** / **Strni vse ↑**. Include the category in the accessible name. Close only that category and its children. **Collapse ↑** closes one set. Restore focus below pinned controls. A library toolbar still governs its whole library.

**Set surfaces.** Choose placement by context. Library entries have Share and links to DBS. The passage picker has separate choose and bookmark controls. Full guide embeds the reading list. In each context the title, active description, hint when present and passages share the band. Return to the immediate parent surface before Collapse. Apply this to recommendations and filtered matches too. In a nested picker use the card color for heading feedback against the surrounding category and the page-colored set and readings. Rotate the triangle 90° and highlight one target at a time.

**Desktop Scripture Sets.** Use the [reading layout](#one-set-of-defaults). At 1000 px and up, keep search, filter and count together below the header. Put the category on the left and its explanation in the 640 px reading column. Use 22 px for the category (20 px near the breakpoint) and 17 px for the explanation. Keep the category +/× at the right edge of the left column, beside the gap. The closed row opens as one target. The set +/× stays at the far right. Highlight each control independently.

When the category opens, replace its explanation with sets. Keep the category on the base surface, sticky below search until its section ends. When an open set heading scrolls behind search, show its title in secondary type beneath the category. Derive this label from the visible set and clear it on exit or collapse. Inset the category control 12 px on both sides, keeping +/× stationary. Leave 8 px above every open card in the reading column, including filtered results. Inset the reading list 16 px on both sides and below inside the 640 px band. Keep the subgroup titles inside that list with one level of passage padding. Each local Collapse returns focus to its own heading below the pinned controls. Name the target in each accessible label. Each set keeps its own 20 px heading, 16 px description, Share action and open surface ending before Collapse. In a full 640 px reading column, use 18 px topics and 17 px references for ordinary passages. Stack the layout when the columns no longer fit.

**Reading columns.** In side-by-side library rows, choose one reference position per set across every subgroup. Measure the longest rendered topic with its number and the widest reference after font loading in the active language. Keep equal tracks where they fit. Otherwise shift the split only as far as needed to fit both, protecting the 12 px gap and the arrow or practice column. Let text wrap naturally if both cannot fit together. Recheck on resize, zoom, font changes and language changes. Use the same alignment for filtered matches and opened readings. The picker retains separate bookmarks and Full guide retains its embedded layout.

**Passages with a practice tool.** Where a row has two destinations, the topic and reference open DBS together. Give the tool its own link, focus and hover. Underline the reference and tool, omit the arrow and keep 16 px type. Use the same row in search results and open sets.

- From 768 px with room for the full reading width, align topic, reference and tool in three columns. Label the tool column once beside the first relevant subgroup heading when space permits. If any group has a practice destination, including an inline link, use the practice layout for every group in that set. Keep the same rhythm, text size, topic target and reference position through blank tool cells. Leave those cells empty. Use standalone arrows only in ordinary sets.
- On phones, give passages without a tool the full available width. Keep the topic above its reference on the left. Align the tool at the right with the reference. Keep the tool label available to assistive technology and omit the repeated visible label. Let the tool borrow available width before wrapping and use the space beside the topic for longer labels. Keep each hover, press and keyboard highlight tight around just the reference or the tool name, including wrapped names. Leave the topic and surrounding space unfilled. Preserve separate touch targets at least 44 × 44 px, including short translated tool names. Let the row grow or stack at narrow widths and enlarged text.

### 6. Training

Give each training its own headline, imagery and program layout within the shared palette, type scale, spacing and motion rules. Share the ITGM-style details panel, Golden Yellow primary button with Navy text, contact patterns and clear separation between open registration and interest in a future course. Keep existing form destinations and states. Never infer a live date or change registration status as part of a design pass.

**MyFriends only.** Keep the headline and introduction, details alongside on desktop, then the intro-session explanation and both buttons. Directly below the opening row, keep the full existing question and paragraph from the blue box across the shared width. Use an upright Newsreader question, standard body text and a quiet divider. The details panel now occupies the blue box. Keep both languages verbatim. The 12-week course includes lifestyle groups within the two-hour weekly slot. Practice happens between meetings. The workbook is €20. Show the scheduling explanation, between-meeting practice and workbook cost once in Details. Keep the four learning steps and the unique sentence about continuing with the Lifestyle Group in the lower section.

**MyFriends interest form.** The opening invitation to ask about the next group should reveal the existing form in one action. Direct entry through `#udelezba` does the same. Keep the individual coaching explanation immediately above the form and visible on arrival. Repeating the opening action should reveal the same form without hiding it, duplicating it or clearing entered information. Keep the local open and close controls, form fallback, and separate Intro Session email route.

**MyFriends practice buttons.** Use the smaller card title treatment for all three exercise labels, including “Pray for someone and show you care”. Keep the first-line triangle, the shared disclosure and the raised card surface. Allow several exercises to remain open. Reveal their content in print.

**ITGM opening on phones and tablets.** Pair a Poppins headline with italic Newsreader and a quiet dot pattern. Keep the three arrows in both languages and the full ITGM expansion in Slovene. In light mode use Warm Ivory for the title, Warm White for the introduction and Light Cool Gray for the details card. In dark mode use Dark Blue, Navy and Deep Blue in that order. Keep the main action within the first screen where space allows. Preserve body size and allow scrolling on short screens. Use the shared sticky action rule for registration or inquiries beside Share.

**ITGM desktop · V4.** From 1000 px, use the shared 960 px width. Preserve the headline, arrows, dot pattern and header action. Keep one continuous Navy or Warm Ivory background behind both columns. Give only the introductory paragraph a rounded Dark Blue or Warm White panel. Keep the details on Deep Blue or Light Cool Gray. Allow the details 394 px and the gap 56 px so the bilingual schedule stays readable, the invitation has room and the main action remains visible on a laptop. Stack before either side becomes cramped.

- **Weekly practice.** Place the three actions in equal columns. Align the first lines of their descriptions even when a heading wraps. Keep the sample reflection available underneath.
- **Nine weeks.** Put the heading, introduction, proportional course graphic and controls in the 640 px left column. Keep all nine selectable weeks and descriptions on the right, using the same ordered content as the phone list. Selecting a row, selecting an available diagram region or using playback updates one shared selection. Show the selected week in the list once. Keep the graphic with the list while scrolling within this section. Preserve the selection across language and width changes. Below 1000 px keep the caption and collapsible list. Never require playback to read a week.
- **Registration.** Use equal halves before opening the form. When open, reserve 470 px for the embedded form with a 40 px gap so labels, fields and validation fit without nested card margins. Keep the guidance beside it. Stack when needed. After enrollment closes, give the two inquiry options equal space. Preserve the separate destinations and the configured switch in both languages.
- **The bigger picture.** On the left place the question followed by the two paragraphs. Use the other half for one vertical sequence of four steps. Let the closing invitation use the wide column and actions the narrow column.

**ITGM content.** Give visitors one real assignment within the weekly steps and one expandable workbook reflection. Keep the introductory meeting and eight topics clear in the nine-week overview. Show how people can join on their own and learn to work with others locally. Use the teaching marker size for daily reflection questions. Keep registration guidance in ordinary body type with a readable heading on the raised surface. Reduce the number of grid columns before long words such as “communities” split. Preserve the nine-week details, preparation and weekly commitment, session language, workbook choices and current registration or interest path. Keep coaching and self-guided options available where already offered.

## Resources homepage

**Current review reference.** Resources Desktop V8 covers phone and desktop for `/viri/en/` and `/viri/`. V16 supplies the earlier search regression cases. Use [shared controls](#4-show-what-is-interactive) throughout. The simulated phone, ranking diagram, scroll comparison and preview controls stay out of production.

### What visitors see

1. **Sticky header.** Use the [reviewed header](#utility-controls-and-theme-settings) and the standard localized Share dialog.
2. **Search.** Give the finder first priority. Let it scroll with the page. Put **What would** above *help today?* or **Kaj bi vam** above *danes pomagalo?* At 390 px use 36 px Poppins Bold and 38 px italic Newsreader. Keep the three movement triangles clear of the text. Use Navy in light mode and Deep Blue in dark mode. The 46 px search field uses Warm Ivory and Navy ink in both themes for visibility. Keep an accessible label.
3. **Phone order.** Under search, put **Browse all resources** closed by default, then **Not sure where to start?**, **Become a disciple-maker** and **Join a training**. Browse opens the library in place. Search works with Browse closed. Give Browse a full-width hit area with an 8 px gap below the hero. Reclaim decorative space for long pathway headings throughout the wipe. A nonblank query removes all phone invitations from layout and keyboard access even at zero results. Keep desktop invitations muted. Restore the earlier browse state, position and unsent form state on clear. Use 44–48 px targets for single-line title-only set results. Allow growth for wraps and references.
4. **Invitations.** The signpost links to Challenges. The conversation icon opens coaching inside the same card. Use the existing localized form and pass the coaching interest and page path only. Use the two custom illustrations. For visual review, bring the accent onto the main shape, exchange the hot and cool emphasis and scale the drawing around its center to 1.16 over 240 ms. Keep its box and text stationary. Show a short tap response. Use color alone for reduced motion. Align an overflowing invitation under the header with the 240 ms reveal. A delayed form resize may begin alignment once if the reader has stayed in place. Preserve the frame and unsent entries. Aim for two lines of secondary copy per invitation at 390 px. Allow wrapping with larger text. Keep MyFriends and ITGM as direct links with a benefit and duration. Hover, keyboard focus or press anywhere on either link grows its glyph to 120% over 180 ms at normal motion settings. Keep Pathway and Network marks 37 px square with a 12 px radius through every fade and reversal. On phones, highlight each training row to both screen edges with the divider inset.
5. **Desktop.** Use two columns when both fit. Give the library 416 px for the default three-column grid and translated headings. Use the shared grid fallback if labels do not fit. At 960 px of content this leaves 496 px for search and invitations and a 48 px gap. Stack when space or enlarged text requires it. Scroll the library independently. Keep the invitations visible on the left with fuller descriptions. During search use existing secondary ink to quiet those invitations and group counts, filters and results together on the right.
6. **Library.** Default to list view. Keep the seven independent groups in order — Disciple-Making Pathway, Abide, Sow, Root, Grow, Harvest and Disciple-Making Network. Keep full localized titles, using “Sejmo semena Kraljestva” for the narrow heading. Keep MyFriends practices linked to their parent sections. In an open list, feature the first tool of each movement and Network once with the existing full card — Time With God, Sow · MyFriends, Discovery Bible Study, Family Table, Mentor Coaching and Healthy Teams respectively. Pathway stays a plain list. Grid shows the tools once without groups.
7. **Controls and footer.** Keep the view switch and bulk action at the end of the library, outside the footer. Hide both in search. Grid needs only the list switch. Follow the full [footer rule](#utility-controls-and-theme-settings) with theme and language in ordinary flow. On the resting phone and desktop page, allow the content at least the available screen height before the footer. Let content grow and keep every link reachable.

**Desktop library indicator.** Use the 17 px rounded Križišče arrow in the separate gutter for list and grid with both classic and overlay scrollbars. Preserve 416 px for content and native wheel, touch and keyboard scrolling. Support dragging. Display a single thumb. Hide the arrow when everything fits or the browser needs a native fallback, including forced colors and increased contrast.

### Opening a section

The whole heading toggles a [group of choices](#expanded-sections) using the [shared disclosure](#4-show-what-is-interactive). The five movements use the [shared movement heading](#movement-headings). Pathway and Network use the icon treatment below.

- **Closed.** Align the 19 px bold title and short secondary line with the tools below. Put a small right-facing Križišče triangle in each movement’s color at the left. Keep the five illustrative movement icons for other uses. Pathway uses the bare route and Network the bare group of people.
- **Open Pathway or Network.** Invert just the icon on its tile, center the title vertically, increase it to 21 px bold and draw a 2 px accent line under the text only. Hide the subtitle.
- **State.** Allow several groups open at once. Expand all opens remaining groups. Both bulk actions return to the beginning of the library in its own scroll area. Keep Browse open. Synchronize after individual changes. Preserve open groups through view switches and searches. The library home link resets the query, groups and view. Keep the selected language and theme. With reduced motion, show the final state immediately.

### How search works

**Before typing.** Follow the [shared idle examples](#5-searchable-library). On clear, restore the previous browse view. On Back and Forward, synchronize the clear × with the restored field even when the browser sends no input event. Preserve filters, Show all, open categories, language, theme and row position. One activation clears the field.

**Find the destination.** Search locally as the visitor types. Include tool names in both languages, abbreviations, short names, everyday phrases, Challenges, individual Scripture Sets, named subsections including MyFriends practices, and songs. Normalize case, accents, punctuation and common word forms. Try a close spelling only if nothing matched. Keep the query visible. Give useful result counts, a closest-match label and a localized empty state. Link directly to each matched item, opening its parent and scrolling below the sticky header. A specific DBS guide request opens the full guide. Ordinary DBS entry opens Facilitate.

| Order | Put here | Example |
|---|---|---|
| 1 | Recognized tool name, distinctive short name or abbreviation | DBS, OSP, Discovery, Oikos. The special God or Bog shortcut brings Time With God first as an ordinary row. |
| 2 | Matching Challenges | Give a visitor a practical next step before a list of passages. |
| 3 | Contextual tools and relevant sections | Rank by relevance. Break ties by library section, then a leading title match, then the order within that section. |
| 4 | Individual Scripture Sets | Show the matching set and, for a reference, its passage. |
| 5 | Songs | Keep matching songs last, including after expansion. |

In search, feature a tool only if exactly one named tool qualifies in the first group. Replace its row. No featured card for a topic shortcut, a weak keyword, a Challenge, an individual passage, set or song. A collection’s own named tool can qualify.

**Bible references.** Use [shared search behavior](#shared-search-behavior). Link a title match to the set and a passage match to the relevant reading.

**Display.** For one match use the parent icon and title, followed by the specific match. For several matches from a collection show the parent once, a count and separate indented links with arrows. All subordinate copy stays Slate Blue or Sky Blue, including challenge statements, set names, song names and 15 px passages. Let long statements wrap fully. Keep counts and supporting labels secondary. Use one result per destination. On desktop keep single-line, text-only set results about 50 px high and allow longer names to wrap. Preserve full rows for illustrated results, subtitles and challenges. Retain the 44 px phone minimum. In desktop lists and results leave 4 px of clear surface on either side of inset dividers in hover, press and keyboard states. Keep the whole row clickable.

- **Destinations.** A request to start a Bible study leads with DBS. Teach the stages in Full guide. Choose a Bible passage opens the real picker on Looking Up in Facilitate in either layout, including older guide-mode links. Back restores the query and row. Rank short localized intent aliases within eligible result types. Keep scope-specific recommendations in passage-only search. With no matches, separate the explanation from a localized clear-and-browse action.
- **Up to ten.** Normally show every result in order without filters. When a strong tool and set match compete with several weak description matches, keep the latter behind Show all.
- **More than ten.** When several groups compete, reserve up to two Challenges, one set and one song, then use remaining places for tools and sections, up to ten total including any named tool. Keep the limits even if there are fewer than ten to show. Use the shared right-aligned **Show N more / Show less** disclosure within Challenges. Update the count without losing the query or moving other groups out of order. If only one ranking group matches, show its first ten.
- **Browse by kind.** For large searches with at least two available kinds, keep an icon, label and total for each populated kind in a sticky row below the finder. Tools includes sections. Challenges, Scripture Sets and Songs each have their own filter. One tap shows the whole chosen kind. Show all opens the full ordered list. Top results restores the short view. Reset filters and local expansion on a new query. Keep counts, focus, active state and scroll position intelligible throughout.

**Reference cases.** Treat straight and curly apostrophes alike in conversational possessives. For “I want to hear God’s voice” keep Listening Prayer and put Hearing God first among sets. Prefer specific title matches to incidental mentions. Prayer should give Prayer Calendar, Listening Prayer, Prayer Walking, Freedom Prayer, Priestly Prayer, Transformational Prayer and Prayer Times in that relative order. Fear should show the matching Challenge before Fear and Anxiety. God should start with Time With God, then offer the first two Challenges. Check the same intentions in Slovene. Let counts change as the catalogue grows.

## Color checks during implementation

- **Icons.** Check all assignments against the SVG files and this rulebook. Compare the five movements, the three MyFriends overview cards, the bird on Freedom Prayer and the four people on City Church at phone size in both languages and themes. Confirm that intentional blanks stay empty and that one icon per action is enough. Check label wrapping, keyboard focus and the existing contrast rules.

- **Shared styles.** Map each role to the palette. Keep movement colors separate from field borders and focus rings. Replace legacy secondary text colors with Slate Blue and Sky Blue. Remove one-off tints and the special Grow fill on Challenges. Derive hover and divider colors from the shared values.
- **Page checks.** Check the five open movement headings on both Resources home and Challenges, the decorative marker on Try this first, Healthy Teams labels, hymnal index, DBS switch and response fields, training buttons and search results. Check normal, hover, keyboard focus, expanded, selected, disabled and error states where relevant. Include both languages and both modes.
- **Artwork during implementation.** Check the logo and divider marks, pathway and MyFriends graphics and animations, maps, diagrams and illustrations. Review the source files and the versions the site displays, including inline SVG, strokes, fills, outlines, masks, inactive states and animation frames. Use the V2 palette for every authored color and preserve the shapes, motion and timing.
- **Before release.** Scan the source and generated files in scope for old color values, including hex, RGB and embedded styles. Verify the approved mixes separately. Compare the rendered artwork in both modes and languages. Finish the migration only when no legacy design colors remain.

## Review before extending a template

- Compare a short and a wrapped step in both languages. Check the first baseline, a stationary introduction, sticky bounds, aligned open rows and fixed disclosure controls. Verify line replay in both directions and test a direct jump.
- Compare a one-line passage with a multi-paragraph choice. Check all primary words together and steady secondary ink, controls and surface. Repeat with reduced motion.

Run shared checks plus the cases relevant to changed components and affected pages. Reserve the full comparison for a sitewide rollout.

- Verify the shared library with a temporary change to one localized field, one visual token and one control behavior. Rebuild and check all affected views, including print and search where applicable. Confirm unrelated fields and translations stay intact. Remove fixtures and rebuild before delivery.
- Check the same controls on the homepage and a tool in both themes and languages. Compare Read more with Show N more. Exercise closed and open Scripture Set, a movement heading, example help, a picker and a related toolcard. Check keyboard, touch and reduced motion. Verify the 11 colors and contrast on active fills.
- Test an individual expansion that fits and one that overflows. Check the first stays still and the second aligns its heading below pinned controls. Repeat in a sheet and a desktop column. Check the page behind them stays still. Interrupt with a manual scroll and test reduced motion.
- Open two neighboring answers, sets, roles or practices. Check the continuous background, inset title line, normal surface behind Collapse ↑ and 12 px clearance before the Share target. Collapse one and keep the other open. Try a parent movement, a safeguarding group, Common Issues and a nested example. Confirm that only the reading entry changes surface. Check shared links, keyboard focus and printing with all entries closed.
- Start at 390 px. Run the [build, browser checks and baseline comparison](https://github.com/krizisce/krizisce-web/blob/main/content/CREATING-RESOURCES.md#build-and-review) from the repository root. Check 320, 375 and 430 px, then the transition to tablet. Compare the same content, state, fonts, language, theme and height.
- Check tap edges, keyboard focus, 200% text, safe areas and the last action. Try search, Back, Forward and language switching with a section open. Confirm meeting responses remain private. Test browser bars and keyboard dismissal in portrait and landscape on iOS Safari and Android Chrome. Record simulated and real-device results separately.
- Compare screenshots at 768, 1024, 1280, 1440 and 1920 px. Check breakpoint neighbors and print separately. Preserve unaffected layouts and investigate unexpected changes.

- On both Resources homepages, try Expand all with every group closed and with some already open. After Collapse all, confirm the groups are closed and the controls remain reachable. Check all five Fivefold headings for contrast and spacing.
- Test list, grid, search, shared links, filters and return navigation in both languages and themes. Try the homepage search reference cases, bilingual library queries, the light Harvest exception and the three-line card fallback. Keep the ranking diagram and review controls out of the website.
- In Challenges and Scripture Sets, test a sentence, an exact name, a partial reference, a filter, an empty result and a direct link. Check that sticky controls leave the first match visible. Follow a Challenge to a set and back. Verify the starter comes first, opens inline and updates from the same source as Sow. Keep the homepage finder and Hymnal search in the normal scroll flow.
- Compare POUK across the library, Challenges and Next Steps. On MyFriends check that Details appears once and the opening interest link reveals one form without a second click.
- At 700, 1280 and 1920 px, confirm that the MyFriends overview cards form one stack on all three pages in both languages. Check the section boundaries after the introductions on Gatherings and Rest and Renewal and within Multiplying Microchurches. Use a single separator per boundary. Check the supporting list heading on Priestly Prayer.
- Check both Next Steps actions at 320 and 390 px. Verify the background changes with the preceding section open and closed, and every related card stays distinct on hover and focus. Compare rendered quotation marks, step numbers, lines and teaching markers in both themes. Test the contact form and the link to the current language’s tool library. Check that Vision ends with one application panel.
- Check What Is a Microchurch, Microchurch Practices and Who We Are for extra or missing separators.
- Compare Fivefold’s questions with Vision’s step titles. Check the gaps around Scripture in Love and the compact numbered instructions inside Share.
- Compare a short heading, “Explain who the Lord’s Supper is for.” and “Our Commitments to One Another” in both languages. At 390 px check the English phrase breaks after “who” and “Commitments”. Repeat at narrow widths, after fonts load and at 200% text. Check the first-line rule, numeral baseline, unrestricted second line and Next steps triangles. No overlap, lost links or forced desktop breaks.
- Check Rhythm and DNA closed and open by keyboard and touch, including reduced motion. Check the live map controls. Compare all seven Covenant commitments with the two practice sequences. Verify one text-width divider per boundary, correct accent colors, full-width prompts and plain facilitator cues.
- Open a safeguarding child by direct link. Try multiple children, Expand all, Collapse all, switching languages and printing while closed. Verify two distinct creeds and one complete liturgy. Check that the Covenant index starts closed while its text stays open.
- Expand Freedom Prayer and check Collapse ↑ at its end. Check the same action below Common Issues of the Heart. Preview two issues, choose one and confirm its full guidance appears in step 2. Check dismissal, switching language, changing the choice, clearing it with ×, selecting from the lower collection and following a direct link. Check that two issues stay open below while only one preview opens in the picker. Apply the same interaction checks to gathering types when implementing Gatherings.
- In a temporary fixture, change one phrase in an issue, a Freedom Prayer step and a Scripture Set entry. Rebuild and verify every dependent view in each language. Fail on stale wording, missing references, duplicate editable copies or a language mismatch.
- Open multiple facilitator notes and one nested guide. Add and remove response entries, check the Share close button and compare Life Principles and Genesis to Jesus against Scripture Sets at matching widths. Follow direct links into Covenant and both Microchurch Practices overview and instruction links.
- Follow a section link by touch, mouse and keyboard. Try a direct link and Back. Check the heading color, the open control and the next Tab stop.
- Compare English and Slovene at phone and desktop widths in light and dark. Check long labels at 320 px and enlarged text. Match open sections and theme settings across comparisons.
- Check **Pray** on Oikos and a wrapped MyFriends training exercise. Confirm first-line bullet alignment and divider colors.
- Check all eleven MyFriends practices in both languages. Verify one card per practice, no number on Abide and one normal title prefix on Sow and Root. Open adjacent cards. Check one hover fill, separate Share, one line after each open Collapse and none on closed cards. Test the final card beside Expand all. Confirm examples stay independent.
- Check that the full introduction is visible by default and the graphic scrolls out of view. Open adjacent roles. Verify the left label changes at each boundary, including in Slovene. Follow the Pathway graphics and direct links. Verify five visible movement paragraphs and eight independent Leadership roles with four teaching sections each. Jump to Signs of growth, switch languages and return with Back. Check Share and direct links with several roles open. Print once with everything closed and once with it open. Compare content and check for duplicates.
- On every template, verify the footer scrolls into view only at the end and no page index appears. Check the linked logo, privacy link and relevant credits. Compare stage headings in both layouts and themes in DBS and Mentor Coaching. Only Three pages below 1000 px has a pinned stage bar. Check the side navigation at wider sizes across all five guides. Switch languages and layouts mid-meeting. Check Full guide, notes, passage selection, the recorder, Back, Tab and system theme recovery.
- Check print layout and reduced motion. Keep source wording, translations, form destinations and registration states intact. Record unresolved wording separately for editorial review.

## Approved icon assignments

The 166 decisions below cover 42 tools, five movements, 11 MyFriends steps, 14 additional cards and exercises, 31 site controls and 63 optional extras. There are **152 uses of 137 distinct drawings** and **14 intentional blanks**. No feature is introduced by listing its icon here.

| Key | Source | Directory under `content/icons/` |
|---|---|---|
| `t` | Tabler Outline 3.59.0 | `tabler/` |
| `l` | Lucide 1.94.0 | `lucide/` |
| `p` | Phosphor Regular 2.1.1 | `phosphor/` |
| `k` | Križišče · originals and adaptations | `krizisce/` |

For example, `k:bird-in-flight` means `krizisce/bird-in-flight.svg`. The two other Križišče files are Oikos Map, adapted from Phosphor Graph, and City Church, adapted from Tabler’s group of three. All three are editable.

Use the same notes icon for all three DBS Facilitator’s Notes links. The anchors `dbs-everyone-shares`, `dbs-stay-in-the-passage` and `dbs-i-will-note` keep their own destinations.

[Resources](#resources-icons) · [More cards](#additional-card-icons) · [Site controls](#site-control-icons) · [Optional extras](#optional-extra-icons)

### Resources icons

#### Need help finding where to start?

| Item | Icon | ID |
|---|---|---|
| Take your next step | `t:directions` | `tool/izzivi` |

#### The Disciple-Making Pathway

| Item | Icon | ID |
|---|---|---|
| Who We Are | `t:circle-arrow-up-right` | `tool/kdo-smo` |
| Explore the Pathway | `t:route` | `tool/pot-delanja-ucencev` |
| Leadership Pathway | `t:map-2` | `tool/pot-voditeljstva` |

#### Abide in the Father

| Item | Icon | ID |
|---|---|---|
| **Abide in the Father** | `l:hand-heart` | `movement/abide` |
| Time With God | `t:sunset-2` | `tool/cas-z-bogom` |
| Abide · MyFriends | `t:users` | `tool/prebivajmo-myfriends` |
| MyFriends · Love | `t:heart` | `practice/love` |
| MyFriends · Pray | `l:hands-folded` | `practice/pray` |
| MyFriends · Care | `t:heart-handshake` | `practice/care` |
| Oikos Map | `k:oikos-map` | `tool/zemljevid-oikos` |
| Being Filled with the Holy Spirit | `t:flame` | `tool/biti-napolnjen-s-svetim-duhom` |
| Listening Prayer | `t:ear` | `tool/molitev-poslusanja` |
| Prayer Calendar | `l:calendar-check` | `tool/molitveni-koledar` |

#### Sow Seeds of the Kingdom

| Item | Icon | ID |
|---|---|---|
| **Sow Seeds of the Kingdom** | `t:seeding` | `movement/sow` |
| Sow · MyFriends | `t:users` | `tool/sejmo-myfriends` |
| MyFriends · 1. Share | `t:message-2` | `practice/share` |
| MyFriends · 2. Experience | `l:users-collaboration` | `practice/experience` |
| MyFriends · 3. Connect | `t:link` | `practice/connect` |
| MyFriends · 4. Release | `t:send` | `practice/release` |
| Vision | `l:binoculars` | `tool/vizija` |
| Freedom Prayer | `k:bird-in-flight` | `tool/molitev-za-svobodo` |
| MAWL | `l:stairs-arrow-up-right` | `tool/pouk` |
| Prayer Walking | `t:walk` | `tool/molitveni-sprehod` |
| Fasting | `t:hourglass` | `tool/post` |
| Priestly Prayer | `t:shield-heart` | `tool/duhovniska-molitev` |
| Multiply App | `t:device-mobile` | `tool/multiply-app` |

#### Take Root in the Word

| Item | Icon | ID |
|---|---|---|
| **Take Root in the Word** | `p:tree` | `movement/root` |
| Discovery Bible Study | `t:book` | `tool/odkrivanje-svetega-pisma` |
| Root · MyFriends | `t:users` | `tool/ukoreninimo-se-myfriends` |
| MyFriends · 5. Gather | `t:users-group` | `practice/gather` |
| MyFriends · 6. Discover | `l:book-search` | `practice/discover` |
| MyFriends · 7. Celebrate | `t:confetti` | `practice/celebrate` |
| MyFriends · 8. Commit | `t:link-heart` | `practice/commit` |
| 3 Circles Diagram | `t:circles` | `tool/diagram-treh-krogov` |
| Transformational Prayer | `t:heartbeat` | `tool/molitev-preobrazbe` |
| Scripture Sets | `l:book-marked` | `tool/svetopisemski-sklopi` |

#### Grow into a Spiritual Family

| Item | Icon | ID |
|---|---|---|
| **Grow into a Spiritual Family** | `t:trees` | `movement/grow` |
| Family Table | `t:home-heart` | `tool/druzinska-miza` |
| What is a Microchurch? | `t:home` | `tool/kaj-je-mikrocerkev` |
| 2–2–2 Rhythm | `t:activity-heartbeat` | `tool/ritem-222` |
| Becoming a Microchurch | `t:home-plus` | `tool/kako-postati-mikrocerkev` |
| Multiplying Microchurches | `t:git-fork` | `tool/mnozenje-mikrocerkva` |
| Microchurch Practices | `l:list-checks` | `tool/prakse-mikrocerkve` |
| Hymnal | `l:music` | `tool/pesmarica` |

#### Multiply the Harvest

| Item | Icon | ID |
|---|---|---|
| **Multiply the Harvest** | `l:wheat` | `movement/harvest` |
| Mentor Coaching | `t:sign-right` | `tool/mentorski-coaching` |
| The Fivefold Ministry | `t:hand-stop` | `tool/pet-sluzb` |
| Rest and Renewal | `t:moon` | `tool/pocitek-in-obnova` |
| City Church | `k:city-church` | `tool/mestna-cerkev` |

#### Disciple-Making Network

| Item | Icon | ID |
|---|---|---|
| Healthy Teams | `t:users-check` | `tool/zdrave-ekipe` |
| Peer Coaching | `l:messages-square` | `tool/kolegialni-coaching` |
| Prayer Times | `t:clock-heart` | `tool/skupni-cas-molitve` |
| Gatherings | `t:building-community` | `tool/srecanja` |
| Movement Tracking | `l:chart-line` | `tool/spremljanje-gibanja` |
| Covenant of Partnership | `l:handshake` | `tool/zaveza-partnerstva` |

#### Join a training

| Item | Icon | ID |
|---|---|---|
| MyFriends Training | `t:chart-donut-3` | `tool/myfriends` |
| Invitation to God’s Movement | `t:presentation` | `tool/itgm` |

### Additional card icons

#### Related resources

| Item | Icon | ID |
|---|---|---|
| Spiritual Breathing | `t:wind` | `extra/spiritual-breathing` |
| Facilitator's Notes | `t:notes` | `extra/dbs-everyone-shares` |
| Baptism | `t:droplet` | `extra/baptism` |
| Disciple-Making Lifestyle | `l:footprints` | `extra/disciple-making-lifestyle` |
| Genesis to Jesus | `t:bible` | `extra/genesis-to-jesus` |
| Life Principles | `t:compass` | `extra/life-principles` |

#### MyFriends training values

| Item | Icon | ID |
|---|---|---|
| Relational | `t:users` | `training/relational` |
| Bible-Centered | `t:bible` | `training/bible` |
| Hands-on | `t:tools` | `training/hands` |
| Spirit-Dependent | `t:wind` | `training/spirit` |
| Reproducible | `t:arrows-split` | `training/reproduce` |

#### MyFriends exercises

| Item | Icon | ID |
|---|---|---|
| Pray for someone and show you care | No icon | `training/carefriend` |
| Share how Jesus has helped you | No icon | `training/sharejesus` |
| Offer to pray with a friend | No icon | `training/prayfriend` |

### Site control icons

| Item | Icon | ID |
|---|---|---|
| Search | `t:search` | `ui/search` |
| Share | `t:share-2` | `ui/share` |
| Print | `t:printer` | `ui/print` |
| Download PDF | `t:download` | `ui/download-pdf` |
| Download bookmark | `t:bookmarks` | `ui/download-bookmark` |
| Copy link | `t:copy` | `ui/copy-link` |
| Link copied | `t:check` | `ui/link-copied` |
| Expand | `t:plus` | `ui/expand` |
| Collapse | `t:x` | `ui/collapse` |
| Expand all | `t:arrows-maximize` | `ui/expand-all` |
| Collapse all | `t:arrows-minimize` | `ui/collapse-all` |
| Close | `t:x` | `ui/close` |
| Clear search | `t:x` | `ui/clear-search` |
| Next | `t:chevron-right` | `ui/next` |
| Back | `t:chevron-left` | `ui/back` |
| Language | `t:language` | `ui/language` |
| Light mode | `t:sun` | `ui/light-mode` |
| Dark mode | `t:moon` | `ui/dark-mode` |
| System theme | `t:devices` | `ui/system-theme` |
| Replay | `t:rotate` | `ui/replay` |
| Information | `t:info-circle` | `ui/information` |
| Facilitate | No icon | `ui/facilitate` |
| Full guide | No icon | `ui/full-guide` |
| Record responses | `t:pencil` | `ui/record-responses` |
| Add a person | `t:user-plus` | `ui/add-a-person` |
| Remove a person | `t:user-minus` | `ui/remove-a-person` |
| Reset | `t:rotate-2` | `ui/reset` |
| Choose a passage | `t:list-search` | `ui/choose-a-passage` |
| Play recording | `t:player-play` | `ui/play-recording` |
| Email | `t:mail` | `ui/email` |
| Contact us | `t:message` | `ui/contact-us` |

### Optional extra icons

#### Views & navigation

| Item | Icon | ID |
|---|---|---|
| Grid view | `t:layout-grid` | `ui/grid-view` |
| List view | `t:list-details` | `ui/list-view` |
| Settings | `t:settings` | `ui/settings` |
| Home | `t:home` | `ui/home` |
| Menu | `t:menu-2` | `ui/menu` |
| More options | `t:dots` | `ui/more-options` |
| Filter | `t:filter` | `ui/filter` |
| Sort | `t:arrows-sort` | `ui/sort` |
| External link | `t:external-link` | `ui/external-link` |
| Open in app | `t:device-mobile-share` | `ui/open-in-app` |
| Jump to top | `t:chevron-up` | `ui/jump-to-top` |
| Map view | No icon | `ui/map-view` |
| Location | No icon | `ui/location` |
| Directions | No icon | `ui/directions` |
| Library | No icon | `ui/library` |
| Help | `t:help-circle` | `ui/help` |

#### Personal tools

| Item | Icon | ID |
|---|---|---|
| Save for later | `t:bookmark` | `ui/save-for-later` |
| Saved | `t:bookmark-check` | `ui/saved` |
| Favorites | `t:star` | `ui/favorites` |
| Recent items | `t:history` | `ui/recent-items` |
| Profile | `t:user-circle` | `ui/profile` |
| Sign in | `t:login-2` | `ui/sign-in` |
| Sign out | `t:logout-2` | `ui/sign-out` |
| Notifications | `t:bell` | `ui/notifications` |
| Reminders | `t:alarm` | `ui/reminders` |
| Privacy | `t:shield-lock` | `ui/privacy` |
| Show | `t:eye` | `ui/show` |
| Hide | `t:eye-off` | `ui/hide` |

#### Prayer & events

| Item | Icon | ID |
|---|---|---|
| Pray for me | No icon | `ui/pray-for-me` |
| Pray for someone | No icon | `ui/pray-for-someone` |
| Pray with a friend | No icon | `ui/pray-with-a-friend` |
| Start a group | No icon | `ui/start-a-group` |
| I prayed | No icon | `ui/i-prayed` |
| Invite a friend | `t:user-plus` | `ui/invite-a-friend` |
| Events | `t:calendar` | `ui/events` |
| Add to calendar | `t:calendar-plus` | `ui/add-to-calendar` |
| Time | `t:clock` | `ui/time` |
| Online gathering | `t:device-desktop` | `ui/online-gathering` |
| Municipality | `t:map-pin` | `ui/municipality` |
| Coaching | `t:messages` | `ui/coaching` |
| Training | `t:presentation` | `ui/training` |

#### Actions & feedback

| Item | Icon | ID |
|---|---|---|
| Edit | `t:pencil` | `ui/edit` |
| Save changes | `t:device-floppy` | `ui/save-changes` |
| Delete | `t:trash` | `ui/delete` |
| Confirm | `t:check` | `ui/confirm` |
| Cancel | `t:x` | `ui/cancel` |
| Undo | `t:arrow-back-up` | `ui/undo` |
| Upload | `t:cloud-upload` | `ui/upload` |
| Attachment | `t:paperclip` | `ui/attachment` |
| Send | `t:send` | `ui/send` |
| QR code | `t:qrcode` | `ui/qr-code` |
| Scan | `t:scan` | `ui/scan` |
| Text size | `t:text-size` | `ui/text-size` |
| Accessibility | `t:accessible` | `ui/accessibility` |
| Full screen | `t:maximize` | `ui/full-screen` |
| Pause | `t:player-pause` | `ui/pause` |
| Sound on | `t:volume` | `ui/sound-on` |
| Mute | `t:volume-off` | `ui/mute` |
| Warning | `t:alert-circle` | `ui/warning` |
| Error | `t:alert-triangle` | `ui/error` |
| Success | `t:circle-check` | `ui/success` |
| Offline | `t:cloud-off` | `ui/offline` |
| Refresh | `t:refresh` | `ui/refresh` |
