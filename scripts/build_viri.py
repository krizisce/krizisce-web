#!/usr/bin/env python3
"""Generates the /viri/ (Slovene) and /viri/en/ (English) index pages from content/tools.json.
Run from the repo root:  python3 scripts/build_viri.py
Pages are static; no build step on Cloudflare. Commit the generated files."""
import json, math, html, pathlib
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = json.load(open(ROOT / "content/tools.json", encoding="utf-8"))
TOOLS = DATA["tools"]
TOOLS_BY_SLUG = {tool["slug_sl"]: tool for tool in TOOLS}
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

def index_diagram(L):
    namespace = "http://www.w3.org/2000/svg"
    tags = {"svg": namespace}
    ET.register_namespace("", namespace)
    svg = ET.parse(ROOT / f"content/pathway-{L['lang']}.svg").getroot()
    svg.set("class", "pathway pathway-art")
    svg.set("role", "group")
    svg.set("aria-label", L["index_diagram_label"])
    artwork = svg.find("svg:g", tags)
    artwork.set("aria-hidden", "true")
    artwork.set("pointer-events", "none")
    for movement in MOVES:
        shape = artwork.find(f".//svg:path[@id='pathway-{movement}']", tags)
        link = ET.SubElement(svg, f"{{{namespace}}}a", {
            "href": f"#{movement}", "aria-label": L["mv"][movement],
        })
        ET.SubElement(link, f"{{{namespace}}}path", {"d": shape.attrib["d"], "fill": "transparent"})
    return ET.tostring(svg, encoding="unicode")

# ---------- copy ----------
SL = dict(
    lang="sl", locale="sl_SI", base="/viri/", other="/viri/en/", title="Viri | Križišče",
    desc="Praktični viri za naslednji korak na Poti delanja učencev.",
    label="Viri", finder_question="Pri čem potrebuješ pomoč?",
    finder_hint="Izberi, kar ti je trenutno najbližje, in poišči vire za naslednji korak na Poti delanja učencev.",
    finder_browse="Prebrskaj vse vire",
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
    search_tools="Poišči vire", search_empty="Ni zadetkov.",
    search_example="Npr. molitev", start_tools="Razišči več", pathway_resources="Razišči pot",
    tool_start="Začni tukaj", more_tools="Več orodij za: {name}",
    help_title="Potrebuješ pomoč pri prvem koraku?",
    help_challenges="Poišči izziv, ki ga prepoznaš, in vir, ki ti lahko pomaga narediti naslednji korak.",
    help_explore="Razišči izzive", help_disciple_maker="Postani učenec, ki dela učence",
    help_connect="Stopi v stik z nami",
    help_coaching="Pogovorimo se, kako te lahko z mentorstvom podpremo pri delanju učencev.",
    contact_title="Spoznajmo se.", contact_form="Obrazec za stik",
    contact_intro="Bi rad z nami raziskal ali preizkusil katerega od teh virov? Te zanima, kako začeti skupino? Oglasi se in povej, kaj te zanima.",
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
    title_key="title_sl", file_key="file_sl", only_confirmed=False, url_key="url_sl")
EN = dict(
    lang="en", locale="en_US", base="/viri/en/", other="/viri/", title="Resources | Križišče",
    desc="Practical resources for your next step on the Disciple-Making Pathway.",
    label="Resources", finder_question="What would you like help with?",
    finder_hint="Choose what fits your situation to find resources for your next step on the Disciple-Making Pathway.",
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
    search_example="E.g. prayer", start_tools="Explore more", pathway_resources="Explore the pathway",
    tool_start="Start here", more_tools="More tools for {name}",
    help_title="Need help finding where to start?",
    help_challenges="Find a challenge you recognize and a resource to help you take the next step.",
    help_explore="Explore the challenges", help_disciple_maker="Become a disciple-maker",
    help_connect="Connect with us",
    help_coaching="Talk with us about coaching as you learn to make disciples.",
    contact_title="Let’s meet.", contact_form="Contact form",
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
    title_key="title_en", file_key="file_en", only_confirmed=True, url_key="url_en")

