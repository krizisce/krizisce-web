#!/usr/bin/env python3
"""Builds the Slovene and English pages of a tool from content/tools/<id>.json.
Usage (repo root):  python3 scripts/build_tool.py            # all tools
                    python3 scripts/build_tool.py pet-sluzb  # one tool
Output: public/viri/<slug>.html (SL) and public/viri/en/<slug>.html (EN).
Each language has a list of "blocks" (see BLOCKS below). Every text element gets a data-key
so it can later be matched to a Google Sheet row. A tool may have only "sl" or only "en"."""
import sys, json, re, html, pathlib
from urllib.parse import quote
from hashlib import sha256
from xml.etree import ElementTree
from dbs_lead import UI as DBS_UI, render as render_dbs_lead, render_modes as render_dbs_modes
from resource_cards import (DISCLOSURE_ICON, MYFRIENDS_PAGES, PRACTICES, TOOLS_BY_SLUG,
                            guide_link, library_section, practice_card, tool_cards)
from myfriends_regions import movement_region
from tool_qr import svg as qr_svg

ROOT = pathlib.Path(__file__).resolve().parent.parent
CSS = (ROOT / "scripts/tool.css").read_text(encoding="utf-8")
RELATED_TOOLS = json.loads((ROOT / "content/related-tools.json").read_text(encoding="utf-8"))
esc = html.escape

UI = {
 "sl": dict(locale="sl_SI", home="Križišče – domov", index="/viri/", index_name="Viri", more="Poglej več virov", more_short="Poglej več",
            example_question="Kako bi to lahko zvenelo?",
            section_share="Delite", section_copied="Povezava je kopirana", section_failed="Povezave ni bilo mogoče kopirati",
            process="Postopek",
            related="Naslednji koraki", connect="Stopite v stik z nami",
            download="Prenesi PDF", print="Natisni to stran", priv="Zasebnost",
            share="Deli to stran", copy="Kopiraj povezavo", copied="Povezava je kopirana.",
            copy_fallback="Povezava je označena. Kopiraj jo ročno.",
            page_link="Povezava do strani", scan="Skeniraj kodo QR z drugo napravo.", close="Zapri",
            credit="Svetopisemski citati: Sveto pismo, Slovenski standardni prevod, © Svetopisemska družba Slovenije."),
 "en": dict(locale="en_US", home="Križišče – home", index="/viri/en/", index_name="Resources", more="View more resources", more_short="View more",
            example_question="What might this sound like?",
            section_share="Share", section_copied="Link copied", section_failed="Could not copy link",
            process="The Process",
            related="Next steps", connect="Connect with us",
            download="Download PDF", print="Print this page", priv="Privacy",
            share="Share this page", copy="Copy link", copied="Link copied.",
            copy_fallback="The link is selected. You can copy it manually.",
            page_link="Page link", scan="Scan the QR code with another device.", close="Close",
            credit="Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved."),
}
ICON_DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/></svg>'
ICON_SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M7 10H5v11h14V10h-2"/></svg>'
KZ = '<i class="kz-s kz-s-ochre" aria-hidden="true"></i>'
MYFRIENDS_TRAINING = {
    "sl": {
        "heading": "Vadite skupaj z MyFriends",
        "text": "Na usposabljanju MyFriends te korake vadite z drugimi in jih med srečanji preizkušate v vsakdanjih odnosih. Ko se spet srečate, se pogovorite o tem, kako je šlo, in se učite, kako prijateljem pomagati narediti naslednji korak z Jezusom.",
        "link": "Več o usposabljanju MyFriends",
    },
    "en": {
        "heading": "Practice together with MyFriends",
        "text": "In MyFriends training, you’ll practice these steps with others and try them in your everyday relationships between meetings. When you meet again, you’ll talk through what happened and learn how to help your friends take their next step with Jesus.",
        "link": "Learn about MyFriends training",
    },
}

def rich(t):  # **bold** and links to resource paths or local anchors; everything else escaped
    bold = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", esc(t))
    return re.sub(r"\[([^\[\]\n]+)\]\((/viri/(?:en/)?pdf/[a-z0-9-]+\.pdf|/viri/[a-z0-9/-]+(?:\?mode=(?:guide|facilitate))?(?:#[a-z0-9-]+)?|#[a-z0-9-]+)\)",
                  lambda m: f'<a href="{guide_link(m[2])}">{m[1]}</a>', bold)
def versioned_asset(path):
    code = (ROOT / "public" / path.lstrip("/")).read_bytes()
    return f"{path}?v={sha256(code).hexdigest()[:12]}"


def url(tool, lang):
    return ("/viri/en/%s" if lang == "en" else "/viri/%s") % tool["slug"][lang]
def pdf_url(tool, lang):
    filename = tool["pdf"][lang]
    if filename.startswith("/viri/"):
        return filename
    return ("/viri/en/pdf/%s" if lang == "en" else "/viri/pdf/%s") % filename


def section_share(page_url, anchor, title, lang, kind="section"):
    if not page_url:
        return ""
    label = esc(title if kind == "challenge" else f'{UI[lang]["section_share"]} — {title}')
    return (f'<button type="button" class="{kind}-share" hidden aria-label="{label}" title="{label}" '
            f'data-url="{esc(page_url)}#{esc(anchor)}">{ICON_SHARE}</button>')


def share_dialog(page_url, u):
    return f"""<dialog class="tool-share" aria-labelledby="share-title">
  <div class="tool-share-heading">
    <h2 id="share-title">{esc(u['share'])}</h2>
    <form method="dialog">
      <button class="tool-share-close" type="submit" aria-label="{esc(u['close'])}">×</button>
    </form>
  </div>
  <div class="tool-share-link">
    <input type="url" aria-label="{esc(u['page_link'])}" value="{esc(page_url)}" readonly>
    <button class="btn" type="button" data-copy-link data-copied="{esc(u['copied'])}" data-copy-fallback="{esc(u['copy_fallback'])}" autofocus>{esc(u['copy'])}</button>
  </div>
  <p class="tool-share-status" role="status"></p>
  <figure>
    {qr_svg(page_url)}
    <figcaption>{esc(u['scan'])}</figcaption>
  </figure>
</dialog>
"""

# ---------- blocks ----------
def lead_paragraphs(lead, key):
    paragraphs = [lead] if isinstance(lead, str) else lead
    return "".join(f'<p data-key="{key + (f".{i}" if i > 1 else "")}">{rich(t)}</p>'
                   for i, t in enumerate(paragraphs, 1))

def intro_bullets(bullets, key):
    items = "".join(li_html(item, f"{key}-bullet-{i}") for i, item in enumerate(bullets, 1))
    return f'<ul class="intro-bullets">{items}</ul>'


def head(b, key):
    out = '<div class="head">'
    heading = b.get("heading_html")
    if b.get("label"):
        label = f'{KZ}{esc(b["label"])}'
        if heading:
            out += f'<span class="label">{label}</span>'
        else:
            out += f'<h2 class="label" data-key="{key}-h">{label}</h2>'
    if heading:
        anchor = f' id="{esc(b["heading_id"])}" data-tool-anchor tabindex="-1"' if b.get("heading_id") else ""
        out += f'<h2{anchor} data-key="{key}-h">{heading}</h2>'
    if credit := b.get("attribution"):
        out += f'<p class="attr">{esc(credit)}</p>'
    if b.get("lead"): out += lead_paragraphs(b["lead"], f"{key}-p")
    if bullets := b.get("intro_bullets"):
        out += intro_bullets(bullets, key)
    return out + "</div>"
def section(b, inner, cls=""):
    c = (cls + (" paper" if b.get("paper") else "")).strip()
    anchor = f' id="{esc(b["section_id"])}" data-tool-anchor' if b.get("section_id") else ""
    return '<section%s%s><div class="wrap">%s</div></section>' % (anchor, ' class="%s"' % c if c else "", inner)

def li_html(item, key, marker="", *, ordered=False):
    text = item if isinstance(item, str) else item["t"]
    attrs = ' class="labelled-instruction"' if ordered and text.startswith("**") else ""
    if isinstance(item, str): return f'<li data-key="{key}"{attrs}>{marker}{rich(item)}</li>'
    sub = "".join("<li>%s</li>" % rich(s) for s in item.get("sub", []))
    nested = f"<ul>{sub}</ul>" if sub else ""
    if dialogue := item.get("dialogue"):
        leader = esc(dialogue["leader"])
        people = esc(dialogue["people"])
        pairs = "".join(
            f'<li><div class="dialogue-pair"><p><b>{leader}:</b> {rich(prompt)}</p>'
            f'<p><b>{people}:</b> {rich(response)}</p></div></li>'
            for prompt, response in dialogue["pairs"]
        )
        nested += f'<ul class="handbook-dialogue">{pairs}</ul>'
    accent = f' style="--arrow-accent:var(--{esc(item["arrow_color"])})"' if marker and item.get("arrow_color") else ""
    anchor = f' id="{esc(item["id"])}"' if item.get("id") else ""
    return f'<li data-key="{key}"{attrs}{accent}{anchor}>{marker}{rich(item["t"])}{nested}</li>'

def verse_figure(verse, key="verse"):
    return (f'<figure class="verse"><blockquote><p data-key="{key}">{esc(verse["text"])}</p></blockquote>'
            f'<figcaption>{esc(verse["ref"])}</figcaption></figure>')

def contextual_action(label, href, *, partnership=False):
    attr = ' data-partnership' if partnership else ''
    return (f'<div class="context-action"><a class="step-action" href="{esc(href)}"{attr}>'
            f'<span>{esc(label)}</span></a></div>')


def library_action(movement, lang):
    labels = {
        "abide": ("Explore Abide tools", "Orodja za prebivanje"),
        "sow": ("Explore Sow tools", "Orodja za sejanje"),
        "root": ("Explore Root tools", "Orodja za ukoreninjenje"),
        "grow": ("Explore Grow tools", "Orodja za rast"),
        "harvest": ("Explore Harvest tools", "Orodja za žetev"),
        "leaders": ("Explore network tools", "Oglejte si orodja za mrežo"),
    }
    target = "leaders" if movement in ("serve", "steward", "collaborate") else movement
    return contextual_action(labels[target][0 if lang == "en" else 1], UI[lang]["index"] + "#" + target)


def text_content(b, k):
    paragraphs = []
    for i, entry in enumerate(b["paragraphs"], 1):
        key = f"{k}.{i}"
        if isinstance(entry, str):
            paragraphs.append(f'<p data-key="{key}">{rich(entry)}</p>')
        else:
            paragraphs.append(f'<blockquote class="pullquote"><p data-key="{key}">'
                              f'{rich(entry["quote"])}</p></blockquote>')
    if b.get("bullets"):
        paragraphs.append(intro_bullets(b["bullets"], k))
    if summary := b.get("count_summary"):
        labels = [{"h": f'{item["count"]} {item["title"]}'} for item in summary["items"]]
        paragraphs.append(truths(labels, k + "-summary", summary["label"]))
    if verse := b.get("verse"):
        paragraphs.append(verse_figure(verse))
    if label := b.get("partnership"):
        paragraphs.append(contextual_action(label, "#tool-contact", partnership=True))
    return (head(b, k) if b.get("heading_html") else "") + "".join(paragraphs)

def b_text(b, k):
    return section(b, text_content(b, k), "intro")


def b_verse(b, k):
    return section(b, verse_figure(b, k), "verse-section")


def b_illustration(b, k):
    return section(b, f'<figure><img src="{esc(b["src"])}" alt="{esc(b["alt"])}" data-key="{k}-image" '
                   f'width="{b["width"]}" height="{b["height"]}" loading="lazy"></figure>', "tool-illustration")
def b_screenshots(b, k):
    figures = []
    for i, shot in enumerate(b["items"], 1):
        figures.append(
            f'<figure><img src="{esc(shot["src"])}" alt="{esc(shot["alt"])}" '
            f'width="{b["width"]}" height="{b["height"]}" loading="lazy">'
            f'<figcaption data-key="{k}.{i}"><b>{esc(shot["title"])}</b> {esc(shot["caption"])}</figcaption></figure>'
        )
    return section(b, head(b, k) + '<div class="screenshot-grid">' + "".join(figures) + '</div>')

def truths(items, key, label=None):
    attrs = f' role="list" aria-label="{esc(label)}"' if label else ""
    rows = []
    for i, item in enumerate(items, 1):
        detail = f'<span data-key="{key}.{i}">{rich(item["t"])}</span>' if item.get("t") else ""
        rows.append(f'<li><b data-key="{key}.{i}-h">{esc(item["h"])}</b>{detail}</li>')
    return f'<ul class="truths"{attrs}>{"".join(rows)}</ul>'


