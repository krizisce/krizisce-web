#!/usr/bin/env python3
"""Generates the /viri/ (Slovene) and /viri/en/ (English) index pages from content/tools.json.
Run from the repo root:  python3 scripts/build_viri.py
Pages are static; no build step on Cloudflare. Commit the generated files."""
import json, math, html, pathlib, re
import xml.etree.ElementTree as ET
from resource_cards import DISCLOSURE_ICON, START, START_HERE, TOOLS, TOOLS_BY_SLUG, tool_card, tool_cards

ROOT = pathlib.Path(__file__).resolve().parent.parent
PATHWAY = json.loads((ROOT / "content/tools/pot-delanja-ucencev.json").read_text(encoding="utf-8"))
esc = html.escape

# ---------- diagram (SVG, logo palette) ----------
CX = CY = 320
def P(r, a):  # angle in degrees clockwise from top
    t = math.radians(a)
    return CX + r * math.sin(t), CY - r * math.cos(t)
def f(v): return "%.1f" % v
def sector(r1, r2, a1, a2, tip=0):
    """annular sector from a1 to a2 (clockwise); optional pointed leading edge."""
    large = 1 if (a2 - a1) > 180 else 0
    x1, y1 = P(r2, a1); x2, y2 = P(r2, a2); x3, y3 = P(r1, a2); x4, y4 = P(r1, a1)
    d = "M%s %s A%s %s 0 %d 1 %s %s" % (f(x1), f(y1), r2, r2, large, f(x2), f(y2))
    if tip:
        xt, yt = P((r1 + r2) / 2, a2 + tip)
        d += " L%s %s" % (f(xt), f(yt))
    d += " L%s %s A%s %s 0 %d 0 %s %s Z" % (f(x3), f(y3), r1, r1, large, f(x4), f(y4))
    return d
def ring(r1, r2):
    return ("M%s %s A%s %s 0 1 1 %s %s A%s %s 0 1 1 %s %s Z M%s %s A%s %s 0 1 0 %s %s A%s %s 0 1 0 %s %s Z" %
            (CX, CY - r2, r2, r2, CX, CY + r2, r2, r2, CX, CY - r2,
             CX, CY - r1, r1, r1, CX, CY + r1, r1, r1, CX, CY - r1))
def textarc(id_, r, a1, a2, rev):
    if rev:
        x1, y1 = P(r, a2); x2, y2 = P(r, a1); sw = 0
    else:
        x1, y1 = P(r, a1); x2, y2 = P(r, a2); sw = 1
    return '<path id="%s" d="M%s %s A%s %s 0 0 %d %s %s" fill="none"/>' % (id_, f(x1), f(y1), r, r, sw, f(x2), f(y2))

MOVES = ["abide", "sow", "root", "grow", "harvest"]
def diagram(L):
    parts = []; defs = []
    mids = [306, 18, 90, 162, 234]
    for i, m in enumerate(MOVES):
        S = mids[i] - 36 + 2
        body_end = S + 62
        rev = 90 < mids[i] < 270 and mids[i] != 90
        rt = 163 if rev else 151
        defs.append(textarc("ta-" + m, rt, S - 1, body_end + 5, rev))
        parts.append(
            '<a href="#%s" class="seg" aria-label="%s"><path class="m" d="%s"/>'
            '<text class="mt%s"><textPath href="#ta-%s" startOffset="50%%" text-anchor="middle">%s</textPath></text></a>'
            % (m, esc(L["mv"][m]), sector(114, 192, S, body_end, tip=8), " long" if len(L["mv"][m]) > 11 else "", m, esc(L["mv"][m].upper())))
    # middle ring: serve (right half) / collaborate (left half)
    defs.append(textarc("ta-serve", 221, 20, 70, False))
    defs.append(textarc("ta-collaborate", 233, 200, 250, True))
    defs.append(textarc("ta-steward", 279, -35, 35, False))
    parts.append('<a href="#serve" class="ring" aria-label="%s"><path d="%s"/><text><textPath href="#ta-serve" startOffset="50%%" text-anchor="middle">%s</textPath></text></a>'
                 % (esc(L["rg"]["serve"]), sector(202, 252, 0, 180), esc(L["rg"]["serve"].upper())))
    parts.append('<a href="#collaborate" class="ring" aria-label="%s"><path d="%s"/><text><textPath href="#ta-collaborate" startOffset="50%%" text-anchor="middle">%s</textPath></text></a>'
                 % (esc(L["rg"]["collaborate"]), sector(202, 252, 180, 360), esc(L["rg"]["collaborate"].upper())))
    parts.append('<a href="#steward" class="ring" aria-label="%s"><path d="%s" fill-rule="evenodd"/><text><textPath href="#ta-steward" startOffset="50%%" text-anchor="middle">%s</textPath></text></a>'
                 % (esc(L["rg"]["steward"]), ring(262, 308), esc(L["rg"]["steward"].upper())))
    # centre
    c = ['<circle cx="%d" cy="%d" r="100" fill="var(--ivory)" stroke="var(--navy)" stroke-width="3"/>' % (CX, CY),
         '<clipPath id="cc"><circle cx="%d" cy="%d" r="98"/></clipPath>' % (CX, CY),
         '<g clip-path="url(#cc)"><rect x="%d" y="%d" width="200" height="100" fill="var(--ochre)"/>'
         '<polygon points="%d,%d %d,%d %d,%d" fill="var(--ochre)"/></g>' % (CX - 100, CY + 24, CX - 44, CY + 24, CX, CY + 2, CX + 44, CY + 24),
         '<text class="ct%s" x="%d" y="%d" text-anchor="middle">%s</text>' % (" sm" if len(L["center"][0]) > 12 else "", CX, CY - 8, esc(L["center"][0])),
         '<text class="ct" x="%d" y="%d" text-anchor="middle">%s</text>' % (CX, CY + 62, esc(L["center"][1]))]
    return ('<svg class="pathway" viewBox="0 0 640 640" role="group" aria-label="%s" xmlns="http://www.w3.org/2000/svg"><defs>%s</defs>%s%s</svg>'
            % (esc(L["diagram_label"]), "".join(defs), "".join(parts), "".join(c)))

