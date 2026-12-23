"""Generate disposable component examples. Only a temporary directory is served."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

from starters.resource import resource

ROOT = Path(__file__).resolve().parents[1]


def example(lang):
    sl = lang == "sl"
    labels = ["Umirite se", "Prisluhnite", "Prosite", "Zahvalite se"] if sl else [
        "Pause", "Listen", "Ask", "Give thanks"]
    question = "Kaj slišite?" if sl else "What do you hear?"
    return dict(title="Primer" if sl else "Example", description=question, intro=question,
                process="Koraki" if sl else "Steps", category="Prebivajmo" if sl else "Abide",
                application=labels[-1], steps=[(label, question) for label in labels],
                notes_title="Opombe" if sl else "Notes", notes_intro=labels[1],
                stages=[dict(title=h, prompts=[question],
                             notes=[dict(anchor_prompt=1, text=h, items=[question])]) for h in labels[:3]])


def generate(directory):
    for name in ("content", "scripts", "public"):
        shutil.copytree(ROOT / name, directory / name)
    catalog = directory / "content/tools.json"
    related = directory / "content/related-tools.json"
    data, links = json.loads(catalog.read_text()), json.loads(related.read_text())
    for family in ("general", "meeting"):
        key = "primer-" + family
        copy = {lang: example(lang) for lang in ("sl", "en")}
        copy["en"]["slug"] = "example-" + family
        tool, entry = resource(key, family, "abide", copy)
        for lang in copy:
            entry["grid_"+lang] = entry["title_"+lang]
            entry["action_"+lang] = entry["card_"+lang]
        # Disposable examples use an existing drawing in this temporary tree only.
        manifest = directory / "content/icons/manifest.json"
        registry = json.loads(manifest.read_text())
        registry["aliases"]["tool/"+key] = "ui/library"
        manifest.write_text(json.dumps(registry))
        data["tools"].append(entry)
        links[key] = ["primer-meeting" if family == "general" else "primer-general", "post", "izzivi"]
        (directory / "content/tools" / (key+".json")).write_text(json.dumps(tool))
    catalog.write_text(json.dumps(data))
    related.write_text(json.dumps(links))
    for script in ("build_tool", "build_viri", "check_resources"):
        subprocess.run([sys.executable, f"scripts/{script}.py"], cwd=directory,
                       stdout=subprocess.DEVNULL, check=True)


class Local(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        target = super().translate_path(path)
        return target + ".html" if Path(target + ".html").is_file() else target


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Build and validate without serving")
    parser.add_argument("--site", type=int, help="Serve only the generated website at this loopback port")
    args = parser.parse_args()
    if args.site:
        with ThreadingHTTPServer(("127.0.0.1", args.site), partial(Local, directory=str(ROOT / "public"))) as server:
            print(f"http://127.0.0.1:{args.site}/viri/", flush=True)
            server.serve_forever()
        sys.exit()
    with tempfile.TemporaryDirectory() as temp:
        generate(Path(temp))
        if not args.check:
            handler = partial(Local, directory=str(Path(temp) / "public"))
            with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
                for slug in ("general", "meeting"):
                    print(f"http://127.0.0.1:{server.server_port}/viri/en/example-{slug}", flush=True)
                try:
                    server.serve_forever()
                except KeyboardInterrupt:
                    pass
