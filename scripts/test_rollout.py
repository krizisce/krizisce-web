import copy
import json
import re
import unittest
from unittest.mock import patch

from build_tool import build, challenge_resource, RELATED_TOOLS, ROOT
from build_training import Translation
from check_resources import check_source, check_pages
from preview_resources import example
from resource_cards import CATALOG, TOOLS_BY_SLUG
from starters.resource import resource


class Rollout(unittest.TestCase):
    def test_existing_pages(self):
        check_source(CATALOG, RELATED_TOOLS)
        check_pages()

    def test_invalid_sources(self):
        for changed in (dict(family="unknown"), dict(title_en=""), dict(url_en="/viri/en/other"),
                        dict(slug_sl=CATALOG["tools"][1]["slug_sl"])):
            data = copy.deepcopy(CATALOG)
            data["tools"][0].update(changed)
            with self.subTest(changed=changed), self.assertRaises(ValueError):
                check_source(data, RELATED_TOOLS)
        with self.assertRaises(ValueError):
            check_source(CATALOG, dict(RELATED_TOOLS, post=["post", "post", "missing"]))

    def test_specialist_starters(self):
        for family, marker in (("overview", "overview-section"), ("reference", "handbook-copy"),
                               ("library", "hymnal-search")):
            key = "test-" + family
            labels = {}
            for lang in ("sl", "en"):
                labels[lang] = dict(example(lang), slug=key, nav_label=lang,
                    sections=[dict(id="section", title=lang, content=[lang])],
                    groups=[dict(id=k, title=k, paragraphs=[lang]) for k in CATALOG["movements"]],
                    library=dict(type="hymnal", nav_label=lang, search_label=lang, search_empty=lang,
                                 search_clear=lang, search_found=lang,
                                 songs=[dict(id="paired", title=lang, number=1, credit=lang, stanzas=[[lang]])]))
            tool, entry = resource(key, family, "root", labels)
            with patch.dict(TOOLS_BY_SLUG, {key: entry}), patch.dict(RELATED_TOOLS, {key: ["post","izzivi","vizija"]}):
                for lang in labels:
                    self.assertIn(marker, build(tool, lang))

    def test_training_starter(self):
        source = (ROOT / "scripts/starters/training.html").read_text().replace("{{slug}}", "course")
        page = Translation(source)
        page.render()
        en = Translation(source, dict(strings={k:k for k in page.keys})).render()
        self.assertIn('href="/en/course" hreflang="en" aria-current="page"', en)
        self.assertIn('data-family="training"', en)

    def test_calendar_card(self):
        from check_resources import local_file
        from resource_cards import tool_card
        for lang in ("sl", "en"):
            canonical = tool_card(TOOLS_BY_SLUG["molitveni-koledar"], lang)
            paths = [TOOLS_BY_SLUG[k]["url_"+lang] for k in ("izzivi", "zemljevid-oikos")]
            for path in paths:
                self.assertIn(canonical, local_file(path).read_text())
            self.assertIn(canonical, local_file("/viri/en/" if lang == "en" else "/viri/").read_text())

    def test_challenge_practice_labels(self):
        for slug in ("sejmo-myfriends", "ukoreninimo-se-myfriends"):
            source = json.loads((ROOT / "content/tools" / f"{slug}.json").read_text())
            for lang in ("sl", "en"):
                overview = next(b for b in source[lang]["blocks"] if b["type"] == "myfriends_overview")
                for item in overview["items"]:
                    number = source["practice_numbers"][item["id"]]
                    card = challenge_resource(f"{slug}#{item['id']}", lang, {})
                    self.assertEqual(card[f"title_{lang}"], f"{number}. {item['h']}")

    def test_practice_bulk_targets(self):
        from check_resources import local_file
        for lang in ("sl", "en"):
            page = local_file("/viri/en/microchurch-practices" if lang == "en" else "/viri/prakse-mikrocerkve").read_text()
            targets = re.search(r'<button type="button" aria-controls="([^"]+)" data-expand=', page)[1].split()
            sections = re.findall(r'<section class="handbook-section handbook-band[^"]*" id="([^"]+)"[^>]*><div class="wrap"><details', page)
            self.assertGreater(len(sections), 1)
            self.assertEqual(targets, sections)
            self.assertIn('/assets/practice-toggle.js', page)
            self.assertLess(page.rindex('class="pathway-role practice"'), page.index('class="practice-bulk"'))
            self.assertLess(page.index('class="practice-bulk"'), page.index('class="tool-related paper"'))

    def test_myfriends_diagrams_and_controls(self):
        for lang in ("sl", "en"):
            for slug, local_count in (("prebivajmo-myfriends", 3), ("sejmo-myfriends", 4),
                                      ("ukoreninimo-se-myfriends", 4)):
                page = (ROOT / "public" / (TOOLS_BY_SLUG[slug]["url_" + lang].lstrip("/") + ".html")).read_text()
                art = page.split('class="myfriends-art"', 1)[1].split('</nav>', 1)[0]
                links = re.findall(r'<a href="([^"]+)"', art)
                self.assertEqual(len([x for x in links if x.startswith("#")]), local_count)
                remote = [x for x in links if not x.startswith("#")]
                self.assertEqual(len(remote), 2)
                self.assertEqual(len(set(remote)), 2)
                self.assertTrue(all("#" not in x for x in remote))
                regions = re.findall(r'<a href="[^"]+"[^>]*>(.*?)</a>', art)
                # Only link regions sit above the artwork. Never paint over its arrows.
                self.assertEqual(art.count("<image "), 1)
                self.assertEqual(art.count("<path "), len(regions))
                self.assertEqual(len(regions), local_count + 2)
                self.assertTrue(all(region.count("<path ") == 1 for region in regions))
                self.assertLess(page.rindex('class="pathway-role practice"'), page.index('class="practice-bulk"'))
                self.assertLess(page.index('class="practice-bulk"'), page.index('class="next-section"'))

    def test_recording_help_is_independent(self):
        from check_resources import local_file, page
        for lang in ("sl", "en"):
            for guide in (t for t in CATALOG["tools"] if t["family"] == "meeting"):
                path = local_file(guide["url_" + lang])
                source = path.read_text()
                if guide["slug_sl"] == "odkrivanje-svetega-pisma":
                    self.assertIn('class="dbs-recap"', source)
                if 'class="dbs-recap"' not in source:
                    continue
                controls = page(path).control_targets
                self.assertTrue({"dbs-record-help", "dbs-record-body"} <= controls)
                self.assertLess(source.index('id="dbs-record-help"'), source.index('id="dbs-record-body"'))

    def test_share_action_is_last(self):
        from check_resources import local_file
        for lang in ("sl", "en"):
            for tool in CATALOG["tools"]:
                if tool["family"] == "training":
                    continue
                page = local_file(tool["url_" + lang]).read_text()
                actions = page.split('class="ctas">', 1)[1].split('</div>', 1)[0]
                controls = re.findall(r'<(?:button|a) class="btn([^"]*)"', actions)
                self.assertEqual(controls[-1].strip(), "tool-share-open", tool["slug_sl"])
                if tool["slug_sl"] == "odkrivanje-svetega-pisma":
                    self.assertEqual(controls[-2].strip(), "dbs-bookmark")