def artwork_diagram(asset, label, links, *, strip_lettering=False):
    namespace = "http://www.w3.org/2000/svg"
    tags = {"svg": namespace}
    ET.register_namespace("", namespace)
    artwork = ET.parse(ROOT / "public" / asset.lstrip("/")).getroot()
    viewbox = artwork.attrib["viewBox"]
    x, y, width, height = viewbox.split()
    svg = ET.Element(f"{{{namespace}}}svg", {
        "viewBox": viewbox, "class": "pathway pathway-art",
        "role": "group", "aria-label": label,
    })
    ET.SubElement(svg, f"{{{namespace}}}image", {
        "href": asset, "x": x, "y": y, "width": width, "height": height,
        "aria-hidden": "true", "pointer-events": "none",
    })
    for movement, href, name in links:
        shape = artwork.find(f".//svg:path[@id='pathway-{movement}']", tags)
        outline = shape.attrib["d"]
        # The first closed contour is the movement outline. Later contours
        # form its lettering, which should stay clickable as part of the shape.
        if strip_lettering:
            outline = re.match(r".*?[Zz]", outline).group()
        link = ET.SubElement(svg, f"{{{namespace}}}a", {
            "href": href, "aria-label": name,
        })
        hit_area = {"d": outline, "fill": "transparent"}
        if "fill-rule" in shape.attrib:
            hit_area["fill-rule"] = shape.attrib["fill-rule"]
        ET.SubElement(link, f"{{{namespace}}}path", hit_area)
    return ET.tostring(svg, encoding="unicode")

def index_diagram(L):
    links = [(movement, f"#{movement}", L["mv"][movement]) for movement in MOVES]
    return artwork_diagram(f"/viri/images/pathway-{L['lang']}.svg",
                           L["index_diagram_label"], links, strip_lettering=True)

# ---------- copy ----------
SL = dict(
    lang="sl", locale="sl_SI", base="/viri/", other="/viri/en/", title="Viri | Križišče",
    desc="Praktični viri za naslednji korak na Poti delanja učencev.",
    label="Viri", finder_question="Pri čem potrebujete pomoč?",
    finder_hint="Izberite, kar vam je trenutno najbližje, in poiščite vire za naslednji korak na Poti delanja učencev.",
    finder_starter="Šele začenjate? Naredite en majhen korak",
    finder_browse="Prebrskajte vse vire",
    finder_options={
        "abide": "Želim si vzeti čas za Boga in prisluhniti njegovemu glasu.",
        "sow": "S prijatelji želim deliti, kako Jezus deluje v mojem življenju.",
        "root": "S prijatelji bi radi skupaj odprli Sveto pismo.",
        "grow": "Kot skupina bi radi rasli v duhovno družino.",
        "harvest": "Želim podpreti nove voditelje ter pomagati pri nastajanju skupin odkrivanja in duhovnih družin.",
    },
    home="Križišče – domov", priv="Zasebnost", soon="kmalu", empty="Viri prihajajo.",
    leaders="Mreža delanja učencev",
    expand_all="Razširi vse", collapse_all="Strni vse",
    home_expand_all="Razširite vse", home_collapse_all="Strnite vse",
    search_tools="Poiščite vire", search_empty="Ni zadetkov.",
    search_example="Npr. molitev", start_tools="Raziščite več", jump_search="Iskanje",
    training_title="Pridružite se usposabljanju",
    training={
        "myfriends": ("Naučite se, kako lahko prijateljem, družini, sosedom in sodelavcem pomagate odkrivati Jezusa v vsakdanjih odnosih.", "12 tednov", "Spoznajte MyFriends"),
        "itgm": ("ITGM (Povabilo v Božje gibanje) je niz razmišljanj, nalog in pogovorov, ki vam pomagajo začeti gibanje delanja Jezusovih učencev v mestu, kjer živite, delate in preživljate svoj prosti čas.", "9 tednov", "Spoznajte ITGM"),
    },
    tool_start="Začnite tukaj", more_tools="Več orodij za: {name}",
    help_title="Potrebujete pomoč pri prvem koraku?",
    help_challenges="Poiščite izziv, ki ga prepoznate, in vir, ki vam lahko pomaga narediti naslednji korak.",
    help_explore="Raziščite izzive", help_disciple_maker="Postanite učenec, ki dela učence",
    help_connect="Stopite v stik z nami",
    help_coaching="Pogovorimo se, kako vas lahko s coachingom podpremo pri delanju učencev.",
    contact_title="Spoznajmo se.", contact_form="Obrazec za stik",
    contact_response="Nekdo iz naše ekipe vam bo v dveh delovnih dneh osebno odgovoril po e-pošti. Skupaj bomo razmislili, kaj bi vam najbolj pomagalo.",
    contact_intro="Bi želeli z nami raziskati ali preizkusiti katerega od teh virov? Vas zanima, kako začeti skupino? Oglasite se in povejte, kaj vas zanima.",
    diagram_label="Pot delanja učencev: pet gibanj in trije krogi služenja",
    index_diagram_label="Pot delanja učencev: pet gibanj",
    center=("Pot delanja", "učencev"),
    mv=dict(abide="Prebivajmo", sow="Sejmo", root="Ukoreninimo se", grow="Rastimo", harvest="Žetev"),
    movement_desc=dict(
        abide="Prejemamo Očetovo ljubezen, poslušamo njegov glas in sledimo vodstvu Svetega Duha.",
        sow="Sejemo semena Božjega kraljestva v vsakdanjih odnosih: delimo, kako Jezus deluje v našem življenju, in drugim pomagamo, da sami doživijo njegovo kraljestvo.",
        root="S prijatelji odpiramo Sveto pismo ter kot skupina odkrivanja skupaj beremo, udejanjamo in delimo Božjo besedo.",
        grow="Kot duhovna družina skupaj slavimo Boga, živimo v skupnosti in ostajamo dejavni v poslanstvu v vsakdanjem življenju.",
        harvest="Nastajajo nove skupine odkrivanja in duhovne družine. Lokalne ekipe podpirajo nove voditelje z molitvijo, coachingom, skrbjo, spodbudo in skupnim poslanstvom.",
        leaders="Ekipe si delijo voditeljstvo, se medsebojno spodbujajo in se povezujejo za molitev in skupno poslanstvo.",
    ),
    rg=dict(serve="Služimo", steward="Oskrbujmo", collaborate="Sodelujmo"),
    file_key="file_sl", only_confirmed=False, url_key="url_sl")
