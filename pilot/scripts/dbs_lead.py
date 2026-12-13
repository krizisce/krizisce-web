"""Markup for the main DBS resource. Both modes use the same rendered stages."""
import json
from html import escape as esc

UI = {
    "en": dict(lead="Lead a DBS", guide="Full guide", first="First meeting", next="Next",
               choose="Choose a passage", change="Change", optional="Read from your Bible",
               selected="Selected passage", search="Search by topic or Scripture reference",
               empty="No matching passages.", custom="Enter a reference", example="e.g. John 3:16–21",
               use="Use passage", close="Close", clear="Remove selection", bookmark="Download bookmark PDF"),
    "sl": dict(lead="Vodi srečanje", guide="Celoten vodnik", first="Prvo srečanje", next="Naprej",
               choose="Izberi odlomek", change="Zamenjaj", optional="Preberite iz Svetega pisma",
               selected="Izbrani odlomek", search="Išči po temi ali svetopisemskem sklicu",
               empty="Ni zadetkov.", custom="Vpiši svetopisemski sklic", example="npr. Janez 3,16–21",
               use="Uporabi odlomek", close="Zapri", clear="Odstrani izbiro", bookmark="Prenesi PDF zaznamka"),
}


RECAP = {
    "en": dict(title="Group recap", action="Record responses", info="About recording responses",
               explanation="Record the group’s responses here so you can share them, follow up, and celebrate steps of faith together.", name="Name", step="I will…", person="Who I’ll share with",
               meeting="Next meeting", help="Add a next step, someone to share with, or the next meeting date. Copy or share before leaving this page.",
               add="Add another person", remove="Remove entry", copy="Copy recap", share="Share recap",
               copied="Recap copied.", fallback="Select and copy the recap below."),
    "sl": dict(title="Povzetek srečanja", action="Zapiši odgovore", info="O zapisovanju odgovorov",
               explanation="Tu lahko zapišete odgovore skupine, da jih boste lažje delili, se k njim vrnili in se skupaj veselili korakov vere.", name="Ime", step="Jaz bom …", person="S kom bom delil/‑a",
               meeting="Naslednje srečanje", help="Zapišite naslednji korak, s kom boste delili odkritje ali datum srečanja. Preden zapustite stran, povzetek kopirajte ali delite.",
               add="Dodaj osebo", remove="Odstrani vnos", copy="Kopiraj povzetek", share="Deli povzetek",
               copied="Povzetek je kopiran.", fallback="Označi in kopiraj spodnji povzetek."),
}


def render_recap(lang):
    u = RECAP[lang]
    close = "Back to questions" if lang == "en" else "Nazaj na vprašanja"
    return (f'<dialog id="dbs-recap" class="dbs-dialog dbs-recap" aria-labelledby="recap-heading" '
            f'data-title="{u["title"]}" data-copied="{u["copied"]}" data-fallback="{u["fallback"]}">'
            '<div class="dbs-dialog-head">'
            f'<h2 id="recap-heading" autofocus tabindex="-1">{u["title"]}</h2>'
            f'<form method="dialog"><button>{close}</button></form></div>'
            f'<div class="dbs-recap-body"><strong class="dbs-recap-reference" hidden></strong><p>{u["help"]}</p>'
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
            '</textarea></div></dialog>')


