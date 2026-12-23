"""Render approved Križišče icons at build time. Run this file to verify the kit."""
from functools import lru_cache
import hashlib
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "content" / "icons"
REGISTRY = json.loads((BASE / "manifest.json").read_text(encoding="utf-8"))
ASSIGNMENTS = REGISTRY["assignments"]
ALIASES = REGISTRY["aliases"]
FILES = REGISTRY["icons"]
# Full-size illustrations are scoped variants, separate from the frozen small icon assignments.
VARIANTS = REGISTRY["variants"]
ARTWORK = {**FILES, **VARIANTS}


def assignment(item):
    """Use a stable ID. A missing ID is a build error, not an intentional blank."""
    return ASSIGNMENTS[ALIASES.get(item, item)]


@lru_cache(maxsize=None)
def _load(key):
    record = ARTWORK[key]
    file = (BASE / record["file"]).resolve()
    if BASE.resolve() not in file.parents or file.suffix != ".svg":
        raise ValueError(f"Bad icon path for {key}")
    data = file.read_bytes()
    if hashlib.sha256(data).hexdigest() != record["sha256"]:
        raise ValueError(f"Drawing differs from the approved version for {key}")
    return data.decode("utf-8").strip()


def inline_icon(item):
    """Inline alongside visible text or inside a named button. CSS owns size and color."""
    key = item if item in VARIANTS else assignment(item)["icon"]
    if key is None:
        return ""
    return _load(key).replace('<svg ', '<svg class="kz-icon" aria-hidden="true" focusable="false" ', 1)


def check():
    def require(value, message):
        if not value:
            raise ValueError(message)
    ns = "{http://www.w3.org/2000/svg}"
    keys = [v["icon"] for v in ASSIGNMENTS.values()]
    require((len(keys), keys.count(None), len(FILES)) == (166, 14, 137), "Unexpected V2 totals")
    require(set(keys) - {None} == set(FILES), "Missing or unused artwork")
    require(set(VARIANTS) == {"invitation/next-step", "invitation/coaching"}, "Invitation variants")
    require(len({a['file'] for a in ARTWORK.values()}) == len(ARTWORK), "File collision")
    require({p.relative_to(BASE).as_posix() for p in BASE.rglob("*.svg")} ==
            {f["file"] for f in ARTWORK.values()}, "SVG inventory differs from manifest")
    for key, record in ARTWORK.items():
        raw = _load(key)
        el = ET.fromstring(raw)
        require(el.tag == ns+"svg" and len(el) > 0 and 'currentColor' in raw, key)
        require(el.get("viewBox") == ("0 0 256 256" if key == "p:tree" else "0 0 24 24"), key)
        for node in el.iter():
            require(node.tag in {ns+t for t in ("svg","path","rect","circle")}, key)
            for attr, value in node.attrib.items():
                require(not attr.lower().startswith("on") and "href" not in attr.lower()
                        and attr not in ("style", "id") and "url(" not in value.lower(), key)
                if attr in ("fill","stroke"):
                    require(value in {"none","currentColor"}, key)
        if record["license"]:
            require((BASE / record["license"]).is_file(), key)
    for alias, item in ALIASES.items():
        require(alias not in ASSIGNMENTS and item in ASSIGNMENTS and inline_icon(alias) == inline_icon(item), alias)
    for item, a in ASSIGNMENTS.items():
        require(bool(inline_icon(item)) == bool(a["icon"]), item)
        if item.startswith("ui/"):
            require(not a["icon"] or a["icon"].startswith("t:"), item)
    require(assignment("tool/molitev-za-svobodo")["icon"] == "k:bird-in-flight", "Freedom Prayer")
    book = (ROOT / "content" / "Krizisce-Design-Rulebook-V2.md").read_text(encoding="utf-8")
    lines = re.findall(r"^\| [^|]+ \| ([^|]+) \| `([^`]+)` \|$", book.split("## Approved icon assignments\n")[1], re.M)
    listed = [(i, None if k == "No icon" else k.strip("`")) for k,i in lines if "/" in i and not i.endswith("/")]
    require(listed == [(i,a["icon"]) for i,a in ASSIGNMENTS.items()], "Rulebook and manifest differ")
    tools = ROOT / "content" / "tools.json"
    if tools.exists():
        catalog = json.loads(tools.read_text(encoding="utf-8"))["tools"]
        for tool in catalog:
            item = "tool/" + tool["slug_sl"]
            require(assignment(item)["role"] == (tool["movement"] or "neutral"), item)
    print("Verified 166 assignments, 152 icon uses, 14 blanks, 137 icons, two invitation illustrations and the rulebook.")


if __name__ == "__main__":
    check()