EN = dict(
    lang="en", locale="en_US", base="/viri/en/", other="/viri/", title="Resources | Križišče",
    desc="Practical resources for your next step on the Disciple-Making Pathway.",
    label="Resources", finder_question="What would you like help with?",
    finder_hint="Choose what fits your situation to find resources for your next step on the Disciple-Making Pathway.",
    finder_starter="Just getting started? Try one small step",
    finder_browse="Browse all resources",
    finder_options={
        "abide": "I want to spend time with God and listen to His voice.",
        "sow": "I want to share with friends how Jesus is at work in my life.",
        "root": "My friends and I want to open Scripture together.",
        "grow": "Our group wants to grow into a Spiritual Family.",
        "harvest": "I want to support new leaders and help new Discovery Groups and Spiritual Families get started.",
    },
    home="Križišče – home", priv="Privacy", soon="coming soon", empty="Nothing here yet.",
    leaders="Disciple-Making Network",
    expand_all="Expand all", collapse_all="Collapse all",
    search_tools="Search resources", search_empty="No resources found.",
    search_example="E.g. prayer", start_tools="Explore more", jump_search="Search",
    training_title="Join a training",
    training={
        "myfriends": ("Learn to help friends, family, neighbors, and coworkers discover Jesus through everyday relationships.", "12 weeks", "Explore MyFriends"),
        "itgm": ("ITGM is a series of reflections, assignments and conversations to help you initiate Disciple-Making Movements in the city where you live, work and play.", "9 weeks", "Explore ITGM"),
    },
    tool_start="Start here", more_tools="More tools for {name}",
    help_title="Need help finding where to start?",
    help_challenges="Find a challenge you recognize and a resource to help you take the next step.",
    help_explore="Explore the challenges", help_disciple_maker="Become a disciple-maker",
    help_connect="Connect with us",
    help_coaching="Talk with us about coaching as you learn to make disciples.",
    contact_title="Let’s meet.", contact_form="Contact form",
    contact_response="Someone from our team will personally respond by email within two working days. Together, we'll explore what would be most helpful for you.",
    contact_intro="Would you like to explore or try one of these resources with us? Curious about starting a group? Get in touch and tell us what you’re interested in.",
    diagram_label="The Disciple-Making Pathway: five movements and three circles of service",
    index_diagram_label="The Disciple-Making Pathway: five movements",
    center=("Disciple-Making", "Pathway"),
    mv=dict(abide="Abide", sow="Sow", root="Root", grow="Grow", harvest="Harvest"),
    movement_desc=dict(
        abide="We receive the Father’s love, listen to His voice, and walk in step with the Holy Spirit.",
        sow="We sow seeds of the Kingdom in everyday relationships by sharing how Jesus is at work in our lives and helping others experience His Kingdom for themselves.",
        root="We open Scripture with friends and read, apply, and share God’s Word together as a Discovery Group.",
        grow="As a Spiritual Family, we worship, live in community, and stay on mission together in everyday life.",
        harvest="New Discovery Groups and Spiritual Families emerge. Local Teams support new leaders through prayer, coaching, care, encouragement, and shared mission.",
        leaders="Teams share leadership, encourage one another, and come together for prayer and shared mission.",
    ),
    rg=dict(serve="Serve", steward="Steward", collaborate="Collaborate"),
    file_key="file_en", only_confirmed=True, url_key="url_en")

