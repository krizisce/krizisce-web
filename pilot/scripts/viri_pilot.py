"""Generate the local bilingual Viri proposal using the current library's card data."""
from html import escape as esc
import json
from pathlib import Path
import re
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
CATALOG = json.loads((ROOT / "content/viri-pilot.json").read_text())
TOOLS = {t["id"]: t for t in CATALOG["tools"]}
GROUPS = CATALOG["groups"]

COPY = {
    "en": dict(
        label="Resources", home="Križišče home", heading="What would", emphasis="help today?",
        search="Search resources", example="Search resources", clear="Clear search",
        bible="Lead a Bible conversation", prayer="Pray for friends",
        quick="Quick access", related="Choosing a passage?", browse="Browse by need", expand="Expand all", collapse="Collapse all",
        results="Search results", empty="No matches yet.", hint="Try “DBS” or “prayer”, or browse by need.",
        reset="Browse all resources", path="The Disciple-Making Pathway", show="See the pathway map",
        intro="Choose a movement to find resources for that part of the journey.",
        unsure="Looking for a", next="first step?", contact="Let’s talk",
        message="Choose a challenge you recognize, or ask us to help you get started.",
        explore="Explore challenges", privacy="Privacy", top="Back to top",
        desc="Find tools for prayer, Bible conversations, growing a group and supporting leaders."
    ),
    "sl": dict(
        label="Viri", home="Križišče – domov", heading="Kaj bi vam", emphasis="danes pomagalo?",
        search="Poiščite vir", example="Poiščite vir", clear="Počisti iskanje",
        bible="Vodite pogovor ob Svetem pismu", prayer="Molite za prijatelje",
        quick="Bližnjice", related="Iščete odlomek?", browse="Kaj želite storiti?", expand="Razširi vse", collapse="Strni vse",
        results="Rezultati iskanja", empty="Ni zadetkov.", hint="Poskusite »DBS« ali »molitev« ali izberite temo.",
        reset="Pokaži vse vire", path="Pot delanja učencev", show="Poglejte zemljevid poti",
        intro="Izberite gibanje in poiščite vire za ta del poti.",
        unsure="Kako narediti", next="prvi korak?", contact="Pogovorimo se",
        message="Izberite izziv, ki vam je blizu, ali se obrnite na nas za pomoč pri prvih korakih.",
        explore="Raziščite izzive", privacy="Zasebnost", top="Nazaj na vrh",
        desc="Poiščite vire za molitev, odkrivanje Svetega pisma, rast skupine in podporo voditeljem."
    )
}

ICONS = {
    "search": '<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
    "book": '<path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14"/>',
    "calendar": '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4m-7 8 2 2 4-4"/>',
    "arrow": '<path d="M3 12h17m-6-6 6 6-6 6"/>',
    "clear": '<path d="m6 6 12 12M6 18 18 6"/>',
}

def icon(key):
    return f'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">{ICONS[key]}</svg>'

TRIANGLE = '<i aria-hidden="true" class="kz-s kz-s-ochre disclosure"></i>'

def diagram(lang):
    """Reuse the local pathway outlines as one large tap target per movement."""
    filename = f"pathway-core-{lang}.svg"
    artwork = ET.parse(ROOT.parent / "public/viri" / filename).getroot()
    x, y, w, h = artwork.get("viewBox").split()
    parts = [f'<svg class="pathway" role="group" aria-label="{COPY[lang]["path"]}" viewBox="{x} {y} {w} {h}">',
             f'<image href="/viri/{filename}" x="{x}" y="{y}" width="{w}" height="{h}" aria-hidden="true"/>']
    for group in ("abide", "sow", "root", "grow", "harvest"):
        outline = artwork.find(f".//*[@id='pathway-{group}']").get("d")
        path = re.match(r".*?[zZ]", outline).group()
        parts.append(f'<a href="#{group}" aria-label="{esc(GROUPS[group][lang][1])}"><path d="{esc(path)}"/></a>')
    return "".join(parts) + "</svg>"

def card(tool, lang):
    data = tool[lang]
    terms = [tool["keywords"], tool["en"]["name"], tool["sl"]["name"]]
    group = GROUPS.get(tool["group"])
    if group:
        terms.extend((group["sl"][1], group["en"][1]))
    name = data["name"] + (" (DBS)" if tool["id"] == "odkrivanje-svetega-pisma" else "")
    return (f'<li data-terms="{esc(" ".join(terms))}" data-id="{tool["id"]}">'
            f'<a class="resource" href="{esc(data["url"])}"><span><strong>{esc(name)}</strong>'
            f'<small>{esc(data["desc"])}</small></span>{icon("arrow")}</a></li>')

def quick(lang, slug, label, symbol):
    data = TOOLS[slug][lang]
    name = data["name"] + (" (DBS)" if symbol == "book" else "")
    return (f'<a class="shortcut" href="{esc(data["url"])}"><span class="marker">{icon(symbol)}</span>'
            f'<span><strong>{esc(label)}</strong><small>{esc(name)}</small></span>{icon("arrow")}</a>')

def section(lang, group):
    need, stage = GROUPS[group][lang]
    rows = "".join(card(t, lang) for t in TOOLS.values() if t["group"] == group)
    return (f'<details class="need" id="{group}"><summary id="{group}-title"><strong>{esc(need)}</strong>'
            f'<span class="stage">{esc(stage)}</span>{TRIANGLE}</summary>'
            f'<ul class="items" id="{group}-tools">{rows}</ul></details>')