def b_triplet(b, k):
    closing = "".join(f'<p class="list-closing" data-key="{k}-closing-{i}">{rich(t)}</p>'
                      for i, t in enumerate(b.get("closing", []), 1))
    return section(b, head(b, k) + truths(b["items"], k) + closing)


def b_myfriends_overview(b, k, lang, current):
    svg = ElementTree.parse(ROOT / "public" / b["artwork"].lstrip("/")).getroot()
    # Each ring is clipped differently where the movements intersect. Use this
    # illustration's visible contours, excluding lettering after the first Z.
    paths = {path.get("id"): path.get("d").split("Z", 1)[0] + "Z" for path in svg if path.get("id")}
    cards, links = [], []
    for i, item in enumerate(b["items"], 1):
        practice = PRACTICES[item["id"]]
        card = practice_card(item["id"], lang)
        anchor = esc(practice["anchor"])
        label = esc(card["title_" + lang])
        cards.append(f'<li><a class="tool-card" href="#{anchor}">'
                     f'<span class="tool-title" data-key="{k}.{i}-h">{KZ}{label}</span>'
                     f'<span class="tool-desc" data-key="{k}.{i}">{esc(card["card_" + lang])}</span></a></li>')
    for slug in MYFRIENDS_PAGES:
        if slug == current:
            for item in b["items"]:
                practice = PRACTICES[item["id"]]
                anchor = esc(practice["anchor"])
                links.append(f'<a href="#{anchor}" tabindex="0" aria-label="{esc(practice["title_" + lang])}">'
                             f'<path d="{esc(paths[item["id"]])}"/></a>')
        else:
            region = movement_region(current, slug)
            source = TOOLS_BY_SLUG[slug]
            links.append(f'<a href="{esc(source["url_" + lang])}" tabindex="0" '
                         f'aria-label="{esc(source["title_" + lang])}">{region}</a>')
    cards_html = f'<ul class="tool-cards" role="list">{"".join(cards)}</ul>'
    art = (f'<nav class="myfriends-art" aria-label="{esc(b["nav_label"])}">'
           f'<svg viewBox="{esc(svg.attrib["viewBox"])}">'
           f'<image href="{esc(b["artwork"])}" width="100%" height="100%" aria-hidden="true"/>'
           f'{"".join(links)}</svg></nav>')
    numbered = any(PRACTICES[item["id"]]["number"] for item in b["items"])
    classes = "myfriends-overview" if numbered else "myfriends-overview unnumbered"
    return section(b, f'{head(b, k)}{cards_html}{art}', classes)


def b_cards(b, k):
    arrows = b.get("arrows")
    items = []
    for i, voice in enumerate(b["items"], 1):
        marker = KZ if arrows else f'<span class="n" aria-hidden="true">{i}</span>'
        items.append(f'<li class="voice">{marker}<h3>{esc(voice["name"])} <small>{esc(voice["sub"])}</small></h3>'
                     f'<div><p data-key="{k}.{i}">{rich(voice["text"])}</p>'
                     f'<p class="finger" data-key="{k}.{i}f">{rich(voice["note"])}</p></div></li>')
    body = "".join(items)
    listing = f'<ul class="voices voice-arrows" role="list">{body}</ul>' if arrows else f'<ol class="voices">{body}</ol>'
    return section(b, head(b, k) + listing)
def b_steps(b, k, topics=None, *, before_steps=""):
    out = []
    for i, s in enumerate(b["items"], 1):
        body = ""
        if s.get("t"): body += '<p data-key="%s.%d">%s</p>' % (k, i, rich(s["t"]))
        if paragraphs := s.get("paragraphs"):
            body += "<div>" + "".join(
                f'<p data-key="{k}.{i}p{j}">{rich(paragraph)}</p>'
                for j, paragraph in enumerate(paragraphs, 1)
            ) + "</div>"
        if s.get("bullets"):
            bullets = "<ul>%s</ul>" % "".join(li_html(x, f"{k}.{i}.{j}") for j, x in enumerate(s["bullets"], 1))
            if image := s.get("bullet_image"):
                bullets = (f'<div class="step-bullet-illustration">{bullets}'
                           f'<img src="{esc(image["src"])}" alt="{esc(image["alt"])}" '
                           f'width="{image["width"]}" height="{image["height"]}" loading="lazy"></div>')
            body += bullets
        if s.get("topic_intro") or s.get("topic_links"):
            links = overview_links([dict(href="#" + topic["id"], title=topic.get("link_label", topic["title"]))
                                    for topic in topics["items"]])
            intro = f'<p data-key="{k}.{i}-topic-intro">{rich(s["topic_intro"])}</p>' if s.get("topic_intro") else ""
            body += (f'<div class="step-topics">{intro}'
                     f'<nav class="topic-links" aria-label="{esc(topics["heading_html"])}">{links}</nav></div>')
        if s.get("quote"): body += '<p class="quote" data-key="%s.%dq">%s</p>' % (k, i, esc(s["quote"]))
        if action := s.get("action"):
            body += (f'<a class="step-action" href="#{esc(action["target"])}" data-key="{k}.{i}-action">'
                     f'<span>{esc(action["label"])}</span></a>')
        anchor = f' id="{esc(s["id"])}" data-tool-anchor' if s.get("id") else ''
        out.append('<li class="step"%s><span class="n" aria-hidden="true">%d</span><h3 data-key="%s.%d-h">%s</h3>%s</li>' % (anchor, i, k, i, rich(s["h"]), body))
    closing = list_closing(b, k)
    return section(b, head(b, k) + before_steps + '<ol class="step-list">%s</ol>' % "".join(out) + closing, "process-section")
def list_closing(b, k):
    return f'<p class="list-closing" data-key="{k}-closing">{rich(b["closing"])}</p>' if b.get("closing") else ""
def b_list(b, k):
    arrows = b.get("arrows")
    attrs = ' class="blist"'
    if arrows:
        attrs = ' class="arrow-list" role="list"'
    elif b.get("bullets"):
        attrs = ""
    items = "".join(li_html(x, f"{k}.{i}", KZ if arrows else "") for i, x in enumerate(b["items"], 1))
    heading = (f'<h2 class="list-subheading" data-key="{k}-h">{rich(b["subheading"])}</h2>'
               if b.get("subheading") else head(b, k))
    inner = heading + f'<ul{attrs}>{items}</ul>' + list_closing(b, k)
    if b.get("panel"):
        inner = f'<div class="list-panel">{inner}</div>'
    return section(b, inner, "stacked-list" if b.get("stacked_titles") else "")
def b_notes(b, k):
    items = "".join(li_html(item, f"{k}.{i}") for i, item in enumerate(b["items"], 1))
    return section(b, head(b, k) + f'<ul class="notes-list">{items}</ul>', "tool-notes")
def reference_html(item, dbs_url):
    ref = esc(item["ref"])
    if not dbs_url:
        return ref
    return f'<a class="scripture-ref" href="{dbs_url}?mode=facilitate&amp;ref={quote(item["ref"], safe="")}">{ref}</a>'


def scripture_practice_rows(group, key, columns, dbs_url):
    headers = "".join(f'<th role="columnheader" scope="col">{esc(label)}</th>' for label in columns)
    rows = []
    for i, item in enumerate(group["items"], 1):
        practice = "<br>".join(overview_links([link]) for link in item.get("practice", []))
        rows.append(f'<tr role="row"><th role="rowheader" scope="row" data-key="{key}.{i}">{rich(item["t"])}</th>'
                    f'<td role="cell">{reference_html(item, dbs_url)}</td><td role="cell">{practice}</td></tr>')
    return (f'<table class="scripture-practice" role="table" aria-labelledby="{key}-heading"><colgroup><col><col><col></colgroup>'
            f'<thead role="rowgroup"><tr role="row">{headers}</tr></thead><tbody role="rowgroup">{"".join(rows)}</tbody></table>')


def topic_paper(block, index):
    """Start opposite the introduction, alternating the full-width topic bands."""
    return bool(block.get("paper")) != bool(index % 2)


def b_topics(b, k):
    topics = []
    for i, topic in enumerate(b["items"], 1):
        paragraphs = "".join(f'<p data-key="{k}.{i}.{j}">{rich(t)}</p>'
                             for j, t in enumerate(topic["paragraphs"], 1))
        if scripture := topic.get("scripture"):
            paragraphs += (f'<h4>{esc(b["scripture_heading"])}</h4>'
                           f'<p data-key="{k}.{i}-scripture">{rich(scripture)}</p>')
        if resource := topic.get("resource"):
            paragraphs += f'<h4 data-key="{k}.{i}-resource">{rich(resource)}</h4>'
        if questions := topic.get("questions"):
            items = "".join(li_html(question, f"{k}.{i}-q{j}", KZ) for j, question in enumerate(questions, 1))
            paragraphs += f'<h4>{esc(b["questions_heading"])}</h4><ul class="arrow-list" role="list">{items}</ul>'
        anchor = esc(topic["id"])
        surface = " paper" if topic_paper(b, i) else ""
        topics.append(f'<article class="tool-topic{surface}" aria-labelledby="{anchor}"><div class="wrap">'
                      f'<h3 id="{anchor}" tabindex="-1" data-key="{k}.{i}-h">{esc(topic["title"])}</h3>'
                      f'{paragraphs}</div></article>')
    response = f'<p class="topic-response" data-key="{k}-response">{rich(b["response"])}</p>' if b.get("response") else ""
    surface = " paper" if b.get("paper") else ""
    return (f'<section class="tool-topics"><div class="topic-intro{surface}"><div class="wrap">'
            f'{head(b, k)}{response}</div></div>{"".join(topics)}</section>')


def source_scripture_set(tool_id, set_id, lang):
    source = json.loads((ROOT / "content/tools" / f"{tool_id}.json").read_text(encoding="utf-8"))
    return next(block for block in source[lang]["blocks"]
                if block["type"] == "groups" and block.get("id") == set_id)


def handbook_scripture_groups(entries):
    groups = []
    title = None
    for entry in entries:
        if isinstance(entry, str):
            continue
        if "heading" in entry:
            title = entry["heading"]
            continue
        numbered = "steps" in entry
        rows = entry["steps"] if numbered else entry["items"]
        items = []
        for row in rows:
            topic, reference = row.split(": ", 1)
            items.append(dict(t=topic, ref=reference))
        groups.append(dict(h=title, items=items, numbered=numbered))
        title = None
    return groups


def scripture_library(lang):
    library = json.loads((ROOT / "content/tools/svetopisemski-sklopi.json").read_text(encoding="utf-8"))
    return next(block for block in library[lang]["blocks"] if block.get("scripture_cards"))


def library_set(section, lang):
    """Resolve the same localized definition for the library, a guide or its picker."""
    if source := section.get("source_tool"):
        return source_scripture_set(source, section["id"], lang)
    groups = section.get("groups") or handbook_scripture_groups(section.get("content", []))
    result = dict(heading_html=esc(section["title"]), single_set=True, groups=groups)
    if targets := section.get("practice_targets"):
        acts = source_scripture_set("kako-postati-mikrocerkev", "acts-2-scripture-set", lang)
        result["practice_columns"] = acts["practice_columns"]
        links = {link["href"].rsplit("/", 1)[-1]: link for group in acts["groups"]
                 for row in group["items"] for link in row.get("practice", [])}
        for key, practice in PRACTICES.items():
            links[key] = dict(title="MyFriends · " + practice["title_" + lang], href=practice["url_" + lang])
        for group in groups:
            for row in group["items"]:
                if target := targets.get(row["t"]):
                    row["practice"] = [links[target]]
    return result


def reference_translations(lang):
    """Match catalogue rows by bilingual set ID and position, including localized verse numbers."""
    other = "sl" if lang == "en" else "en"
    targets = {s["id"]: s for s in scripture_library(other)["sections"]}
    translations = {}
    for section in scripture_library(lang)["sections"]:
        source = library_set(section, lang)["groups"]
        target = library_set(targets.pop(section["id"]), other)["groups"]
        if [len(g["items"]) for g in source] != [len(g["items"]) for g in target]:
            raise ValueError(f'Unpaired Scripture rows in {section["id"]}')
        for left, right in zip(source, target):
            for item, equivalent in zip(left["items"], right["items"]):
                translations.setdefault(item["ref"], set()).add(equivalent["ref"])
    if targets:
        raise ValueError(f"Unpaired Scripture sets: {sorted(targets)}")
    # Keep the original text if different sets give conflicting translations.
    return {ref: next(iter(matches)) for ref, matches in translations.items() if len(matches) == 1}


