# Križišče Resources | Design rulebook

**16 December 2026 · Design standard · English and Slovene**

For the Resources homepages, resources and training pages. The public Križišče homepage and Jordan’s alternate design remain separate. This guide describes the intended result. Use the existing website for details it leaves open. If an earlier comparison differs, follow this rulebook.

Stages 1 and 2 are live across all six families. The repository copy at `content/Krizisce-Design-Rulebook.md` is the authoritative standard for future changes. Keep this file current when an exception becomes a shared rule. Use Oikos Map, Discovery Bible Study (DBS), Sow MyFriends, Covenant of Partnership, Challenges and MyFriends training as bilingual examples. Registration, publication and editorial decisions remain separate. The refinements approved on 15 December are part of this standard.

## Start at 390 CSS pixels

Design and review new and revised pages at 390 px first. Establish content order, reading width, controls, touch behavior and hierarchy there. Then adapt to larger screens. Space should serve the content. Prioritize reading, understanding, navigating and using the resource. Reduce unnecessary spacing and indentation while preserving readability, visual hierarchy, comfortable touch targets and the character of Križišče.

Use the phone values from 320 through 430 px at standard text size. Let labels, headings and controls grow for enlarged text. Keep phone changes inside screen media and ease back to the existing fluid values by 768 px. Preserve tablet, desktop and print specifications. Use the shared sources in `public/assets/resources-layout.css`, `resource-design.css` and `resource-cards.css`. Check the generator’s base layer for local spacing that bypasses these roles.

## When someone asks for a new tool

Choose the page family, give it a stable ID and supply the content in both languages. Choose its place in the catalogue, its card copy, related resources and any optional features. Let the template handle typography, colors, spacing, controls, responsive layout and printing.

**The test of success** is that a new prayer tool with an introduction, four steps and one application can be built without copying a finished page, writing CSS or deciding where to put Share. Changing the shared body size later should update the introduction, paragraphs and steps together.

### How Codex should handle exceptions

1. **Use the standard automatically.** Choose the closest existing component and its normal placement.
2. **Use an established variation automatically.** A shorter action inside a practice, an optional diagram or a guide without Scripture selection needs no special permission.
3. **Flag a real departure once.** Name the convention, explain the consequence in plain language and recommend the existing option. Ask before adding an unapproved exception. If the person already explicitly chose the exception, honor it.
4. **Keep the exception local.** Record the reason beside the relevant setting. Reconsider the global rule only if the need recurs or the user requests it.

> “We usually use the same Prayer Calendar card everywhere. Changing it only here would give visitors two descriptions. I’d update the shared description instead. Do you want a one-page exception?”

## One set of defaults

### Type and space

Use the existing self-hosted fonts. The introduction uses ordinary body type. Its position can affect spacing. Keep the existing page-title treatment and branded training headlines separate from the three section heading sizes. Choose the correct HTML heading level for the document outline independently of visual size.

| Purpose | Phone | Desktop | Where it belongs |
|---|---:|---:|---|
| Resource or finder title | 30 px | Existing template scale | Newsreader, phone line height 1.08. Preserve branded training headlines. |
| Large | 25 px | 48 px | Major teaching sections such as Our Roles in Disciple-Making, Practice Together with MyFriends and The Prayer Wheel |
| Medium | 22 px | 40 px | Next Steps and equivalent sections, including Your First Step, Keep Going and This Week |
| Small | 19 px | 28 px | Titled process steps, MyFriends overview practice headings, leadership roles, meeting stages and comparable subheadings |
| Card title | 17 px | 20 px | Poppins Bold (700) for toolcard titles and the three MyFriends training exercise buttons |
| Body and form text | 16 px | 16 px | Schibsted Grotesk, regular, line height around 1.55 |
| Scripture and prayer | 18 px | 18 px | Newsreader, regular upright, line height around 1.5 |
| Meeting or reflection question | 18 px | 18 px | Schibsted Grotesk, medium weight |
| Facilitator note | 16 px | 16 px | Same regular weight and spacing as the introductory facilitator explanation |
| Challenge statement | 20 px | 20 px | Newsreader, regular upright |
| Compact control | 14 px | 14 px | Short action labels and supporting information |

Use Poppins for standard headings and Newsreader for the existing resource titles. Scale headings smoothly between the endpoints. Use the card title size for compact component labels and the labels within an individual gathering model. Use the three heading sizes for section headings. Keep long titles readable in Slovene and let them wrap.

