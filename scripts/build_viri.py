#!/usr/bin/env python3
"""Generates the /viri/ (Slovene) and /viri/en/ (English) index pages from content/tools.json.
Run from the repo root:  python3 scripts/build_viri.py
Pages are static; no build step on Cloudflare. Commit the generated files."""
import json, math, html, pathlib
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = json.load(open(ROOT / "content/tools.json", encoding="utf-8"))
TOOLS = DATA["tools"]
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
    desc="Preprosta, praktična orodja za učence, ki delajo učence.",
    label="Viri", finder_question="Kaj se dogaja pri tebi?",
    finder_hint="Izberi opis, ki ti je najbližje, in poglej, katero orodje ti lahko pomaga narediti naslednji korak.",
    finder_browse="Poglej vsa orodja",
    finder_options={
        "cas-z-bogom": ("Želim si več časa z Jezusom.", "Začni s preprostim ritmom molitve in branja Svetega pisma."),
        "molitveni-sprehod": ("Želim moliti za svojo sosesko.", "Na sprehodu moli za ljudi, ki jih srečaš, in za kraje, mimo katerih greš."),
        "diagram-treh-krogov": ("S prijateljem se želim pogovoriti o veri.", "Pri pogovoru ti lahko pomaga preprosta risba, s katero predstaviš evangelij."),
        "odkrivanje-svetega-pisma": ("S prijatelji bi radi skupaj brali Sveto pismo.", "Poskusite s preprostimi vprašanji, ob katerih lahko vsak pove, kaj je v odlomku odkril."),
        "druzinska-miza": ("V skupini bi radi bolj skrbeli drug za drugega.", "Zberite se ob mizi ter si vzemite čas za pogovor, molitev in medsebojno podporo."),
        "mentorski-coaching": ("Podpiram ljudi, ki začenjajo voditi skupine.", "Redni pogovori lahko novim voditeljem pomagajo premisliti, kako jim gre in kaj bi lahko poskusili naslednjič."),
        "izzivi": ("Ne vem, kje začeti.", "Poglej, ali med pogostimi izzivi prepoznaš svojega, in izberi nekaj, kar lahko poskusiš ta teden."),
    },
    home="Križišče – domov", priv="Zasebnost", soon="kmalu", empty="Orodja prihajajo.",
    leaders="Voditeljstvo in mreža",
    expand_all="Razširi vse", collapse_all="Strni vse",
    diagram_label="Pot delanja učencev: pet gibanj in trije krogi služenja",
    index_diagram_label="Pot delanja učencev: pet gibanj",
    center=("Pot delanja", "učencev"),
    mv=dict(abide="Prebivajmo", sow="Sejmo", root="Ukoreninimo se", grow="Rastimo", harvest="Žetev"),
    movement_desc=dict(
        abide="Vzemi si čas za Boga, prisluhni Svetemu Duhu in redno moli za ljudi v svojem življenju.",
        sow="Ubesedi svojo vizijo, moli za ljudi in kraje ter pomagaj drugim vaditi in predajati navade delanja učencev.",
        root="Odpri Sveto pismo s prijatelji, preprosto deli evangelij in pomagaj osebi, da svoje stiske prinese pred Jezusa v molitvi.",
        grow="Zbirajte se ob Družinski mizi, berite Sveto pismo, molite in skrbite drug za drugega kot duhovna družina.",
        harvest="Spodbujaj nove voditelje, poveži duhovne družine in najdi ritem počitka, ko se delo širi.",
        leaders="Gradi zdrave ekipe, podpiraj druge voditelje ter povezuj ljudi za skupno molitev in medsebojno spodbudo.",
    ),
    rg=dict(serve="Služimo", steward="Oskrbujmo", collaborate="Sodelujmo"),
    title_key="title_sl", file_key="file_sl", only_confirmed=False, url_key="url_sl")
