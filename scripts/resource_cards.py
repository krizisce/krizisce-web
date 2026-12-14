"""Read the resource catalogue and render cards for the index and tool pages."""
import html
import json
from pathlib import Path


CATALOGUE = Path(__file__).resolve().parent.parent / "content/tools.json"
TOOLS = json.loads(CATALOGUE.read_text(encoding="utf-8"))["tools"]
TOOLS_BY_SLUG = {tool["slug_sl"]: tool for tool in TOOLS}
START = ["kdo-smo", "pot-delanja-ucencev", "pot-voditeljstva"]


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


MEETING_URLS = {TOOLS_BY_SLUG[slug][f"url_{lang}"]
                for slug in ("odkrivanje-svetega-pisma", "druzinska-miza", "mentorski-coaching",
                             "kolegialni-coaching", "mestna-cerkev") for lang in ("en", "sl")}


def guide_link(url):
    return url + "?mode=guide" if url in MEETING_URLS else url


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
        return f'<li><a class="tool-card" href="{esc(url)}"{attrs}>{label}</a></li>'
    return f'<li><div class="tool-card soon"{attrs}>{label}</div></li>'


def tool_cards(tools, lang, *, soon="", leading_card="", guide=False):
    cards = "".join(tool_card(tool, lang, soon=soon, guide=guide) for tool in tools)
    return f'<ul class="tool-cards" role="list">{leading_card}{cards}</ul>'