def groups(L):
    def available(tool):
        return not L["only_confirmed"] or tool.get(L["url_key"]) or tool.get(L["file_key"])

    def pick(pred):
        return [tool for tool in TOOLS if pred(tool) and available(tool)]

    start_tools = [TOOLS_BY_SLUG[slug] for slug in START if available(TOOLS_BY_SLUG[slug])]
    g = [("start", PATHWAY[L["lang"]]["title_plain"], start_tools)]
    for m in MOVES:
        g.append((m, L["mv"][m], pick(lambda t, m=m: t["movement"] == m)))
    leadership = []
    for ring in ("serve", "steward", "collaborate"):
        leadership.extend(pick(lambda t: t["ring"] == ring))
    g.append(("leaders", L["leaders"], leadership))
    return g

ARROW_PATH = ("M10 4H296Q300 4 303 8L325 36Q328 40 325 44L303 72Q300 76 296 76"
              "H10Q4 76 4 70V10Q4 4 10 4Z")
ARROW = ('<svg class="movement-arrow" viewBox="0 0 332 80" preserveAspectRatio="none" aria-hidden="true">'
         f'<path class="arrow-fill" d="{ARROW_PATH}"/><path class="arrow-edge" d="{ARROW_PATH}"/></svg>')

def movement_section(gid, name, tools, L):
    title = esc(name)
    arrow = ARROW if gid in MOVES else ""
    heading_content = f'{arrow}<span class="movement-label">{title}</span>'
    description = esc(L["movement_desc"][gid])
    if tools:
        first = next(t for t in tools if t["slug_sl"] == START_HERE[gid])
        tools = [first] + [t for t in tools if t is not first]
        featured = f'<ul class="movement-feature" role="list">{tool_card(first, L["lang"], soon=L["soon"], featured=L["tool_start"])}</ul>'
    else:
        featured = f'<p class="movement-feature none">{esc(L["empty"])}</p>'
    more = ""
    if len(tools) > 1:
        more_label = esc(L["more_tools"].format(name=name))
        heading = (f'<button type="button" class="movement-heading movement-trigger" '
                   f'aria-controls="{gid}-tools" aria-expanded="false" disabled>{heading_content}</button>')
        more = (f'\n  <details class="movement-more" id="{gid}-tools">'
                f'<summary aria-label="{more_label}">{DISCLOSURE_ICON}</summary>'
                f'<div class="movement-tools">{tool_cards(tools[1:], L["lang"], soon=L["soon"])}</div></details>')
    else:
        heading = f'<span class="movement-heading">{heading_content}</span>'
    return f"""<section class="movement" id="{gid}" aria-labelledby="{gid}-title">
  <div class="movement-intro">
    <h3 class="movement-title" id="{gid}-title">{heading}</h3>
    <p class="movement-desc">{description}</p>
  </div>
  {featured}{more}
</section>"""

def sections(L):
    blocks = PATHWAY[L["lang"]]["blocks"]
    overview = next(block for block in blocks if block["type"] == "pathway_overview")
    handbook_intro, = (p["home_intro"] for block in blocks if block["type"] == "text"
                       for p in block["paragraphs"] if isinstance(p, dict) and "home_intro" in p)
    titles = {group["id"]: group["title"] for group in overview["groups"]}
    start = ""
    movements = []
    for gid, name, tools in groups(L):
        if gid == "start":
            body = tool_cards(tools, L["lang"], soon=L["soon"]) if tools else f'<p class="none">{esc(L["empty"])}</p>'
            start = (f'<section class="tool-sections pathway-intro wrap" id="start" aria-labelledby="pathway-title">'
                     f'<div class="pathway-intro-copy"><h2 id="pathway-title"><span id="tool-library-title">{esc(name)}</span></h2>'
                     f'<p>{esc(handbook_intro)}</p></div>'
                     f'<details class="pathway-tools" id="pathway-tools"><summary>'
                     f'{esc(L["start_tools"])}{DISCLOSURE_ICON}</summary><div class="movement-tools">{body}</div></details></section>')
        else:
            movements.append(movement_section(gid, titles.get(gid, name), tools, L))
    expand = esc(L.get("home_expand_all", L["expand_all"]))
    collapse = esc(L.get("home_collapse_all", L["collapse_all"]))
    controls = f"""<div class="tool-controls" hidden>
  <button type="button" class="toggle-movements" data-expand="{expand}" data-collapse="{collapse}">{expand}</button>
</div>"""
    return (starting_help(L) + '\n' + start
            + '<section class="tool-sections wrap movements" id="tool-library" aria-labelledby="pathway-title">\n'
            + "\n".join(movements) + '\n' + controls + '\n</section>')

def training_section(L):
    cards = []
    for slug, (description, duration, action) in L["training"].items():
        tool = TOOLS_BY_SLUG[slug]
        title = tool["title_" + L["lang"]] + (" (ITGM)" if slug == "itgm" else "")
        cards.append(f"""<a class="training-card" href="{esc(tool[L['url_key']])}">
        <h3>{esc(title)}</h3>
        <p>{esc(description)}</p>
        <span class="training-footer">
          <strong>{esc(duration)}</strong>
          <span class="training-action">{esc(action)}</span>
        </span>
      </a>""")
    return f"""<section class="training wrap" aria-labelledby="training-title">
    <div class="kz-break" aria-hidden="true"></div>
    <h2 id="training-title">{esc(L['training_title'])}</h2>
    <div class="start-help-options">{"".join(cards)}</div>
</section>"""