**Align the whole page.** Use one centered wrapper, currently 1240 px maximum, with 16 px phone gutters, safe-area protection and up to 32 px desktop gutters. Related headings, introductions, paragraphs, steps and answers share the available width. Remove stray two-thirds widths and paragraph caps. A split introduction with a diagram, a Scripture Sets reading layout and a card grid have a reason to use columns. If reading width changes later, change the shared wrapper.

| Space | Phone → desktop |
|---|---|
| Related lines and list items | 6 px for teaching lists and step lines, 4–8 px elsewhere |
| Ordinary paragraphs | 12–16 px |
| Toolcards, vertical × horizontal padding | 12 × 14 px → 16 × 18 px |
| Title to description / adjacent cards | 5 / 8 px → 7 / 12 px |
| General panel padding | 14–24 px |
| Related blocks | 16–32 px |
| Major section padding, each side | 28–72 px |

Use one owner for each gap to avoid double spacing. Match the gap between the top action row and the introduction on Oikos and Sow. Use the shared introduction gap once, about 16 px on phones and up to 38 px on desktop. Keep the gap between adjacent controls separate from the space around the row. Use existing branded dividers at meaningful breaks. Avoid extra borders between ordinary rows. Keep 16 px between application copy and a following action. Give branded dividers space for the full animation, including above and below navigation controls. Use one visual separator at a major section boundary.

**Section boundaries.** A change in the full-width background is the separator. When the background changes, omit the Križišče divider and any extra rule at that boundary. Where two major sections need separation on the same background, use one Križišče divider. Apply this within a tool as well as before Next Steps and training invitations. Keep the Process on its designated alternate surface. If an introduction, explanatory passage or Notes flows into a new major teaching section on the same background, use one branded divider before the new heading. Two consecutive teaching sections with full headings count as separate major sections, including when the second heading introduces review questions. A full teaching list or three-part section with its own heading directly after the introduction also counts as a major section. Follow **Basic Elements of a Gathering** / **Osnovni elementi srečanja** and **Rhythms of Rest** / **Ritmi počitka**. Keep the divider within the usual section spacing. An ordinary paragraph, subordinate list or application inset alone does not require a divider. A list’s own Expand all control stays within the list and follows the compact separator rule below. Keep ordinary paragraphs and rows together without added dividers. Compare the backgrounds of the two visible sections, ignoring inset boxes, empty wrappers and hidden content. On What Is a Microchurch, the page behind Your First Step changes color at Next Steps, so omit the divider. On Who We Are, the final section and Next Steps share a background, so keep it.

### Numbers and Križišče bullets

| Context | Treatment |
|---|---|
| Titled primary tool step or numbered MyFriends overview heading | Use a separate orange numeral without a period. Follow the Oikos step **1 Pray**. Set it in Poppins ExtraBold (800) at 120% of the small heading size, with line height 1 and a 12 px gap. Align the number and the first line of the title on the same baseline. |
| Numbered practice toolcard | Keep the movement symbol. Use the normal title size, weight and text color for the entire label, including the number and period, as in **1. Share**. |
| Short sequence within the text | Keep ordinary ordered-list numbers and periods at body size. When the item opens with a bold instruction or label, make its marker bold as well. Keep the remaining text regular. Examples include the baptism instructions and the three story prompts in Sow MyFriends → Share. Keep ordinary prose lists and passage numbering separate. |
| Križišče bullet | Center the triangle vertically on the first line of its own label. When the label wraps, keep the triangle beside the first line and align continuation lines with the text. |

Keep a step number next to its heading at every width. Follow Time With God step 2. Let paragraphs and lists use the number column below the heading, retaining genuine list levels. Before reducing insets in a nested panel, compare the actual line breaks at 320 and 390 px in both languages. Keep a single readable note panel and the intentional grouping in Try this first and MyFriends examples. On phones let the supporting text below span the full card width. Use the Grow accent for large numbers in each theme. Keep each number available once to screen readers, through list semantics or the heading text.

Apply the first-line rule to teaching lists, toolcards, topic filters, pathway steps and training exercises. Use 11 px triangles for teaching points, passage subheadings and sample reflection prompts. Reserve a separate column that fits the visible triangle after rotation. Keep the marker size independent of the heading and never let it overlap text. Keep the 12 px toolcard symbol. Measure half the first line height from its top and center the mark there. Avoid fixed pixel offsets. On a two-line exercise button the triangle sits beside “Pray for” while the plus stays centered in the button.

