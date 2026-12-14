import copy
import unittest
from unittest.mock import patch

from build_tool import build, RELATED_TOOLS, ROOT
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