def starting_help(L):
    challenges = TOOLS_BY_SLUG["izzivi"]
    extras = [challenges, *(TOOLS_BY_SLUG[slug] for slug in L["training"])]
    aliases = {t[L["url_key"]]: t["aliases"] for t in TOOLS if t.get("aliases")}
    return f"""<section class="start-help" id="starting-help" aria-labelledby="start-help-title">
  <div class="wrap">
    <h2 id="start-help-title">{esc(L['help_title'])}</h2>
    <div class="start-help-options">
      <article class="start-choice start-choice-challenges">
        <i class="kz-s kz-s-blue" aria-hidden="true"></i>
        <h3>{esc(challenges[f"card_title_{L['lang']}"])}</h3>
        <p>{esc(L['help_challenges'])}</p>
        <a class="start-choice-cta" href="{esc(challenges[L['url_key']])}">{esc(L['help_explore'])}</a>
      </article>
      <article class="start-choice start-choice-connect">
        <i class="kz-s kz-s-orange" aria-hidden="true"></i>
        <h3>{esc(L['help_disciple_maker'])}</h3>
        <p>{esc(L['help_coaching'])}</p>
        <a class="start-choice-cta" data-coaching href="#kontakt">{esc(L['help_connect'])}</a>
      </article>
    </div>
    <div class="start-help-search" hidden>
      <label for="tool-search">{esc(L['search_tools'])}</label>
      <input id="tool-search" class="tool-search" type="search" placeholder="{esc(L['search_example'])}" aria-controls="tool-search-results">
    </div>
    <template id="search-extras" data-aliases="{esc(json.dumps(aliases, ensure_ascii=False))}">{tool_cards(extras, L["lang"])}</template>
    <div id="tool-search-results">
      <p class="search-status none" role="status" hidden>{esc(L['search_empty'])} <a href="{esc(challenges[L['url_key']])}">{esc(L['help_explore'])}</a></p>
      <ul class="search-results tool-cards" role="list"></ul>
    </div>
  </div>
</section>"""

def finder(L):
    challenge_url = TOOLS_BY_SLUG["izzivi"][L["url_key"]]
    options = [
        f'<li><a href="#{movement}"><i class="kz-s kz-s-ochre" aria-hidden="true"></i>'
        f'<span>{esc(L["finder_options"][movement])}</span></a></li>'
        for movement in MOVES
    ]
    return f"""<section class="hero" aria-labelledby="finder-title">
  <div class="wrap">
    <div class="hero-links">
      <span class="hero-label"><i class="kz-s kz-s-ochre" aria-hidden="true"></i>{esc(L['label'])}</span>
      <button class="jump-search" type="button" hidden>{esc(L['jump_search'])}</button>
    </div>
    <div class="hero-panel">
      <div class="finder">
        <h1 id="finder-title">{esc(L['finder_question'])}</h1>
        <p>{esc(L['finder_hint'])}</p>
        <ul class="finder-choices" role="list">{"".join(options)}</ul>
        <a class="finder-starter" href="{esc(challenge_url)}#getting-started">{esc(L['finder_starter'])}</a>
        <a class="finder-browse" href="#tool-library">{esc(L['finder_browse'])}</a>
      </div>
      <div class="dg">{index_diagram(L)}</div>
    </div>
  </div>
</section>"""