START = ["pot-delanja-ucencev", "pot-voditeljstva", "izzivi"]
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

def tool_card(t, L, featured=False):
    title = esc(t.get(f'card_title_{L["lang"]}') or t.get(L["title_key"]) or t["title_sl"])
    url = t.get(L["url_key"])
    description = t.get(f'card_{L["lang"]}') or t.get("card_sl")
    label = f'<span class="tool-title"><i class="kz-s kz-s-ochre" aria-hidden="true"></i>{title}</span>'
    if description:
        label += f'<span class="tool-desc">{esc(description)}</span>'
    if not url:
        label += f'<span class="tool-status">{esc(L["soon"])}</span>'
    if featured:
        label += f'<span class="tool-start">{esc(L["tool_start"])}</span>'
    if url:
        return f'<li><a class="tool-card" href="{esc(url)}">{label}</a></li>'
    return f'<li><div class="tool-card soon">{label}</div></li>'

PLUS = ('<span class="pm" aria-hidden="true"><svg viewBox="0 0 14 14">'
        '<path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="1.5"/></svg></span>')
ARROW_PATH = ("M10 4H296Q300 4 303 8L325 36Q328 40 325 44L303 72Q300 76 296 76"
              "H10Q4 76 4 70V10Q4 4 10 4Z")
ARROW = ('<svg class="movement-arrow" viewBox="0 0 332 80" preserveAspectRatio="none" aria-hidden="true">'
         f'<path class="arrow-fill" d="{ARROW_PATH}"/><path class="arrow-edge" d="{ARROW_PATH}"/></svg>')

def tool_cards(tools, L):
    return '<ul class="tool-cards" role="list">%s</ul>' % "".join(tool_card(tool, L) for tool in tools)

def movement_section(gid, name, tools, L):
    title = esc(name)
    arrow = ARROW if gid in MOVES else ""
    heading_content = f'{arrow}<span class="movement-label">{title}</span>'
    description = esc(L["movement_desc"][gid])
    if tools:
        featured = f'<ul class="movement-feature" role="list">{tool_card(tools[0], L, featured=True)}</ul>'
    else:
        featured = f'<p class="movement-feature none">{esc(L["empty"])}</p>'
    more = ""
    if len(tools) > 1:
        more_label = esc(L["more_tools"].format(name=name))
        heading = (f'<button type="button" class="movement-heading movement-trigger" '
                   f'aria-controls="{gid}-tools" aria-expanded="false" disabled>{heading_content}</button>')
        more = (f'\n  <details class="movement-more" id="{gid}-tools">'
                f'<summary aria-label="{more_label}">{PLUS}</summary>'
                f'<div class="movement-tools">{tool_cards(tools[1:], L)}</div></details>')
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
    handbook_intro = overview.get("map_context") or next(block["paragraphs"] for block in blocks if block["type"] == "text")
    titles = {group["id"]: group["title"] for group in overview["groups"]}
    start = ""
    movements = []
    for gid, name, tools in groups(L):
        if gid == "start":
            body = tool_cards(tools, L) if tools else f'<p class="none">{esc(L["empty"])}</p>'
            start = (f'<section class="tool-sections pathway-intro wrap" id="start" aria-labelledby="pathway-title">'
                     f'<div class="pathway-intro-copy"><h2 id="pathway-title">{esc(name)}</h2>'
                     f'<p>{esc(handbook_intro[0])}</p></div>'
                     f'<details class="pathway-tools" id="pathway-tools"><summary>'
                     f'{esc(L["start_tools"])}{PLUS}</summary><div class="movement-tools">{body}</div></details></section>')
        else:
            movements.append(movement_section(gid, titles.get(gid, name), tools, L))
    expand = esc(L["expand_all"])
    collapse = esc(L["collapse_all"])
    controls = f"""<div class="tool-controls" hidden>
  <button type="button" class="toggle-movements" data-expand="{expand}" data-collapse="{collapse}">{expand}</button>
</div>"""
    return (start + '\n' + starting_help(L)
            + '<section class="tool-sections wrap movements" id="tool-library" aria-labelledby="tool-library-title">\n'
            + f'<h2 id="tool-library-title">{esc(L["pathway_resources"])}</h2>\n'
            + "\n".join(movements) + '\n' + controls + '\n</section>')

