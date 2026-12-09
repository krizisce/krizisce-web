#!/usr/bin/env python3
"""Build the English training pages from the Slovene HTML and English copy."""

import argparse
from html import escape, unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import quote


ROOT = Path(__file__).resolve().parents[1]
PAGES = ("ITGM", "myfriends")
TEXT_ATTRIBUTES = {"alt", "aria-label", "placeholder", "title", "data-stop-label", "data-replay-label"}
LINKS = {
    "/ITGM": "/en/ITGM",
    "/myfriends": "/en/myfriends",
    "https://biblija.net/biblija.cgi?id0=14&l=sl&m=Lk+15":
        "https://www.biblegateway.com/passage/?search=Luke+15%3A1-32&version=ESV",
    "mailto:info@krizisce.com?subject=ITGM%20vpra%C5%A1anja": "mailto:info@krizisce.com?subject=ITGM%20questions",
}


class Translation(HTMLParser):
    def __init__(self, source, copy=None):
        super().__init__()
        self.source = source
        self.copy = copy
        self.keys = dict()
        self.edits = []
        self.raw = None
        self.offsets = [0, *(match.end() for match in re.finditer("\n", source))]

    def translated(self, value):
        if not any(char.isalpha() for char in value):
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
                if name == "href" and "hreflang" not in attrs:
                    updated = LINKS.get(decoded, decoded)
                    if attrs.get("data-mail"):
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


def english_diagram(page, copy):
    """Keep the original cloud and motion, with English labels in place of outlined lettering."""
    captions = [
        (672, 879), (2178, 692), (1991, 1305), (1410, 1612), (768, 1405), (1438, 1210),
    ]
    colors = ("--sage", "--clay", "--slate", "--sage", "--silver", "--grey")
    for i, ((x, y), color) in enumerate(zip(captions, colors)):
        title, *lines = copy["diagram"]["steps"][i]
        caption = "".join(f'<text class="itgm-diagram-subtitle" x="{x}" y="{y+j*42}">{escape(line)}</text>'
                          for j, line in enumerate(lines))
        page = re.sub(rf'(<g class="capg g{i}"[^>]*>).*?(</g>)', r"\g<1>" + caption + r"\g<2>", page, count=1)

        def replace_node(match):
            cx, cy, rx, ry = (int(value) for value in match.groups()[1:5])
            ink = "--navy" if i == 4 else "--ivory"
            ellipse = (f'<ellipse cx="{cx}" cy="{cy}" rx="{int(rx*.88)}" ry="{int(ry*.83)}" '
                       f'fill="var({color})" stroke="var(--navy)" stroke-width="4"/>')
            label = (f'<text class="itgm-diagram-label" x="{cx}" y="{cy}" dominant-baseline="central" '
                     f'style="fill:var({ink})">{escape(title)}</text>')
            return match[1] + ellipse + label + "</g></g>"

        page = re.sub(
            rf'(<g class="node n{i}"[^>]*><ellipse class="halo" cx="(\d+)" cy="(\d+)" rx="(\d+)" ry="(\d+)"/>'
            r'<g class="body">).*?</g></g>', replace_node, page, count=1,
        )
    title = f'<text class="itgm-diagram-heading" x="1430" y="458">{escape(copy["diagram"]["heading"])}</text>'
    vision = "".join(f'<text class="itgm-diagram-subtitle" x="1430" y="{538+i*42}">{escape(line)}</text>'
                     for i, line in enumerate(copy["diagram"]["vision"]))
    page = re.sub(r'(<g class="ttlg">).*?(</g>)', r"\g<1>" + title + r"\g<2>", page, count=1)
    return re.sub(r'(<g class="vcap">).*?(</g>)', r"\g<1>" + vision + r"\g<2>", page, count=1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--list-copy", choices=PAGES, help="List source strings for translation")
    args = parser.parse_args()
    if args.list_copy:
        page = Translation((ROOT / "public" / f"{args.list_copy}.html").read_text())
        page.render()
        print(json.dumps(list(page.keys), ensure_ascii=False, indent=2))
        return

    translations = json.loads((ROOT / "content" / "training-en.json").read_text())
    destination = ROOT / "public" / "en"
    destination.mkdir(exist_ok=True)
    for name in PAGES:
        copy = translations[name]
        source = (ROOT / "public" / f"{name}.html").read_text()
        page = Translation(source, copy).render()
        if name == "ITGM":
            page = english_diagram(page, copy)
        page = page.replace("<!doctype html>", "<!doctype html>\n<!-- Generated by scripts/build_training.py -->", 1)
        (destination / f"{name}.html").write_text(page)
        print(f"wrote public/en/{name}.html")


if __name__ == "__main__":
    main()
