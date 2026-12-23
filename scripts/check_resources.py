"""Check source data and locally built pages without contacting external services."""
from collections import Counter
from functools import lru_cache
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urljoin, urlsplit

from build_tool import challenge_resource
from resource_cards import BY_PATH, CATALOG, FAMILIES, PRACTICES, library_section, practice_card

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
LANGS = ("sl", "en")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def unique(values, label):
    duplicates = [v for v, n in Counter(values).items() if n > 1]
    require(not duplicates, f"{label}: duplicates {duplicates}")


def check_source(catalog, related):
    entries = catalog["tools"]
    keys = [t["slug_sl"] for t in entries]
    unique(keys, "resource keys")
    urls = [t["url_"+lang] for t in entries for lang in LANGS]
    unique(urls, "resource URLs")
    files = {f.stem for f in (ROOT / "content/tools").glob("*.json")}
    require(files == set(related) == {t["slug_sl"] for t in entries if t["family"] != "training"},
            "Tool source files, catalogue and related keys disagree")
    for t in entries:
        key, family = t["slug_sl"], t["family"]
        require(family in FAMILIES and re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", key), key)
        require(t["movement"] in [None, *catalog["movements"]] and t["ring"] in [None, *catalog["rings"]], key)
        for lang in LANGS:
            require(all(t.get(field+"_"+lang) for field in ("title", "url", "card")), f"{key}: incomplete {lang} card")
        if family == "training":
            require(t["url_en"] == "/en" + t["url_sl"], f"{key}: training routes")
            continue
        links = related[key]
        require(len(links) == len(set(links)) == 3 and key not in links and set(links) <= set(keys),
                f"{key}: expected three distinct related resources excluding itself")
        data = json.loads((ROOT / "content/tools" / (key+".json")).read_text())
        require(key == data["id"] == data["slug"]["sl"], f"{key}: inconsistent stable key")
        shapes = []
        for lang in LANGS:
            slug = data["slug"][lang]
            route = ("/viri/en/" if lang == "en" else "/viri/") + slug
            require(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug) and t["url_"+lang] == route, route)
            copy = data[lang]
            require(all(copy.get(k) for k in ("title_plain", "title_html", "category", "desc", "og_desc", "blocks")),
                    f"{key}: incomplete page in {lang}")
            blocks = copy["blocks"]
            types = [b["type"] for b in blocks]
            shapes.append(types)
            require((types[0] == "dbs") == (family == "meeting"), f"{key}: meeting template mismatch")
            for b in blocks:
                if b["type"] == "myfriends_overview":
                    ids = [i["id"] for i in b["items"]]
                    sections = next(h["sections"] for h in blocks if h["type"] == "handbook")
                    require(ids == [s["id"] for s in sections], f"{key}: practice IDs")
                    require(ids == [pid for pid, record in PRACTICES.items() if record["parent"] == key],
                            f"{key}: canonical practice order")
        if shapes[0] != shapes[1] and key != "izzivi":
            print(f"Review language-specific block order on {key}: {shapes}")
    require(set(catalog["start_here"]) == {*catalog["movements"], "leaders"}, "Incomplete Start here")
    for group, key in catalog["start_here"].items():
        require(key in keys and library_section(key) == group, f"{group}: invalid featured resource {key}")
    return urls


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids, self.links, self.languages = set(), [], {}
        self.myfriends_training = path.name == "myfriends.html" and path.parent in (ROOT / "public", ROOT / "public/en")
        self.cards = []
        self._card = None
        self._field = None
        self._spans = []
        self.control_targets = set()
        self.family = self.lang = None
        self.feed(path.read_text())
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang")
        if tag == "body":
            self.family = a.get("data-family")
        if "id" in a:
            require(a["id"] not in self.ids, f"Duplicate ID {a['id']}")
            self.ids.add(a["id"])
        if "aria-controls" in a:
            self.control_targets.update(a["aria-controls"].split())
        if tag == "a" and "hreflang" in a:
            self.languages[a["hreflang"]] = a["href"]
        self.links.extend(a[k] for k in ("href", "src", "poster", "data-src") if a.get(k))

        classes = a.get("class", "").split()
        # The unlinked "Try this first" panel is an application, not a resource.
        if "mf-practice" in classes:
            require(self.myfriends_training and tag == "div" and "tool-card" in classes
                    and not {"href", "tabindex", "onclick", "role"}.intersection(a),
                    "MyFriends training practices must be static cards")
        elif "tool-card" in classes and not (tag == "div" and "challenge-next" in classes):
            require(tag == "a" and a.get("href"), "Toolcard without a destination")
            self._card = {"href": a["href"], "line": self.getpos()[0]}
            self.cards.append(self._card)
        if self._card is not None and tag == "span":
            self._spans.append(self._field)
            if "tool-start" in classes:
                self._field = None
            for field in ("title", "desc"):
                if "tool-" + field in classes:
                    require(field not in self._card, f"Duplicate tool-{field} on {self._card['href']}")
                    self._field = field
                    self._card[field] = ""

    def handle_data(self, data):
        if self._field:
            self._card[self._field] += data

    def handle_endtag(self, tag):
        if self._card is None:
            return
        if tag == "span" and self._spans:
            self._field = self._spans.pop()
        if tag == "a":
            self._card = self._field = None
            self._spans.clear()


