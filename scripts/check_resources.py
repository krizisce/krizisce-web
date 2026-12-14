"""Check source data and locally built pages without contacting external services."""
from collections import Counter
from functools import lru_cache
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import unquote, urljoin, urlsplit

from resource_cards import CATALOG, FAMILIES, library_section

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
                    numbers = data.get("practice_numbers", {})
                    for section in sections:
                        n = numbers.get(section["id"])
                        if n:
                            require(section["title"].startswith(f"{n}. "), f"{key}: practice number")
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
    count = 0
    home = dict(url_sl="/viri/", url_en="/viri/en/", family=None)
    errors = set()
    for entry in [home, *CATALOG["tools"]]:
        for lang in LANGS:
            route = entry["url_"+lang]
            source = page(local_file(route))
            require(source.family == entry["family"] and source.lang == lang, f"{route}: family or language")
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
    return count


if __name__ == "__main__":
    routes = check_source(CATALOG, json.loads((ROOT / "content/related-tools.json").read_text()))
    print(f"{len(routes)+2} pages, {check_pages()} local links and assets checked")