CSS = """
:root{--display:"Poppins","Avenir Next",system-ui,sans-serif;--serif:"Newsreader","Iowan Old Style",Georgia,serif;--sans:"Schibsted Grotesk","Helvetica Neue",Arial,sans-serif;color-scheme:light}
*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--ivory);color:var(--ink);font:400 17px/1.6 var(--sans);-webkit-font-smoothing:antialiased;overflow-x:clip}
.restoring-language :is(main,footer){visibility:hidden}
a{color:inherit}p{margin:0}:focus-visible{outline:2px solid var(--orange);outline-offset:3px;border-radius:3px}
:target[tabindex="-1"]:focus{outline:none}
h1,h2,h3{font-family:var(--display);font-weight:700;margin:0;text-wrap:balance;letter-spacing:-.03em}
main{--section-gap:clamp(44px,6.25vw,80px)}
/* Match the space from the municipalities map to the About heading on desktop. */
@media(width > 860px){main{--section-gap:clamp(56px,7vw,96px)}}
.hero{padding-block:var(--resource-hero-top) var(--section-gap)}
.hero-panel{
  display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.9fr);
  gap:24px clamp(24px,4vw,64px);align-items:center;
  border-radius:20px;background:var(--panel);color:var(--cream);
}
.hero .dg{display:grid;place-items:center;aspect-ratio:1;align-self:start}
/* Keep the hub near the panel center independently of translated finder text. */
@media(min-width:861px){.hero .dg{aspect-ratio:auto;height:clamp(610px,calc(860px - 22vw),670px)}}
.hero .pathway-art{width:79%}
.finder{padding:clamp(22px,3vw,40px)}
@media(max-width:860px){
  .hero-panel{grid-template-columns:1fr;row-gap:0;padding-block-start:12px}
  .hero .dg{order:-1;width:min(80%,288px);margin-inline:auto}
  .hero .pathway-art{width:100%}
  .finder{padding-block-start:0}
}
@media(max-width:440px){
  /* Give the artwork's outline room without reducing the diagram's grid width. */
  .hero-panel{margin-inline:-12px;padding-inline:12px;padding-block-start:max(12px,calc((100% - 336px) / 2))}
}
.finder h1{font:400 clamp(36px,4.4vw,60px)/1.02 var(--serif);letter-spacing:-.025em;text-wrap:pretty}
.finder p{margin-top:12px;max-width:42ch;color:var(--cream);line-height:1.45}
.finder-choices{list-style:none;margin:20px 0 0;padding:0;border-top:1px solid color-mix(in srgb,var(--cream) 26%,transparent)}
.finder-choices li{border-bottom:1px solid color-mix(in srgb,var(--cream) 26%,transparent)}
.finder-choices a,.finder-starter{color:inherit;font-weight:600;line-height:1.35}
.finder-choices a{
  display:flex;align-items:baseline;gap:12px;min-height:46px;padding:12px 0;
  text-decoration:none;
}
.finder-choices .kz-s{width:13px;color:var(--ochre);transform:rotate(90deg)}
.finder-starter{display:flex;align-items:center;width:fit-content;min-height:44px;margin-top:var(--block);text-decoration:none}
.finder-browse{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:15px;text-decoration:underline;text-underline-offset:3px}
.finder a:hover{color:var(--ochre)}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
.pathway{display:block;width:100%;height:auto}
.pathway text{font-family:var(--display);font-weight:700;letter-spacing:.04em;pointer-events:none}
.pathway .m{fill:var(--navy);transition:fill .25s}.pathway .mt{fill:var(--ivory);font-size:19px}.pathway .mt.long{font-size:15px;letter-spacing:.02em}
.pathway .seg:hover .m,.pathway .seg:focus-visible .m{fill:var(--mid)}
.pathway .ring path{fill:var(--paper);stroke:var(--mid);stroke-width:2;transition:fill .25s}
.pathway .ring text{fill:var(--mid);font-size:17px}
.pathway .ring:hover path,.pathway .ring:focus-visible path{fill:#E3DAC3}
.pathway .ct.sm{font-size:19px}.pathway .ct{font-size:23px;font-weight:600;letter-spacing:-.01em;fill:var(--navy)}
.pathway a{outline:none}.pathway a:focus-visible .m,.pathway a:focus-visible path{stroke:var(--orange);stroke-width:3}
.start-help{margin-block-end:var(--section-gap)}
.pathway-intro{padding-block-end:var(--block)}
.hero-links{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:16px}
.hero-links .hero-label{margin:0}
.jump-search{border:1px solid var(--navy);color:var(--navy);background:transparent;border-radius:999px;padding:9px 15px;font:600 14px/1.3 var(--sans);cursor:pointer}
.jump-search:hover{background:var(--paper)}
.tool-search{scroll-margin-top:52px}
.training{padding-block:var(--section)}
.training-card{display:grid;grid-template-rows:auto 1fr auto;gap:14px;padding:var(--pad);background:var(--panel);color:var(--cream);border-radius:20px;text-decoration:none}
@media(min-width:721px){.training-card{grid-row:span 3;grid-template-rows:subgrid}}
.training-card h3{font-size:clamp(24px,2.4vw,32px);line-height:1.15}
.training-card p{line-height:1.5}
.training-footer{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;font-size:var(--compact);font-weight:600;margin-top:8px}
.training-footer strong{white-space:nowrap}
.training-action{margin-inline-start:auto;border-radius:999px;padding:10px 14px;background:var(--training);color:var(--night);font:700 var(--compact)/1.2 var(--display);text-align:center}
@media(max-width:360px){.training-card{padding-inline:16px}}
.training-card:is(:hover,:focus-visible){background:color-mix(in srgb,var(--panel) 90%,var(--cream))}
.training-card:is(:hover,:focus-visible) .training-action{background:color-mix(in srgb,var(--training) 85%,var(--cream))}
.pathway-intro-copy{margin-bottom:4px}
.pathway-intro h2{font-size:clamp(30px,4vw,48px);line-height:1.08;margin-bottom:16px}
.pathway-intro p{color:var(--ink-soft);font-size:17px}
.movement{border-bottom:1px solid var(--rule)}
.movements > .movement:first-of-type{border-top:1px solid var(--navy)}
.tool-sections summary{list-style:none;display:grid;align-items:center;gap:12px 24px;padding:20px 0;cursor:pointer}
.tool-sections summary::-webkit-details-marker{display:none}
.tool-sections .pm{width:40px;height:40px;display:grid;place-items:center;box-shadow:inset 0 0 0 1px currentColor;border-radius:50%;transition:transform .35s,background .25s}
.tool-sections .pm svg{width:13px;height:13px}
.tool-sections details[open] .pm{transform:rotate(45deg);background:var(--navy);color:var(--ivory);box-shadow:none}
.pathway-tools summary{display:flex;width:max-content;margin-inline-start:auto;gap:12px;padding:8px 0;font:600 15px/1.3 var(--sans)}
.pathway-tools .movement-tools{padding-top:12px;padding-bottom:0}
.start-help{background:var(--paper);padding-block:clamp(36px,5vw,68px)}
.start-help h2{font:400 clamp(28px,3.8vw,44px)/1.15 var(--serif);margin-bottom:clamp(20px,3vw,32px)}
.start-help-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(14px,2vw,24px)}
.start-choice{position:relative;display:grid;grid-template-rows:auto 1fr auto;justify-items:start;gap:14px;padding:clamp(24px,3.3vw,44px);border-radius:24px;overflow:hidden;background:var(--ivory)}
.start-choice .kz-s{position:absolute;inset-block-start:-16px;inset-inline-end:-12px}
.start-choice-challenges .kz-s{color:var(--blue);transform:rotate(200deg)}
.start-choice-connect .kz-s{color:var(--orange);transform:rotate(20deg)}
.start-choice h3{position:relative;max-width:16ch;margin-inline-end:clamp(48px,6vw,84px);font-size:clamp(25px,3vw,40px);line-height:1.08}
.start-choice p{position:relative;max-width:38ch;color:var(--ink-soft);font-size:clamp(16px,1.5vw,18px);line-height:1.5}
.start-choice-cta{display:inline-flex;align-items:center;min-height:44px;padding:10px 18px;border:1px solid var(--navy);border-radius:999px;font:600 15.5px/1.3 var(--sans);text-decoration:none;transition:background-color .2s,color .2s}
.start-choice-cta:is(:hover,:focus-visible){background:var(--navy);color:var(--ivory);border-radius:999px}
.start-help-search{width:min(100%,34rem);margin:clamp(24px,3.5vw,44px) auto 0}
.start-help-search label{display:block;margin-bottom:8px;font:600 16px/1.35 var(--display)}
.movements{container-type:inline-size;margin-block-end:clamp(28px,5vw,64px)}
.movement{--tool-column:calc((100% - 12px) / 2);--arrow-max:330px;--toggle-size:40px;--toggle-gap:12px;--feature-gap:24px;position:relative;display:grid;grid-template-columns:minmax(0,1fr) var(--tool-column);column-gap:var(--feature-gap);padding-block:20px}
/* Match the resource grid's 16rem minimum card width and 12px gap. */
@container (inline-size >= calc(48rem + 24px)){.movement{--tool-column:calc((100% - 24px) / 3)}}
@container (inline-size < calc(32rem + 12px)){.movement{--tool-column:100%}}
.movement-more{grid-column:1/-1}
.movement-more summary{position:absolute;inset-block-start:36px;inset-inline-end:0;display:block;padding:0}
@media(min-width:721px){
  .movement-more summary{inset-inline-end:calc(var(--tool-column) + var(--feature-gap))}
}
.movement-more .movement-tools{padding-block:20px 4px}
.movement-feature{list-style:none;margin:0;padding:0;min-width:0;align-self:start}
.tool-start{justify-self:end;font:600 12px/1.3 var(--sans);letter-spacing:.08em;text-transform:uppercase;color:var(--navy)}
.search-results .tool-start{display:none}
.movement-title{width:min(100%,var(--arrow-max));color:var(--ivory);font:700 clamp(19px,2vw,23px)/1.2 var(--display);letter-spacing:-.02em}
.movement:has(.movement-more) .movement-title{width:min(calc(100% - var(--toggle-size) - var(--toggle-gap)),var(--arrow-max))}
.movement-heading{position:relative;display:flex;align-items:center;width:100%;min-height:72px;padding:15px 40px 15px 22px}
.movement-trigger{border:0;background:none;color:inherit;font:inherit;letter-spacing:inherit;text-align:start}
.movement-trigger:enabled{cursor:pointer}
#leaders .movement-title{color:var(--navy)}
#leaders .movement-heading{padding-right:0}
.movement-arrow{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.movement-arrow path{vector-effect:non-scaling-stroke;stroke-linejoin:round}
/* A centered 9px stroke behind the fill leaves a 3px outer band beyond the 3px ivory line. */
.arrow-fill{fill:var(--arrow-color);stroke:var(--arrow-color);stroke-width:9;paint-order:stroke fill;transition:fill .2s,stroke .2s}
.arrow-edge{fill:none;stroke:var(--ivory);stroke-width:3}
.movement-label{position:relative}
.movement-title{--arrow-color:var(--movement-color)}
#abide{--movement-color:var(--navy)}
#sow{--movement-color:var(--blue)}
#root{--movement-color:var(--mid)}
#grow{--movement-color:var(--grow)}
#harvest{--movement-color:var(--ochre)}
.movement-desc{max-width:65ch;margin-top:12px;color:var(--ink-soft);line-height:1.5}
.movement-tools{padding-bottom:24px}
.tool-controls:not([hidden]){display:flex;justify-content:flex-end;align-items:center;gap:10px;margin-top:20px}
.tool-search,.toggle-movements{min-height:44px;padding:10px 16px;border:1px solid var(--navy);border-radius:999px;color:var(--navy);background:transparent}
.tool-search{display:block;width:100%;min-width:0;background:var(--ivory);font:400 16px/1.3 var(--sans)}
.tool-search::placeholder{color:var(--ink-soft)}
.toggle-movements{flex:none;font:600 var(--compact)/1.3 var(--sans);cursor:pointer}
.toggle-movements:hover{background:var(--paper)}
.toggle-movements.is-collapse{background:var(--navy);color:var(--ivory)}
.toggle-movements.is-collapse:hover{background:var(--blue)}
.search-status a{text-underline-offset:3px}
#tool-search-results:has(.search-results:not(:empty)){padding-top:16px}
@media(max-width:720px){
  .start-help-options{grid-template-columns:minmax(0,1fr)}
  .movement{grid-template-columns:minmax(0,1fr)}
  .movement-feature{justify-self:start;width:var(--tool-column);margin-top:16px}
  .movement-tools{padding-bottom:14px}
}
@media(prefers-reduced-motion:reduce){.tool-sections .pm,.arrow-fill,.start-choice-cta{transition:none}}
.none{margin-top:12px;color:var(--ink-soft)}
.contact{padding-block-end:clamp(64px,9vw,112px)}
.training .kz-break{min-block-size:37px;margin-bottom:clamp(40px,5vw,64px)}
.contact-panel{border-top:1px solid var(--rule);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:32px clamp(32px,5vw,72px);padding-block-start:clamp(40px,5vw,64px)}
.training h2,.contact h2{color:var(--navy);font-size:clamp(32px,3.6vw,50px);line-height:1.04;margin-bottom:16px}
.contact p{color:var(--ink-soft);margin-bottom:20px}
.contact a{text-underline-offset:3px}
.contact iframe{display:block;width:100%;min-height:360px;border:0}
@media(max-width:860px){.contact-panel{grid-template-columns:minmax(0,1fr)}}
footer{padding-block:34px 44px;border-top:1px solid var(--rule)}footer .wrap{display:grid;gap:14px}footer img{height:30px;width:auto;display:block}
footer small{font-size:13.5px;color:var(--ink-soft)}footer a{text-underline-offset:3px}
"""

