"""Read the resource catalogue and render cards for the index and tool pages."""
from urllib.parse import urlsplit
import html
import json
from pathlib import Path


CATALOGUE = Path(__file__).resolve().parent.parent / "content/tools.json"
FAMILIES = ("general", "meeting", "overview", "reference", "library", "training")
CATALOG = json.loads(CATALOGUE.read_text(encoding="utf-8"))
TOOLS = CATALOG["tools"]
START_HERE = CATALOG["start_here"]
TOOLS_BY_SLUG = {tool["slug_sl"]: tool for tool in TOOLS}
START = ["kdo-smo", "pot-delanja-ucencev", "pot-voditeljstva"]


MYFRIENDS_PAGES = ("prebivajmo-myfriends", "sejmo-myfriends", "ukoreninimo-se-myfriends")


def practice_catalogue():
    """Index the parent pages' bilingual previews without adding tools to the library."""
    records = {}
    for slug in MYFRIENDS_PAGES:
        source = json.loads((CATALOGUE.parent / "tools" / f"{slug}.json").read_text(encoding="utf-8"))
        numbers = source.get("practice_numbers", {})
        for lang in ("sl", "en"):
            overview = next(b for b in source[lang]["blocks"] if b["type"] == "myfriends_overview")
            for item in overview["items"]:
                key = item["id"]
                record = records.setdefault(key, dict(parent=slug, anchor=key, number=numbers.get(key)))
                if record["parent"] != slug or f"title_{lang}" in record:
                    raise ValueError(f"Duplicate MyFriends practice: {slug}#{key} ({lang})")
                record[f"title_{lang}"] = item["h"]
                record[f"card_{lang}"] = item["t"]
                record[f"action_{lang}"] = item.get("action", "")
                record[f"url_{lang}"] = TOOLS_BY_SLUG[slug][f"url_{lang}"] + "#" + key
    return records


PRACTICES = practice_catalogue()


def practice_card(key, lang):
    practice = PRACTICES[key]
    number = practice["number"]
    title = practice[f"title_{lang}"]
    return {f"title_{lang}": f"{number}. {title}" if number else title,
            f"card_{lang}": practice[f"card_{lang}"], f"url_{lang}": practice[f"url_{lang}"]}


def library_section(slug):
    tool = TOOLS_BY_SLUG[slug]
    if slug in START:
        return "start"
    if slug == "izzivi":
        return "starting-help"
    if tool["ring"]:
        return "leaders"
    return tool["movement"] or "tool-library"


DISCLOSURE_ICON = ('<span class="pm" aria-hidden="true"><svg viewBox="0 0 14 14">'
                   '<path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="1.5"/></svg></span>')
esc = html.escape


BY_PATH = {tool[f"url_{lang}"]: tool for tool in TOOLS for lang in ("en", "sl")
           if tool.get(f"url_{lang}")}


def guide_link(url):
    if not url:
        return url
    parts = urlsplit(url)
    if (parts.netloc or BY_PATH.get(parts.path, {}).get("family") != "meeting"
            or any(pair.partition("=")[0] == "mode" for pair in parts.query.split("&"))):
        return url
    query = parts.query + "&" if parts.query else ""
    return parts._replace(query=query + "mode=guide").geturl()


def tool_card(tool, lang, *, soon="", featured="", guide=False):
    title = tool.get(f"card_title_{lang}") or tool.get(f"title_{lang}") or tool["title_sl"]
    url = tool.get(f"url_{lang}")
    if guide:
        url = guide_link(url)
    description = tool.get(f"card_{lang}") or tool.get("card_sl")
    label = (f'<span class="tool-title"><i class="kz-s kz-s-ochre" aria-hidden="true"></i>'
             f'{esc(title)}</span>')
    if description:
        label += f'<span class="tool-desc">{esc(description)}</span>'
    if not url:
        label += f'<span class="tool-status">{esc(soon)}</span>'
    if featured:
        label += f'<span class="tool-start">{esc(featured)}</span>'
    keywords = tool.get(f"keywords_{lang}")
    attrs = f' data-keywords="{esc(keywords)}"' if keywords else ""
    if url:
        movement = BY_PATH.get(urlsplit(url).path, {}).get("movement")
        if movement:
            attrs += f' data-movement="{esc(movement)}"'
        return f'<li><a class="tool-card" href="{esc(url)}"{attrs}>{label}</a></li>'
    return f'<li><div class="tool-card soon"{attrs}>{label}</div></li>'


def tool_cards(tools, lang, *, soon="", leading_card="", guide=False):
    cards = "".join(tool_card(tool, lang, soon=soon, guide=guide) for tool in tools)
    return f'<ul class="tool-cards" role="list">{leading_card}{cards}</ul>'