def render(b, key, lang, bookmark_pdf, rich, render_list, library):
    u = UI[lang]
    stages = b["stages"]
    stage_links = "".join(
        f'<a href="#{key}-stage-{i}">{esc(stage["title"])}</a>'
        for i, stage in enumerate(stages, 1)
    )
    en = lang == "en"
    browse = "Scripture sets" if en else "Zbirke odlomkov"
    record = RECAP[lang]["action"]
    actions = [u["next"] + " · " + stage["title"] for stage in stages[1:]] + [record]
    dock_links = "".join(
        f'<a href="#{key}-stage-{i}"><b aria-hidden="true">{i}</b>{esc(stage["title"])}</a>'
        for i, stage in enumerate(stages, 1)
    )
    out = [f'<div class="wrap dbs-controls" hidden>'
           f'<div class="dbs-modes"><button type="button" data-mode="lead" aria-pressed="false">{u["lead"]}</button>'
           f'<button type="button" data-mode="guide" aria-pressed="true">{u["guide"]}</button></div>'
           f'<div class="dbs-setup"><label class="dbs-first"><input type="checkbox" aria-describedby="dbs-first-hint">{u["first"]}<small data-off="{"Off" if en else "Ne"}" data-on="{"On" if en else "Da"}" aria-hidden="true"></small></label>'
           f'<small class="dbs-first-hint" id="dbs-first-hint">{"Hides questions about last time." if en else "Skrije vprašanja o prejšnjem srečanju."}</small></div></div>',
           f'<nav class="wrap dbs-jumps dbs-guide" aria-label="{esc(b["nav_label"])}">'
           f'{stage_links}<a href="#{key}-passages">{esc(b["passages_title"])}</a></nav>',
           f'<div class="wrap dbs-guide dbs-intro"><p data-key="{key}-notes-intro">{rich(b["notes_intro"])}</p></div>']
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
            prompt = prompt.replace("/-", "/‑")
            returning = ' data-returning' if j in stage.get("returning_prompts", []) else ''
            question = f'<span data-key="{stage_id}-prompt-{j}">{rich(prompt)}</span>'
            if j in notes:
                number, note = notes[j]
                question = (f'<details class="dbs-note"><summary>{question}'
                            '<i class="kz-s kz-s-ochre" aria-hidden="true"></i></summary>'
                            f'<p data-key="{stage_id}-note-{number}">{rich(note)}</p></details>')
            prompts.append(f'<li{returning}>{question}</li>')
        picker = (f'<div class="dbs-passage" hidden><div><span class="dbs-passage-label" '
                  f'data-optional="{u["optional"]}" data-selected="{u["selected"]}">{u["optional"]}</span>'
                  f'<strong class="dbs-reference" aria-live="polite"></strong></div>'
                  f'<button type="button" class="dbs-choose" aria-haspopup="dialog" aria-controls="dbs-picker" data-choose="{u["choose"]}" '
                  f'data-change="{u["change"]}">{u["choose"]}</button></div>') if i == 2 else ''
        out.append(f'<section class="dbs-stage" id="{stage_id}" aria-labelledby="{stage_id}-title">'
                   f'<div class="wrap"><div class="dbs-card"><h2 id="{stage_id}-title" tabindex="-1" '
                   f'data-key="{stage_id}-title"><span aria-hidden="true">{i}</span>{esc(stage["title"])}'
                   '<i class="kz-s kz-s-orange" aria-hidden="true"></i></h2>'
                   f'{picker}<ol class="dbs-prompts">{"".join(prompts)}</ol></div></div></section>')

    groups = []
    for i, group in enumerate(b["passages"]):
        tag = 'ol' if group.get('ordered') else 'ul'
        rows = "".join(f'<li><span>{esc(item["t"])}</span><strong>{esc(item["ref"])}</strong></li>'
                       for item in group["items"])
        groups.append(f'<div class="dbs-collection"><h3>{esc(group["h"])}</h3><{tag}>{rows}</{tag}></div>')

    def set_button(index, group):
        count = len(group["items"])
        if en:
            unit = "passage" if count == 1 else "passages"
        else:
            unit = {1: "odlomek", 2: "odlomka", 3: "odlomki", 4: "odlomki"}.get(count % 100, "odlomkov")
        ordered = " data-ordered" if group.get("ordered") else ""
        return (f'<button type="button"{ordered} data-set="{index}" data-name="{esc(group["h"])}" '
                f'data-keywords="{esc(group.get("keywords", ""))}"><span>{esc(group["h"])}</span>'
                f' <small>{count} {unit}</small>'
                '<i class="kz-s kz-s-ochre" aria-hidden="true"></i></button>')

    featured = "".join(set_button(i, group) for i, group in enumerate(b["passages"]))
    extra_sets = "".join(
        set_button(i, dict(h=group["title"], items=group["passages"], ordered=group["numbered"]))
        for i, group in enumerate(library, len(b["passages"]))
    )
    library_data = json.dumps(library, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    more = "More Scripture sets" if en else "Več zbirk odlomkov"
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
        f'<nav class="dbs-dock" hidden aria-label="{esc(b["nav_label"])}"><div class="wrap">{dock_links}</div>'
        f'<button type="button" class="btn dbs-advance" data-labels="{esc("|".join(actions))}">'
        f'<span>{esc(actions[0])}</span><span aria-hidden="true">→</span></button></nav>',
        render_recap(lang),
        f'<dialog id="dbs-picker" class="dbs-dialog dbs-picker" aria-labelledby="{key}-picker-title">'
        f'<div class="dbs-dialog-head"><button class="dbs-all-sets" hidden type="button">← {"Back" if en else "Nazaj"}</button><h2 id="{key}-picker-title" data-title="{u["choose"]}">{u["choose"]}</h2>'
        f'<form method="dialog"><button autofocus>{u["close"]}</button></form></div>'
        f'<label class="dbs-global-search">{"Search passages and Scripture sets" if en else "Poišči odlomke in zbirke"}<input type="search" placeholder="{"Prayer or Matthew 5" if en else "Molitev ali Matej 5"}"></label>'
        '<div class="dbs-picker-actions">'
        f'<button type="button" data-set="custom"><span>{u["custom"]}</span> <span aria-hidden="true">→</span></button>'
        f'<button type="button" class="dbs-clear" hidden>{u["clear"]}</button>',
        '</div>'
        f'<p class="dbs-set-context">{browse}</p><div class="dbs-sets" role="group" aria-label="{esc(b["passages_title"])}">'
        f'{featured}<details class="dbs-extra"><summary>{more} ({len(library)})'
        '<i class="kz-s kz-s-ochre" aria-hidden="true"></i></summary>'
        f'{extra_sets}</details></div>'
        f'<script type="application/json" class="dbs-library-data">{library_data}</script>'
        '<div class="dbs-results">'
        f'<p class="dbs-match-label">{"Passages" if en else "Odlomki"}</p><p role="status" hidden>{u["empty"]}</p><ol></ol></div>'
        f'<form class="dbs-custom" hidden><label>{"Bible reference" if en else "Svetopisemski sklic"}<input required maxlength="120" '
        f'placeholder="{u["example"]}"></label><button class="btn">{u["use"]}</button></form>'
        '</dialog>',
        '<script src="/viri/dbs-lead.js" defer></script>',
    ]
    return "".join(out)