**Fivefold headings.** Give each of the five teaching markers an 11 px fixed size in its own 12 px column, followed by a 12 px gap. Center it on the first line. Keep each marker’s existing color. Use the same theme text color for all five names, navy on light surfaces and ivory on dark ones. Preserve the smaller finger labels and the illustration.

### Color and theme

| Role | Light | Dark A |
|---|---|---|
| Page | Ivory `#F8F3E8` | Navy `#0F243F` |
| Alternating section | Paper `#F1E7D3` | `#173252` |
| Raised card | Warm white `#FFFBF4` | Deep blue `#1F4064` |
| Normal text | Navy `#0F243F` | Ivory `#F8F3E8` |
| Scripture, prayer and feature panels | Navy with ivory text | Deep blue with ivory text |
| Prepared PDF | Navy with ivory text | Follow the dark panel surface with ivory text |
| Primary training action and training invitation | `#C8793A` with navy Poppins Bold (700) text | Same pairing |
| Record responses | Navy with ivory text | Ivory with navy text |
| Keyboard focus outline | Slate `#335C7D` | Light blue `#8FB3D1` |

Use role names for colors so one change updates every consumer. Reserve the lighter orange for the training action. Keep brand orange on the mark. Use the official reversed logo on navy. Avoid pure white and black surfaces. Preserve visible focus, contrast and legibility in both modes. Keep existing component geometry, including pills, rounded panels and the more compact toolcards.

**Movement accents** follow the destination resource, wherever its card appears. Use Abide navy, Sow deep blue, Root slate `#335C7D`, Grow orange `#C36F2D` and Harvest gold `#DEA33A`. In dark mode use the corresponding visible accents from the reviewed comparison, ivory, `#BDD3E4`, `#8FB3D1`, `#E99F64` and gold. Use the standard brand symbol for a resource without a movement. Ordinary toolcards use movement color on the symbol alone. Never recolor an entire page to match its movement.

**Branded dividers.** Match the header logo in the active theme, including dividers drawn inline. In dark mode replace the navy, deep blue and slate pieces with `#F8F3E8`, `#8FB3D1` and `#719ABB` respectively. Retain the logo’s orange `#C36F2D` and gold `#DEA33A`. Use the theme’s quiet rule color for the lines beside the mark.

**Phone utility controls.** Download PDF, Print, Share, homepage Search, Expand all, Collapse all and the footer selector use a 32 px visible one-line pill, 14 px text and about 12 px horizontal padding. Leave 8 px between pills, with tighter gaps or padding for the localized DBS row when needed. Allow at least 44 px of usable height. Extend a 32 px face by 6 px above and below, accounting for borders, or draw the face inside a full-size native control. Use at least 16 px between wrapped rows so targets and focus outlines stay separate. Check actual hits at all edges. Keep standalone icons at least 44 × 44 px. Leave native inputs, mode switches, disclosures and training or coaching invitations comfortable and prominent.

**Theme control.** Follow the device until the visitor chooses a preference. Use a single small control at the bottom right on the same line as the Križišče logo. Center the selected text in an outlined pill with no visible arrow. Match Download PDF with a 32 px phone or 36 px desktop visible pill, 14 px medium Schibsted Grotesk (500) and the same line height. Keep a working tap target at least 44 px high, the native selector and its accessible name. When focused by keyboard or open, draw the focus ring evenly around the visible pill, leaving the larger tap area intact. Let the control grow for enlarged text. Offer System, Light and Dark in English and Sistemska, Svetla and Temna in Slovene. Include it in both Facilitate and Full guide. Selecting System clears the saved override and follows device changes immediately. Keep the preference across participating pages and language switches. Fall back gracefully if storage is unavailable. Keep the top of the page clear. Use light, legible print styling. The public homepage stays light.

**Embedded forms.** Check actual labels, entered text, fields and controls on both page and panel backgrounds. Transparent contact, registration and interest forms need light text in dark mode. Apply the theme to the existing embed without reloading it or changing its destination, preselection, or entered values. Check the form again after switching back to light mode.

### Shared components

