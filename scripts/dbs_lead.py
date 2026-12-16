"""Markup for meeting tools. Both modes use the same rendered stages."""
import json
from html import escape as esc
from resource_cards import DISCLOSURE_ICON

STAGE_ICONS = tuple(f"/assets/dbs-stages.svg#{stage}" for stage in ("looking-back", "looking-up", "looking-forward"))

UI = {
    "en": dict(facilitate="Facilitate a DBS", guide="Full guide", first="First meeting",
               first_help="Hides questions about commitments and sharing from your previous meeting.",
               mentor_help="Hides the question about the previous meeting’s “I will” step.",
               suggestion="Suggested for your first meeting",
               coaching="Looking for someone to coach you?", ask="Ask us about coaching",
               choose="Choose a passage", search="Search by topic or Scripture reference",
               other="Other sets", other_search="Search by set, topic, or Scripture reference",
               sources="Passage list", scope="Scripture set", all_other="All other sets",
               empty="No matching passages.", custom="Enter a reference", example="e.g. John 3:16–21",
               use="Use passage", clear="Remove selection", bookmark="Download bookmark PDF"),
    "sl": dict(facilitate="Moderirajte srečanje", guide="Celoten vodnik", first="Prvo srečanje",
               first_help="Skrije vprašanja o korakih in deljenju z zadnjega srečanja.",
               mentor_help="Skrije vprašanje o koraku »Jaz bom …« z zadnjega srečanja.",
               suggestion="Predlog za prvo srečanje",
               coaching="Iščete nekoga, ki bi vas spremljal pri coachingu?", ask="Pozanimajte se o coachingu",
               choose="Izberite odlomek", search="Iščite po temi ali svetopisemskem sklicu",
               other="Drugi sklopi", other_search="Iščite po sklopu, temi ali svetopisemskem sklicu",
               sources="Seznam odlomkov", scope="Svetopisemski sklop", all_other="Vsi drugi sklopi",
               empty="Ni zadetkov.", custom="Vpišite svetopisemski sklic", example="npr. Janez 3,16–21",
               use="Uporabite odlomek", clear="Odstranite izbiro", bookmark="Prenesite PDF zaznamka"),
}


RECAP = {
    "en": dict(title="Group recap", action="Record responses", info="About recording responses",
               explanation="Record the group’s responses here so you can share them, follow up, and celebrate steps of faith together.", name="Name", step="I will…", person="Who I’ll share with",
               meeting="Next meeting", help="Record only what people want to share. Responses are stored temporarily on this device in this tab.",
               clear="Clear recap", confirm="Clear all responses, the selected passage and the next meeting in this tab?",
               unavailable="Temporary storage is unavailable. Copy your recap before leaving this page.",
               add="Add a person", remove="Remove entry", copy="Copy recap", share="Share recap",
               copied="Recap copied.", fallback="Select and copy the recap below."),
    "sl": dict(title="Povzetek srečanja", action="Zapišite odgovore", info="O zapisovanju odgovorov",
               explanation="Tu lahko zapišete odgovore skupine, da jih boste lažje delili, se k njim vrnili in se skupaj veselili korakov vere.", name="Ime", step="Jaz bom …", person="S kom bom delil/-a",
               meeting="Naslednje srečanje", help="Zapišite le tisto, kar želijo udeleženci deliti s skupino. Odgovori so začasno shranjeni v tem zavihku na tej napravi.",
               clear="Počistite povzetek", confirm="Želite izbrisati vse odgovore, izbrani odlomek in podatke o naslednjem srečanju v tem zavihku?",
               unavailable="Začasno shranjevanje ni na voljo. Pred odhodom kopirajte povzetek.",
               add="Dodajte osebo", remove="Odstranite vnos", copy="Kopirajte povzetek", share="Delite povzetek",
               copied="Povzetek je kopiran.", fallback="Označi in kopiraj spodnji povzetek."),
}


