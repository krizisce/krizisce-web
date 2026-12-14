# Križišče Resources | Design rulebook

**14 December 2026 · Live standard · English and Slovene**

For the Resources homepages, resources and training pages. The public Križišče homepage and Jordan’s alternate design remain separate. This guide describes the intended result. Use the existing website for details it leaves open. If an earlier comparison differs, follow this rulebook.

Stages 1 and 2 are live across all six families. The repository copy at `content/Krizisce-Design-Rulebook.md` is the authoritative standard for future changes. Keep this file current when an exception becomes a shared rule. Use Oikos Map, Discovery Bible Study (DBS), Sow MyFriends, Covenant of Partnership, Challenges and MyFriends training as bilingual examples. Registration, publication and editorial decisions remain separate.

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
| Large | 30 px | 48 px | Major teaching sections such as Our Roles in Disciple-Making, Practice Together with MyFriends and The Prayer Wheel |
| Medium | 26 px | 40 px | Next Steps and equivalent sections, including Your First Step, Keep Going and This Week |
| Small | 22 px | 28 px | Process steps, MyFriends overview practice headings, leadership roles, meeting stages and comparable subheadings |
| Card title | 17 px | 20 px | Poppins Bold (700) for toolcard titles and the three MyFriends training exercise buttons |
| Body | 16 px | 16 px | Schibsted Grotesk, regular, line height around 1.55 |
| Scripture and prayer | 18 px | 18 px | Newsreader, regular upright, line height around 1.5 |
| Meeting question | 18 px | 18 px | Schibsted Grotesk, medium weight |
| Facilitator note | 16 px | 16 px | Same regular weight and spacing as the introductory facilitator explanation |
| Challenge statement | 20 px | 20 px | Newsreader, regular upright |
| Compact control | 14 px | 14 px | Short action labels and supporting information |

Use Poppins for standard headings and Newsreader for the existing resource titles. Scale headings smoothly between the endpoints. Use the card title size only for compact component labels. Use the three heading sizes for section headings. Keep long titles readable in Slovene and let them wrap.

**Align the whole page.** Use one centered wrapper, currently 1240 px maximum, with 16 px phone gutters, safe-area protection and up to 32 px desktop gutters. Related headings, introductions, paragraphs, steps and answers share the available width. Remove stray two-thirds widths and paragraph caps. A split introduction with a diagram, a Scripture Sets reading layout and a card grid have a reason to use columns. If reading width changes later, change the shared wrapper.

| Space | Phone → desktop |
|---|---|
| Related lines and list items | 6 px for teaching lists and step lines, 4–8 px elsewhere |
| Paragraphs and adjacent cards | 12–16 px |
| Card padding | 16–24 px |
| Related blocks | 20–32 px |
| Major section breathing room | 40–72 px |

Use one owner for each gap to avoid double spacing. Match the gap between the top action row and the introduction on Oikos and Sow. Use the shared introduction gap once, about 16 px on phones and up to 38 px on desktop. Keep the gap between adjacent controls separate from the space around the row. Use existing branded dividers at meaningful breaks. Avoid extra borders between ordinary rows. Keep 16 px between application copy and a following action. Give branded dividers space for the full animation, including above and below navigation controls. Use one visual separator at a major section boundary.

**Section boundaries.** A change in the full-width background is the separator. When the background changes, omit the Križišče divider and any extra rule at that boundary. Where two major sections need separation on the same background, use one Križišče divider. Apply this to Next Steps, training invitations and the end of a practice list. Keep ordinary paragraphs and rows together without added dividers. Compare the backgrounds of the two visible sections, ignoring inset boxes, empty wrappers and hidden content. On What Is a Microchurch, the page behind Your First Step changes color at Next Steps, so omit the divider. On Who We Are, the final section and Next Steps share a background, so keep it.

### Numbers and Križišče bullets

