#!/usr/bin/env python3
"""Generates the /viri/ (Slovene) and /viri/en/ (English) index pages from content/tools.json.
Run from the repo root:  python3 scripts/build_viri.py
Pages are static; no build step on Cloudflare. Commit the generated files."""
import json, math, html, pathlib
import xml.etree.ElementTree as ET

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = json.load(open(ROOT / "content/tools.json", encoding="utf-8"))
TOOLS = DATA["tools"]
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
    c = ['<circle cx="%d" cy="%d" r="100" fill="#fff" stroke="#0F243F" stroke-width="3"/>' % (CX, CY),
         '<clipPath id="cc"><circle cx="%d" cy="%d" r="98"/></clipPath>' % (CX, CY),
         '<g clip-path="url(#cc)"><rect x="%d" y="%d" width="200" height="100" fill="#DFA43A"/>'
         '<polygon points="%d,%d %d,%d %d,%d" fill="#DFA43A"/></g>' % (CX - 100, CY + 24, CX - 44, CY + 24, CX, CY + 2, CX + 44, CY + 24),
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
    h1="Viri", label="Križišče",
    lead="Preprosta, praktična orodja za učence, ki delajo učence.",
    lead2="Vsako orodje ti pomaga narediti naslednji zvesti korak na poti delanja učencev. Izberi gibanje na diagramu ali se pomakni navzdol.",
    home="Križišče – domov", priv="Zasebnost", soon="kmalu", empty="Orodja prihajajo.",
    start="Začni tukaj", leaders="Voditeljstvo in mreža",
    diagram_label="Pot delanja učencev: pet gibanj in trije krogi služenja",
    index_diagram_label="Pot delanja učencev: pet gibanj",
    center=("Pot delanja", "učencev"),
    mv=dict(abide="Prebivajmo", sow="Sejmo", root="Ukoreninimo se", grow="Rastimo", harvest="Žetev"),
    rg=dict(serve="Služimo", steward="Oskrbujmo", collaborate="Sodelujmo"),
    title_key="title_sl", file_key="file_sl", only_confirmed=False, url_key="url_sl")
EN = dict(
    lang="en", locale="en_US", base="/viri/en/", other="/viri/", title="Resources | Križišče",
    desc="Simple, practical tools for disciple-makers who want to keep growing.",
    h1="Resources", label="Križišče",
    lead="Simple, practical tools for disciple-makers who want to keep growing.",
    lead2="Each tool helps you take a next faithful step on the Disciple-Making Pathway. Choose a movement in the diagram, or scroll down.",
    home="Križišče – home", priv="Privacy", soon="coming soon", empty="Nothing here yet.",
    start="Start here", leaders="Leadership and network",
    diagram_label="The Disciple-Making Pathway: five movements and three circles of service",
    index_diagram_label="The Disciple-Making Pathway: five movements",
    center=("Disciple-Making", "Pathway"),
    mv=dict(abide="Abide", sow="Sow", root="Root", grow="Grow", harvest="Harvest"),
    rg=dict(serve="Serve", steward="Steward", collaborate="Collaborate"),
    title_key="title_en", file_key="file_en", only_confirmed=True, url_key="url_en")

START = ["pot-delanja-ucencev", "izzivi", "moji-naslednji-koraki"]
def groups(L):
    by = {t["slug_sl"]: t for t in TOOLS}
    def pick(pred):
        out = [t for t in TOOLS if pred(t)]
        if L["only_confirmed"]: out = [t for t in out if t.get(L["file_key"])]
        return out
    g = [("start", L["start"], [by[s] for s in START if (not L["only_confirmed"] or by[s].get(L["file_key"]))])]
    for m in MOVES:
        g.append((m, L["mv"][m], pick(lambda t, m=m: t["movement"] == m)))
    rings = [by["pot-voditeljstva"]] if (not L["only_confirmed"] or by["pot-voditeljstva"].get("file_en")) else []
    g.append(("leaders", L["leaders"], rings))
    for r in ["serve", "steward", "collaborate"]:
        g.append((r, L["rg"][r], pick(lambda t, r=r: t["ring"] == r)))
    return g