def starting_help(L):
    challenges = TOOLS_BY_SLUG["izzivi"]
    return f"""<section class="start-help" id="starting-help" aria-labelledby="start-help-title">
  <div class="wrap">
    <h2 id="start-help-title">{esc(L['help_title'])}</h2>
    <div class="start-help-options">
      <a class="start-choice start-choice-challenges" href="{esc(challenges[L['url_key']])}">
        <i class="kz-s kz-s-blue" aria-hidden="true"></i>
        <h3>{esc(challenges[f"card_title_{L['lang']}"])}</h3>
        <p>{esc(L['help_challenges'])}</p>
        <span class="start-choice-cta">{esc(L['help_explore'])}</span>
      </a>
      <a class="start-choice start-choice-connect" href="#kontakt">
        <i class="kz-s kz-s-orange" aria-hidden="true"></i>
        <h3>{esc(L['help_disciple_maker'])}</h3>
        <p>{esc(L['help_coaching'])}</p>
        <span class="start-choice-cta">{esc(L['help_connect'])}</span>
      </a>
    </div>
    <div class="start-help-search" hidden>
      <label for="tool-search">{esc(L['search_tools'])}</label>
      <input id="tool-search" class="tool-search" type="search" placeholder="{esc(L['search_example'])}" aria-controls="tool-search-results">
    </div>
    <div id="tool-search-results">
      <p class="search-status none" role="status" data-empty="{esc(L['search_empty'])}"></p>
      <ul class="search-results tool-cards" role="list"></ul>
    </div>
  </div>
</section>"""