def render_recap(lang):
    u = RECAP[lang]
    return ('<div class="dbs-response-tools" hidden>'
            f'<div class="dbs-recap" data-title="{u["title"]}" data-copied="{u["copied"]}" data-fallback="{u["fallback"]}">'
            f'<button type="button" class="dbs-record" aria-expanded="false" aria-controls="dbs-record-body">{u["action"]}</button>'
            f'<button type="button" class="dbs-recap-info dbs-toggle" aria-label="{u["info"]}" '
            f'aria-expanded="false" aria-controls="dbs-record-help">{DISCLOSURE_ICON}</button>'
            f'<p id="dbs-record-help" hidden>{u["explanation"]}</p>'
            f'<div id="dbs-record-body" class="dbs-recap-body" hidden spellcheck="false"><p>{u["help"]}</p><p class="dbs-storage-error" hidden>{u["unavailable"]}</p>'
            '<div class="dbs-entries"></div>'
            '<template><fieldset class="dbs-entry">'
            f'<label>{u["name"]}<input type="text" name="name" autocomplete="off"></label>'
            f'<label>{u["step"]}<textarea name="step" rows="2" autocomplete="off"></textarea></label>'
            f'<label>{u["person"]}<input type="text" name="person" autocomplete="off"></label>'
            f'<button type="button" class="dbs-remove">{u["remove"]}</button></fieldset></template>'
            f'<button type="button" class="dbs-add">{u["add"]}</button>'
            f'<label>{u["meeting"]}<input type="text" name="meeting" autocomplete="off"></label>'
            f'<div class="dbs-recap-actions"><button type="button" class="btn dbs-copy" disabled>{u["copy"]}</button>'
            f'<button type="button" class="btn dbs-share" hidden disabled>{u["share"]}</button>'
            f'<button type="button" class="dbs-reset" data-confirm="{u["confirm"]}">{u["clear"]}</button></div>'
            f'<p role="status"></p><textarea class="dbs-copy-text" aria-label="{u["title"]}" rows="5" readonly hidden>'
            '</textarea></div></div></div>')


def render_modes(lang, facilitate=None, *, first_meeting=True, mentor=False):
    u = UI[lang]
    label = esc(facilitate or u["facilitate"])
    first = ""
    if first_meeting:
        help_text = u["mentor_help" if mentor else "first_help"]
        first = (f'<div class="dbs-first-control"><label class="dbs-first"><input type="checkbox" autocomplete="off">{u["first"]}</label>'
                 f'<button type="button" class="dbs-first-info dbs-toggle" aria-label="{u["first"]}" '
                 f'aria-expanded="false" aria-controls="dbs-first-help">{DISCLOSURE_ICON}</button></div>'
                 f'<p id="dbs-first-help" hidden>{help_text}</p>')
    return (f'<div class="dbs-controls" hidden>'
            f'<div class="dbs-modes"><button type="button" data-mode="facilitate" aria-pressed="false">{label}</button>'
            f'<button type="button" data-mode="guide" aria-pressed="true">{u["guide"]}</button></div>'
            f'{first}</div>')