def card(t, L):
    title = t.get(L["title_key"]) or t["title_sl"]
    url = t.get(L["url_key"])
    if url:
        return '<li class="card"><a href="%s"><h3>%s</h3></a></li>' % (url, esc(title))
    return '<li class="card soon"><h3>%s</h3><span class="tag">%s</span></li>' % (esc(title), esc(L["soon"]))

def sections(L):
    out = []; n = 0
    for gid, name, tools in groups(L):
        sub = gid in ("serve", "steward", "collaborate")
        body = '<ul class="cards">%s</ul>' % "".join(card(t, L) for t in tools) if tools else '<p class="none">%s</p>' % esc(L["empty"])
        tag = "h3" if sub else "h2"
        cls = "grp sub" if sub else "grp"
        if gid in MOVES: n += 1
        bg = " alt" if (gid in MOVES and n % 2 == 1) else ""
        out.append('<section class="%s%s" id="%s"><div class="wrap"><%s>%s</%s>%s</div></section>' % (cls, bg, gid, tag, esc(name), tag, body))
    return "\n".join(out)

CSS = """
:root{--ivory:#F9F3E7;--paper:#F1E7D3;--navy:#0F243F;--blue:#1F4064;--mid:#335C7D;--orange:#C46F2D;--ochre:#DFA43A;--ink:#0F243F;--ink-soft:#43505F;--rule:rgba(15,36,63,.15);
--display:"Poppins","Avenir Next",system-ui,sans-serif;--serif:"Newsreader","Iowan Old Style",Georgia,serif;--sans:"Schibsted Grotesk","Helvetica Neue",Arial,sans-serif;
--gut:max(24px,env(safe-area-inset-left,0px));--gutr:max(24px,env(safe-area-inset-right,0px));--hdr:100px;--r:20px;color-scheme:light}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:calc(var(--hdr) + env(safe-area-inset-top,0px));-webkit-text-size-adjust:100%}
body{margin:0;background:var(--ivory);color:var(--ink);font:400 17px/1.6 var(--sans);-webkit-font-smoothing:antialiased;overflow-x:clip}
a{color:inherit}p{margin:0}:focus-visible{outline:2px solid var(--orange);outline-offset:3px;border-radius:3px}
h1,h2,h3{font-family:var(--display);font-weight:700;margin:0;text-wrap:balance;letter-spacing:-.03em}
.wrap{max-width:1240px;margin:0 auto;padding-left:var(--gut);padding-right:var(--gutr)}
@media(min-width:700px) and (max-width:1340px){:root{--gut:max(46px,env(safe-area-inset-left,0px));--gutr:max(46px,env(safe-area-inset-right,0px))}}
.label{display:inline-flex;align-items:center;gap:10px;font:600 12px/1.2 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--mid)}
.label .kz-s{width:11px;color:var(--orange)}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:40;background:var(--ivory)}
.top{position:sticky;top:env(safe-area-inset-top,0px);z-index:30;background:var(--ivory);transition:box-shadow .3s}
.top.scrolled{box-shadow:0 1px 0 var(--rule),0 12px 30px -24px rgba(6,37,65,.4)}
.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:20px;height:var(--hdr)}.top img{height:46px;width:auto;display:block}
.top .lang{display:flex;gap:4px;font:600 13px/1 var(--sans);letter-spacing:.08em}
.top .lang a{padding:9px 11px;border-radius:999px;text-decoration:none;color:var(--ink-soft)}.top .lang a:hover{color:var(--navy)}
.top .lang a[aria-current="page"]{background:var(--navy);color:var(--ivory)}
@media(max-width:880px){:root{--hdr:76px}.top img{height:34px}}
@media(max-width:440px){.top img{height:30px}}
.hero{padding-block:clamp(12px,2.4vw,32px) clamp(28px,4vw,56px)}
.hero .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:28px clamp(24px,5vw,72px);align-items:center}
.hero h1{font-size:clamp(46px,7vw,92px);line-height:1;letter-spacing:-.045em;font-weight:800;margin:16px 0 0}
.hero .lead{margin-top:20px;font:400 clamp(21px,2.1vw,27px)/1.35 var(--serif);max-width:24em}
.hero .lead2{margin-top:16px;color:var(--ink-soft);max-width:30em}
@media(max-width:860px){.hero .wrap{grid-template-columns:1fr}.hero .dg{order:-1;max-width:460px;margin-inline:auto;width:100%}}
.pathway{display:block;width:100%;height:auto}
.pathway text{font-family:var(--display);font-weight:700;letter-spacing:.04em;pointer-events:none}
.pathway .m{fill:var(--navy);transition:fill .25s}.pathway .mt{fill:var(--ivory);font-size:19px}.pathway .mt.long{font-size:15px;letter-spacing:.02em}
.pathway .seg:hover .m,.pathway .seg:focus-visible .m{fill:var(--mid)}
.pathway .ring path{fill:var(--paper);stroke:var(--mid);stroke-width:2;transition:fill .25s}
.pathway .ring text{fill:var(--mid);font-size:17px}
.pathway .ring:hover path,.pathway .ring:focus-visible path{fill:#E3DAC3}
.pathway .ct.sm{font-size:19px}.pathway .ct{font-size:23px;font-weight:600;letter-spacing:-.01em;fill:var(--navy)}
.pathway a{outline:none}.pathway a:focus-visible .m,.pathway a:focus-visible path{stroke:var(--orange);stroke-width:3}
.grp{padding-block:clamp(32px,4.4vw,56px)}.grp.alt{background:var(--paper)}
.grp.sub{padding-block:0 clamp(24px,3vw,40px)}
.grp h2{font-size:clamp(28px,3.4vw,42px);line-height:1.1}
.grp h3{font-size:clamp(22px,2.4vw,28px)}
.grp.sub .wrap>h3{margin-top:0;padding-top:clamp(16px,2vw,24px);border-top:1px solid var(--rule)}
.cards{list-style:none;margin:20px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.card{border-radius:var(--r);background:#fff;box-shadow:inset 0 0 0 1px var(--rule)}
.card:not(.soon){display:grid}
.card a{display:block;padding:18px 20px;text-decoration:none;border-radius:var(--r);transition:box-shadow .25s,transform .25s}
.card a:hover{transform:translateY(-2px);box-shadow:inset 0 0 0 1px var(--orange),0 8px 22px rgba(15,36,63,.1)}
.card h3{font-size:18px;line-height:1.25;letter-spacing:-.015em}
.card.soon{padding:18px 20px;background:transparent}.card.soon h3{color:var(--ink-soft);font-weight:600}
.tag{display:inline-block;margin-top:10px;padding:3px 10px;border-radius:999px;background:var(--paper);font:500 12.5px/1.4 var(--sans);color:var(--ink-soft)}
.alt .tag{background:var(--ivory)}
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
<style>{CSS + ART_CSS}</style>
</head>
<body>
<header class="top"><div class="wrap">
  <a href="/" aria-label="{esc(L['home'])}"><img src="/assets/logo.svg" alt="Križišče" width="1681" height="356"></a>
  {sw}
</div></header>
<main>
  <section class="hero"><div class="wrap">
    <div>
      <span class="label"><i class="kz-s kz-s-orange" aria-hidden="true"></i>{esc(L['label'])}</span>
      <h1>{esc(L['h1'])}</h1>
      <p class="lead">{esc(L['lead'])}</p>
      <p class="lead2">{esc(L['lead2'])}</p>
    </div>
    <div class="dg">{index_diagram(L)}</div>
  </div></section>
{sections(L)}
</main>
<footer><div class="wrap">
  <a href="/" aria-label="{esc(L['home'])}"><img src="/assets/logo.svg" alt="Križišče" width="1681" height="356"></a>
  <small><a href="/zasebnost">{esc(L['priv'])}</a></small>
</div></footer>
<script>
const header = document.querySelector('.top');
function updateHeader() {{
  header.classList.toggle('scrolled', window.scrollY > 10);
}}
window.addEventListener('scroll', updateHeader, {{passive:true}});
updateHeader();
</script>
</body>
</html>
"""

if __name__ == "__main__":
    (ROOT / "public/viri/index.html").write_text(page(SL), encoding="utf-8")
    (ROOT / "public/viri/en/index.html").write_text(page(EN), encoding="utf-8")
    print("built")