| Context | Treatment |
|---|---|
| Primary tool step or numbered MyFriends overview heading | Use a separate orange numeral without a period. Follow the Oikos step **1 Pray**. Set it in Poppins ExtraBold (800) at 120% of the small heading size, with line height 1 and a 12 px gap. Align the number and the first line of the title on the same baseline. |
| Numbered practice toolcard | Keep the movement symbol. Use the normal title size, weight and text color for the entire label, including the number and period, as in **1. Share**. |
| Short sequence within the text | Use ordinary ordered-list numbering. |
| Križišče bullet | Center the triangle vertically on the first line of its own label. When the label wraps, keep the triangle beside the first line and align continuation lines with the text. |

Keep a step number next to its heading at every width. On phones let the supporting text below span the full card width. Use the Grow accent for large numbers in each theme. Keep each number available once to screen readers, through list semantics or the heading text.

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

**Theme control.** Follow the device until the visitor chooses a preference. Use a single small control at the bottom right on the same line as the Križišče logo. Center the selected text in an outlined pill with no visible arrow. Use a 14 px label, at least 44 px of height and an accessible name. Offer System, Light and Dark in English and Sistemska, Svetla and Temna in Slovene. Include it in both Facilitate and Full guide. Selecting System clears the saved override and follows device changes immediately. Keep the preference across participating pages and language switches. Fall back gracefully if storage is unavailable. Keep the top of the page clear. Use light, legible print styling. The public homepage stays light.

**Embedded forms.** Check actual labels, entered text, fields and controls on both page and panel backgrounds. Transparent contact, registration and interest forms need light text in dark mode. Apply the theme to the existing embed without reloading it or changing its destination, preselection, or entered values. Check the form again after switching back to light mode.

### Shared components

| Component | Rule |
|---|---|
| Resource header | Preserve the linked breadcrumb, title, compact actions and current page-specific extras. The movement or category label links directly to the relevant part of the tool library. |
| Page actions | Show Download PDF when a prepared file exists in that language, otherwise Print. Keep Share last in both reading and visual order, at the right of the action row. On DBS use Download PDF, Download bookmark PDF, then Share this page. On narrow screens shorten these to PDF, Bookmark and Share with localized equivalents and full accessible names. Use a compact 36 px visual height with a comfortable hit area. Shorten labels or use accessible icons before wrapping. Omit the language, page-count and file-size line. |
| Buttons and links | Navy primary, outlined secondary, inline text for ordinary navigation. Use a subtle tint on the hovered control. Keep training actions bold in both themes. Let longer translated labels wrap centrally without clipping. No arrows or decorative direction triangles on action links. Preserve purposeful pathway artwork, brand marks and the existing share icon. |
| Expandable content | Retain the small rotating plus/cross, outlined when closed and filled when open. Provide a generous hit area, visible focus and reduced-motion behavior. Tint only the control on hover. Allow several open at once. Make the accessible name and expanded state accurate. |
| Deep links | Use persistent content IDs. Open the required parent sections before scrolling. Allow for the fixed header. Preserve old targets, sharing, language switching and browser history. Keep the destination available to assistive technology. Opening a link, including from another page, must leave the target heading or disclosure free of a highlight box. |
| Keyboard navigation | Keep focus clearly visible when tabbing. Use a 3 px blue outline with a 3 px offset and sufficient contrast. Avoid orange focus boxes. Preserve normal focus when scripting is unavailable. |
| Linked headings | Keep the heading in its usual text color after a jump, including when a link opens a section or moves focus to it. Keep the target, scroll position and keyboard focus intact. Use the focus outline for keyboard navigation. Limit disclosure hover tint to the plus/cross on devices with hover. The open control stays filled. |
| Standard lists | Disc, then circle, then square. Use numbers for a sequence, the process style for primary steps and simple numbering for short sequences. |
| Križišče triangles | Follow the first-line alignment rule above. Use for a deliberate set of teaching points, reflective prompts or principles, including Tips for Groups, multiplication prompts and the first teaching list in Share. Use ordinary bullets for Kinds of Everyday Experiences. |
| Scripture, prayer and speech | Keep the distinctive quotation treatment. Scripture has its reference below. Prayer has its title above. Preserve recognizable spoken examples without inventing a reference or turning every quotation into Scripture. |
| Toolcards | One title, description and symbol per resource per language. Use the same card wherever it appears. All ordinary cards, including Slovene POUK in Challenges, take their localized title and description from `content/tools.json`. Edit the catalogue once for future wording changes. Context may change the link destination or add a Start here label. A named subtool can have its own canonical description and anchor. |
| Application | Use the shared rounded, borderless panel with ordinary body text and 16–24 px padding. Use the alternating surface on the page and the page surface inside an alternating practice band. A practice can use a smaller inset version. Preserve meaningful local headings and existing copy. Keep preparatory instructions in the normal page flow. Reserve the closing application panel for the action itself. Avoid two consecutive application panels. Never invent an application to fill a slot. |
| Next Steps | Keep the standard three distinct related resources, excluding the current one. Keep the normal navy contact button and existing contact behavior. Where no first-step box belongs, omit it. |
| Next Steps buttons | Keep Connect with us on the left and the resource library link on the right. On phones use **View more** and **Poglej več**. Keep the full desktop labels **View more resources** and **Poglej več virov** as the accessible names at all widths. Keep both actions on one row at 320 px and up at default text size, with at least 44 px tap targets. Adjust the gap and horizontal padding first. Allow wrapping for enlarged text. |