ART_CSS = """
.pathway-art a:hover path{fill:rgba(255,255,255,.12)}
.pathway-art a:focus-visible path{stroke:var(--ivory);stroke-width:6;vector-effect:non-scaling-stroke;filter:drop-shadow(0 0 2px var(--navy))}
"""

def contact_form(L):
    # contact.js replaces the embed when the visitor chooses a different interest.
    return f"""<p class="contact-response">{esc(L['contact_response'])}</p>
        <div id="contact-form" data-title="{esc(L['contact_form'])}"></div>"""


def page(L):
    sw = ('<nav class="lang" aria-label="Jezik / Language"><a href="/viri/" lang="sl" hreflang="sl"%s>SL</a><a href="/viri/en/" lang="en" hreflang="en"%s>EN</a></nav>'
          % (' aria-current="page"' if L["lang"] == "sl" else "", ' aria-current="page"' if L["lang"] == "en" else ""))
    return f"""<!doctype html>
<html lang="{L['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(L['title'])}</title>
<meta name="description" content="{esc(L['desc'])}">
<!-- Generated by scripts/build_viri.py from content/tools.json. Hidden for now: noindex, not linked, not in the sitemap. -->
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#F8F3E8">
<meta property="og:type" content="website"><meta property="og:site_name" content="Križišče">
<meta property="og:title" content="{esc(L['title'])}"><meta property="og:description" content="{esc(L['desc'])}">
<meta property="og:image" content="https://krizisce.com/og.png"><meta property="og:locale" content="{L['locale']}">
<link rel="alternate" hreflang="sl" href="https://krizisce.com/viri/"><link rel="alternate" hreflang="en" href="https://krizisce.com/viri/en/">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/fonts.css"><link rel="stylesheet" href="/assets/shapes.css">
<link rel="stylesheet" href="/assets/resources-layout.css">
<link rel="stylesheet" href="/assets/resource-cards.css">
<script src="/viri/index-movements.js" defer></script>
<script src="/assets/site.js" defer></script>
<script src="/assets/brand.js" defer></script>
<script src="/assets/kit.js" defer></script>
<script src="/viri/contact.js" defer></script>
<style>@layer base {{{CSS + ART_CSS}}}</style>
<script src="/assets/resource-theme.js"></script>
<link rel="stylesheet" href="/assets/resource-design.css">
<script src="/assets/resources-header.js"></script>
</head>
<body class="resource-home">
<header class="top"><div class="wrap">
  <a href="/" aria-label="{esc(L['home'])}"><img src="/assets/logo.svg" alt="Križišče" width="1681" height="356"></a>
  {sw}
</div></header>
<main>
{finder(L)}
{sections(L)}
{training_section(L)}
<section class="contact" id="kontakt" aria-labelledby="contact-title" tabindex="-1">
  <div class="wrap">
    <div class="contact-panel">
      <div>
        <h2 id="contact-title">{esc(L['contact_title'])}</h2>
        <p>{esc(L['contact_intro'])}</p>
        <a href="mailto:info@krizisce.com" id="contact-email">info@krizisce.com</a>
      </div>
      <div>
        {contact_form(L)}
      </div>
    </div>
  </div>
</section>
</main>
<footer><div class="wrap">
  <a href="/" aria-label="{esc(L['home'])}"><img src="/assets/logo.svg" alt="Križišče" width="1681" height="356"></a>
  <small><a href="/zasebnost">{esc(L['priv'])}</a></small>
</div></footer>
</body>
</html>
"""

if __name__ == "__main__":
    from resource_v2 import home_page, search_data
    search_data()
    (ROOT / "public/viri/index.html").write_text(home_page(SL), encoding="utf-8")
    (ROOT / "public/viri/en/index.html").write_text(home_page(EN), encoding="utf-8")
    print("built")