def curated_passages(ids, lang):
    sections = {s["id"]: s for s in scripture_library(lang)["sections"]}
    for key in ids:
        section = sections[key]
        group, = library_set(section, lang)["groups"]
        if group.get("h"):
            raise ValueError(f"{key} has internal headings, use passages_from")
        yield {**group, "id": key, "h": section["title"]}


def other_dbs_sets(curated_ids, lang):
    block = scripture_library(lang)
    standalone_categories = {"sets-exploring-jesus", "sets-discipleship-and-community"}
    collections = []
    for category in block["categories"]:
        category_id = category["id"]
        grouped = category_id not in standalone_categories
        category_passages = []
        for section in block["sections"]:
            if section["id"] in curated_ids or section["category"] != category_id:
                continue
            groups = library_set(section, lang)["groups"]
            subset = section["title"] if grouped else ""
            aliases = section.get("search_aliases", {})
            passages = []
            for group in groups:
                theme = " · ".join(filter(None, (subset, group.get("h"))))
                for item in group["items"]:
                    topic = re.sub(r"\[([^\[\]]+)\]\(/viri/[^)]+\)", r"\1", item["t"])
                    passage = dict(topic=topic, reference=item["ref"], theme=theme)
                    if alias := aliases.get(item["t"]) or aliases.get(section["title"]):
                        passage["alias"] = alias
                    passages.append(passage)
            if grouped:
                category_passages.extend(passages)
            else:
                collections.append(dict(title=section["title"], passages=passages,
                                        numbered=any(group.get("numbered") for group in groups)))
        if category_passages:
            collections.append(dict(title=category["title"], passages=category_passages, numbered=False, grouped=True))
    return collections


def meeting_scripture_set(source, lang):
    if section_id := source.get("section"):
        tool = json.loads((ROOT / "content/tools" / f'{source["tool"]}.json').read_text(encoding="utf-8"))
        section = next(group for block in tool[lang]["blocks"] if block["type"] == "handbook"
                       for group in block["sections"] if group["id"] == section_id)
        return library_set(section, lang)
    return source_scripture_set(source["tool"], source["id"], lang)


def meeting_stages_with_shared_notes(stages, source_tool, lang):
    tool = json.loads((ROOT / "content/tools" / f"{source_tool}.json").read_text(encoding="utf-8"))
    source_stages = next(block["stages"] for block in tool[lang]["blocks"] if block["type"] == "dbs")
    shared = {}
    for stage in source_stages:
        for note in stage.get("notes", []):
            entry = dict(note)
            if anchor := entry.pop("anchor_prompt", None):
                entry["prompt"] = stage["prompts"][anchor - 1]
            shared[entry["prompt"]] = entry
    result = []
    for stage in stages:
        local = {note["prompt"]: note for note in stage.get("notes", [])}
        notes = [
            {**shared.get(prompt, {}), **local.get(prompt, {})}
            for prompt in stage["prompts"] if prompt in shared or prompt in local
        ]
        result.append({**stage, "notes": notes})
    return result


def scripture_group_rows(items, key, *, numbered=False, dbs_url=None):
    rows = []
    for j, item in enumerate(items, 1):
        body = (f'<em style="font-style:normal" data-key="{key}.{j}">{esc(item["t"])}</em>'
                f'<span>{reference_html(item, dbs_url)}</span>')
        if numbered:
            body = f'<div class="scripture-row">{body}</div>'
        rows.append(f'<li>{body}</li>')
    if numbered:
        return f'<ol class="scripture-numbered">{"".join(rows)}</ol>'
    return f'<ul style="list-style:none;margin:0;padding:0">{"".join(rows)}</ul>'

def group_cards(b, k, *, heading_tag="h3", dbs_url=None):
    gs = []
    for gi, g in enumerate(b["groups"], 1):
        if columns := b.get("practice_columns"):
            key = f"{k}.{gi}"
            gs.append(f'<div class="group"><{heading_tag} id="{key}-heading" data-key="{key}-h">'
                      f'{KZ}{esc(g["h"])}</{heading_tag}>'
                      + scripture_practice_rows(g, key, columns, dbs_url) + '</div>')
            continue
        key = f"{k}.{gi}"
        rows = scripture_group_rows(g["items"], key, numbered=g.get("numbered", False), dbs_url=dbs_url)
        heading = (f'<{heading_tag} data-key="{key}-h">{KZ}{esc(g["h"])}</{heading_tag}>'
                   if g.get("h") else "")
        gs.append(f'<div class="group">{heading}{rows}</div>')
    classes = "groups scripture-cards single-set" if b.get("single_set") else "groups scripture-cards"
    return f'<div class="{classes}">{"".join(gs)}</div>'
def embedded_group_cards(b, key, lang):
    # The catalog supplies its own DBS destination for the same passage data.
    if not b.get("meeting_tool"):
        return group_cards(b, key)
    destination = TOOLS_BY_SLUG[b["meeting_tool"]]["url_" + lang]
    hint = f'<p class="scripture-hint" data-key="{key}-hint">{esc(b["meeting_hint"])}</p>'
    return hint + group_cards(b, key, dbs_url=destination)


def b_groups(b, k, lang=None):
    inner = head(b, k) + embedded_group_cards(b, k, lang)
    if b.get("id"):
        inner = f'<div id="{esc(b["id"])}" data-tool-anchor>{inner}</div>'
    return section(b, inner)
def b_chips(b, k):
    return section(b, head(b, k) + '<ul class="chips">%s</ul>' % "".join('<li data-key="%s.%d">%s</li>' % (k, i, esc(x)) for i, x in enumerate(b["items"], 1)))
def b_questions(b, k):
    qs = b["items"]
    qli = "".join('<li%s data-key="%s.%d">%s</li>' % (' class="wide"' if (b.get("wide_last") and i == len(qs)) else "", k, i, rich(q)) for i, q in enumerate(qs, 1))
    nxt = ""
    if b.get("next"):
        nxt = '<div class="next"><small>%s</small><span data-key="%s-next">%s</span></div>' % (esc(b.get("next_label", "")), k, rich(b["next"]))
    return section(b, head(b, k) + '<ol class="qs">%s</ol>' % qli + nxt)
def region_directory(config):
    regions = json.loads((ROOT / "content" / "tracking-regions.json").read_text(encoding="utf-8"))
    rows = []
    for region in regions:
        names = "".join(f'<li>{esc(name)}</li>' for name in region["places"])
        districts = f'<small>{esc(config["districts_label"])}</small>' if region.get("districts") else ""
        rows.append(f'<div class="region-row"><dt><span lang="sl">{esc(region["name"])}</span>{districts}</dt>'
                    f'<dd><ul lang="sl" role="list">{names}</ul></dd></div>')
    return (f'<details class="region-directory"><summary>{esc(config["label"])}'
            '<span class="region-toggle" aria-hidden="true">+</span></summary>'
            f'<dl>{"".join(rows)}</dl></details>')

def b_callout(b, k, lang):
    link, instruction = b.get("link"), b.get("instruction")
    if link or instruction or b.get("action") or b.get("first_step"):
        classes = "next-action next-reflection" if instruction else "next-action"
        body = lead_paragraphs(b.get("paragraphs") or b["text"], k)
        if directory := b.get("region_directory"):
            paragraphs = b["paragraphs"]
            after = directory["after_paragraph"]
            body = (lead_paragraphs(paragraphs[:after], k) + region_directory(directory)
                    + "".join(f'<p data-key="{k}.{i}">{rich(p)}</p>'
                              for i, p in enumerate(paragraphs[after:], after + 1)))
        followup = f'<p data-key="{k}-instruction">{rich(instruction)}</p>' if instruction else ""
        button = (f'<a class="btn" href="{esc(guide_link(link["href"]))}" data-key="{k}-link">'
                  f'{esc(link["label"])}</a>') if link else ""
        label = b.get("label")
        if b.get("first_step"):
            label = "Vaš prvi korak" if lang == "sl" else "Your First Step"
        heading = f'<h2 data-key="{k}-h">{esc(label)}</h2>' if label else ""
        return section(b, f'<div class="{classes}"><div class="head">'
                       f'{heading}{body}'
                       f'{followup}</div>{button}</div>', "next-section")
    if paragraphs := b.get("paragraphs"):
        body = "".join(f'<p data-key="{k}.{i}">{rich(p)}</p>' for i, p in enumerate(paragraphs, 1))
    else:
        body = f'<span data-key="{k}">{rich(b["text"])}</span>'
    callout = f'<div class="next"><small>{esc(b.get("label", ""))}</small>{body}</div>'
    if lead := b.get("lead"):
        return section(b, f'<p data-key="{k}-lead">{rich(lead)}</p>' + callout, "intro callout-with-lead")
    return section(b, callout)

def b_municipalities(b, k):
    image = (f'<img src="{esc(b["src"])}" alt="{esc(b["title"])}" data-key="{k}-title" '
             f'width="{b["width"]}" height="{b["height"]}">')
    return section(b, f'<figure>{image}</figure>', "municipalities-map")


def b_group_map(b, k, lang):
    regions = json.loads((ROOT / "content/tracking-regions.json").read_text(encoding="utf-8"))
    directory = esc(json.dumps(regions, ensure_ascii=False, separators=(",", ":")))
    if lang == "en":
        field, placeholder, search = "Municipality or Ljubljana district", "e.g. Kamnik or Šiška", "Search"
        districts, country, close = "Ljubljana districts", "Slovenia", "Show all of Slovenia"
        legend = ("Municipalities with groups", "Where groups are forming", "Where a group could start")
    else:
        field, placeholder, search = "Občina ali četrtna skupnost v Ljubljani", "npr. Kamnik ali Šiška", "Poiščite"
        districts, country, close = "Četrtne skupnosti v Ljubljani", "Slovenija", "Prikažite vso Slovenijo"
        legend = ("Občine s skupinami", "Kjer se skupine oblikujejo", "Kjer se lahko začne skupina")
    return f'''<section class="mapsec" id="obcine" aria-labelledby="{k}-title" data-resource-municipality-map>
    <div class="wrap">
      <div class="maphead">
        <h2 id="{k}-title" data-key="{k}-title">{esc(b['title'])}</h2>
        <form class="finder" id="finder" autocomplete="off">
          <label class="municipality-field-label" for="obcina">{esc(field)}</label>
          <input id="obcina" list="obcine-list" placeholder="{esc(placeholder)}" enterkeyhint="search">
          <datalist id="obcine-list"></datalist><button class="btn" type="submit">{esc(search)}</button>
        </form>
      </div>
      <div class="mapstage" data-regions="{directory}" data-districts="{districts}">
        <div class="map-window"><div class="gmap" id="gmap"></div></div>
        <div class="mcard" id="mcard" role="status" aria-atomic="true">
          <button type="button" class="map-close" aria-label="{close}" hidden>{DISCLOSURE_ICON}</button>
          <span class="st" id="mSt"></span><b id="mName">{country}</b><p id="mText"></p>
          <div class="legend">
            <span><svg aria-hidden="true" viewBox="-80 -70 160 140"><path fill="currentColor"/></svg><span>{legend[0]}</span><strong id="nE">0</strong></span>
            <span><svg aria-hidden="true" viewBox="-80 -70 160 140"><path fill="var(--harvest)"/></svg><span>{legend[1]}</span><strong id="nF">0</strong></span>
            <span><svg aria-hidden="true" viewBox="-80 -70 160 140"><path fill="none" stroke="var(--mid)" stroke-width="14"/></svg><span>{legend[2]}</span><strong id="nV">0</strong></span>
          </div>
          <div class="region-count"></div><a class="btn warm" id="mBtn" hidden></a>
        </div>
      </div>
    </div>
  </section>'''


def dbs_process_open(lang, k):
    return ('<div class="dbs-process paper"><div class="wrap">'
            + head({"label": UI[lang]["process"]}, f"{k}-process") + '</div>')