def render(b, key, lang, rich, render_list, group_cards, process_open, *,
           intro, note_extras, guide_divider, stage_icons=None, coaching=False, extra_guide="", scripture_set=None, other_sets=()):
    u = UI[lang]
    stages = b["stages"]
    stage_icons = stage_icons or STAGE_ICONS
    passages = b.get("passages") or scripture_set
    subtitle = b.get("guide_subtitle")
    intro_class = "dbs-guide dbs-intro" if subtitle else "dbs-guide dbs-intro intro"
    heading = f'<h2 data-key="{key}-subtitle">{esc(subtitle)}</h2>' if subtitle else ""
    if coaching:
        invitation = u["coaching"] + " "
        if copy := b.get("coaching_invitation"):
            invitation = f'<h2 data-key="{key}-coaching-heading">{esc(copy["heading"])}</h2>'
            invitation += "".join(f'<p data-key="{key}-coaching-{i}">{rich(text)}</p>'
                                  for i, text in enumerate(copy["paragraphs"], 1))
        intro += (f'<aside class="dbs-coaching">{invitation}'
                  f'<a href="#tool-contact" data-coaching>{u["ask"]}</a></aside>')
    reminder = f'<p class="dbs-reminder">{rich(b["reminder"])}</p>' if b.get("reminder") else ""
    out = [f'<section class="{intro_class}"><div class="wrap">{heading}{intro}</div></section>',
           process_open,
           '<div class="wrap dbs-notes-intro"><details>'
           f'<summary class="dbs-toggle">{esc(b["notes_title"])}{DISCLOSURE_ICON}</summary>'
           f'<p data-key="{key}-notes-intro">{rich(b["notes_intro"])}</p></details>{reminder}</div>']
    for i, stage in enumerate(stages, 1):
        stage_id = f"{key}-stage-{i}"
        notes = {}
        for j, note in enumerate(stage.get("notes", []), 1):
            index = note.get("anchor_prompt")
            if index is None:
                index = stage["prompts"].index(note["prompt"]) + 1
            notes[index] = (j, note)
        prompts = []
        for j, prompt in enumerate(stage["prompts"], 1):
            returning = ' data-returning' if j in stage.get("returning_prompts", []) else ''
            details = ''
            if j in notes:
                number, note = notes[j]
                anchor = f' id="{esc(note["id"])}"' if note.get("id") else ""
                note_key = f"{stage_id}-note-{number}"
                note_body = f'<p data-key="{note_key}">{rich(note["text"])}</p>'
                if extras := note_extras(note, note_key):
                    note_body = f'<div class="dbs-note-body">{note_body}{extras}</div>'
                details = (f'<details class="dbs-note"{anchor}>'
                           f'<summary class="dbs-toggle" aria-label="{esc(b["notes_title"])}: {esc(prompt)}">'
                           f'{DISCLOSURE_ICON}</summary>{note_body}</details>')
            question = f'<p data-key="{stage_id}-prompt-{j}">{rich(prompt)}</p>'
            if passages and i == 2 and j == 1:
                picker = render_passage_picker(b, key, lang, scripture_set, other_sets)
                prompts.append(f'<li class="dbs-prompt-with-picker"><div class="dbs-passage-prompt">{question}'
                               '<strong class="dbs-reference" aria-live="polite"></strong></div>'
                               '<div class="dbs-picker-actions">'
                               f'<button type="button" class="dbs-choose" aria-controls="{key}-picker" aria-expanded="false" hidden>'
                               f'{u["choose"]}</button>'
                               f'<button type="button" class="tlink dbs-clear" hidden>{u["clear"]}</button>'
                               f'</div>{details}{picker}</li>')
            else:
                divider = ' class="dbs-prompt-divider"' if j == stage.get("divider_before_prompt") else ""
                if divider and stage.get("transition"):
                    prompts.append(f'</ol><p class="dbs-context" data-key="{stage_id}-transition">'
                                   f'{rich(stage["transition"])}</p><ol class="dbs-prompts" start="{j}">')
                prompts.append(f'<li{divider}{returning}>{question}{details}</li>')
        lead = f'<p class="dbs-context" data-key="{stage_id}-lead">{rich(stage["lead"])}</p>' if stage.get("lead") else ""
        recap = render_recap(lang) if i == len(stages) and b.get("record_responses", True) else ""
        out.append(f'<section class="dbs-stage" id="{stage_id}" aria-labelledby="{stage_id}-title">'
                   f'<div class="wrap"><div class="dbs-card"><h2 id="{stage_id}-title" '
                   f'data-key="{stage_id}-title"><svg class="dbs-stage-icon" viewBox="0 0 36 36" '
                   f'width="36" height="36" aria-hidden="true">'
                   f'<use href="{esc(stage_icons[i - 1])}"/></svg>{esc(stage["title"])}</h2>'
                   f'{lead}<ol class="dbs-prompts">{"".join(prompts)}</ol></div>{recap}</div></section>')

    if b.get("tips"):
        tips = "".join(f'<li data-key="{key}-tips-{i}">{rich(tip)}</li>' for i, tip in enumerate(b["tips"], 1))
        out.append(f'<div class="wrap dbs-conversation"><h3 data-key="{key}-tips-h">{esc(b["tips_title"])}</h3>'
                   f'<ul>{tips}</ul></div>')
    out.extend(('</div>', '<div class="dbs-guide">'))
    if b.get("group_tips"):
        out.append(render_list(dict(heading_html=esc(b["group_tips_title"]), items=b["group_tips"], arrows=True),
                               f"{key}-group-tips"))
    out.append(extra_guide)
    if passages:
        out.append(render_scripture_guide(b, key, rich, group_cards, guide_divider, scripture_set))
    else:
        out.append('</div>')
    out.append('<script src="/assets/vendor/qrcode-2.0.4.js" defer></script>')
    if passages:
        out.append('<script src="/viri/bible-reference.js" defer></script>')
    out.append('<script src="/viri/dbs-lead.js" defer></script>')
    return "".join(out)