**Expand all and Collapse all.** When a list offers a control for the whole list, put it at the bottom, after the last item. Use a compact right-aligned outlined button. On banded practice pages keep both states on the main page background, ivory in light mode and navy in dark mode. When the last practice has the alternate background, go straight to the button on the page background. When it ends on the page background, as on Root MyFriends, insert one Križišče divider above the button. Never give the button its own contrasting strip. Opening all starts at the first practice. On the Resources homepage, bring the first newly opened section into view below the sticky header, including the pathway overview when applicable. After collapsing, keep the full button visible below the header. Preserve keyboard access, respect reduced motion and leave the browser history alone. Show **Expand all** when any are closed and **Collapse all** when all are open. Update the label after individual changes and deep links. Use **Razširi vse** and **Strni vse** in Slovene. Keep the button clear of animated dividers.

## Six page families

### 1. General tool

Use the standard header, introduction, ordered content blocks, optional application and common closing. Preserve illustrations, exercises, maps and other useful variations. Prefer a relevant phrase in the introduction for an in-page link. When a step needs help, allow a single unobtrusive link at its lower right. Examples include Time With God step 2 to passages and Oikos step 5 to the example. Inline MAWL references can land on the process while ordinary cards open the full page.

**Vision.** Present **Put Your Vision into Words** / **Ubesedite svojo vizijo** as a normal heading and paragraph, including the sentence starter. Keep **Your First Step** / **Vaš prvi korak** as the only closing application panel, with both paragraphs intact.

### 2. Meeting guide

DBS, Family Table, Mentor Coaching, Peer Coaching and City Church share a meeting structure. Keep each guide’s supported features, stage order and labels. Homepage cards open Facilitate. Next Steps and Challenges open Full guide. Keep the meeting view simple. Open notes using the small control beside the question. Use the same 16 px styling for the introductory explanation, individual notes and nested note text. Keep the actual questions at 18 px.

Place facilitator guidance directly under its question with an 8 px gap. Use the softer text color and keep the text flush with the question. Remove legacy panel fills, stripes, borders and extra inner padding from individual notes, nested guidance and the introductory explanation. Reserve room beside the question for the toggle. Keep editable responses visually distinct.

Where recording is supported, use the primary **Record responses** control in Facilitate with the light and dark pairings in the color table. Use the same standalone circular plus/cross and 44 px hit area as the first-meeting help. Place the explanation directly below the control row, above any open response fields. Keep the explanation and response fields independently expandable. Use the blue hover color for the active theme. Reserve warm orange for training actions.