def b_dbs(b, k, lang):
    stages = b["stages"]
    links = [(f"{k}-stage-{i}", stage["title"]) for i, stage in enumerate(stages, 1)]
    if b.get("passages"):
        links.append((f"{k}-passages", b["passages_title"]))
    jumps = "".join(f'<a href="#{target}" data-key="{k}-nav-{i}">{esc(label)}</a>'
                    for i, (target, label) in enumerate(links, 1))
    if b.get("related"):
        related = b["related"]
        jumps += (f'<a href="{esc(related["url"])}" data-key="{k}-related">'
                  f'{esc(related["label"])}</a>')
    out = [f'<div class="wrap"><nav class="dbs-nav" aria-label="{esc(b["nav_label"])}">{jumps}</nav></div>',
           dbs_process_open(lang, k)]
    for i, stage in enumerate(stages, 1):
        key = f"{k}-stage-{i}"
        prompts = "".join(f'<li data-key="{key}-prompt-{j}">{rich(prompt)}</li>'
                          for j, prompt in enumerate(stage["prompts"], 1))
        notes = ""
        if stage.get("notes"):
            entries = "".join(
                f'<dt data-key="{key}-topic-{j}">{rich(note["prompt"])}</dt>'
                f'<dd data-key="{key}-note-{j}">{rich(note["text"])}</dd>'
                for j, note in enumerate(stage["notes"], 1)
            )
            intro = ""
            if i == 1 and b.get("notes_intro"):
                intro = f'<p data-key="{k}-notes-intro">{rich(b["notes_intro"])}</p>'
            notes = (f'<details class="dbs-notes"><summary data-key="{key}-summary">'
                     f'{esc(b["notes_title"])}</summary>{intro}<dl>{entries}</dl></details>')
        lead = f'<p class="dbs-context" data-key="{key}-lead">{rich(stage["lead"])}</p>' if stage.get("lead") else ""
        closing = f'<p class="dbs-context" data-key="{key}-closing">{rich(stage["closing"])}</p>' if stage.get("closing") else ""
        out.append(f'<section class="dbs-stage" id="{key}"><div class="wrap"><div class="dbs-card">'
                   f'<h2 data-key="{key}-title"><span aria-hidden="true">{i}</span>{esc(stage["title"])}</h2>'
                   f'{lead}<ol class="dbs-prompts">{prompts}</ol>{closing}{notes}</div></div></section>')
    out.append('</div>')
    if b.get("tips"):
        out.append(b_list(dict(heading_html=esc(b["tips_title"]), items=b["tips"]), f"{k}-tips"))
    if b.get("passages"):
        passages = b_groups(dict(heading_html=esc(b["passages_title"]), lead=b.get("passages_intro"),
                                 groups=b["passages"]), f"{k}-sets")
        out.append(f'<div id="{k}-passages" class="dbs-passages">{passages}</div>')
    if b.get("group_tips"):
        out.append(b_list(dict(heading_html=esc(b["group_tips_title"]), items=b["group_tips"]),
                          f"{k}-group-tips"))
    return "".join(out)


def b_three_circles(b, k):
    if image := b.get("image"):
        video = b["video"]
        return section(
            b,
            f'<p data-key="{k}-intro">{rich(b["intro"])}</p>'
            f'<figure><img src="{esc(image["src"])}" alt="{esc(b["description"])}" '
            f'width="{image["width"]}" height="{image["height"]}"></figure>'
            f'<p data-key="{k}-closing">{rich(b["closing"])}</p>'
            f'<p data-key="{k}-video"><a href="{esc(video["href"])}">{esc(video["label"])}</a>'
            f' {esc(video["followup"])}</p>',
            "intro circles-static",
        )
    template = (ROOT / "scripts/three-circles.svg").read_text(encoding="utf-8")
    fields = {name: esc(b[name]) for name in ("title", "description", "design", "brokenness", "jesus")}
    art = template.format(key=k, **fields)
    replay = f'<button type="button" class="tlink circles-replay" data-key="{k}-replay" hidden>{esc(b["replay"])}</button>'
    return section(b, f'<figure class="circles-figure">{art}{replay}</figure>'
                      '<script src="/viri/three-circles.js" defer></script>')


def b_prayer_wheel(b, k):
    wheel = (f'<img class="prayer-wheel" src="{esc(b["artwork"])}" '
             f'alt="{esc(b["heading_html"])}" width="1000" height="1000">')
    svg = ElementTree.parse(ROOT / "public" / b["artwork"].lstrip("/")).getroot()
    ns = {"svg": "http://www.w3.org/2000/svg"}
    # The first layer groups the wedges by color. Read them clockwise from the start arrow.
    wedges = svg.find("svg:g", ns).findall("./svg:g//svg:path", ns)
    clockwise = (0, 8, 4, 2, 6, 10, 1, 9, 5, 3, 7, 11)
    if len(wedges) != len(clockwise) or len(b["items"]) != len(clockwise):
        raise ValueError(f'Expected 12 Prayer Wheel wedges and steps for {b["artwork"]}')
    links = []
    for i, index in enumerate(clockwise, 1):
        label = f'{i}. {b["items"][i - 1]["h"]}'
        path = esc(wedges[index].attrib["d"])
        links.append(f'<a href="#{esc(b["items"][i - 1]["id"])}" tabindex="0" aria-label="{esc(label)}"><path d="{path}"/></a>')
    controls = f'<svg class="prayer-wheel-links" viewBox="{esc(svg.attrib["viewBox"])}">{"".join(links)}</svg>'
    figure = f'<figure class="prayer-wheel-figure">{wheel}{controls}</figure>'
    return b_steps(b, k, before_steps=figure)


def overview_links(links):
    return "".join(f'<a href="{esc(guide_link(link["href"]))}">{esc(link["title"])}</a>' for link in links)


def overview_nav(groups, label):
    links = overview_links([dict(href="#" + group["id"], title=group.get("topic", group["title"])) for group in groups])
    return f'<div class="wrap"><nav class="overview-nav" aria-label="{esc(label)}">{links}</nav></div>'


def animated_pathway(art, lang):
    # The approved SVG coordinates already match the five transparent link paths.
    # Keep the site's viewBox and insert the animation behind those links.
    folder = ROOT / "scripts/pathway-animation"
    svg = ElementTree.fromstring(art)
    svg.insert(0, ElementTree.parse(folder / f"{lang}.svg").getroot())
    label = "Ponovno predvajaj animacijo" if lang == "sl" else "Replay animation"
    # Run beside the diagram so the first paint shows the mark even on a slow connection.
    playback = (folder / "playback.js").read_text(encoding="utf-8")
    return (ElementTree.tostring(svg, encoding="unicode")
            + f'<button type="button" class="journey-replay" aria-label="{label}" hidden>'
            '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
            '<path d="M3.5 4v6H10M4 10a8.3 8.3 0 1 1 .8 6.3"/></svg></button>'
            f'<script>\n{playback}</script>')


def pathway_overview_art(b):
    from build_viri import SL, EN, MOVES, artwork_diagram, diagram, index_diagram

    labels = SL if b["lang"] == "sl" else EN
    if b.get("movement_diagram"):
        return index_diagram(labels)

    if asset := b.get("diagram_artwork"):
        names = {**labels["mv"], **labels["rg"]}
        links = [(key, f"#{key}", names[key]) for key in (*MOVES, "serve", "collaborate", "steward")]
        return artwork_diagram(asset, labels["diagram_label"], links)

    ids = {group["id"] for group in b["groups"]}
    return re.sub(r'href="#(abide|sow|root|grow|harvest|serve|steward|collaborate)"',
                  lambda m: m[0] if m[1] in ids else f'href="{b["related_href"]}#{m[1]}"', diagram(labels))


def pathway_role_details(group, key, preview, action, share):
    detail = group["detail"]
    content = [lead_paragraphs(detail["intro"], f"{key}-detail")]
    for i, block in enumerate(detail["sections"], 1):
        block_key = f"{key}-detail-{i}"
        content.append(f'<h4 data-key="{block_key}-h">{esc(block["heading"])}</h4>')
        if items := block.get("items"):
            bullets = "".join(li_html(item, f"{block_key}-sign-{j}") for j, item in enumerate(items, 1))
            content.append(f'<ul class="pathway-role-signs">{bullets}</ul>')
        content.append(lead_paragraphs(block["paragraphs"], block_key))
        if quote := block.get("quote"):
            content.append(f'<blockquote>{lead_paragraphs(quote, f"{block_key}-quote")}</blockquote>')
    return (f'<details class="pathway-role"><summary><h3 data-key="{key}-h">{esc(group["title"])}</h3>'
            f'{DISCLOSURE_ICON}</summary>{share}<div class="pathway-role-content">{"".join(content)}{action}</div></details>'
            f'<div class="pathway-role-preview">{preview}</div>')


def b_pathway_overview(b, k, *, diagram_in_hero=False, share_url=None):
    groups = b["groups"]
    art = "" if diagram_in_hero else pathway_overview_art(b)
    roles_heading = b.get("roles_heading")
    movements = b.get("movement_diagram")
    content = "" if diagram_in_hero else (
        section(b, f'<div class="overview-diagram">{art}</div>') + overview_nav(groups, b["nav_label"])
    )
    if roles_heading:
        content += ('<section class="pathway-roles" aria-labelledby="pathway-roles-title">'
                    f'<div class="paper pathway-roles-heading"><div class="wrap"><h2 id="pathway-roles-title" '
                    f'data-key="{k}-h">{esc(roles_heading)}</h2></div></div>')
    elif movements:
        content += '<div class="pathway-movements">'
    for i, group in enumerate(groups, 1):
        key = f"{k}-group-{i}"
        paragraph_lang = f' lang="{esc(group["paragraph_lang"])}"' if group.get("paragraph_lang") else ""
        paragraphs = "".join(f'<p{paragraph_lang} data-key="{key}-{j}">{rich(p)}</p>' for j, p in enumerate(group["paragraphs"], 1))
        action = library_action(group["id"], b["lang"]) if roles_heading or movements else ""
        if roles_heading:
            share = section_share(share_url, group["id"], group["title"], b["lang"])
            group_content = pathway_role_details(group, key, paragraphs, action, share)
        else:
            links = f'<div class="overview-tools">{overview_links(group["tools"])}</div>' if group.get("tools") else ""
            group_content = head(dict(heading_html=esc(group["title"])), key) + paragraphs + links + action
        content += (f'<section class="intro overview-section" id="{esc(group["id"])}"><div class="wrap">'
                    f'{group_content}</div></section>')
    if roles_heading:
        return content + "</section>"
    if movements:
        return content + "</div>"
    return content


def challenge_resource(resource, lang, descriptions):
    if isinstance(resource, dict):
        return {f"url_{lang}": resource["href"], f"title_{lang}": resource.get("label", resource["title"]),
                f"card_{lang}": resource["desc"]}
    slug, _, anchor = resource.partition("#")
    tool = TOOLS_BY_SLUG[slug]
    if not anchor:
        return tool

    if slug in MYFRIENDS_PAGES:
        if PRACTICES[anchor]["parent"] != slug:
            raise ValueError(f"Incorrect MyFriends parent: {resource}")
        return practice_card(anchor, lang)

    destination = json.loads((ROOT / "content/tools" / f"{slug}.json").read_text(encoding="utf-8"))
    blocks = destination[lang]["blocks"]
    if slug == "odkrivanje-svetega-pisma":
        dbs = next(b for b in blocks if b["type"] == "dbs")
        title = dbs["notes_title"]
        if anchor == "dbs-everyone-shares":
            description = next(t["t"] for t in dbs["group_tips"] if isinstance(t, dict) and t.get("id") == anchor)
        else:
            description = next(n["prompt"] for stage in dbs["stages"] for n in stage["notes"] if n.get("id") == anchor)
    else:
        section = next(b for b in blocks if b.get("section_id") == anchor)
        title = section["heading_html"]
        description = descriptions.get(resource, section["paragraphs"][0])
    return {f"url_{lang}": tool[f"url_{lang}"] + "#" + anchor,
            f"title_{lang}": title, f"card_{lang}": description}


def validate_challenge_ids(tool):
    # Append new IDs to challenge_anchors (use the ID itself if there is no old URL).
    # Never edit or remove a published mapping. Reserve deleted IDs in retired_challenge_ids.
    anchors = tool["challenge_anchors"]
    retired = set(tool["retired_challenge_ids"])
    if not retired <= anchors.keys() or "getting-started" not in anchors.keys() - retired:
        raise ValueError("Invalid retired or missing getting-started challenge ID")
    used = set()
    for current, legacy in anchors.items():
        for name in {current, legacy}:
            if not re.fullmatch(r"[a-z][a-z0-9]*(?:-[a-z0-9]+)*", name) or name in used:
                raise ValueError(f"Invalid or duplicate challenge anchor: {name}")
            used.add(name)
    for lang in ("sl", "en"):
        groups = next(b["groups"] for b in tool[lang]["blocks"] if b["type"] == "challenges")
        seen = set()
        for group in groups:
            if group["id"] in used:
                raise ValueError(f"Challenge anchor conflicts with category {group['id']}")
            for item in group["items"]:
                name = item.get("id")
                if not name or name in seen or name in retired:
                    raise ValueError(f"Missing, duplicate or retired challenge ID in {lang}: {name}")
                seen.add(name)
        if seen != anchors.keys() - retired:
            raise ValueError(f"Challenge IDs do not match the permanent registry in {lang}: "
                             f"{seen ^ (anchors.keys() - retired)}")


