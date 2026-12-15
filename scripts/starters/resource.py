"""Non-public bilingual tool starters. See content/CREATING-RESOURCES.md."""
from html import escape

from resource_cards import FAMILIES


def resource(key, family, movement, copy, *, ring=None):
    """Return tool JSON and catalogue entry. Training uses the separate HTML starter."""
    if family not in FAMILIES or family == "training":
        raise ValueError(family)
    entry = dict(slug_sl=key, family=family, movement=movement, ring=ring, kind=None)
    tool = dict(id=key, slug={})
    for lang in ("sl", "en"):
        data = copy[lang]
        slug = key if lang == "sl" else data["slug"]
        tool["slug"][lang] = slug
        entry["url_" + lang] = ("/viri/" if lang == "sl" else "/viri/en/") + slug
        entry["title_" + lang] = data["title"]
        entry["card_" + lang] = data["description"]
        if data.get("pdf"):
            tool.setdefault("pdf", {})[lang] = data["pdf"]
        blocks = []
        tool[lang] = dict(title_plain=data["title"], title_html=escape(data["title"]),
                          desc=data["description"], og_desc=data["description"],
                          category=data["category"], blocks=blocks)
        if family == "meeting":
            meeting = dict(type="dbs", guide_intro=data["intro"], stages=data["stages"],
                           notes_title=data["notes_title"], notes_intro=data["notes_intro"],
                           record_responses=data.get("record_responses", False))
            for option in ("passage_ids", "passages_from", "passages_title", "passages_intro", "related",
                           "notes_from", "group_tips", "group_tips_title"):
                if option in data:
                    meeting[option] = data[option]
            blocks.append(meeting)
            continue
        if family == "library":
            # Use an existing search model with its native options and translated UI.
            library = data["library"]
            if library["type"] not in ("hymnal", "handbook"):
                raise ValueError("Supply paired songs or a categorized Scripture handbook")
            blocks.append(dict(library, nav_intro=data["intro"]))
            continue
        blocks.append(dict(type="text", paragraphs=[data["intro"]]))
        if family == "overview":
            tool["pathway_hero"] = True
            blocks.append(dict(type="pathway_overview", lang=lang, movement_diagram=True,
                               groups=data["groups"]))
        elif family == "reference":
            blocks.append(dict(type="handbook", nav_label=None if data.get("expandable") else data.get("nav_label"),
                               sections=data["sections"], expandable=data.get("expandable", False),
                               banded=True, paper_first=not data.get("expandable")))
        else:
            blocks.append(dict(type="steps", paper=True, label=data["process"],
                               items=[dict(h=h, t=t) for h, t in data["steps"]]))
        if data.get("application"):
            blocks.append(dict(type="callout", first_step=True, text=data["application"]))
    return tool, entry