| Component | Rule |
|---|---|
| Resource header | Use a 52 px sticky row plus the safe area, a naturally proportioned 30 px logo with 11 px above and below, and compact language pills with 44 px targets. Allow the training header to fit its extra action. Use the shared header height for anchors, focus and sticky search. Count the top inset once. Leave 12 px below the header, 16 px from breadcrumb to title and 12 px from title to utilities or first guide controls. Preserve the linked breadcrumb, title, compact actions and current page-specific extras. Use the same short movement label across tools in that movement, including Sow / Sejmo for Multiply App. Link it directly to the relevant part of the tool library. |
| Page actions | Show Download PDF when a prepared file exists in that language, otherwise Print. Keep Share last in both reading and visual order, at the right of the action row. On DBS use Download PDF, Download bookmark PDF, then Share this page. On narrow screens shorten these to PDF, Bookmark and Share with localized equivalents and full accessible names. Use 32 px visible on phones and 36 px on desktop, with at least 44 px touch height. Keep the primary utility and Share together where they fit. Shorten labels or use accessible icons before wrapping. Omit the language, page-count and file-size line. |
| Share dialog | Use one circular close button across all page families, with a centered, contrasting × and a 44 px target. Keep the shared light and dark colors, hover, keyboard focus, translated name, Escape and focus return. Page-specific button rules must leave this control alone. |
| Buttons and links | Navy primary, outlined secondary, inline text for ordinary navigation. Use a subtle tint on the hovered control. Keep training actions bold in both themes. Let longer translated labels wrap centrally without clipping. No arrows or decorative direction triangles on action links. Preserve purposeful pathway artwork, brand marks and the existing share icon. |
| Expandable content | Retain the small rotating plus/cross, outlined when closed and filled when open. Provide a generous hit area, visible focus and reduced-motion behavior. Tint only the control on hover. Allow several open at once. Make the accessible name and expanded state accurate. |
| Deep links | Use persistent content IDs. Open the required parent sections before scrolling. Allow for the fixed header. Preserve old targets, sharing, language switching and browser history. Keep the destination available to assistive technology. Opening a link, including from another page, must leave the target heading or disclosure free of a highlight box. |
| Keyboard navigation | Keep focus clearly visible when tabbing. Use a 3 px blue outline with a 3 px offset and sufficient contrast. Avoid orange focus boxes. Preserve normal focus when scripting is unavailable. |
| Linked headings | Keep the heading in its usual text color after a jump, including when a link opens a section or moves focus to it. Keep the target, scroll position and keyboard focus intact. Use the focus outline for keyboard navigation. Limit disclosure hover tint to the plus/cross on devices with hover. The open control stays filled. |
| Standard lists | Disc, then circle, then square. Use numbers for a sequence, the process style for primary steps and simple numbering for short sequences. |
| Križišče triangles | Follow the first-line alignment rule above. Use for a deliberate set of teaching points, reflective prompts or principles, including Tips for Groups, multiplication prompts and the first teaching list in Share. Use ordinary bullets for Kinds of Everyday Experiences. |
| Scripture, prayer and speech | Keep the distinctive quotation treatment. Scripture has its reference below. Prayer has its title above. Preserve recognizable spoken examples without inventing a reference or turning every quotation into Scripture. |
| Toolcards | On phones use 12 px vertical and 14 px horizontal padding, 5 px from title to description and 8 px between cards. Retain the featured card, Start here label, symbol and corner radii. Leave 12 px before its expanded list. One title, description and symbol per resource per language. Use the same card wherever it appears. All ordinary cards, including Slovene POUK in Challenges, take their localized title and description from `content/tools.json`. Edit the catalogue once for future wording changes. Context may change the link destination or add a Start here label. A named subtool can have its own canonical description and anchor. |
| Application | Use the shared rounded, borderless panel with ordinary body text and 14–24 px padding. Use the alternating surface on the page and the page surface inside an alternating practice band. A practice can use a smaller inset version. Preserve meaningful local headings and existing copy. Keep preparatory instructions in the normal page flow. Reserve the closing application panel for the action itself. Keep a review checklist in the normal flow, even if it is a separate list component. Give the closing application one full section gap after the preceding content, including when a reference guide ends in plain text. Avoid two consecutive application panels. Never invent an application to fill a slot. |
| Next Steps | Keep the standard three distinct related resources, excluding the current one. Keep the normal navy contact button and existing contact behavior. Where no first-step box belongs, omit it. |
| Next Steps buttons | Keep Connect with us on the left and the resource library link on the right. On phones use **View more** and **Poglej več**. Keep the full desktop labels **View more resources** and **Poglej več virov** as the accessible names at all widths. Keep both actions on one row at 320 px and up at default text size, with at least 44 px tap targets. Adjust the gap and horizontal padding first. Allow wrapping for enlarged text. |