def b_challenges(b, k, lang, tool, page_url):
    finder = b.get("finder")
    if finder:
        counts = " ".join(f'data-count-{plural}="{esc(label)}"' for plural, label in finder["counts"].items())
        topics = "".join(
            f'<a href="#{esc(group["id"])}" data-topic="{esc(group["id"])}">'
            f'{KZ}<span>{esc(group["topic_label"])}</span></a>'
            for group in b["groups"])
        reflection = finder["reflection"]
        content = (f'<div class="wrap finder-intro"><p>{rich(finder["intro"])}</p></div>'
                   f'<section class="finder-controls" id="challenge-finder" aria-labelledby="{k}-heading">'
                   f'<div class="wrap"><div class="finder-panel"><p>{esc(reflection["invitation"])}</p>'
                   f'<h2 id="{k}-heading" tabindex="-1">{esc(reflection["questions"])}</h2>'
                   f'<div id="finder-search" role="search" hidden>'
                   f'<label for="challenge-search" class="finder-visually-hidden">{esc(finder["search"])}</label>'
                   f'<div class="finder-search-row">'
                   f'<input id="challenge-search" type="search" placeholder="{esc(finder["placeholder"])}">'
                   f'<button class="tlink" id="clear-search" type="button" hidden>{esc(finder["clear"])}</button></div></div>'
                   f'<nav class="finder-topics" aria-labelledby="{k}-heading">{topics}'
                   f'<a href="#challenge-results" data-topic="" hidden>{esc(finder["browse"])}</a></nav>'
                   f'<a class="finder-starter" id="starter-link" href="#getting-started">'
                   f'{esc(finder["starter"])}</a></div>'
                   f'<p id="finder-status" role="status" {counts} data-empty="{esc(finder["empty"])}"></p>'
                   f'<p id="finder-empty" hidden><a class="tlink" href="#challenge-finder">{esc(finder["reset"])}</a></p>'
                   f'<p class="finder-instructions">{esc(finder["instructions"])}</p>'
                   '</div></section><div id="challenge-results">')
    else:
        content = overview_nav(b["groups"], b["nav_label"])
    for i, group in enumerate(b["groups"], 1):
        key = f"{k}-group-{i}"
        cards = []
        for j, item in enumerate(group["items"], 1):
            item_key = f"{key}-{j}"
            indicator = DISCLOSURE_ICON if finder else ""
            alias = ""
            if finder:
                item_id = item["id"]
                legacy = tool["challenge_anchors"][item_id]
                if legacy != item_id:
                    alias = f'<span class="challenge-anchor" id="{legacy}" aria-hidden="true"></span>'
            prompt = f'<summary data-key="{item_key}-prompt">{alias}{esc(item["prompt"])}{indicator}</summary>'
            guidance = f'<p data-key="{item_key}-guidance">{rich(item["guidance"])}</p>'
            if finder:
                share = section_share(page_url, item_id, finder["share"], lang, "challenge")
                if len(item["resources"]) > 2:
                    raise ValueError(f"Too many featured tools for {item_id}")
                resources = [challenge_resource(resource, lang, finder.get("card_descriptions", {}))
                             for resource in item["resources"]]
                coaching = (f'<a class="tlink challenge-coaching" data-coaching href="#tool-contact">'
                            f'{esc(finder["coaching"])}</a>'
                            if item.get("coaching") else "")
                next_step = (
                    f'<li><div class="tool-card challenge-next">'
                    f'<span class="tool-title" data-key="{item_key}-heading">{KZ}{esc(b["preview_title"])}</span>'
                    f'<span class="tool-desc" data-key="{item_key}-action">{rich(item["action"])}</span>'
                    '</div></li>')
                resources_html = tool_cards(resources, lang, leading_card=next_step, guide=True)
                cards.append(
                    f'<details id="{item_id}" data-search="{esc(item["search_terms"])}" class="challenge">{prompt}{share}'
                    f'<div class="challenge-preview"><div class="challenge-guidance">{guidance}</div>'
                    f'<div class="challenge-resources">{resources_html}</div>{coaching}'
                    '</div></details>')
            else:
                resources = "".join(
                    f'<a class="challenge-resource" href="{esc(resource["href"])}" data-key="{item_key}-resource-{n}">'
                    f'<b>{esc(resource.get("label", resource["title"]))}</b><span>{esc(resource["desc"])}</span></a>'
                    for n, resource in enumerate(item["resources"], 1))
                preview_title = f'<h3 data-key="{item_key}-heading">{esc(b["preview_title"])}</h3>'
                cards.append(f'<details name="{k}-challenges" class="challenge">{prompt}'
                             f'<div class="challenge-preview">{preview_title}{guidance}{resources}</div></details>')
            if finder and item_id == "getting-started":
                from resource_v2 import label
                # Move the original entry, keeping its ID, answer and links intact.
                starter = (f'<section class="challenge-group" id="starter" data-parent="{esc(group["id"])}">'
                           '<div class="wrap"><div class="challenge-group-card"><div class="head">'
                           f'<p>{label("izzivi/starter/title",lang)}</p><h2>{label("izzivi/starter/subtitle",lang)}</h2></div>'
                           f'<div class="challenge-list">{cards.pop()}</div></div></div></section>')
                content = content.replace('<div id="challenge-results">','<div id="challenge-results">'+starter)
        section_body = head(dict(heading_html=esc(group["title"])), key) + "".join(cards)
        if finder:
            section_body = (f'<div class="challenge-group-card"><div class="head"><p>{esc(group["title"])}</p>'
                            f'<h2>{esc(group["topic"])}</h2></div>'
                            f'<div class="challenge-list">{"".join(cards)}</div></div>')
        content += (f'<section class="challenge-group" id="{esc(group["id"])}">'
                    f'<div class="wrap">{section_body}</div></section>')
    if finder:
        content += '</div>'
    script = versioned_asset("/viri/challenge-finder.js") if finder else "/viri/challenges.js"
    return content + f'<script src="{script}" defer></script>'


def b_reflection_form(b, k):
    items = "".join(
        f'<article class="reflection-prompt"><h3 data-key="{k}-{i}-title">{esc(item["title"])}</h3>'
        f'<p data-key="{k}-{i}-prompt">{rich(item["prompt"])}</p><div class="reflection-lines" aria-hidden="true"></div></article>'
        for i, item in enumerate(b["items"], 1))
    return section(b, f'<div class="reflection-prompts">{items}</div>')


def handbook_resources(resources, lang):
    tools = []
    for resource in resources:
        if isinstance(resource, str):
            tools.append(TOOLS_BY_SLUG[resource])
        else:
            tools.append({f"card_title_{lang}": resource["title"], f"url_{lang}": resource["href"],
                          f"card_{lang}": resource["description"]})
    return f'<div class="handbook-resources">{tool_cards(tools, lang, guide=True)}</div>'


def handbook_content(entries, key):
    parts = []
    for index, entry in enumerate(entries, 1):
        item_key = f"{key}.{index}"
        if isinstance(entry, str):
            parts.append(f'<p data-key="{item_key}">{rich(entry)}</p>')
        elif "heading" in entry:
            subanchor = f' id="{esc(entry["id"])}" tabindex="-1"' if entry.get("id") else ""
            parts.append(f'<h3{subanchor} data-key="{item_key}">{esc(entry["heading"])}</h3>')
        elif "links" in entry:
            links = "".join(f'<li>{overview_links([link])}</li>' for link in entry["links"])
            parts.append(f'<ul>{links}</ul>')
        elif "arrows" in entry:
            items = "".join(li_html(item, f"{item_key}.{i}", KZ) for i, item in enumerate(entry["arrows"], 1))
            parts.append(f'<ul class="arrow-list" role="list">{items}</ul>')
        else:
            tag = "ol" if "steps" in entry else "ul"
            items = entry["steps"] if tag == "ol" else entry["items"]
            rows = "".join(li_html(item, f"{item_key}.{i}", ordered=tag == "ol")
                           for i, item in enumerate(items, 1))
            parts.append(f'<{tag}>{rows}</{tag}>')
    return parts


def meeting_note_extras(note, key, lang, page_url):
    parts = handbook_content([{"items": note["items"]}], f"{key}-bullets") if note.get("items") else []
    if followup := note.get("followup"):
        parts.append(f'<p data-key="{key}-followup">{rich(followup)}</p>')
    if guide := note.get("handbook_guide"):
        source = json.loads((ROOT / "content/tools" / f'{guide["tool"]}.json').read_text(encoding="utf-8"))
        entries = next(group["content"] for block in source[lang]["blocks"] if block["type"] == "handbook"
                       for group in block["sections"] if group["id"] == guide["section"])
        start = next(i for i, entry in enumerate(entries) if isinstance(entry, dict) and entry.get("id") == guide["id"])
        end = next((i for i in range(start + 1, len(entries))
                    if isinstance(entries[i], dict) and "heading" in entries[i]), len(entries))
        self_link = re.compile(r"\[([^\[\]\n]+)\]\(" + re.escape(page_url) + r"\)")
        guide_entries = [self_link.sub(r"\1", entry) if isinstance(entry, str) else entry
                         for entry in entries[start + 1:end]]
        guide_body = "".join(handbook_content(guide_entries, f"{key}-guide"))
        parts.append(f'<details class="dbs-note-guide"><summary class="dbs-toggle">'
                     f'{esc(entries[start]["heading"])}{DISCLOSURE_ICON}</summary>{guide_body}</details>')
    return "".join(parts)


def handbook_scripture_content(group, key, lang, *, heading_tag="h3", dbs_url=None):
    entries = group.get("content", [])
    parts = handbook_content((entry for entry in entries if isinstance(entry, str)), key)
    scripture_set = library_set(group, lang)
    if scripture_set.get("lead"):
        parts.append(lead_paragraphs(scripture_set["lead"], f"{key}-lead"))
    if scripture_set["groups"]:
        parts.append(group_cards(scripture_set, f"{key}-set", heading_tag=heading_tag, dbs_url=dbs_url))
    return parts


def scripture_set_disclosure(group, key, lang, alternate):
    anchor = esc(group["id"])
    title = esc(group["title"])
    description = rich(group["description"])
    dbs_url = TOOLS_BY_SLUG["odkrivanje-svetega-pisma"][f"url_{lang}"]
    body = "\n".join(handbook_scripture_content(group, key, lang, heading_tag="h4", dbs_url=dbs_url))
    share = UI[lang]["section_share"]
    # Search has always accepted the set title in either language.
    aliases = list(group.get("search_aliases", {}).values())
    other_title = alternate["title"]
    if previous := alternate.get("search_aliases", {}).get(other_title):
        aliases.append(previous)
    aliases = " ".join(aliases)
    search = f' data-aliases="{esc(aliases)}"' if aliases else ""
    return (f'<div class="set-item" data-alt-title="{esc(other_title)}"{search}><button class="set-share" type="button" aria-label="{share} — {title}" '
            f'aria-haspopup="dialog" hidden>{ICON_SHARE}</button><details class="scripture-set" id="{anchor}-section">\n'
            f'<summary id="{anchor}" aria-labelledby="{anchor}-title" aria-describedby="{anchor}-description">'
            f'<h3 aria-labelledby="{anchor}-title"><span id="{anchor}-title" data-key="{key}-h">{title}</span>'
            f'<span class="scripture-set-description" id="{anchor}-description" data-key="{key}-description">'
            f'{description}</span>{DISCLOSURE_ICON}</h3></summary>\n'
            f'<div class="scripture-set-passages">{body}</div></details><div class="set-preview" hidden></div></div>')


def scripture_directory(categories, label, lang):
    search_label, placeholder, clear, result_count, no_results = (
        ("Iščite po sklopih", "Naslov, tema ali odlomek", "Počistite",
         "Zadetki ({count})", "Noben sklop ne ustreza iskanju.")
        if lang == "sl" else
        ("Search Scripture sets", "Title, topic, or Bible reference", "Clear",
         "Matching sets ({count})", "No Scripture sets match your search.")
    )
    links = "".join(f'<li><a href="#{esc(category["id"])}">{esc(category["title"])}'
                    '</a></li>' for category in categories)
    recovery = ("Clear search and show all Scripture sets" if lang == "en" else
                "Počistite iskanje in prikažite vse svetopisemske sklope")
    hint = ("Select a reference to open the DBS questions with that passage already selected." if lang == "en" else
            "Ko izberete svetopisemski sklic, se odprejo vprašanja za Odkrivanje Svetega pisma z že izbranim odlomkom.")
    return ('<div class="wrap"><div class="scripture-directory">'
            '<nav class="scripture-category-nav" aria-labelledby="scripture-category-heading">'
            f'<details><summary><h2 id="scripture-category-heading">{esc(label)}{DISCLOSURE_ICON}</h2></summary><ul role="list">{links}</ul></details></nav>'
            '<div class="scripture-search" role="search" hidden>'
            f'<label for="scripture-search">{esc(search_label)}</label>'
            '<div class="scripture-search-field">'
            f'<input id="scripture-search" type="search" placeholder="{esc(placeholder)}" autocomplete="off">'
            f'<button type="button" class="scripture-search-clear" hidden>{esc(clear)}</button></div>'
            f'<p class="scripture-search-status" role="status" data-count="{esc(result_count)}" '
            f'data-empty="{esc(no_results)}"></p>'
            f'<p class="scripture-empty" hidden><a class="tlink" href="#scripture-search">{recovery}</a></p>'
            f'</div></div><p class="scripture-hint">{hint}</p></div>')


