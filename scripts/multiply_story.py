"""Render the two editions of the Multiply resource inside the standard Viri page."""
from html import escape as esc
from pathlib import Path

# The artwork, screen coordinates and scene order follow the Use Multiply overview.
# Keep the forest palette and the pinned phone local to this resource.
ART = Path(__file__).with_name("multiply")
SKY = (ART / "sky.svg").read_text(encoding="utf-8").strip()
CIRCLES = (ART / "circles.svg").read_text(encoding="utf-8").strip()
SWASH = ('<svg class="swash" viewBox="0 0 180 16" aria-hidden="true">'
         '<path d="M3 13Q85 -3 177 7Q94 1 6 14"/></svg>')
SCENES = ("overview", "how", "friday", "invitation", "table", "multiply")


def arrow(d):
    return ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" '
            f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{d}"/></svg>')


LOCK = ('<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        'stroke-width="1.8" stroke-linecap="round" aria-hidden="true">'
        '<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3M12 15v2"/></svg>')
DOWN = arrow("M12 4v16m-7-7 7 7 7-7")
EXTERNAL = arrow("M6 18 18 6 M6 6h12v12")
PREV = arrow("M20 12H4 M11 5l-7 7 7 7")
NEXT = arrow("M4 12h16 M13 5l7 7-7 7")


def accent(text):
    """The copy marks just the word underlined in each language."""
    if "**" not in text:
        return esc(text)
    before, word, after = text.split("**")
    return f'{esc(before)}<span class="stroke">{esc(word)}{SWASH}</span>{esc(after)}'


def phone(scene_id, item, ui):
    src = esc(item["src"])
    detail = ""
    if scene_id == "overview":
        detail = ('<svg class="landing" aria-hidden="true" viewBox="0 0 390 760">'
                  '<circle cx="56.5" cy="145.5" r="30"/></svg>')
    elif scene_id == "table":
        detail = ('<svg class="ink" viewBox="0 0 390 760" aria-hidden="true">'
                  '<path d="M233 164Q275 166 293 196M336 272Q362 292 347 323"/></svg>')
    else:
        crop, top = item["crop"], item["top"]
        detail = (f'<svg class="detail" aria-hidden="true" viewBox="{esc(crop)}" style="top:{top}%">'
                  f'<image href="{src}" width="390" height="760"/></svg>')
    priority = ' fetchpriority="high"' if scene_id == "overview" else ""
    return f"""<figure class="phone">
        <button type="button" class="screen" aria-haspopup="dialog" aria-label="{esc(ui['enlarge'])} – {esc(item['day'])}" aria-describedby="alt-{scene_id}">
          <img id="alt-{scene_id}" src="{src}" width="780" height="1520" alt="{esc(item['alt'])}"{priority}>
        </button>
        {detail}
      </figure>"""


def render(copy, breadcrumb, title, utilities, close):
    story, closing = copy["blocks"]
    ui = story["labels"]
    items = story["scenes"]
    if tuple(items) != SCENES:
        raise ValueError("Multiply needs the same six scenes in order in each language")

    def app_link(style):
        return f'<a class="app-link {style}" href="{esc(copy["app_url"])}">{esc(copy["app_label"])} {EXTERNAL}</a>'

    free = f'<p class="assure">{esc(ui["free"])}</p>'
    chapters = []
    dots = []
    for key, item in items.items():
        day = esc(item["day"])
        if key == "overview":
            words = f"""{breadcrumb}
        {title}
        <p class="leadtext" data-key="lead">{accent(item['text'])}</p>
        <div class="acts"><a class="open follow" href="#how">{esc(ui['follow'])} {DOWN}</a>{app_link('under')}</div>
        {free}"""
        else:
            words = f"""<p class="moment"><img src="/assets/multiply/dots.svg" alt="" width="42" height="42"><span>{esc(ui['story'])}</span><i></i>{day}</p>
        <h2 data-key="{key}-heading">{accent(item['heading'])}</h2>
        <p class="leadtext" data-key="{key}-text">{esc(item['text'])}</p>"""
            if key == "multiply":
                words += f'\n        <a class="turn" href="#start">{esc(ui["turn"])} {DOWN}</a>'
        dots.append(f'<button type="button" class="point" title="{day}" aria-label="{day}" aria-controls="{key}"></button>')
        chapters.append(f"""    <section class="scene" id="{key}" aria-label="{day}">
      <div class="words">
        {words}
      </div>
      {phone(key, item, ui)}
    </section>""")
    scenes = "\n".join(chapters)
    controls = "\n      ".join(dots)
    return f"""<a class="skip" href="#start">{esc(ui['skip'])}</a>
  <div class="journey">
    <span class="type-measure" aria-hidden="true"></span>
    <div class="stage">
      <div class="wrap spread">
        <div class="art" aria-hidden="true">
          <div class="disc"></div>
          <div class="sky">{SKY}</div>
        </div>
{scenes}
        <svg class="flight" aria-hidden="true"><path/></svg>
      </div>
      <nav class="route" aria-label="{esc(ui['story'])}" hidden>
        <button type="button" class="go-back" aria-label="{esc(ui['back'])}">{PREV}</button>
        {controls}
        <button type="button" class="go-next" aria-label="{esc(ui['next'])}">{NEXT}</button>
      </nav>
    </div>
  </div>
  <section class="wrap finish" id="start" tabindex="-1">
    <div class="next-action">
      {CIRCLES}
      <h2 data-key="b2-h">{esc(closing['label'])}</h2>
      <p class="leadtext" data-key="b2">{esc(closing['text'])}</p>
      {app_link("open")}
      <div class="multiply-privacy">
        <h3>{LOCK} {esc(closing['privacy_heading'])}</h3>
        <p>{esc(closing['privacy_text'])}</p>
      </div>
    </div>
    <div class="multiply-actions">
      {utilities.strip()}
    </div>
  </section>
  <dialog class="zoom" aria-label="{esc(ui['enlarge'])}">
    <form method="dialog"><button aria-label="{esc(close)}">×</button></form>
    <img alt="">
  </dialog>"""