**Expand all and Collapse all.** When a list offers a control for the whole list, put it at the bottom, after the last item. Use a compact right-aligned outlined button. On banded practice pages keep both states on the main page background, ivory in light mode and navy in dark mode. When the last practice has the alternate background, go straight to the button on the page background. When it ends on the page background, as on Root MyFriends, use one quiet 1 px horizontal line across the content width with a related-block gap between the line and button (16 px on phones), as on the Resources homepage. Omit the brand mark, animation and large section gap. Never give the button its own contrasting strip. Opening all starts at the first practice. On the Resources homepage, bring the first newly opened section into view below the sticky header, including the pathway overview when applicable. After collapsing, keep the full button visible below the header. Preserve keyboard access, respect reduced motion and leave the browser history alone. Show **Expand all** when any are closed and **Collapse all** when all are open. Update the label after individual changes and deep links. Use **Razširi vse** and **Strni vse** in Slovene. Keep the line with the control so they disappear together when hidden.

## Six page families

### 1. General tool

Use the standard header, introduction, ordered content blocks, optional application and common closing. Preserve illustrations, exercises, maps and other useful variations. Prefer a relevant phrase in the introduction for an in-page link. When a step needs help, allow a single unobtrusive link at its lower right. Examples include Time With God step 2 to passages and Oikos step 5 to the example. Inline MAWL references can land on the process while ordinary cards open the full page.

**Always-open topic libraries.** In Gatherings and Transformational Prayer, show every model or issue in full. Keep the existing jump links and give each topic its own full-width band, alternating the page and alternate surfaces in both themes. Begin on the opposite surface from the introduction. Align content to the shared wrapper with 28–72 px above and below each topic. Let the surface change separate the topics. Check the last band against Next Steps using the usual divider rule. Use small Poppins Bold headings (19–28 px) for the topics. Use the next size down (17–20 px) for Scripture Options, Possible Questions and the related resource inside a model. Keep the text and questions at 16 px.

**List subheadings.** When a standalone line serves as the title of a supporting list, use the existing small heading style (19–28 px Poppins Bold) with the appropriate semantic heading level. Keep the list at 16 px. On Priestly Prayer, use this treatment for the sentence introducing ordinary rhythms. Leave introductory prose and ordinary list explanations in body type.

**Process step titles.** Give each step a short, descriptive heading. Put any full question or instruction in the body below it. Use the same step number, heading and body styles throughout. Follow Surrender on Being Filled with the Holy Spirit and People and places on Vision. In Fivefold Ministry, put each question under its own short heading. Keep standalone reflection lists and meeting prompts in their existing question style.

**Vision.** Present **Put Your Vision into Words** / **Ubesedite svojo vizijo** as a normal heading and paragraph, including the sentence starter. Keep **Your First Step** / **Vaš prvi korak** as the only closing application panel, with both paragraphs intact.

**Closing applications.** On Healthy Teams, place one Križišče divider after Decide, Act, and Learn / Odločite se, ukrepajte in se učite, immediately before Periodically ask / Občasno se vprašajte. Keep the heading and seven triangle-marked questions together in the normal flow. Box only Your First Step / Vaš prvi korak. On Multiply App, Start with one person / Začnite z eno osebo is the closing application. Use the standard panel and medium heading. Keep Open Multiply in the upper action row.

**Movement Tracking exception.** Keep Geographic Framework / Geografski okvir in its existing panel with the expandable directory. This groups the regional reference information and its lookup together. It does not set a precedent for boxing other teaching sections.

### 2. Meeting guide

DBS, Family Table, Mentor Coaching, Peer Coaching and City Church share a meeting structure. Keep each guide’s supported features, stage order and labels. Homepage cards open Facilitate. Next Steps and Challenges open Full guide. Keep the meeting view simple. Open notes using the small control beside the question. Use the same 16 px styling for the introductory explanation, individual notes and nested note text. Keep the actual questions at 18 px.

**Phone meeting header.** Give the title the full reading width. In Facilitate, put the 44 × 44 px Share circle at the right of the First meeting row below the mode switch. Keep First meeting help below that row. On City Church and Peer Coaching, which have no First meeting switch, keep Share right-aligned below the mode switch. Full guide uses the normal page actions. At 768 px and wider the Facilitate circle stays beside the title.

Place facilitator guidance 8 px below the question. Put the expanded note in one quiet rounded panel with a contrasting theme surface, 12–16 px padding and legible 16 px text. Keep the question and its small toggle outside. Use this treatment for the introductory explanation as well. Keep nested guidance in the same panel, without extra boxes, stripes or heavy borders. Closed notes take no extra space. Several notes may remain open together.