def card_text(value):
    return " ".join(value.split())


def named_cards(entry, lang):
    """Allow only the named section links and copy declared on this source page."""
    if entry["family"] in (None, "training"):
        return set()
    tool = json.loads((ROOT / "content/tools" / (entry["slug_sl"] + ".json")).read_text())
    allowed = set()

    def add(href, title, description):
        target = urlsplit(urljoin(entry["url_" + lang], href))
        if target.fragment:
            allowed.add((target.path, unquote(target.fragment), card_text(title), card_text(description)))

    for block in tool[lang]["blocks"]:
        if block["type"] == "myfriends_overview":
            for item in block["items"]:
                card = practice_card(item["id"], lang)
                add(card["url_" + lang], card["title_" + lang], card["card_" + lang])
        elif block["type"] == "handbook":
            for section in block["sections"]:
                for ref in section.get("resources", []):
                    if isinstance(ref, dict):
                        add(ref["href"], ref["title"], ref["description"])
        elif block["type"] == "challenges" and block.get("finder"):
            descriptions = block["finder"].get("card_descriptions", {})
            for group in block["groups"]:
                for item in group["items"]:
                    for ref in item["resources"]:
                        if isinstance(ref, dict) or "#" in ref:
                            named = challenge_resource(ref, lang, descriptions)
                            add(named["url_" + lang], named["title_" + lang], named["card_" + lang])
    return allowed


def check_cards(source, entry, lang, errors):
    route = entry["url_" + lang]
    allowed = named_cards(entry, lang)
    ordinary = 0
    for card in source.cards:
        href = card["href"]
        target = urlsplit(urljoin(route, href))
        label = f"{route} line {card['line']} → {href}"
        tool = BY_PATH.get(target.path)
        if not tool or tool["url_" + lang] != target.path:
            errors.add(f"{label}: no {lang} catalogue entry for toolcard")
            continue
        title, desc = (card_text(card.get(key, "")) for key in ("title", "desc"))
        if (target.path, unquote(target.fragment), title, desc) in allowed:
            continue
        ordinary += 1
        expected_title = tool.get("card_title_" + lang) or tool["title_" + lang]
        for field, actual, expected in (("title", title, expected_title),
                                        ("description", desc, tool["card_" + lang])):
            if actual != card_text(expected):
                errors.add(f"{label}: {lang} toolcard {field} expected {expected!r}, found {actual!r}")
    return ordinary


def local_file(route):
    path = PUBLIC / unquote(route).lstrip("/")
    if path.is_dir():
        return path / "index.html"
    return path if path.suffix else path.with_suffix(".html")


@lru_cache(None)
def page(path):
    try:
        return Page(path)
    except ValueError as exc:
        raise ValueError(f"{path}: {exc}") from exc


def check_pages():
    count = ordinary = cards = 0
    home = dict(url_sl="/viri/", url_en="/viri/en/", family=None)
    errors = set()
    for entry in [home, *CATALOG["tools"]]:
        for lang in LANGS:
            route = entry["url_"+lang]
            source = page(local_file(route))
            require(source.family == entry["family"] and source.lang == lang, f"{route}: family or language")
            assets = {urlsplit(link).path for link in source.links}
            required = {"resources-layout.css", "resource-design.css", "resources-header.js"}
            if route in {'/viri/','/viri/en/'} or entry.get('slug_sl') in {'svetopisemski-sklopi','odkrivanje-svetega-pisma'}:
                required = {'resource-v2.css','resource-theme.js'}
                for bundle in ('catalog','resource-v2','search'):
                    require(f'/viri/{bundle}.js' in assets, f'{route}: missing {bundle}')
                source.languages[lang]=route
            elif source.cards:
                required.add("resource-cards.css")
            for name in sorted(required):
                if "/assets/" + name not in assets:
                    errors.add(f"{route} ({lang}): expected shared /assets/{name}, missing")
            ordinary += check_cards(source, entry, lang, errors)
            cards += len(source.cards)
            for missing in source.control_targets - source.ids:
                errors.add(f"{route} → missing aria-controls target #{missing}")
            for code in LANGS:
                require(urlsplit(source.languages[code]).path == entry["url_"+code], f"{route}: language link")
            for href in source.links:
                target = urlsplit(urljoin(route, href))
                if target.scheme or target.netloc:
                    continue
                count += 1
                path = local_file(target.path)
                if not path.is_file() or (target.fragment and path.suffix == ".html"
                                          and unquote(target.fragment) not in page(path).ids):
                    errors.add(f"{route} → {href}")
    require(not errors, "\n".join(sorted(errors)))
    return count, ordinary, cards - ordinary


if __name__ == "__main__":
    routes = check_source(CATALOG, json.loads((ROOT / "content/related-tools.json").read_text()))
    links, ordinary, named = check_pages()
    print(f"{len(routes)+2} pages, {links} local links and assets, "
          f"{ordinary} catalogue cards and {named} named subtool cards checked")
