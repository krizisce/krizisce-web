"""Markup for the main DBS resource. Both modes use the same rendered stages."""
from html import escape as esc

UI = {
    "en": dict(lead="Lead a DBS", guide="Full guide", first="First meeting", next="Next",
               choose="Choose a passage", change="Change", optional="Passage · optional",
               selected="Selected passage", search="Search by topic or Scripture reference",
               empty="No matching passages.", custom="Enter a reference", example="e.g. John 3:16–21",
               use="Use passage", close="Close", clear="Remove selection", bookmark="Download bookmark PDF"),
    "sl": dict(lead="Vodi srečanje", guide="Celoten vodnik", first="Prvo srečanje", next="Naprej",
               choose="Izberi odlomek", change="Zamenjaj", optional="Odlomek · po želji",
               selected="Izbrani odlomek", search="Išči po temi ali svetopisemskem sklicu",
               empty="Ni zadetkov.", custom="Vpiši svetopisemski sklic", example="npr. Janez 3,16–21",
               use="Uporabi odlomek", close="Zapri", clear="Odstrani izbiro", bookmark="Prenesi PDF zaznamka"),
}


RECAP = {
    "en": dict(title="Group recap", action="Record responses", info="About recording responses",
               explanation="Record the group’s responses here so you can share them, follow up, and celebrate steps of faith together.", name="Name", step="I will…", person="Who I’ll share with",
               meeting="Next meeting", help="Add what people are comfortable sharing with the group.",
               add="Add a person", remove="Remove entry", copy="Copy recap", share="Share recap",
               copied="Recap copied.", fallback="Select and copy the recap below."),
    "sl": dict(title="Povzetek srečanja", action="Zapiši odgovore", info="O zapisovanju odgovorov",
               explanation="Tu lahko zapišete odgovore skupine, da jih boste lažje delili, se k njim vrnili in se skupaj veselili korakov vere.", name="Ime", step="Jaz bom …", person="S kom bom delil/-a",
               meeting="Naslednje srečanje", help="Zapišite le tisto, kar želijo udeleženci deliti s skupino.",
               add="Dodaj osebo", remove="Odstrani vnos", copy="Kopiraj povzetek", share="Deli povzetek",
               copied="Povzetek je kopiran.", fallback="Označi in kopiraj spodnji povzetek."),
}


def render_recap(lang):
    u = RECAP[lang]
    return ('<div class="dbs-response-tools" hidden>'
            f'<details class="dbs-recap" data-title="{u["title"]}" data-copied="{u["copied"]}" data-fallback="{u["fallback"]}">'
            f'<summary>{u["action"]}</summary><div class="dbs-recap-body"><p>{u["help"]}</p>'
            '<div class="dbs-entries"></div>'
            '<template><fieldset class="dbs-entry">'
            f'<label>{u["name"]}<input type="text" name="name" autocomplete="off"></label>'
            f'<label>{u["step"]}<textarea name="step" rows="2"></textarea></label>'
            f'<label>{u["person"]}<input type="text" name="person" autocomplete="off"></label>'
            f'<button type="button" class="dbs-remove">{u["remove"]}</button></fieldset></template>'
            f'<button type="button" class="dbs-add">{u["add"]}</button>'
            f'<label>{u["meeting"]}<input type="text" name="meeting" autocomplete="off"></label>'
            f'<div class="dbs-recap-actions"><button type="button" class="btn dbs-copy" disabled>{u["copy"]}</button>'
            f'<button type="button" class="btn dbs-share" hidden disabled>{u["share"]}</button></div>'
            f'<p role="status"></p><textarea class="dbs-copy-text" aria-label="{u["title"]}" rows="5" readonly hidden>'
            '</textarea></div></details>'
            f'<details class="dbs-recap-info"><summary aria-label="{u["info"]}">'
            f'<span aria-hidden="true">i</span></summary><p>{u["explanation"]}</p></details></div>')