Where recording is supported, use the primary **Record responses** control in Facilitate with the light and dark pairings in the color table. Use the same standalone circular plus/cross and 44 px hit area as the first-meeting help. Place the explanation directly below the control row, above any open response fields. Keep the explanation and response fields independently expandable. Use the blue hover color for the active theme. Reserve warm orange for training actions.

**Response entries.** Keep one outer Record responses panel. Align each person’s fields and Remove entry with Next meeting. Retain the input outlines and semantic grouping. Separate people with a single quiet 1 px line and place one more line above Add a person when at least one entry is present. Avoid individual panel fills, rounded frames and extra insets.

Keep ground rules at the bottom with a quiet link where applicable. Link existing tool names in notes sparingly. Preserve City Church’s particular structure. Keep first-meeting options, passage selection and responses only where supported. Recaps can include passage and responses with the intended sharing person. Retain temporary recovery and clearing. A public meeting link may carry a passage, never private responses. Avoid a global last-passage setting or a next-facilitator field.

**Meeting language switches.** Keep the mode and any First meeting choice. Carry the selected passage using the bilingual Scripture set rows, including local verse numbering. Keep an unmatched valid reference visible. A cleared passage stays empty even if the other language has a draft. Keep responses, names, notes and commitments out of navigation, public links and analytics. Preserve each visit on Back.

### 3. Interactive overview

On Disciple-Making Pathway, let the phone breadcrumb and title take their natural lines. Keep Disciple-Making together when space permits. A shorter translation may put the circle higher. Keep its size and position stable within the language during playback and replay, including reduced motion.

Disciple-Making Pathway, Leadership Pathway and the three MyFriends practice pages share an introduction, linked graphic and ordered sections. Keep a consistent order within each variant. Keep short sections visible when the page already reads well that way. For expandable practices, show the short summary when closed and the full content when open. On MyFriends pages place the shared bulk control between the last practice and This week.

**Inside expanded MyFriends practices.** Keep the deliberate larger gap on all three pages. Allow 24 px on phones and 32 px on desktop between the open heading and Scripture, Scripture and body copy, body copy and the practice application, and any following group of related cards. Scale smoothly between widths. Give consecutive body paragraphs 12 px on phones and 16 px on desktop. Apply one gap between adjacent blocks, even when a block is omitted. Preserve compact closed rows, spacing inside cards and panel padding.

Each local practice on the MyFriends diagram has its own link that opens the matching section. Preserve the original arrows between practices on all three rings. Each other movement has one continuous clickable area that spans the arrows and the spaces between practices. Use one keyboard stop and one continuous hover and focus outline following the visible band. Use its page title as the accessible name and land at the top of that page. Keep training invitations separate from Next Steps.

**MyFriends overview cards.** On Abide, Sow and Root, keep the linked practice cards in one vertical column at every width. On desktop let the cards fill their side of the layout beside the graphic. If the stack reaches a comfortable width, leave extra space between it and the graphic. Aim for similar overall heights while allowing text to wrap naturally. On narrower screens keep the single stack above the graphic. Preserve the normal responsive grids for related tools and Next Steps.

**MyFriends sequence.** Match each practice card to its section by stable ID. Use the same practice number in both places and in both languages. Keep numbers out of the anchor IDs. Preserve the sequence across pages.

| Overview | Cards | Section headings |
|---|---|---|
| Abide | Unnumbered. Keep the normal symbol-to-title gap. | Unnumbered. Reserve layout space in the section headings only to align titles with Sow and Root. |
| Sow | 1. Share, 2. Experience, 3. Connect, 4. Release | Large orange numbers 1–4 beside small headings |
| Root | 5. Gather, 6. Discover, 7. Celebrate, 8. Commit | Continue with large orange numbers 5–8 |

Use the localized action names. Render each number once, including when source text already contains the prefix. Keep the linked graphic and unrelated resource cards free of added numbering.

### 4. Reference guide

Use the same heading and spacing rules for 2–2–2 Rhythm, Microchurch Practices, Covenant of Partnership and Who We Are. Preserve the map and short open sections.

**2–2–2 Rhythm.** Reuse the three-item layout from Our Network DNA on Who We Are. Each item has a short orange line above a single bold label. Use **2 Worship**, **2 Community**, **2 Mission** in English and **2 Slavljenje**, **2 Skupnost**, **2 Poslanstvo** in Slovene. Keep the existing responsive stacking, with no surrounding box, vertical dividers or oversized numbers. Keep the full section titles and existing anchors below. In Worship, link the first mention of Discovery Bible Study to the localized Full guide. Leave the normal section gap before Your First Step.