def finder(L):
    options = [
        f'<li><a href="#{movement}"><i class="kz-s kz-s-ochre" aria-hidden="true"></i>'
        f'<span>{esc(L["finder_options"][movement])}</span></a></li>'
        for movement in MOVES
    ]
    return f"""<section class="hero" aria-labelledby="finder-title">
  <div class="wrap">
    <span class="hero-label"><i class="kz-s kz-s-ochre" aria-hidden="true"></i>{esc(L['label'])}</span>
    <div class="hero-panel">
      <div class="finder">
        <h1 id="finder-title">{esc(L['finder_question'])}</h1>
        <p>{esc(L['finder_hint'])}</p>
        <ul class="finder-choices" role="list">{"".join(options)}</ul>
        <a class="finder-browse" href="#tool-library">{esc(L['finder_browse'])} <span aria-hidden="true">↓</span></a>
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
h1,h2,h3{font-family:var(--display);font-weight:700;margin:0;text-wrap:balance;letter-spacing:-.03em}
main{--section-gap:clamp(44px,6.25vw,80px)}
/* Match the space from the municipalities map to the About heading on desktop. */
@media(width > 860px){main{--section-gap:clamp(56px,7vw,96px)}}
.hero{padding-block:clamp(32px,5vw,72px) var(--section-gap)}
.hero-label{display:flex;align-items:center;gap:10px;margin-bottom:16px;font:600 12px/1.2 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--navy)}
.hero-label .kz-s{width:11px;color:var(--orange)}
.hero-panel{
  display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.9fr);
  gap:24px clamp(24px,4vw,64px);align-items:center;
  border-radius:20px;background:var(--navy);color:var(--ivory);
}
.hero .dg{display:grid;place-items:center;aspect-ratio:1}
/* Both viewBoxes are centered on the circular hub. */
.hero .pathway-art{width:79%;transform:translateY(-3.2%)}
.finder{padding:clamp(22px,3vw,40px)}
@media(max-width:860px){
  .hero-panel{grid-template-columns:1fr;row-gap:0;padding-block-start:12px}
  .hero .dg{order:-1;width:min(100%,360px);margin-inline:auto}
  .hero .pathway-art{width:100%;transform:none}
  .finder{padding-block-start:0}
}
@media(max-width:440px){
  /* Give the artwork's outline room without reducing the diagram's grid width. */
  .hero-panel{margin-inline:-12px;padding-inline:12px;padding-block-start:max(12px,calc((100% - 336px) / 2))}
}
.finder h1{font:400 clamp(36px,4.4vw,60px)/1.02 var(--serif);letter-spacing:-.025em;text-wrap:pretty}
.finder p{margin-top:12px;max-width:42ch;color:var(--paper);line-height:1.45}
.finder-choices{list-style:none;margin:20px 0 0;padding:0;border-top:1px solid color-mix(in srgb,var(--ivory) 26%,transparent)}
.finder-choices li{border-bottom:1px solid color-mix(in srgb,var(--ivory) 26%,transparent)}
.finder-choices a{
  display:flex;align-items:baseline;gap:12px;min-height:46px;padding:12px 0;
  font-weight:600;line-height:1.35;text-decoration:none;
}
.finder-choices .kz-s{width:13px;color:var(--ochre);transform:rotate(90deg)}
.finder-browse{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin-top:8px;font-size:15px;text-decoration:none}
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
.pathway-intro,.start-help{margin-block-end:var(--section-gap)}
.pathway-intro-copy{margin-bottom:4px}
.pathway-intro h2{font-size:clamp(30px,4vw,48px);line-height:1.08;margin-bottom:16px}
.pathway-intro p{color:var(--ink-soft);font-size:clamp(17px,1.6vw,19px)}
.movement{border-bottom:1px solid var(--rule)}
.movements > .movement:first-of-type{border-top:1px solid var(--navy)}
.tool-sections summary{list-style:none;display:grid;align-items:center;gap:12px 24px;padding:20px 0;cursor:pointer}
.tool-sections summary::-webkit-details-marker{display:none}
.tool-sections .pm{width:40px;height:40px;display:grid;place-items:center;box-shadow:inset 0 0 0 1px currentColor;border-radius:50%;transition:transform .35s,background .25s}
.tool-sections .pm svg{width:13px;height:13px}
.tool-sections details[open] .pm{transform:rotate(45deg);background:var(--navy);color:var(--ivory);box-shadow:none}
.tool-sections summary:hover .pm{color:var(--orange)}
.tool-sections details[open] summary:hover .pm{background:var(--blue);color:var(--ivory)}
.pathway-tools summary{display:flex;width:max-content;margin-inline-start:auto;gap:12px;padding:8px 0;font:600 15px/1.3 var(--sans)}
.pathway-tools .movement-tools{padding-top:12px;padding-bottom:0}
.start-help{background:var(--paper);padding-block:clamp(36px,5vw,68px)}
.start-help h2{font-size:clamp(28px,3.8vw,44px);line-height:1.15;margin-bottom:clamp(20px,3vw,32px)}
.start-help-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(14px,2vw,24px)}
.start-choice{position:relative;display:grid;grid-template-rows:auto 1fr auto;justify-items:start;gap:14px;padding:clamp(24px,3.3vw,44px);border-radius:24px;overflow:hidden;background:var(--ivory);text-decoration:none}
.start-choice:focus-visible{border-radius:24px}
.start-choice .kz-s{position:absolute;inset-block-start:-16px;inset-inline-end:-12px;width:clamp(74px,9vw,120px)}
.start-choice-challenges .kz-s{color:var(--blue);transform:rotate(200deg)}
.start-choice-connect .kz-s{color:var(--orange);transform:rotate(20deg)}
.start-choice h3{position:relative;max-width:16ch;margin-inline-end:clamp(48px,6vw,84px);font-size:clamp(25px,3vw,40px);line-height:1.08}
.start-choice p{position:relative;max-width:38ch;color:var(--ink-soft);font-size:clamp(16px,1.5vw,18px);line-height:1.5}
.start-choice-cta{display:inline-flex;align-items:center;min-height:44px;padding:10px 18px;border:1px solid var(--navy);border-radius:999px;font:600 15.5px/1.3 var(--sans);transition:background-color .2s,color .2s}
.start-choice:is(:hover,:focus-visible) .start-choice-cta{background:var(--navy);color:var(--ivory)}
.start-help-search{width:min(100%,34rem);margin:clamp(24px,3.5vw,44px) auto 0}
.start-help-search label{display:block;margin-bottom:8px;font:600 16px/1.35 var(--display)}
.movements{container-type:inline-size;margin-block-end:clamp(28px,5vw,64px)}
.movements > h2{color:var(--navy);font-size:clamp(28px,3.8vw,44px);line-height:1.15;margin-bottom:clamp(18px,3vw,28px)}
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
#leaders .movement-trigger:enabled:is(:hover,:focus-visible){color:var(--blue);text-decoration:underline;text-underline-offset:4px}
.movement-arrow{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.movement-arrow path{vector-effect:non-scaling-stroke;stroke-linejoin:round}
/* A centered 9px stroke behind the fill leaves a 3px outer band beyond the 3px ivory line. */
.arrow-fill{fill:var(--arrow-color);stroke:var(--arrow-color);stroke-width:9;paint-order:stroke fill;transition:fill .2s,stroke .2s}
.arrow-edge{fill:none;stroke:var(--ivory);stroke-width:3}
.movement-label{position:relative}
.movement-title{--arrow-color:var(--movement-color);--hover-mix:var(--ivory)}
.movement-trigger:enabled:is(:hover,:focus-visible){--arrow-color:color-mix(in srgb,var(--movement-color) 86%,var(--hover-mix))}
#abide{--movement-color:var(--navy)}
#sow{--movement-color:var(--blue)}
#root{--movement-color:var(--mid)}
#grow{--movement-color:var(--orange)}
#harvest{--movement-color:var(--ochre)}
:is(#grow,#harvest) .movement-title{--hover-mix:var(--navy)}
.movement-desc{max-width:65ch;margin-top:12px;color:var(--ink-soft);line-height:1.5}
.movement-tools{padding-bottom:24px}
.tool-controls:not([hidden]){display:flex;justify-content:flex-end;align-items:center;gap:10px;margin-top:20px}
.tool-search,.toggle-movements{min-height:44px;padding:10px 16px;border:1px solid var(--navy);border-radius:999px;color:var(--navy);background:transparent}
.tool-search{display:block;width:100%;min-width:0;background:var(--ivory);font:400 16px/1.3 var(--sans)}
.tool-search::placeholder{color:var(--ink-soft)}
.toggle-movements{flex:none;font:600 15px/1.3 var(--sans);cursor:pointer}
.toggle-movements:hover{background:var(--paper)}
.toggle-movements.is-collapse{background:var(--navy);color:var(--ivory)}
.toggle-movements.is-collapse:hover{background:var(--blue)}
.search-status:empty{margin:0}
.search-results:not(:empty){margin-top:16px}
@media(max-width:720px){
  .start-help-options{grid-template-columns:minmax(0,1fr)}
  .movement{grid-template-columns:minmax(0,1fr)}
  .movement-feature{justify-self:start;width:var(--tool-column);margin-top:16px}
  .movement-tools{padding-bottom:14px}
}
@media(prefers-reduced-motion:reduce){.tool-sections .pm,.arrow-fill,.start-choice-cta{transition:none}}
.tool-cards{
  list-style:none;margin:0;padding:0;display:grid;gap:12px;
  grid-template-columns:repeat(auto-fill,minmax(min(100%,max(16rem,calc((100% - 24px) / 3))),1fr));
}
.tool-cards li{display:grid;min-width:0}
.tool-card{
  --card-accent:var(--movement-color,var(--orange));
  display:grid;align-content:start;gap:7px;min-height:100%;padding:16px 18px;
  border:1px solid var(--rule);border-radius:12px;
  background:#FFFBF4;text-decoration:none;transition:background-color .2s,border-color .2s;
}
a.tool-card:is(:hover,:focus-visible){
  background:color-mix(in srgb,var(--card-accent) 15%,#FFFBF4);
  border-color:var(--card-accent);
}
.tool-title{display:flex;align-items:baseline;gap:10px;font:700 clamp(17px,1.7vw,20px)/1.3 var(--display);letter-spacing:-.02em;overflow-wrap:anywhere}
.tool-title .kz-s{width:12px;color:var(--card-accent);transform:rotate(90deg)}
.tool-desc{color:var(--ink-soft);font-size:15px;line-height:1.45}
.tool-card.soon .tool-title{color:var(--ink-soft)}
.tool-status{font:500 14px/1.4 var(--sans)}
@media(prefers-reduced-motion:reduce){.tool-card{transition:none}}
.none{margin-top:12px;color:var(--ink-soft)}
.contact{padding-block-end:clamp(64px,9vw,112px)}
.contact .kz-break{min-block-size:37px}
.contact-panel{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:32px clamp(32px,5vw,72px);padding-block-start:clamp(40px,5vw,64px)}
.contact h2{color:var(--navy);font-size:clamp(32px,3.6vw,50px);line-height:1.04;margin-bottom:16px}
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
<meta name="theme-color" content="#F9F3E7">
<meta property="og:type" content="website"><meta property="og:site_name" content="Križišče">
<meta property="og:title" content="{esc(L['title'])}"><meta property="og:description" content="{esc(L['desc'])}">
<meta property="og:image" content="https://krizisce.com/og.png"><meta property="og:locale" content="{L['locale']}">
<link rel="alternate" hreflang="sl" href="https://krizisce.com/viri/"><link rel="alternate" hreflang="en" href="https://krizisce.com/viri/en/">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/fonts.css"><link rel="stylesheet" href="/assets/shapes.css">
<link rel="stylesheet" href="/assets/resources-layout.css">
<script src="/viri/index-movements.js" defer></script>
<script src="/assets/site.js" defer></script>
<script src="/assets/brand.js" defer></script>
<script src="/assets/kit.js" defer></script>
<script src="/viri/contact.js" defer></script>
<style>{CSS + ART_CSS}</style>
<script src="/assets/resources-header.js"></script>
</head>
<body>
<header class="top"><div class="wrap">
  <a href="/" aria-label="{esc(L['home'])}"><img src="/assets/logo.svg" alt="Križišče" width="1681" height="356"></a>
  {sw}
</div></header>
<main>
{finder(L)}
{sections(L)}
<section class="contact" id="kontakt" aria-labelledby="contact-title" tabindex="-1">
  <div class="wrap">
    <div class="kz-break" aria-hidden="true"></div>
    <div class="contact-panel">
      <div>
        <h2 id="contact-title">{esc(L['contact_title'])}</h2>
        <p>{esc(L['contact_intro'])}</p>
        <a href="mailto:info@krizisce.com" id="contact-email">info@krizisce.com</a>
      </div>
      <div id="contact-form" data-title="{esc(L['contact_form'])}"></div>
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
    (ROOT / "public/viri/index.html").write_text(page(SL), encoding="utf-8")
    (ROOT / "public/viri/en/index.html").write_text(page(EN), encoding="utf-8")
    print("built")