def render(b, key, lang, bookmark_pdf, rich, render_list, process_open):
    u = UI[lang]
    stages = b["stages"]
    stage_links = "".join(
        f'<a href="#{key}-stage-{i}">{esc(stage["title"])}</a>'
        for i, stage in enumerate(stages, 1)
    )
    out = [f'<div class="wrap dbs-controls" hidden>'
           f'<div class="dbs-modes"><button type="button" data-mode="lead" aria-pressed="false">{u["lead"]}</button>'
           f'<button type="button" data-mode="guide" aria-pressed="true">{u["guide"]}</button></div>'
           f'<label class="dbs-first"><input type="checkbox">{u["first"]}</label></div>',
           f'<nav class="wrap dbs-jumps dbs-guide" aria-label="{esc(b["nav_label"])}">'
           f'{stage_links}<a href="#{key}-passages">{esc(b["passages_title"])}</a></nav>',
           f'<div class="wrap dbs-guide dbs-intro"><p data-key="{key}-notes-intro">{rich(b["notes_intro"])}</p></div>',
           process_open]
    for i, stage in enumerate(stages, 1):
        stage_id = f"{key}-stage-{i}"
        notes = {}
        for j, note in enumerate(stage["notes"], 1):
            index = note.get("anchor_prompt")
            if index is None:
                index = stage["prompts"].index(note["prompt"]) + 1
            notes[index] = (j, note["text"])
        prompts = []
        for j, prompt in enumerate(stage["prompts"], 1):
            returning = ' data-returning' if j in stage.get("returning_prompts", []) else ''
            details = ''
            if j in notes:
                number, note = notes[j]
                details = (f'<details class="dbs-note"><summary aria-label="{esc(b["notes_title"])}: {esc(prompt)}">'
                           f'<span aria-hidden="true">i</span></summary>'
                           f'<p data-key="{stage_id}-note-{number}">{rich(note)}</p></details>')
            prompts.append(f'<li{returning}><p data-key="{stage_id}-prompt-{j}">{rich(prompt)}</p>{details}</li>')
        picker = (f'<div class="dbs-passage" hidden><div><span class="dbs-passage-label" '
                  f'data-optional="{u["optional"]}" data-selected="{u["selected"]}">{u["optional"]}</span>'
                  f'<strong class="dbs-reference" aria-live="polite"></strong></div>'
                  f'<button type="button" class="dbs-choose" data-choose="{u["choose"]}" '
                  f'data-change="{u["change"]}">{u["choose"]}</button></div>') if i == 2 else ''
        onward = (f'<button type="button" class="btn dbs-next" hidden data-next="{key}-stage-{i + 1}">'
                  f'{u["next"]} · {esc(stages[i]["title"])}</button>') if i < len(stages) else ''
        recap = render_recap(lang) if i == len(stages) else ""
        out.append(f'<section class="dbs-stage" id="{stage_id}" aria-labelledby="{stage_id}-title">'
                   f'<div class="wrap"><div class="dbs-card"><h2 id="{stage_id}-title" tabindex="-1" '
                   f'data-key="{stage_id}-title"><span aria-hidden="true">{i}</span>{esc(stage["title"])}</h2>'
                   f'{picker}<ol class="dbs-prompts">{"".join(prompts)}</ol></div>{onward}{recap}</div></section>')

    out.append('</div>')
    groups = []
    for i, group in enumerate(b["passages"]):
        tag = 'ol' if i == 1 else 'ul'
        rows = "".join(f'<li><span>{esc(item["t"])}</span><strong>{esc(item["ref"])}</strong></li>'
                       for item in group["items"])
        groups.append(f'<div class="dbs-collection"><h3>{esc(group["h"])}</h3><{tag}>{rows}</{tag}></div>')
    related = b["related"]
    out += [
        '<div class="dbs-guide">',
        render_list(dict(heading_html=esc(b["tips_title"]), items=b["tips"]), f"{key}-tips"),
        f'<section class="dbs-library" id="{key}-passages"><div class="wrap">'
        f'<div class="head"><h2>{esc(b["passages_title"])}</h2><p>{rich(b["passages_intro"])}</p></div>'
        f'<div class="dbs-collections">{"".join(groups)}</div></div></section>',
        render_list(dict(heading_html=esc(b["group_tips_title"]), items=b["group_tips"]), f"{key}-group-tips"),
        f'<div class="wrap dbs-resources"><a href="{esc(related["url"])}">{esc(related["label"])}</a>'
        f'<a href="{esc(bookmark_pdf)}" download>{u["bookmark"]}</a></div></div>',
        f'<nav class="dbs-dock" hidden aria-label="{esc(b["nav_label"])}"><div class="wrap">{stage_links}</div></nav>',
        f'<dialog class="dbs-dialog" aria-labelledby="{key}-picker-title">'
        f'<div class="dbs-dialog-head"><h2 id="{key}-picker-title">{u["choose"]}</h2>'
        f'<form method="dialog"><button autofocus>{u["close"]}</button></form></div>'
        f'<div class="dbs-sets" role="group" aria-label="{esc(b["passages_title"])}">'
        + "".join(f'<button type="button" data-set="{i}" aria-pressed="false">{esc(group["h"])}</button>'
                  for i, group in enumerate(b["passages"]))
        + f'<button type="button" data-set="custom" aria-pressed="false">{u["custom"]}</button></div>'
        f'<div class="dbs-results"><label>{u["search"]}<input type="search"></label>'
        f'<p role="status" hidden>{u["empty"]}</p><ol></ol></div>'
        f'<form class="dbs-custom" hidden><label>{u["custom"]}<input required maxlength="120" '
        f'placeholder="{u["example"]}"></label><button class="btn">{u["use"]}</button></form>'
        f'<button type="button" class="dbs-clear" hidden>{u["clear"]}</button></dialog>',
        '<script src="/viri/dbs-lead.js" defer></script>',
    ]
    return "".join(out)