**Collapsed reference guides.** On Microchurch Practices, keep the short introduction and let the collapsible headings serve as the section list. Omit the duplicate navigation buttons and their branded divider. Keep the page actions, the bulk control after the last practice and normal separation before Next Steps. For long practice sections use independent disclosures with stable links, including the four subdivisions at the end. A baptism overview link opens the practice. A how-to link opens the relevant instructions directly. Use inline links or a concise route to related tools where useful.

**Fully open reference guides.** On Covenant of Partnership retain the jump buttons and keep every section visible. Alternate full-width page and alternate surfaces at each top-level section, with the same aligned text edges and normal section spacing. Keep subsections together with their parent. Apply the normal section boundary rule before Next Steps.

### 5. Searchable library

Challenges, Scripture Sets and Hymnal share search, clear, result feedback and accessible no-results states. Preserve each library’s matching and presentation.

- **Library navigation.** In Challenges and Scripture Sets, switch languages by the active expanded item’s stable ID. Show its heading and opening lines below the header after layout. Leave the source search and filters on their own history entry. Restore them, the open items and reading position on Back. Keep ordinary arrivals at the top. For an empty search, pair the result message with a clear-and-show-all link that returns focus to search. Hide instructions that require a result until results return.
- **Challenges.** Preserve search, category, expanded items and scroll position on return. Keep entry sharing beside the plus. Use an ivory Try this first card in light mode with a movement-colored border, top accent, standard symbol and bold suggestion. Use the corresponding dark surface in dark mode. This is the one special application card. Feature at most two additional tools. Link relevant names in answers and offer preselected coaching only where appropriate.
- **Scripture Sets.** Keep the collapsible category control in place while searching. Show title and description for a set match, or the matching passage line for a verse match. Keep the passage itself clickable, the small share control, the existing reading width and concise introduction. Leave a block gap after the instruction to select a Scripture reference.
  - Use medium category headings such as Exploring Jesus and small set titles such as Discipleship. Match the visible plus and share circles to the set title size, 19–28 px, with a 44 px or larger interaction area. Keep the closed plus outlined and the open cross filled. Preserve contrasting ink while hovering in either theme.
  - When opening a set with a longer introduction, hide the short description. Restore it on collapse unless a passage match is displayed. Keep the description when it is the only introduction.
  - Use the same passage list from Scripture Sets wherever a set appears, including DBS, other meeting guides, Time With God and individual tools. Share one source per localized set and one layout for equivalent rows, including spacing, type, separators, numbering, wrapping and reference alignment. Retain specialized table columns where needed. Keep the outer rounded outline. Search controls, sharing and introductions belong to their host page.
  - Show each embedded set title once above its passages. For a simple set, give that title a Križišče triangle. For a set with internal headings, use a plain title above them and reserve the 11 px first-line triangles for the subheadings. Use card title size for subheadings. Leave the library’s disclosure titles unchanged.
  - Center topic and reference together side by side. Stack the reference directly below its topic and align left on phones. Preserve the appropriate reference action in each context and comfortable tap areas without adding extra line spacing to a single instance.
- **Hymnal.** Preserve paired songs, search and mobile usability. Leave new features for another project.

### 6. Training

ITGM and MyFriends can use distinctive headlines, imagery and program layouts. Share the ITGM-style details panel, warm primary button, contact patterns and clear separation between open registration and interest in a future course. Keep existing form destinations and states. Never infer a live date or change registration status as part of a design pass.

**MyFriends only.** Keep the headline and introduction, details alongside on desktop, then the intro-session explanation and both buttons. Directly below the opening row, keep the full existing question and paragraph from the blue box across the shared width. Use an upright Newsreader question, standard body text and a quiet divider. The details panel now occupies the blue box. Keep both languages verbatim. The 12-week course includes lifestyle groups within the two-hour weekly slot. Practice happens between meetings. The workbook is €20. Show the scheduling explanation, between-meeting practice and workbook cost once in Details. Keep the four learning steps and the unique sentence about continuing with the Lifestyle Group in the lower section.

**MyFriends interest form.** The opening invitation to ask about the next group should reveal the existing form in one action. Direct entry through `#udelezba` does the same. Keep the individual coaching explanation immediately above the form and visible on arrival. Repeating the opening action should reveal the same form without hiding it, duplicating it or clearing entered information. Keep the local open and close controls, form fallback, and separate Intro Session email route.