def handbook_paper(block, index):
    return block.get("banded", False) and index % 2 == int(block.get("paper_first", False))


def ends_on_paper(blocks, practices=False):
    """The final full-width surface, independent of inset panels and scripts."""
    if not blocks:
        return False
    last = blocks[-1]
    if last["type"] == "topics":
        return topic_paper(last, len(last["items"]))
    if last["type"] == "handbook":
        # Categories finish on the page surface, as does the practice toolbar.
        count = len(last["sections"])
        if last.get("categories") or (count > 1 and (practices or last.get("expandable"))):
            return False
        return handbook_paper(last, count)
    return bool(last.get("paper"))


def needs_major_divider(previous, block, *, after_intro=False):
    """Separate peer teaching sections and full teaching lists after opening prose."""
    if not previous or ends_on_paper([previous]) != bool(block.get("paper")):
        return False
    teaching_list = (after_intro and previous["type"] == "text"
                     and not previous.get("heading_html")
                     and block["type"] in ("list", "triplet")
                     and bool(block.get("heading_html")) and not block.get("panel"))
    peer_sections = all(part.get("heading_html") and not part.get("panel")
                        and part["type"] != "callout" for part in (previous, block))
    return block.get("major_start", teaching_list or peer_sections)


def practice_example(group, practice, lang):
    example = group["example"]
    anchor = esc(group["id"]) + "-example"
    question = esc(UI[lang]["example_question"])
    title = esc(practice["title_" + lang])
    turns = lead_paragraphs(example["turns"], anchor + "-turn")
    return (f'<div class="practice-example" hidden>'
            f'<button type="button" class="tlink" id="{anchor}" aria-expanded="false" '
            f'aria-controls="{anchor}-panel" aria-label="{question} — {title}">'
            f'<span>{question}</span>{DISCLOSURE_ICON}</button>'
            f'<div id="{anchor}-panel" hidden>'
            f'<p data-key="{anchor}-scene"><em>{esc(example["scene"])}</em></p>{turns}</div></div>')


def b_handbook(b, k, lang, practices=None, alternate_blocks=(), formal=False, share_url=None):
    categories = b.get("categories")
    groups = b["sections"]
    content = []
    if intro := b.get("nav_intro"):
        content.append(f'<div class="wrap handbook-nav-intro">{lead_paragraphs(intro, k + "-nav-intro")}</div>')
    if nav_label := b.get("nav_label"):
        nav = scripture_directory(categories, nav_label, lang) if categories else overview_nav(groups, nav_label)
        content.append(nav)
    if categories:
        alternate = {item["id"]: item for block in alternate_blocks if block.get("categories")
                     for item in block["sections"] + block["categories"]}
        for i, category in enumerate(categories, 1):
            anchor = esc(category["id"])
            title = esc(category["title"])
            # End on ivory so the paper-colored related section has a clear boundary.
            band = " paper" if (len(categories) - i) % 2 else ""
            sets = "\n".join(scripture_set_disclosure(group, f"{k}.{j}", lang, alternate[group["id"]])
                             for j, group in enumerate(groups, 1) if group["category"] == category["id"])
            content.append(f'<section class="handbook-section handbook-band scripture-category{band}" '
                           f'aria-labelledby="{anchor}"><div class="wrap"><div class="handbook-copy">'
                           f'<h2 id="{anchor}" data-alt-title="{esc(alternate[anchor]["title"])}" tabindex="-1">{title}</h2>\n{sets}</div></div></section>')
        content.append('<script src="/assets/vendor/qrcode-2.0.4.js" defer></script>')
        content.append('<script src="/viri/bible-reference.js" defer></script>')
        content.append('<script src="/viri/scripture-sets.js" defer></script>')
        return "\n".join(content)
    expandable = practices or b.get("expandable")
    for group_index, group in enumerate(groups, 1):
        anchor = esc(group["id"])
        key = f"{k}.{group_index}"
        if intro := group.get("shared_intro"):
            shared = "".join(handbook_content(intro["content"], f"{key}-shared"))
            content.append(f'<section class="handbook-section handbook-band" id="{intro["id"]}-section">'
                           f'<div class="wrap"><div class="handbook-copy"><h2 id="{intro["id"]}" tabindex="-1">'
                           f'{esc(intro["title"])}</h2>{shared}</div></div></section>')
        tabindex = '' if expandable else ' tabindex="-1"'
        practice = practices[group["id"]] if practices else None
        name = practice["title_" + lang] if practice else group["title"]
        title = esc(name)
        if practice and (number := practice["number"]):
            title = f'<span class="n">{number}</span> {title}'
        heading = f'<h2 id="{anchor}"{tabindex} data-key="{key}-h">{title}</h2>'
        parts = [] if expandable else [heading]
        if verse := group.get("verse"):
            parts.append(verse_figure(verse, f"{key}-verse"))
        entries = group.get("content", [])
        classes = "handbook-section"
        if b.get("scripture_cards"):
            classes += " scripture-sets"
            parts.extend(handbook_scripture_content(group, key, lang))
        else:
            parts.extend(handbook_content(entries, key))
        if label := group.get("partnership"):
            parts.append(contextual_action(label, "#tool-contact", partnership=True))
        if b.get("banded"):
            classes += " handbook-band"
            if handbook_paper(b, group_index):
                classes += " paper"
        resources = group.get("resources", [])
        cards = handbook_resources(resources, lang) if resources else ""
        if practice:
            preview = esc(practice["card_" + lang])
            if group.get("example"):
                parts.append(practice_example(group, practice, lang))
            label = "Preizkusite v praksi" if lang == "sl" else "Put it into practice"
            parts.append(f'<div class="practice-application"><h3>{label}</h3>'
                         f'<p data-key="{key}-application">{rich(group["application"])}</p></div>')
        elif expandable:
            preview = rich(entries[0].split(". ", 1)[0].rstrip(".") + ".")
        if expandable:
            summary = (f'<summary>{heading}{DISCLOSURE_ICON}'
                       f'<span class="practice-preview">{preview}</span></summary>')
        inner = '<div class="handbook-copy">' + "\n".join(parts) + f'</div>{cards}'
        if expandable:
            share = section_share(share_url, group["id"], name, lang)
            inner = f'<details class="pathway-role practice">{summary}{share}{inner}</details>'
        content.append(f'<section class="{classes}" id="{anchor}-section" aria-labelledby="{anchor}">'
                       f'<div class="wrap">{inner}</div></section>')
    if expandable and len(groups) > 1:
        from build_viri import SL, EN
        labels = SL if lang == "sl" else EN
        if formal and lang == "sl":
            labels = dict(SL, expand_all=SL["home_expand_all"], collapse_all=SL["home_collapse_all"])
        targets = " ".join(esc(group["id"]) + "-section" for group in groups)
        divider = '' if handbook_paper(b, len(groups)) else '<hr aria-hidden="true">'
        bulk = (f'<div class="practice-bulk" hidden><div class="wrap">{divider}'
                f'<button type="button" aria-controls="{targets}" '
                f'data-expand="{esc(labels["expand_all"])}" data-collapse="{esc(labels["collapse_all"])}">'
                f'{esc(labels["expand_all"])}</button></div>'
                '<script src="/assets/practice-toggle.js" defer></script></div>')
        content.append(bulk)
    return "\n".join(content)


def hymnal_title(song):
    return f'<span class="hymnal-number">{song["number"]}.</span> <span>{esc(song["title"])}</span>'


def hymnal_translation(song, lang, key, details):
    anchor = f'{esc(song["id"])}-{lang}'
    stanzas = []
    cue = "Refren" if lang == "sl" else "Chorus"
    for i, stanza in enumerate(song["stanzas"], 1):
        chorus = i in song.get("chorus_stanzas", [])
        refrain_lines = song.get("refrain_lines", {}).get(str(i), [])
        lines = []
        for j, line in enumerate(stanza, 1):
            if j in refrain_lines or line == cue or line.startswith(f"{cue} ("):
                lines.append(f'<strong>{esc(line)}</strong>')
            else:
                lines.append(esc(line))
        lyrics = "\n".join(lines)
        if chorus:
            lyrics = f'<strong>{lyrics}</strong>'
        stanzas.append(f'<p class="hymnal-stanza" data-key="{key}.{i}">{lyrics}</p>')
    return (f'<article class="hymnal-translation" lang="{lang}">'
            f'<h2 id="{anchor}" tabindex="-1" data-key="{key}-h">{hymnal_title(song)}</h2>'
            f'<div class="hymnal-verses">{"".join(stanzas)}{details}</div></article>')


def b_hymnal(b, k, tool, lang):
    hymnal = {code: next(block for block in tool[code]["blocks"] if block["type"] == "hymnal")
              for code in ("sl", "en")}
    english_songs = {song["id"]: song for song in hymnal["en"]["songs"]}
    pairs = [{"sl": song, "en": english_songs[song["id"]]} for song in hymnal["sl"]["songs"]]
    links = []
    sections = []
    for i, pair in enumerate(pairs, 1):
        anchor = esc(pair["sl"]["id"])
        key = f"{k}.{i}"
        links.append('<li>' + "".join(
            f'<a href="#{anchor}-{code}" lang="{code}">{hymnal_title(song)}</a>' for code, song in pair.items()) + '</li>')
        credit = f'<p class="hymnal-credit" lang="{lang}" data-key="{key}-credit">{esc(pair[lang]["credit"])}</p>'
        recording = ""
        if recording_url := pair["sl"].get("recording"):
            recording = (f'<p class="hymnal-recording"><a class="btn" lang="{lang}" href="{esc(recording_url)}">'
                         f'{esc(b["recording_label"])}</a></p>')
        translations = (hymnal_translation(pair["sl"], "sl", f"{key}-sl", recording)
                        + hymnal_translation(pair["en"], "en", f"{key}-en", credit))
        classes = "hymnal-song paper" if (len(pairs) - i) % 2 else "hymnal-song"
        sections.append(f'<section class="{classes}" id="{anchor}-section" aria-labelledby="{anchor}-sl {anchor}-en">'
                        f'<div class="wrap" id="{anchor}"><div class="hymnal-lyrics">{translations}</div></div></section>')
    search_label = esc(b["search_label"])
    index = (f'<div class="wrap hymnal-navigation"><div class="hymnal-index" id="song-index">'
             f'<button type="button" class="hymnal-browse" aria-expanded="true" aria-controls="hymnal-song-list" hidden>'
             f'{esc(b["nav_label"])}{DISCLOSURE_ICON}</button>'
             f'<div class="hymnal-search" role="search" hidden><div class="hymnal-search-field">'
             f'<input type="search" aria-label="{search_label}" placeholder="{search_label}" '
             f'aria-controls="hymnal-songs" autocomplete="off" enterkeyhint="search">'
             f'<button type="button" class="hymnal-search-clear" hidden>{esc(b["search_clear"])}</button></div>'
             f'<p role="status" data-empty="{esc(b["search_empty"])}" data-found="{esc(b["search_found"])}"></p></div>'
             f'<ul id="hymnal-song-list" role="list">{"".join(links)}</ul></div></div>')
    intro = []
    if text := b.get("nav_intro"):
        intro.append(f'<div class="wrap"><p class="hymnal-intro" data-key="{k}-nav-intro">{rich(text)}</p></div>')
    return "\n".join([*intro, '<div class="hymnal-library">', index, '<div id="hymnal-songs">', *sections,
                      '</div></div>', f'<script src="{versioned_asset("/viri/hymnal.js")}" defer></script>'])


BLOCKS = dict(text=b_text, illustration=b_illustration, screenshots=b_screenshots, triplet=b_triplet, cards=b_cards, steps=b_steps, list=b_list, notes=b_notes, topics=b_topics, groups=b_groups, chips=b_chips, questions=b_questions, municipalities=b_municipalities, dbs=b_dbs, three_circles=b_three_circles, prayer_wheel=b_prayer_wheel, pathway_overview=b_pathway_overview, reflection_form=b_reflection_form, handbook=b_handbook)

