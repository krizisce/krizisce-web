#!/usr/bin/env python3
"""Build the English training pages from the Slovene HTML and English copy."""

import argparse
from html import escape, unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import quote


from resource_cards import PRACTICES, TOOLS, practice_card

ROOT = Path(__file__).resolve().parents[1]
PAGES = tuple(t["url_sl"].lstrip("/") for t in TOOLS if t["family"] == "training")
TEXT_ATTRIBUTES = {"data-pause", "data-play", "alt", "aria-label", "placeholder", "title", "data-stop-label", "data-replay-label", "data-hide-label"}
LINKS = {
    "/assets/myfriends-cycle-sl.js": "/assets/myfriends-cycle-en.js",
    **{p["url_sl"]: p["url_en"] for p in PRACTICES.values()},
    "/ITGM": "/en/ITGM",
    "/myfriends": "/en/myfriends",
    "/viri/#start": "/viri/en/#start",
    "/assets/itgm-roadmap-sl.svg": "/assets/itgm-roadmap-en.svg",
    "/assets/myfriends-pathway-sl.svg": "/assets/myfriends-pathway-en.svg",
    "https://biblija.net/biblija.cgi?id0=14&l=sl&m=Lk+15":
        "https://www.biblegateway.com/passage/?search=Luke+15%3A1-32&version=ESV",
    "mailto:info@krizisce.com?subject=ITGM%20vpra%C5%A1anja": "mailto:info@krizisce.com?subject=ITGM%20questions",
}


# Training practices are informational. Share the overview catalogue and omit links.
PRACTICE_SLOT = re.compile(r'(<li data-mf-practice="([a-z]+)">).*?(</li>)', re.S)


def practice_slots(source, lang=None):
    def fill(match):
        start, key, end = match.groups()
        if not lang:
            return start + end
        item = practice_card(key, lang)
        title = escape(item["title_" + lang])
        text = escape(item["card_" + lang])
        return (f'{start}<div class="tool-card mf-practice"><span class="tool-title">'
                f'<i class="kz-s kz-s-ochre" aria-hidden="true"></i>{title}</span>'
                f'<span class="tool-desc">{text}</span></div>{end}')
    return PRACTICE_SLOT.sub(fill, source)


class Translation(HTMLParser):
    def __init__(self, source, copy=None):
        super().__init__()
        # English registration offers the workbook choice directly in the form.
        # Keep the whole sentence as one translation key, without the Slovene mail link.
        source = re.sub(r'<a data-sl-only [^>]+>([^<]+)</a>', r'\1', source)
        self.source = source
        self.copy = copy
        self.keys = dict()
        self.edits = []
        self.raw = None
        self.offsets = [0, *(match.end() for match in re.finditer("\n", source))]

    def translated(self, value):
        if "€" not in value and not any(char.isalpha() for char in value):
            return value
        self.keys[value] = None
        return value if self.copy is None else self.copy["strings"][value]

    def source_offset(self):
        line, column = self.getpos()
        return self.offsets[line - 1] + column

    def handle_data(self, data):
        if self.raw or not data.strip():
            return
        start = self.source_offset()
        match = re.match(r"(\s*)(.*?)(\s*)$", self.source[start:self.source.index("<", start)], re.S)
        leading, raw, trailing = match.groups()
        value = unescape(raw)
        translated = self.translated(value)
        if translated != value:
            end = start + len(leading) + len(raw) + len(trailing)
            self.edits.append((start, end, leading + escape(translated, quote=False) + trailing))

    def handle_starttag(self, tag, attributes):
        if tag in {"script", "style"}:
            self.raw = tag
        attrs = dict(attributes)
        translatable = TEXT_ATTRIBUTES.copy()
        if tag == "meta" and (attrs.get("name") == "description" or
                              attrs.get("property") in {"og:title", "og:description"}):
            translatable.add("content")
        raw = self.get_starttag_text()

        def attribute(match):
            name, value = match.groups()
            decoded = unescape(value)
            updated = decoded
            if name in translatable:
                updated = self.translated(decoded)
            if self.copy is not None:
                if name in {"href", "src"} and "hreflang" not in attrs:
                    updated = LINKS.get(decoded, decoded)
                    if name == "href" and attrs.get("data-mail"):
                        subject, body = self.copy["mail"][attrs["data-mail"]]
                        updated = f"mailto:info@krizisce.com?subject={quote(subject)}&body={quote(body)}"
                if tag == "html" and name == "lang":
                    updated = "en"
                if tag == "meta" and attrs.get("property") == "og:locale" and name == "content":
                    updated = "en_US"
            return match[0] if decoded == updated else f'{name}="{escape(updated)}"'

        updated = re.sub(r'([\w:-]+)="([^"]*)"', attribute, raw)
        if self.copy is not None and tag == "a" and attrs.get("hreflang") == "sl":
            updated = updated.replace(' aria-current="page"', "")
        if self.copy is not None and tag == "a" and attrs.get("hreflang") == "en":
            updated = updated[:-1] + ' aria-current="page">'
        if updated != raw:
            start = self.source_offset()
            self.edits.append((start, start + len(raw), updated))

    def handle_endtag(self, tag):
        if self.raw == tag:
            self.raw = None

    def render(self):
        self.feed(self.source)
        sections = []
        end = 0
        for start, stop, replacement in self.edits:
            sections.extend((self.source[end:start], replacement))
            end = stop
        return "".join(sections) + self.source[end:]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--list-copy", choices=PAGES, help="List source strings for translation")
    args = parser.parse_args()
    if args.list_copy:
        page = Translation(practice_slots((ROOT / "public" / f"{args.list_copy}.html").read_text()))
        page.render()
        print(json.dumps(list(page.keys), ensure_ascii=False, indent=2))
        return

    translations = json.loads((ROOT / "content" / "training-en.json").read_text())
    destination = ROOT / "public" / "en"
    destination.mkdir(exist_ok=True)
    for name in PAGES:
        copy = translations[name]
        source = (ROOT / "public" / f"{name}.html").read_text()
        if name == "myfriends":
            source = practice_slots(source)
            (ROOT / "public/myfriends.html").write_text(practice_slots(source, "sl"))
        page = Translation(source, copy).render()
        if name == "myfriends":
            page = practice_slots(page, "en")
        page = page.replace("<!doctype html>", "<!doctype html>\n<!-- Generated by scripts/build_training.py -->", 1)
        (destination / f"{name}.html").write_text(page)
        print(f"wrote public/en/{name}.html")


if __name__ == "__main__":
    main()