Keep ground rules at the bottom with a quiet link where applicable. Link existing tool names in notes sparingly. Preserve City Church’s particular structure. Keep first-meeting options, passage selection and responses only where supported. Recaps can include passage and responses with the intended sharing person. Retain temporary recovery and clearing. A public meeting link may carry a passage, never private responses. Avoid a global last-passage setting or a next-facilitator field.

### 3. Interactive overview

Disciple-Making Pathway, Leadership Pathway and the three MyFriends practice pages share an introduction, linked graphic and ordered sections. Keep a consistent order within each variant. Keep short sections visible when the page already reads well that way. For expandable practices, show the short summary when closed and the full content when open. On MyFriends pages place the shared bulk control between the last practice and This week.

Each local practice on the MyFriends diagram has its own link that opens the matching section. Preserve the original arrows between practices on all three rings. Each other movement has one continuous clickable area that spans the arrows and the spaces between practices. Use one keyboard stop and one continuous hover and focus outline following the visible band. Use its page title as the accessible name and land at the top of that page. Keep training invitations separate from Next Steps.

**MyFriends sequence.** Match each practice card to its section by stable ID. Use the same practice number in both places and in both languages. Keep numbers out of the anchor IDs. Preserve the sequence across pages.

| Overview | Cards | Section headings |
|---|---|---|
| Abide | Unnumbered. Keep the normal symbol-to-title gap. | Unnumbered. Reserve layout space in the section headings only to align titles with Sow and Root. |
| Sow | 1. Share, 2. Experience, 3. Connect, 4. Release | Large orange numbers 1–4 beside small headings |
| Root | 5. Gather, 6. Discover, 7. Celebrate, 8. Commit | Continue with large orange numbers 5–8 |

Use the localized action names. Render each number once, including when source text already contains the prefix. Keep the linked graphic and unrelated resource cards free of added numbering.

### 4. Reference guide

Use the same heading and spacing rules for 2–2–2 Rhythm, Microchurch Practices, Covenant of Partnership and Who We Are. Keep the Covenant fully visible. Preserve the map and short open sections. On Microchurch Practices put the shared bulk control after the last practice. Apply the section boundary rule again where the control area meets Next Steps. Leave space for the animated divider below the navigation links as well. For long practice sections use independent disclosures with stable links, including the four subdivisions at the end. A baptism overview link opens the practice. A how-to link opens the relevant instructions directly. Use inline links or a concise route to related tools where useful.

### 5. Searchable library

Challenges, Scripture Sets and Hymnal share search, clear, result feedback and accessible no-results states. Preserve each library’s matching and presentation.

- **Challenges.** Preserve search, category, expanded items and scroll position on return. Keep entry sharing beside the plus. Use an ivory Try this first card in light mode with a movement-colored border, top accent, standard symbol and bold suggestion. Use the corresponding dark surface in dark mode. This is the one special application card. Feature at most two additional tools. Link relevant names in answers and offer preselected coaching only where appropriate.
- **Scripture Sets.** Keep the collapsible category control in place while searching. Show title and description for a set match, or the matching passage line for a verse match. Keep the passage itself clickable, the small share control, the existing reading width and concise introduction. Leave a block gap after the instruction to select a Scripture reference.
  - Use medium category headings such as Exploring Jesus and small set titles such as Discipleship. Match the visible plus and share circles to the set title size, 22–28 px, with a 44 px or larger interaction area. Keep the closed plus outlined and the open cross filled. Preserve contrasting ink while hovering in either theme.
  - When opening a set with a longer introduction, hide the short description. Restore it on collapse unless a passage match is displayed. Keep the description when it is the only introduction.
  - In every passage list, including Time With God, use the card title size for internal subheadings with an 11 px first-line triangle. Vertically center the topic and reference together in each side-by-side row, including numbered rows in the DBS guide. When stacked on phones, left-align the reference directly under its topic. Use the same quiet separator between rows in lists and tables. Outline the full rounded container on all four sides.