EN = dict(
    lang="en", locale="en_US", base="/viri/en/", other="/viri/", title="Resources | Križišče",
    desc="Simple, practical tools for disciple-makers who want to keep growing.",
    label="Resources", finder_question="What’s happening?",
    finder_hint="Choose what sounds closest to your situation to find a tool for your next step.",
    finder_browse="Browse all tools",
    finder_options={
        "cas-z-bogom": ("I want to spend more time with Jesus.", "Start with a simple rhythm of prayer and reading Scripture."),
        "molitveni-sprehod": ("I want to pray for my neighbourhood.", "Take a walk and pray for the people and places you come across."),
        "diagram-treh-krogov": ("I’d like to talk with a friend about faith.", "A simple drawing can help you share the gospel in conversation."),
        "odkrivanje-svetega-pisma": ("My friends and I want to read the Bible together.", "Try a few simple questions so everyone can share what they notice in the passage."),
        "druzinska-miza": ("Our group wants to care for each other more.", "Gather around a table and make space to talk, pray, and support each other."),
        "mentorski-coaching": ("I’m supporting people who are starting to lead groups.", "Regular conversations can help new leaders reflect on how things are going and decide what to try next."),
        "izzivi": ("I’m not sure where to start.", "Look for a challenge you recognise and choose something you can try this week."),
    },
    home="Križišče – home", priv="Privacy", soon="coming soon", empty="Nothing here yet.",
    leaders="Leadership and network",
    expand_all="Expand all", collapse_all="Collapse all",
    diagram_label="The Disciple-Making Pathway: five movements and three circles of service",
    index_diagram_label="The Disciple-Making Pathway: five movements",
    center=("Disciple-Making", "Pathway"),
    mv=dict(abide="Abide", sow="Sow", root="Root", grow="Grow", harvest="Harvest"),
    movement_desc=dict(
        abide="Make time with God, practice listening to the Holy Spirit, and pray regularly for the people already in your life.",
        sow="Put your vision into words, pray for people and places, and help others practice and pass on disciple-making habits.",
        root="Open Scripture with friends, share the gospel simply, and help someone bring their struggles to Jesus in prayer.",
        grow="Gather around the Family Table to read Scripture, pray, and care for one another as a spiritual family.",
        harvest="Coach emerging leaders, connect spiritual families, and make room for rest and renewal as the work grows.",
        leaders="Build healthy teams, support fellow leaders, and bring people together to pray and encourage one another.",
    ),
    rg=dict(serve="Serve", steward="Steward", collaborate="Collaborate"),
    title_key="title_en", file_key="file_en", only_confirmed=True, url_key="url_en")

START = ["pot-delanja-ucencev", "pot-voditeljstva", "izzivi"]
def groups(L):
    by = {t["slug_sl"]: t for t in TOOLS}
    def pick(pred):
        out = [t for t in TOOLS if pred(t)]
        if L["only_confirmed"]: out = [t for t in out if t.get(L["file_key"])]
        return out
    g = [("start", PATHWAY[L["lang"]]["title_plain"], [by[s] for s in START if (not L["only_confirmed"] or by[s].get(L["file_key"]))])]
    for m in MOVES:
        g.append((m, L["mv"][m], pick(lambda t, m=m: t["movement"] == m)))
    leadership = []
    for ring in ("serve", "steward", "collaborate"):
        leadership.extend(pick(lambda t: t["ring"] == ring))
    g.append(("leaders", L["leaders"], leadership))
    return g

def card_title(t, L):
    return t.get(f'card_title_{L["lang"]}') or t.get(L["title_key"]) or t["title_sl"]