def myfriends_training_section(lang, divider=False):
    copy = MYFRIENDS_TRAINING[lang]
    link = TOOLS_BY_SLUG["myfriends"][f"url_{lang}"]
    section_break = '      <div class="kz-break" aria-hidden="true"></div>\n' if divider else ""
    return f"""<section class="training-invitation" aria-labelledby="myfriends-training-heading">
    <div class="wrap">
{section_break}      <div class="head">
        <h2 id="myfriends-training-heading" data-key="myfriends-training-h">{esc(copy['heading'])}</h2>
        <p data-key="myfriends-training-p">{esc(copy['text'])}</p>
      </div>
      <a class="btn" href="{esc(link)}" data-key="myfriends-training-link">{esc(copy['link'])}</a>
    </div>
  </section>
  """

def tool_ui(tool_id, lang):
    if lang == "sl" and tool_id in {
        "izzivi", "kdo-smo", "pot-delanja-ucencev", "pot-voditeljstva",
        "cas-z-bogom", "prebivajmo-myfriends", "zemljevid-oikos",
        "biti-napolnjen-s-svetim-duhom", "molitev-poslusanja", "molitveni-koledar",
        "sejmo-myfriends", "vizija", "molitev-za-svobodo", "pouk",
        "molitveni-sprehod", "post", "duhovniska-molitev", "multiply-app",
        "odkrivanje-svetega-pisma", "ukoreninimo-se-myfriends", "diagram-treh-krogov",
        "molitev-preobrazbe", "svetopisemski-sklopi",
        "druzinska-miza", "kaj-je-mikrocerkev", "ritem-222", "kako-postati-mikrocerkev",
        "mnozenje-mikrocerkva", "prakse-mikrocerkve", "pesmarica",
        "mentorski-coaching", "pet-sluzb", "pocitek-in-obnova", "mestna-cerkev",
        "zdrave-ekipe", "kolegialni-coaching", "skupni-cas-molitve",
        "srecanja", "spremljanje-gibanja", "zaveza-partnerstva",
    }:
        return dict(UI[lang], more="Poglejte več virov", more_short="Poglejte več",
                    download="Prenesite PDF", print="Natisnite to stran", share="Delite to stran",
                    copy="Kopirajte povezavo", scan="Skenirajte kodo QR z drugo napravo.", close="Zaprite")
    return UI[lang]


def related_section(tool_id, lang, divider=False, *, all_resources=None):
    from build_viri import SL, EN, contact_form

    slugs = RELATED_TOOLS.get(tool_id, [])
    if len(set(slugs)) != 3 or len(slugs) != 3 or tool_id in slugs:
        raise ValueError(f"{tool_id}: list three distinct related resources in content/related-tools.json")
    tools = [TOOLS_BY_SLUG[slug] for slug in slugs]
    if missing := [slug for slug, tool in zip(slugs, tools) if not tool.get(f"url_{lang}")]:
        raise ValueError(f"{tool_id}: related resources without {lang} links: {', '.join(missing)}")
    u = tool_ui(tool_id, lang)
    suffix = u["more"].removeprefix(u["more_short"])
    library_label = f'<span>{esc(u["more_short"])}<span class="library-suffix">{esc(suffix)}</span></span>'
    heading, more, disclosure = esc(u['related']), esc(u['more']), ''
    if all_resources:
        heading += '<span class="trio" aria-hidden="true"><i></i><i></i><i></i></span>'
        more = library_label = all_resources
        disclosure = '<i class="plus" aria-hidden="true"></i>'
    section_break = '      <div class="kz-break" aria-hidden="true"></div>\n' if divider else ""
    return f"""<section class="tool-related paper" aria-labelledby="related-heading">
    <div class="wrap">
{section_break}      <h2 id="related-heading">{heading}</h2>
      {tool_cards(tools, lang, guide=True)}
      <div class="related-actions">
        <button class="btn related-connect" type="button" id="contact-toggle" aria-expanded="false" aria-controls="tool-contact" hidden>{esc(u['connect'])}{disclosure}</button>
        <noscript><a class="btn" href="mailto:info@krizisce.com">{esc(u['connect'])}</a></noscript>
        <a class="btn related-more" href="{u['index']}#tool-library" aria-label="{more}">{library_label}</a>
      </div>
      <div class="related-contact" id="tool-contact" hidden>
        {contact_form(SL if lang == "sl" else EN)}
        <a id="contact-email" href="mailto:info@krizisce.com">info@krizisce.com</a>
      </div>
    </div>
  </section>"""