**MyFriends practice buttons.** Use the smaller card title treatment for all three exercise labels, including “Pray for someone and show you care”. Keep the first-line triangle, the separate rotating plus and the raised card surface. Allow several exercises to remain open. Reveal their content in print.

**ITGM.** Use the teaching marker size for daily reflection questions. Keep registration guidance in ordinary body type with a readable heading on the raised surface. Reduce the number of grid columns before long words such as “communities” split. Preserve the nine-week details, preparation and weekly commitment, session language, workbook choices and current registration or interest path. Keep coaching and self-guided options available where already offered.

## Resources homepage

Keep its existing layout and interactive finder. The Resources/Search row starts 12 px below the phone header. Leave 10 px from the row to the panel. Keep the artwork above the finder and its 30 px Newsreader title. It is the entrance to these families. Keep the shared search, jump link, pathway navigation, Start here recommendations, complete expand/collapse behavior, training invitations and contact preselection. Preserve its special headline and diagram treatment. Use the panel color for the introductory finder so it stands out from the page in dark mode. Leave 16 px above search results, a block gap below the pathway cards and section spacing around training.

**One small step.** Keep this link immediately after the five quiz statements. Match their typography and color, leave a block gap above it and omit the triangle and underline. On hover, change only the text color. Keep the keyboard focus indicator. Link directly to the getting-started challenge. Underline Browse all resources and keep its smaller type.

**Decorative corner exception.** Take your next step and Become a disciple-maker use large cropped Križišče corner triangles, following the public homepage treatment. Use the theme’s Sow and Grow colors on raised cards. Keep the shapes clear of wrapped headings. Reserve these decorative corners for this pair of invitation cards. The public site homepage is outside this rulebook.


## Review before extending a template

- Start at 390 px. Run the [build, browser checks and baseline comparison](CREATING-RESOURCES.md#build-and-review) from the repository root. Check 320, 375 and 430 px, then the transition to tablet. Compare the same content, state, fonts, language, theme and height.
- Check tap edges, keyboard focus, 200% text, safe areas and the last action. Try search, Back, Forward and language switching with a section open. Confirm meeting responses remain private. Test browser bars and keyboard dismissal in portrait and landscape on iOS Safari and Android Chrome. Record simulated and real-device results separately.
- Require matching screenshots and layout at 768, 1024, 1280, 1440 and 1920 px, check breakpoint neighbors and verify print separately. Investigate every difference before review.

- On both Resources homepages, try Expand all with every group closed and with some already open. After Collapse all, confirm the button remains visible. Check all five Fivefold headings for contrast and spacing.
- Compare POUK across the library, Challenges and Next Steps. On MyFriends check that Details appears once and the opening interest link reveals one form without a second click.
- At 700, 1280 and 1920 px, confirm that the MyFriends overview cards form one stack on all three pages in both languages. Check the divider after the introduction on Gatherings and Rest and Renewal, both internal dividers on Multiplying Microchurches and Transformational Prayer, and the supporting list heading on Priestly Prayer.
- Check both Next Steps actions at 320 and 390 px. Test the contact form and the link to the current language’s tool library. Check that Vision ends with one application panel.
- Compare Root and Abide MyFriends with sections open and closed. Check for a thin line above the list control only where the backgrounds match. There should be no Križišče mark above it. Check What Is a Microchurch, Microchurch Practices and Who We Are for extra or missing separators.
- Check the footer control against Download PDF. Compare Fivefold’s questions with Vision’s step titles. Check the gaps around Scripture in Love and the bold list numbers in Share and baptism.
- Open multiple facilitator notes and one nested guide. Add and remove response entries, check the Share close button and compare Life Principles and Genesis to Jesus against Scripture Sets at matching widths. Test the Covenant jump links and the Microchurch Practices overview and instruction links.
- Follow a section link by touch, mouse and keyboard. Try a direct link and Back. Check the heading color, the open control and the next Tab stop.
- Compare English and Slovene at phone and desktop widths in light and dark. Check long labels at 320 px and enlarged text. Match open sections and theme settings across comparisons.
- Check **Pray** on Oikos, the numbered cards and headings on Sow, and a wrapped MyFriends exercise. Confirm the number baseline, first-line bullet alignment and divider colors.
- In DBS, check the notes in Full guide and Record responses in Facilitate. Follow a link from another page, then use Tab. Check the footer preference across a language switch and after returning to System.
- Check print layout and reduced motion. Keep source wording, translations, form destinations and registration states intact. Record unresolved wording separately for editorial review.