def tool_card(t, L):
    title = esc(card_title(t, L))
    url = t.get(L["url_key"])
    description = t.get(f'card_{L["lang"]}') or t.get("card_sl")
    label = (f'<span class="tool-title"><i class="kz-s kz-s-ochre" aria-hidden="true"></i>{title}</span>'
             + (f'<span class="tool-desc">{esc(description)}</span>' if description else ""))
    if url:
        return f'<li><a class="tool-card" id="tool-{esc(t["slug_sl"])}" href="{esc(url)}">{label}</a></li>'
    return f'<li><div class="tool-card soon">{label}<span class="tool-status">{esc(L["soon"])}</span></div></li>'

PLUS = ('<span class="pm" aria-hidden="true"><svg viewBox="0 0 14 14">'
        '<path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="1.5"/></svg></span>')
ARROW_PATH = ("M10 4H296Q300 4 303 8L325 36Q328 40 325 44L303 72Q300 76 296 76"
              "H10Q4 76 4 70V10Q4 4 10 4Z")
ARROW = ('<svg class="movement-arrow" viewBox="0 0 332 80" preserveAspectRatio="none" aria-hidden="true">'
         f'<path class="arrow-fill" d="{ARROW_PATH}"/><path class="arrow-edge" d="{ARROW_PATH}"/></svg>')

def sections(L):
    blocks = PATHWAY[L["lang"]]["blocks"]
    overview = next(block for block in blocks if block["type"] == "pathway_overview")
    handbook_intro = overview.get("map_context") or next(block["paragraphs"] for block in blocks if block["type"] == "text")
    titles = {group["id"]: group["title"] for group in overview["groups"]}
    start = ""
    movements = []
    for gid, name, tools in groups(L):
        body = '<ul class="tool-cards" role="list">%s</ul>' % "".join(tool_card(t, L) for t in tools) if tools else '<p class="none">%s</p>' % esc(L["empty"])
        if gid == "start":
            start = (f'<section class="tool-sections pathway-intro wrap" id="start" aria-labelledby="pathway-title">'
                     f'<div class="pathway-intro-copy"><h2 id="pathway-title">{esc(name)}</h2>'
                     f'<p>{esc(handbook_intro[0])}</p></div>{body}</section>')
        else:
            arrow = ARROW if gid in MOVES else ""
            title = esc(titles.get(gid, name))
            description = esc(L["movement_desc"][gid])
            movements.append(
                f'<details class="movement" id="{gid}"><summary>'
                f'<span class="movement-title">{arrow}<span class="movement-label">{title}</span></span>'
                f'<span class="movement-desc">{description}</span>'
                f'{PLUS}</summary><div class="movement-tools">{body}</div></details>'
            )
    expand = esc(L["expand_all"])
    collapse = esc(L["collapse_all"])
    button = (f'<button type="button" class="toggle-movements" data-expand="{expand}" '
              f'data-collapse="{collapse}" hidden>{expand}</button>')
    return start + '\n<div class="tool-sections wrap movements" id="tool-library">\n' + "\n".join(movements) + '\n' + button + '\n</div>'

def finder(L):
    tools = {t["slug_sl"]: t for _, _, items in groups(L) for t in items if t.get(L["url_key"])}
    options = []
    for slug, (choice, suggestion) in L["finder_options"].items():
        title = esc(card_title(tools[slug], L))
        options.append(
            '<details class="finder-option" name="tool-finder">'
            f'<summary>{esc(choice)}</summary><div class="finder-result"><p>{esc(suggestion)}</p>'
            f'<a href="#tool-{esc(slug)}">{title} <span aria-hidden="true">→</span></a></div></details>'
        )
    return f"""<section class="finder wrap" aria-labelledby="finder-title">
  <div class="finder-panel">
    <div class="finder-intro">
      <span class="label"><i class="kz-s kz-s-ochre" aria-hidden="true"></i>{esc(L['label'])}</span>
      <h1 id="finder-title">{esc(L['finder_question'])}</h1>
      <p>{esc(L['finder_hint'])}</p>
    </div>
    <div class="finder-choices">
      {"".join(options)}
      <a class="finder-browse" href="#tool-library">{esc(L['finder_browse'])} <span aria-hidden="true">↓</span></a>
    </div>
    <div class="finder-diagram">{index_diagram(L)}</div>
  </div>
</section>"""