def build(tool, lang):
    if tool['id'] in ('odkrivanje-svetega-pisma', 'svetopisemski-sklopi'):
        from resource_v2 import tool_page
        return tool_page(tool['id'], lang)
    c, u = tool[lang], tool_ui(tool["id"], lang)
    page_url = f"https://krizisce.com{url(tool, lang)}"
    share_url = page_url if tool["id"] in (*MYFRIENDS_PAGES, "pot-voditeljstva", "prakse-mikrocerkve") else None
    sl_url = url(tool, "sl") if "sl" in tool else "/viri/"
    en_url = url(tool, "en") if "en" in tool else "/viri/en/"
    switch = ('<nav class="lang" aria-label="Jezik / Language"><a href="%s" lang="sl" hreflang="sl"%s>SL</a><a href="%s" lang="en" hreflang="en"%s>EN</a></nav>'
              % (sl_url, ' aria-current="page"' if lang == "sl" else "", en_url, ' aria-current="page"' if lang == "en" else ""))
    alt = "".join('<link rel="alternate" hreflang="%s" href="https://krizisce.com%s">\n' % (l, url(tool, l)) for l in ("sl", "en") if l in tool)
    finder = next((b["finder"] for b in c["blocks"] if b.get("finder")), None)
    has_pdf = lang in tool.get("pdf", {})
    download_button = ""
    if has_pdf:
        download = finder["download"] if finder else u["download"]
        compact_download = "PDF" if "bookmark_pdf" in tool else u["download"]
        download_button = f'        <a class="btn tool-pdf-download" href="{pdf_url(tool, lang)}" download aria-label="{esc(download)}">{ICON_DL}<span>{esc(download)}</span><span class="compact-label">{esc(compact_download)}</span></a>\n'
    verse = ""
    if c.get("verse"):
        verse = f'      {verse_figure(c["verse"])}\n'
    css = CSS
    block_types = {b["type"] for b in c["blocks"]}
    has_examples = any(group.get("example") for b in c["blocks"] if b["type"] == "handbook"
                       for group in b["sections"])
    if has_examples:
        css += (ROOT / "scripts/practice-examples.css").read_text(encoding="utf-8")
    if tool["id"] == "pet-sluzb":
        css += (ROOT / "scripts/fivefold.css").read_text(encoding="utf-8")
    if any(b["type"] == "list" and b.get("panel") for b in c["blocks"]):
        css += (ROOT / "scripts/list-panel.css").read_text(encoding="utf-8")
    if any(isinstance(item, dict) and item.get("arrow_color")
           for b in c["blocks"] if b["type"] == "list" and b.get("arrows") for item in b["items"]):
        css += (ROOT / "scripts/arrow-colors.css").read_text(encoding="utf-8")
    if any(b.get("stacked_titles") for b in c["blocks"]):
        css += (ROOT / "scripts/gatherings.css").read_text(encoding="utf-8")
    if any(b.get("region_directory") for b in c["blocks"]):
        css += (ROOT / "scripts/region-directory.css").read_text(encoding="utf-8")
    if any(isinstance(entry, dict) and "quote" in entry for b in c["blocks"] if b["type"] == "text" for entry in b["paragraphs"]):
        css += (ROOT / "scripts/pullquote.css").read_text(encoding="utf-8")
    for block_type, stylesheet in (("dbs", "dbs.css"), ("three_circles", "three-circles.css"),
                                   ("prayer_wheel", "prayer-wheel.css"), ("screenshots", "screenshots.css"),
                                   ("illustration", "illustration.css"), ("notes", "notes.css"), ("topics", "topics.css"),
                                   ("municipalities", "municipalities-map.css"),
                                   ("myfriends_overview", "myfriends-overview.css"),
                                   ("myfriends_overview", "practice-disclosure.css")):
        if block_type in block_types:
            css += (ROOT / "scripts" / stylesheet).read_text(encoding="utf-8")
    if block_types & {"pathway_overview", "challenges", "reflection_form", "handbook"}:
        css += (ROOT / "scripts/viri-overviews.css").read_text(encoding="utf-8")
    pathway_hero = tool.get("pathway_hero")
    expandable = any(b.get("expandable") for b in c["blocks"])
    if expandable:
        css += (ROOT / "scripts/practice-disclosure.css").read_text(encoding="utf-8")
        css += ".practice h3[id],#safeguarding{scroll-margin-block-start:16px}.practice summary h2{overflow-wrap:anywhere}\n"
    partnership = any(b.get("partnership") or any(g.get("partnership") for g in b.get("sections", []))
                      for b in c["blocks"])
    if pathway_hero or partnership:
        css += ".context-action{display:flex;justify-content:flex-end}\n"
    if pathway_hero or expandable or "myfriends_overview" in block_types:
        css += (ROOT / "scripts/disclosure.css").read_text(encoding="utf-8")
    if pathway_hero:
        from build_viri import ART_CSS
        css += ART_CSS + (ROOT / "scripts/pathway-hero.css").read_text(encoding="utf-8")
    elif any(b.get("diagram_artwork") for b in c["blocks"]):
        css += "\n.overview-diagram .pathway-art a:hover path{fill:rgba(51,92,125,.14)}\n"
    if "handbook" in block_types:
        css += (ROOT / "scripts/handbook.css").read_text(encoding="utf-8")
    if any(b["type"] == "handbook" and b.get("banded") for b in c["blocks"]):
        css += (ROOT / "scripts/handbook-bands.css").read_text(encoding="utf-8")
    if any(b.get("practice_columns") or any(g.get("source_tool") for g in b.get("sections", []))
           for b in c["blocks"]):
        css += (ROOT / "scripts/scripture-practice.css").read_text(encoding="utf-8")
    set_fields = ("scripture_cards", "passage_ids", "passages", "passages_from")
    if "groups" in block_types or any(b.get(field) for b in c["blocks"] for field in set_fields):
        css += (ROOT / "scripts/scripture-sets.css").read_text(encoding="utf-8")
    if any(b["type"] == "handbook" and b.get("categories") for b in c["blocks"]):
        css += (ROOT / "scripts/scripture-categories.css").read_text(encoding="utf-8")
    if any(item.get("bullet_image") for b in c["blocks"] if b["type"] == "steps" for item in b["items"]):
        css += (ROOT / "scripts/step-illustration.css").read_text(encoding="utf-8")
    if "hymnal" in block_types:
        css += (ROOT / "scripts/hymnal.css").read_text(encoding="utf-8")
    if any(stage.get("lead") or stage.get("closing")
           for block in c["blocks"] for stage in block.get("stages", [])):
        css += '\n.dbs-context{margin:0;padding:14px clamp(16px,3vw,30px);color:var(--ink-soft)}'
    entry = TOOLS_BY_SLUG[tool["id"]]
    family = entry["family"]
    has_meeting_modes = family == "meeting"
    bookmark_button = ""
    if "bookmark_pdf" in tool:
        bookmark_url = pdf_url({"pdf": tool["bookmark_pdf"]}, lang)
        label = esc(DBS_UI[lang]["bookmark"])
        short = "Zaznamek" if lang == "sl" else "Bookmark"
        bookmark_button = (f'        <a class="btn dbs-bookmark" href="{bookmark_url}" download aria-label="{label}">'
                           f'{ICON_DL}<span>{label}</span><span class="compact-label">{short}</span></a>\n')
    topics = next((b for b in c["blocks"] if b["type"] == "topics"), None)
    practices = {item["id"]: PRACTICES[item["id"]] for block in c["blocks"]
                 if block["type"] == "myfriends_overview" for item in block["items"]}
    renderers = {**BLOCKS, "groups": lambda b, k: b_groups(b, k, lang),
                 "callout": lambda b, k: b_callout(b, k, lang),
                 "myfriends_overview": lambda b, k: b_myfriends_overview(b, k, lang, tool["id"]), "verse": b_verse,
                 "handbook": lambda b, k: b_handbook(b, k, lang, practices,
                    tool.get("sl" if lang == "en" else "en", {}).get("blocks", ()),
                    formal=tool["id"] in (*MYFRIENDS_PAGES, "prakse-mikrocerkve"), share_url=share_url),
                 "dbs": lambda b, k: b_dbs(b, k, lang),
                 "hymnal": lambda b, k: b_hymnal(b, k, tool, lang),
                 "challenges": lambda b, k: b_challenges(b, k, lang, tool, page_url),
                 "group_map": lambda b, k: b_group_map(b, k, lang), "steps": lambda b, k: b_steps(b, k, topics)}
    hero_class, hero_start, hero_end = "", "", ""
    final_paper = ends_on_paper(c["blocks"], practices)
    meeting_guide_divider = False
    if has_meeting_modes:
        meeting, *guide_blocks = c["blocks"]
        if ids := meeting.get("passage_ids"):
            meeting = {**meeting, "passages": list(curated_passages(ids, lang))}
        scripture_set = None
        curated_ids = {collection["id"] for collection in meeting.get("passages", [])}
        if source := meeting.get("passages_from"):
            scripture_set = meeting_scripture_set(source, lang)
            curated_ids.add(source.get("section") or source["id"])
            if hint := meeting.get("passage_hint"):
                scripture_set = dict(scripture_set, meeting_tool=tool["id"], meeting_hint=hint)
            if scripture_set.get("practice_columns") or scripture_set.get("meeting_tool"):
                css += (ROOT / "scripts/scripture-practice.css").read_text(encoding="utf-8")
        if note_source := meeting.get("notes_from"):
            meeting = {**meeting, "stages": meeting_stages_with_shared_notes(meeting["stages"], note_source, lang)}
        # The process is on paper. An empty guide wrapper leaves it visible.
        final_paper = ends_on_paper(guide_blocks) if guide_blocks else not meeting.get("group_tips")
        if meeting.get("passages") or scripture_set:
            meeting_guide_divider = not final_paper
            final_paper = False  # The Scripture library is on the page surface.
        other_sets = other_dbs_sets(curated_ids, lang) if curated_ids else ()
        guide_body = "\n  ".join(renderers[b["type"]](b, f"b{i}") for i, b in enumerate(guide_blocks, 2))
        body = render_dbs_lead(meeting, "b1", lang, rich, b_list,
                               lambda block, key: embedded_group_cards(block, key, lang),
                               dbs_process_open(lang, "b1"),
                               intro=lead_paragraphs(meeting["guide_intro"], "b1-intro"),
                               note_extras=lambda note, key: meeting_note_extras(note, key, lang, url(tool, lang)),
                               guide_divider=meeting_guide_divider,
                               stage_icons=tool.get("stage_icons"), coaching=tool["id"] in ("mentorski-coaching", "kolegialni-coaching"),
                               extra_guide=guide_body, scripture_set=scripture_set, other_sets=other_sets)
        if curated_ids:
            translations = json.dumps(reference_translations(lang), ensure_ascii=False, separators=(",", ":"))
            body += ('<script type="application/json" class="dbs-reference-translations">'
                     + translations.replace("<", "\\u003c") + '</script>')
            library = scripture_library(lang)
            if library.get("reference_aliases") or library.get("book_aliases"):
                aliases = dict(books=library.get("book_aliases", {}), refs=library.get("reference_aliases", {}))
                body += ('<script type="application/json" class="dbs-reference-aliases">'
                         + json.dumps(aliases, ensure_ascii=False).replace("<", "\\u003c") + '</script>')
        css += (ROOT / "scripts/dbs-lead.css").read_text(encoding="utf-8")
    elif pathway_hero:
        intro, overview, *closing_blocks = c["blocks"]
        art = pathway_overview_art(overview)
        if tool["id"] == "pot-delanja-ucencev" and overview.get("movement_diagram"):
            css += (ROOT / "scripts/pathway-animation/hero.css").read_text(encoding="utf-8")
            art = animated_pathway(art, lang)
        hero_class = " pathway-hero"
        hero_start = '<div class="pathway-hero-heading">\n      '
        paragraphs = [p.get("home_intro", p) if isinstance(p, dict) else p for p in intro["paragraphs"]]
        if overview.get("movement_diagram"):
            hero_class += " pathway-hero-movements"
            lead_count = 1
        else:
            lead_count = len(paragraphs) - 1
        lead_content = text_content({**intro, "paragraphs": paragraphs[:lead_count]}, "b1")
        closing_content = "".join(
            lead_paragraphs(paragraph, f"b1.{i}")
            for i, paragraph in enumerate(paragraphs[lead_count:], lead_count + 1)
        )
        hero_end = ('      </div>\n'
                    f'      <div class="overview-diagram">{art}</div>\n'
                    f'      <div class="intro pathway-hero-copy">{lead_content}</div>\n'
                    f'      <div class="intro pathway-hero-closing">{closing_content}</div>\n')
        body = "\n  ".join([b_pathway_overview(overview, "b2", diagram_in_hero=True, share_url=share_url), *(
            renderers[b["type"]](b, f"b{i}") for i, b in enumerate(closing_blocks, 3)
        )])
    else:
        parts = []
        previous = None
        for i, block in enumerate(c["blocks"], 1):
            if needs_major_divider(previous, block, after_intro=(i == 2)):
                surface = " paper" if block.get("paper") else ""
                parts.append(f'<div class="major-divider{surface}"><div class="wrap">'
                             '<div class="kz-break" aria-hidden="true"></div></div></div>')
            parts.append(renderers[block["type"]](block, f"b{i}"))
            previous = block
        body = "\n  ".join(parts)
    if has_examples:
        body += f'<script src="{versioned_asset("/viri/practice-examples.js")}" defer></script>'
        body += '<script src="/assets/vendor/qrcode-2.0.4.js" defer></script>'
    if practices or expandable or any(b.get("roles_heading") for b in c["blocks"]):
        script = "/viri/myfriends-practices.js"
        if not practices:
            script = versioned_asset(script)
        body += f'<script src="{script}" defer></script>'
    page_class = ' class="dbs-resource"' if has_meeting_modes else ""
    hero_lead = ""
    if lead := c.get("hero_lead"):
        hero_lead = f'      <div class="myfriends-lead">{lead_paragraphs(lead, "b1-p")}</div>\n'
    short_print, short_share = u["print"].split()[0], u["share"].split()[0]
    page_action = download_button or f'        <button class="btn" type="button" onclick="window.print()" aria-label="{esc(u["print"])}"><span>{esc(u["print"])}</span><span class="compact-label">{short_print}</span></button>\n'
    app_action = ""
    app_lead = ""
    if tool.get("app_url"):
        app_lead = f'      <p class="app-lead">{esc(c["desc"])}</p>\n'
        app_action = (f'        <a class="btn tool-app" href="{esc(tool["app_url"])}">'
                      f'{esc(c["app_label"])}</a>\n')
    hero_content = f"""{app_lead}      <div class="ctas">
{app_action}{page_action}{bookmark_button}        <button class="btn tool-share-open" type="button" aria-haspopup="dialog" aria-label="{esc(u['share'])}">{ICON_SHARE}<span>{esc(u['share'])}</span><span class="compact-label">{short_share}</span></button>
      </div>
"""
    if attribution := c.get("attribution"):
        hero_content += f'      <p class="attr">{esc(attribution)}</p>\n'
    title = f'<h1 data-key="title">{c["title_html"]}</h1>'
    if has_meeting_modes:
        title = (f'<div class="dbs-heading">{title}<button class="btn dbs-share-guide" type="button" '
                 f'aria-haspopup="dialog" aria-label="{esc(u["share"])}" hidden>{ICON_SHARE}</button></div>')
        first_meeting = any(stage.get("returning_prompts") for stage in meeting["stages"])
        hero_content = f'      {render_dbs_modes(lang, c.get("facilitation_label"), first_meeting=first_meeting, mentor=tool["id"] == "mentorski-coaching")}\n{hero_content}'
    if share_url or finder:
        kind = "challenge" if finder else "section"
        css += (ROOT / "scripts/section-share.css").read_text(encoding="utf-8")
        body += (f'<div class="{kind}-feedback" role="status" data-copied="{esc(u["section_copied"])}" '
                 f'data-failed="{esc(u["section_failed"])}"></div>'
                 f'<script src="{versioned_asset("/viri/section-share.js")}" defer></script>')
    if finder:
        css += (ROOT / "scripts/challenge-finder.css").read_text(encoding="utf-8")
        page_class = ' class="challenge-finder"'
    training = ""
    if tool.get("myfriends_training"):
        training = myfriends_training_section(lang, divider=not final_paper)
        final_paper = False
    related = related_section(tool["id"], lang, divider=final_paper)
    has_divider = any('class="kz-break' in part for part in (body, training, related))
    has_group_map = "group_map" in block_types
    brand_script = '<script src="/assets/brand.js" defer></script>\n' if has_divider or has_group_map else ""
    divider_scripts = """
<script src="/assets/kit.js" defer></script>
<script>document.addEventListener('DOMContentLoaded', () => KZ.breaks(), {once: true});</script>
""".lstrip() if has_divider else ""
    map_assets = f"""
<link rel="stylesheet" href="{versioned_asset('/assets/municipality-map.css')}">
<link rel="stylesheet" href="{versioned_asset('/viri/regional-map.css')}">
<script src="/assets/groups.js" defer></script>
<script src="{versioned_asset('/viri/regional-geometry.js')}" defer></script>
<script src="{versioned_asset('/assets/municipality-map.js')}" defer></script>
<script src="{versioned_asset('/viri/regional-map.js')}" defer></script>
""".lstrip() if has_group_map else ""
    css += (ROOT / "scripts/tool-desktop.css").read_text(encoding="utf-8")
    contact_script = versioned_asset("/viri/contact.js") if partnership else "/viri/contact.js"
    share_script = "/assets/tool-share.js"
    if tool["id"] == "svetopisemski-sklopi":
        share_script = versioned_asset(share_script)
    card_stylesheet = "/assets/resource-cards.css"
    if finder:
        card_stylesheet = versioned_asset(card_stylesheet)
    page_class += f' data-family="{family}"'
    css = "@layer base {\n" + css + "\n}"
    design = ('<script src="/assets/resource-theme.js"></script>\n'
              '<link rel="stylesheet" href="/assets/resource-design.css">\n')
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(c['title_plain'])} | Križišče</title>
<meta name="description" content="{esc(c['desc'])}">
<!-- Generated by scripts/build_tool.py from content/tools/{tool['id']}.json. Hidden for now: noindex, not linked, not in the sitemap (see /viri/* in _headers). -->
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#F8F3E8">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Križišče">
<meta property="og:title" content="{esc(c['title_plain'])}">
<meta property="og:description" content="{esc(c['og_desc'])}">
<meta property="og:image" content="https://krizisce.com/og.png">
<meta property="og:locale" content="{u['locale']}">
{alt}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/fonts.css">
<link rel="stylesheet" href="/assets/shapes.css">
<link rel="stylesheet" href="/assets/resources-layout.css">
<link rel="stylesheet" href="{card_stylesheet}">
<script src="/assets/resources-header.js" defer></script>
<script src="/assets/site.js" defer></script>
<script src="{share_script}" defer></script>
<script src="{contact_script}" defer></script>
{brand_script}{divider_scripts}{map_assets}<style>
{css}
</style>
{design}</head>
<body{page_class}>

<header class="top">
  <div class="wrap">
    <a href="/" aria-label="{esc(u['home'])}"><img src="/assets/logo.svg" alt="Križišče" width="1681" height="356"></a>
    {switch}
  </div>
</header>

<main>
  <section class="hero{hero_class}">
    <div class="wrap">
      {hero_start}<p class="hero-label tool-breadcrumb">
        <a href="{u['index']}">{KZ}<span>{esc(u['index_name'])}</span></a>
        <span aria-hidden="true">/</span>
        <a href="{u['index']}#{library_section(tool['id'])}"><span>{esc(c['category'])}</span></a>
      </p>
      {title}
{hero_content}{hero_lead}{verse}{hero_end}    </div>
  </section>

  {body}

  {training}{related}
</main>

<footer>
  <div class="wrap">
    <a href="/" aria-label="{esc(u['home'])}"><img src="/assets/logo.svg" alt="Križišče" width="1681" height="356"></a>
    <small>{esc(u['credit'])}</small>
    <small><a href="/zasebnost">{esc(u['priv'])}</a></small>
  </div>
</footer>
{share_dialog(page_url, u)}\
</body>
</html>
"""

def main():
    ids = sys.argv[1:] or [p.stem for p in sorted((ROOT / "content/tools").glob("*.json"))]
    for i in ids:
        tool = json.load(open(ROOT / "content/tools" / (i + ".json"), encoding="utf-8"))
        if tool["id"] == "izzivi":
            validate_challenge_ids(tool)
        for lang in ("sl", "en"):
            if lang not in tool: continue
            out = (ROOT / "public" / url(tool, lang).lstrip("/")).with_suffix(".html")
            out.write_text(build(tool, lang), encoding="utf-8")
            print("wrote", out.relative_to(ROOT))


if __name__ == "__main__":
    main()