def page(lang):
    u = COPY[lang]
    switch = "".join(f'<a lang="{l}" hreflang="{l}" href="{url}"'
                     + (' aria-current="page"' if lang == l else '') + f'>{l.upper()}</a>'
                     for l,url in [('sl','/viri/'),('en','/viri/en/')])
    start = "".join(card(t, lang) for t in TOOLS.values() if t['group']=='start' and t['id']!='izzivi')
    challenge = TOOLS["izzivi"]
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Local design pilot. Build with python3 pilot/scripts/viri_pilot.py -->
<meta name="robots" content="noindex,nofollow">
<title>{u['label']} | Križišče</title>
<meta name="description" content="{u['desc']}">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0F243F">
<meta name="theme-color" content="#F8F3E8">
<meta property="og:type" content="website"><meta property="og:site_name" content="Križišče">
<meta property="og:title" content="{u['label']} | Križišče"><meta property="og:description" content="{u['desc']}">
<meta property="og:image" content="https://krizisce.com/og.png"><meta property="og:locale" content="{'sl_SI' if lang=='sl' else 'en_US'}">
<link rel="alternate" hreflang="sl" href="https://krizisce.com/viri/"><link rel="alternate" hreflang="en" href="https://krizisce.com/viri/en/">
<link rel="icon" href="/assets/favicon-core.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/fonts.css">
<link rel="stylesheet" href="/assets/shapes.css">
<link rel="stylesheet" href="/assets/krizisce-theme.css">
<link rel="stylesheet" href="/viri/library.css">
<script defer src="/assets/site.js"></script>
<script defer src="/viri/library.js"></script>
</head>
<body id="top">
<header class="wrap bar">
  <a href="/" aria-label="{u['home']}"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="/assets/logo-dark.svg">
    <img width="109" height="23" src="/assets/logo-core.svg" alt="Križišče">
  </picture></a>
  <nav aria-label="Jezik / Language">{switch}</nav>
</header>
<main class="wrap">
  <div class="finder">
    <div class="hero">
      <div class="mark" aria-hidden="true"><i class="kz-s kz-s-blue"></i><i class="kz-s kz-s-orange"></i><i class="kz-s kz-s-ochre"></i></div>
      <p class="eyebrow">{u['label']}</p>
      <h1 id="finder-title">{u['heading']} <em>{u['emphasis']}</em></h1>
      <div role="search" class="search" hidden>
        {icon("search")}<input type="search" id="tool-search" aria-label="{u['search']}" placeholder="{u['example']}" aria-controls="tool-search-results" enterkeyhint="search" autocomplete="off">
        <button id="clear" hidden type="button" aria-label="{u['clear']}">{icon('clear')}</button>
      </div>
    </div>
    <nav class="shortcuts" aria-labelledby="quick-title">
      <h2 class="eyebrow" id="quick-title">{u["quick"]}</h2>
      {quick(lang,"odkrivanje-svetega-pisma",u["bible"],"book")}
      {quick(lang,"molitveni-koledar",u["prayer"],"calendar")}
    </nav>
  </div>
  <section id="tool-search-results" hidden>
    <h2 tabindex="-1">{u['results']} <span id="count"></span></h2>
    <div id="no-results" hidden><strong>{u['empty']}</strong><p>{u['hint']}</p></div>
    <ul class="items"></ul>
    <aside id="related" hidden><h3>{u['related']}</h3><ul class="items"></ul></aside>
    <button class="link" type="button" id="reset">{u['reset']}</button>
  </section>
  <p class="sr" id="status" role="status"></p>
  <section id="tool-library" aria-labelledby="needs">
    <div class="row"><h2 id="needs">{u['browse']}</h2>
    <button class="link" type="button" id="expand" data-close="{u['collapse']}" hidden>{u['expand']}</button></div>
    {''.join(section(lang,group) for group in GROUPS)}
  </section>
  <section class="next" id="starting-help">
    <div id="start">
      <details id="pathway-tools">
        <summary><strong>{u["show"]}</strong>{TRIANGLE}</summary>
        <div class="overview"><div><h2>{u["path"]}</h2><p>{u["intro"]}</p>{diagram(lang)}</div>
          <ul class="items">{start}</ul>
        </div>
      </details>
    </div>
    <article id="kontakt">
      <i class="corner kz-s kz-s-orange" aria-hidden="true"></i>
      <h2>{u["unsure"]} <em>{u["next"]}</em></h2>
      <p>{u["message"]}</p>
      <div class="actions">
        <a href="{challenge[lang]["url"]}" class="primary">{u["explore"]}</a>
        <a id="contact" href="mailto:info@krizisce.com">{u["contact"]} {icon('arrow')}</a>
      </div>
    </article>
    <template id="challenge">{card(challenge,lang)}</template>
  </section>
</main>
<footer class="wrap"><a href="/zasebnost">{u["privacy"]}</a><a href="#top">{u["top"]} ↑</a></footer>
</body></html>
"""

def build():
    for lang, file in (("sl","index.html"),("en","en/index.html")):
        dest = ROOT.parent / "public/viri" / file
        dest.write_text(page(lang),encoding="utf-8")
        print("wrote", dest.relative_to(ROOT.parent))

if __name__ == "__main__":
    build()