def render_scripture_guide(b, key, rich, group_cards, guide_divider, scripture_set):
    divider = ('<div class="wrap"><div class="kz-break dbs-guide-divider" aria-hidden="true"></div></div>'
               if guide_divider else "")
    if scripture_set:
        title = scripture_set["heading_html"]
        collections = f'<h3 class="dbs-set-title">{title}</h3>' + group_cards(scripture_set, f"{key}-sets")
    else:
        collections = group_cards(dict(groups=b["passages"]), f"{key}-sets")
    related = b["related"]
    return (f'{divider}<section class="dbs-library" id="{key}-passages"><div class="wrap">'
            f'<div class="head"><h2>{esc(b["passages_title"])}</h2><p>{rich(b["passages_intro"])}</p></div>'
            f'{collections}<p class="dbs-resources"><a href="{esc(related["url"])}">{esc(related["label"])}</a></p>'
            '</div></section></div>')


def render_passage_picker(b, key, lang, scripture_set, other_sets):
    u = UI[lang]
    groups = scripture_set["groups"] if scripture_set else b["passages"]
    suggestion = ""
    if any(stage.get("returning_prompts") for stage in b["stages"]):
        item = next(item for group in groups for item in group["items"] if item.get("first_meeting"))
        suggestion = (f'<div class="dbs-suggestion" hidden>{u["suggestion"]}'
                      f'<button type="button" value="{esc(item["ref"])}">{esc(item["t"])} — {esc(item["ref"])}</button></div>')
    set_titles = [scripture_set["heading_html"]] if scripture_set else [esc(group["h"]) for group in b["passages"]]
    other_option, other_scope = "", ""
    search_label = u["search"]
    if other_sets:
        options = "".join(f'<option value="{i}">{esc(collection["title"])}</option>'
                          for i, collection in enumerate(other_sets))
        data = json.dumps(other_sets, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
        other_option = f'<option value="other">{u["other"]}</option>'
        other_scope = (f'<label class="dbs-other-scope" hidden>{u["scope"]}<select>'
                       f'<option value="">{u["all_other"]}</option>{options}</select></label>'
                       f'<script type="application/json" class="dbs-other-data">{data}</script>')
        search_label = f'<span data-other-label="{u["other_search"]}">{search_label}</span>'
    return (
        f'<div class="dbs-picker" id="{key}-picker" hidden>{suggestion}'
        f'<label class="dbs-picker-source">{u["sources"]}<select class="dbs-source-select">'
        + "".join(f'<option value="{i}">{title}</option>'
                  for i, title in enumerate(set_titles))
        + other_option
        + f'<option value="custom">{u["custom"]}</option></select></label>'
        f'<div class="dbs-results">{other_scope}<label hidden>{search_label}'
        '<input type="search"></label>'
        f'<p role="status" hidden>{u["empty"]}</p><ol></ol></div>'
        f'<form class="dbs-custom" hidden><label>{u["custom"]}<input required maxlength="120" '
        f'placeholder="{u["example"]}"></label><button class="btn">{u["use"]}</button></form></div>'
    )
