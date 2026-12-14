"""Non-published starters. Write tool to content/tools/<key>.json, append
entry to tools.json and set related-tools[key] to three other catalogue keys.
Supply sl/en dictionaries with slug, title, description, category, intro and
either four (heading, text) steps plus application, or stages and notes.
"""
def resource(key, family, movement, copy):
    if family not in ("general", "meeting"):
        raise ValueError(family)
    entry = dict(slug_sl=key, family=family, pilot=True, movement=movement, ring=None, kind=None)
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
        tool[lang] = dict(title_plain=data["title"], title_html=data["title"],
                          desc=data["description"], og_desc=data["description"],
                          category=data["category"], blocks=blocks)
        if family == "meeting":
            blocks.append(dict(type="dbs", guide_intro=data["intro"], stages=data["stages"],
                               notes_title=data["notes_title"], notes_intro=data["notes_intro"],
                               record_responses=False))
        else:
            blocks.append(dict(type="text", paragraphs=[data["intro"]]))
            blocks.append(dict(type="steps", paper=True, label=data["process"],
                               items=[dict(h=h, t=t) for h, t in data["steps"]]))
            if data.get("application"):
                blocks.append(dict(type="callout", first_step=True, text=data["application"]))
    return tool, entry