CSS = """
:root{--display:"Poppins","Avenir Next",system-ui,sans-serif;--serif:"Newsreader","Iowan Old Style",Georgia,serif;--sans:"Schibsted Grotesk","Helvetica Neue",Arial,sans-serif;color-scheme:light}
*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--ivory);color:var(--ink);font:400 17px/1.6 var(--sans);-webkit-font-smoothing:antialiased;overflow-x:clip}
a{color:inherit}p{margin:0}:focus-visible{outline:2px solid var(--orange);outline-offset:3px;border-radius:3px}
h1,h2,h3{font-family:var(--display);font-weight:700;margin:0;text-wrap:balance;letter-spacing:-.03em}
.finder{padding-block:clamp(12px,2vw,24px) clamp(36px,6vw,72px)}
.finder-panel{
  display:grid;grid-template-columns:minmax(0,4fr) minmax(0,5fr);
  grid-template-areas:"intro choices" "diagram choices";align-items:start;grid-template-rows:auto 1fr;
  gap:20px clamp(24px,5vw,76px);padding:clamp(24px,4.5vw,60px);
  border-radius:20px;background:var(--navy);color:var(--ivory);
}
.finder-intro{grid-area:intro}
.finder .label{display:inline-flex;align-items:center;gap:10px;font:600 12px/1.2 var(--sans);letter-spacing:.14em;text-transform:uppercase}
.finder .label .kz-s{width:11px}
.finder h1{font-size:clamp(34px,4.5vw,64px);line-height:1.04;letter-spacing:-.045em;font-weight:800;margin:14px 0 0;text-wrap:pretty}
.finder-intro p{margin-top:16px;max-width:35ch;color:var(--paper)}
.finder-choices{grid-area:choices}
.finder-option{border-bottom:1px solid color-mix(in srgb,var(--ivory) 26%,transparent)}
.finder-option:first-child{border-top:1px solid color-mix(in srgb,var(--ivory) 26%,transparent)}
.finder-option summary{
  display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;
  min-height:51px;padding:12px 10px 12px 0;list-style:none;cursor:pointer;font-weight:600;line-height:1.35;
}
.finder-option summary::-webkit-details-marker{display:none}
.finder-option summary::after{content:"";width:8px;height:8px;border-right:2px solid var(--ochre);border-bottom:2px solid var(--ochre);transform:rotate(45deg);margin-top:-4px}
.finder-option[open] summary::after{transform:rotate(225deg);margin-top:4px}
.finder-option summary:hover,.finder-option[open] summary{color:var(--ochre)}
.finder-result{padding:0 10px 14px 0;color:var(--paper);font-size:16px}
.finder-result a,.finder-browse{display:inline-flex;align-items:center;gap:8px;min-height:44px;text-underline-offset:4px}
.finder-result a{color:var(--ivory);font-weight:600}
.finder-browse{margin-top:10px;font-size:15px}
.finder a:hover{color:var(--ochre)}
.finder-diagram{grid-area:diagram;width:min(100%,232px);margin-inline:auto}
.tool-card:target{outline:2px solid var(--orange);outline-offset:3px}
@media(max-width:760px){
  .finder-panel{grid-template-columns:minmax(0,1fr);grid-template-areas:"intro" "choices" "diagram";grid-template-rows:auto}
  .finder-diagram{width:min(100%,200px)}
}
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
.tool-sections{--arrow-column:clamp(236px,28vw,330px);margin-bottom:clamp(28px,5vw,64px)}
.pathway-intro-copy{margin-bottom:clamp(20px,3vw,34px)}
.pathway-intro h2{font-size:clamp(30px,4vw,48px);line-height:1.08;margin-bottom:16px}
.pathway-intro p{color:var(--ink-soft);font-size:clamp(17px,1.6vw,19px)}
.tool-sections details{border-bottom:1px solid var(--rule)}
.tool-sections details:first-child{border-top:1px solid var(--navy)}
.tool-sections summary{list-style:none;display:grid;align-items:center;gap:12px 24px;padding:20px 0;cursor:pointer}
.tool-sections summary::-webkit-details-marker{display:none}
.tool-sections .pm{width:40px;height:40px;display:grid;place-items:center;box-shadow:inset 0 0 0 1px currentColor;border-radius:50%;transition:transform .35s,background .25s}
.tool-sections .pm svg{width:13px;height:13px}
.tool-sections details[open] .pm{transform:rotate(45deg);background:var(--navy);color:var(--ivory);box-shadow:none}
.tool-sections summary:hover .pm{color:var(--orange)}
.tool-sections details[open] summary:hover .pm{color:var(--ivory)}
.movement summary{grid-template-columns:var(--arrow-column) minmax(0,1fr) 40px}
.movement .pm{grid-column:-2}
.movement-title{position:relative;display:flex;align-items:center;min-height:72px;padding:15px 40px 15px 22px;color:var(--ivory);font:700 clamp(19px,2vw,23px)/1.2 var(--display);letter-spacing:-.02em}
#leaders .movement-title{color:var(--navy);padding-right:0}
.movement-arrow{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.movement-arrow path{vector-effect:non-scaling-stroke;stroke-linejoin:round}
/* A centered 9px stroke behind the fill leaves a 3px outer band beyond the 3px ivory line. */
.arrow-fill{fill:var(--arrow-color);stroke:var(--arrow-color);stroke-width:9;paint-order:stroke fill;transition:fill .2s,stroke .2s}
.arrow-edge{fill:none;stroke:var(--ivory);stroke-width:3}
.movement-label{position:relative}
.movement-title{--arrow-color:var(--movement-color);--hover-mix:var(--ivory)}
.movement summary:is(:hover,:focus-visible) .movement-title{--arrow-color:color-mix(in srgb,var(--movement-color) 86%,var(--hover-mix))}
#abide{--movement-color:var(--navy)}
#sow{--movement-color:var(--blue)}
#root{--movement-color:var(--mid)}
#grow{--movement-color:var(--orange)}
#harvest{--movement-color:var(--ochre)}
:is(#grow,#harvest) .movement-title{--hover-mix:var(--navy)}
.movement-desc{max-width:56ch;color:var(--ink-soft);line-height:1.5}
.movement-tools{padding-bottom:24px}
.toggle-movements{margin-top:20px;padding:10px 18px;border:1px solid var(--navy);border-radius:999px;background:transparent;color:var(--navy);font:600 15px/1.3 var(--sans);cursor:pointer}
.toggle-movements:not([hidden]){display:block;margin-inline-start:auto}
.toggle-movements:hover{background:var(--paper)}
@media(max-width:720px){
  .movement summary{grid-template-columns:minmax(0,1fr) 40px;column-gap:12px}
  .movement-title{grid-column:1;grid-row:1;width:min(100%,330px)}
  .movement-desc{grid-column:1/-1;grid-row:2}
  .movement .pm{grid-column:2;grid-row:1}
  .movement-tools{padding-bottom:14px}
}
@media(prefers-reduced-motion:reduce){.tool-sections .pm,.arrow-fill{transition:none}}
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
<script src="/assets/resources-header.js" defer></script>
<script src="/viri/index-movements.js" defer></script>
<style>{CSS + ART_CSS}</style>
</head>
<body>
<header class="top"><div class="wrap">
  <a href="/" aria-label="{esc(L['home'])}"><img src="/assets/logo.svg" alt="Križišče" width="1681" height="356"></a>
  {sw}
</div></header>
<main>
{finder(L)}
{sections(L)}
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