- **Hymnal.** Preserve paired songs, search and mobile usability. Leave new features for another project.

### 6. Training

ITGM and MyFriends can use distinctive headlines, imagery and program layouts. Share the ITGM-style details panel, warm primary button, contact patterns and clear separation between open registration and interest in a future course. Keep existing form destinations and states. Never infer a live date or change registration status as part of a design pass.

**MyFriends only.** Keep the headline and introduction, details alongside on desktop, then the intro-session explanation and both buttons. Directly below the opening row, keep the full existing question and paragraph from the blue box across the shared width. Use an upright Newsreader question, standard body text and a quiet divider. The details panel now occupies the blue box. Keep both languages verbatim. The 12-week course includes lifestyle groups within the two-hour weekly slot. Practice happens between meetings. The workbook is €20. Show the scheduling explanation, between-meeting practice and workbook cost once in Details. Keep the four learning steps and the unique sentence about continuing with the Lifestyle Group in the lower section.

**MyFriends interest form.** The opening invitation to ask about the next group should reveal the existing form in one action. Direct entry through `#udelezba` does the same. Keep the individual coaching explanation immediately above the form and visible on arrival. Repeating the opening action should reveal the same form without hiding it, duplicating it or clearing entered information. Keep the local open and close controls, form fallback, and separate Intro Session email route.

**MyFriends practice buttons.** Use the smaller card title treatment for all three exercise labels, including “Pray for someone and show you care”. Keep the first-line triangle, the separate rotating plus and the raised card surface. Allow several exercises to remain open. Reveal their content in print.

**ITGM.** Use the teaching marker size for daily reflection questions. Keep registration guidance in ordinary body type with a readable heading on the raised surface. Reduce the number of grid columns before long words such as “communities” split. Preserve the nine-week details, preparation and weekly commitment, session language, workbook choices and current registration or interest path. Keep coaching and self-guided options available where already offered.

## Resources homepage

Keep its existing layout and interactive finder. It is the entrance to these families. Keep the shared search, jump link, pathway navigation, Start here recommendations, complete expand/collapse behavior, training invitations and contact preselection. Preserve its special headline and diagram treatment. Use the panel color for the introductory finder so it stands out from the page in dark mode. Leave 16 px above search results, a block gap below the pathway cards and section spacing around training.

**Decorative corner exception.** Take your next step and Become a disciple-maker use large cropped Križišče corner triangles, following the public homepage treatment. Use the theme’s Sow and Grow colors on raised cards. Keep the shapes clear of wrapped headings. Reserve these decorative corners for this pair of invitation cards. The public site homepage is outside this rulebook.


## Review before extending a template

- On both Resources homepages, try Expand all with every group closed and with some already open. After Collapse all, confirm the button remains visible. Check all five Fivefold headings for contrast and spacing.
- Compare POUK across the library, Challenges and Next Steps. On MyFriends check that Details appears once and the opening interest link reveals one form without a second click.
- Check both Next Steps actions at 320 and 390 px. Test the contact form and the link to the current language’s tool library. Check that Vision ends with one application panel.
- Compare Root and Abide MyFriends with sections open and closed. Check the divider above the list control only where the backgrounds match. Check What Is a Microchurch, Microchurch Practices and Who We Are for extra or missing separators.
- Follow a section link by touch, mouse and keyboard. Try a direct link and Back. Check the heading color, the open control and the next Tab stop.
- Compare English and Slovene at phone and desktop widths in light and dark. Check long labels at 320 px and enlarged text. Match open sections and theme settings across comparisons.
- Check **Pray** on Oikos, the numbered cards and headings on Sow, and a wrapped MyFriends exercise. Confirm the number baseline, first-line bullet alignment and divider colors.
- In DBS, check the notes in Full guide and Record responses in Facilitate. Follow a link from another page, then use Tab. Check the footer preference across a language switch and after returning to System.
- Check print layout and reduced motion. Keep source wording, translations, form destinations and registration states intact. Record unresolved wording separately for editorial review.
