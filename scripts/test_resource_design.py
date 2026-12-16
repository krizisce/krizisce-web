import re
import unittest
from unittest.mock import patch

from build_tool import build, RELATED_TOOLS, ROOT
from resource_cards import BY_PATH, TOOLS_BY_SLUG, guide_link, tool_card
from starters.resource import resource


class ResourceDesign(unittest.TestCase):
    def test_vision_dark_map_matches_homepage(self):
        public = ROOT / "public"
        home = (public / "index.html").read_text()
        css = (public / "assets/municipality-map.css").read_text()
        vision = (public / "viri/images/slovenia-regions.svg").read_text()
        navy = re.search(r"--navy:\s*(#[\da-fA-F]+)", home)[1]
        rule = re.search(r"\.gmap \.ob\s*\{([^}]+)", css)[1].replace("var(--navy)", navy)
        colors = dict(re.findall(r"(fill|stroke):\s*([^;]+)", rule))
        land = re.search(r'<use href="#slovenia" fill="([^"]+)"', vision)[1]
        dark = dict(re.findall(r":root:target > (?:use|g)\s*\{\s*(fill|stroke):\s*([^;]+)", vision))
        self.assertEqual((dark.get("fill", land).lower(), dark["stroke"].lower()),
                         (colors["fill"].lower(), colors["stroke"].lower()),
                         "Update the homepage and Vision dark map colors together.")

    def test_practice_sequence(self):
        for key, numbers in (("prebivajmo", []), ("sejmo", list("1234")), ("ukoreninimo-se", list("5678"))):
            entry = TOOLS_BY_SLUG[key + "-myfriends"]
            for lang in ("sl", "en"):
                path = entry["url_"+lang]
                page = (ROOT / "public" / (path.lstrip("/") + ".html")).read_text()
                self.assertEqual(re.findall(r'<h2 id="[^"]+" data-key="[^"]+"><span class="n">(\d+)</span>', page), numbers)
                self.assertEqual(re.findall(r'class="tool-title" data-key="[^"]+"><i[^>]*></i>(\d+)\. ', page), numbers)

    def test_myfriends_examples(self):
        for key, ids in (("sejmo", ["share", "experience", "connect", "release"]),
                         ("ukoreninimo-se", ["gather", "discover"]), ("prebivajmo", [])):
            entry = TOOLS_BY_SLUG[key + "-myfriends"]
            for lang in ("sl", "en"):
                path = entry["url_" + lang]
                page = (ROOT / "public" / (path.lstrip("/") + ".html")).read_text()
                with self.subTest(path=path):
                    self.assertEqual(re.findall(r'id="([a-z]+)-example"', page), ids)
                    for anchor in ids:
                        section = page.split(f'id="{anchor}-section"', 1)[1].split('</section>', 1)[0]
                        story, exercise = section.split('<div class="practice-application">')
                        self.assertIn(f'id="{anchor}-example" aria-expanded="false"', story)
                        self.assertIn(f'aria-controls="{anchor}-example-panel"', story)
                        self.assertIn(f'<div id="{anchor}-example-panel" hidden>', story)
                        self.assertTrue(story.rstrip().endswith('</div></div>'))
                        self.assertTrue(exercise.startswith('<h3>'))

    def test_pathway_playback_is_local_and_preserves_static_links(self):
        import build_viri as home
        from xml.etree import ElementTree

        for labels in (home.SL, home.EN):
            lang = labels["lang"]
            with self.subTest(lang=lang):
                page = build(home.PATHWAY, lang)
                static = home.index_diagram(labels)
                hero = ElementTree.fromstring(re.search(
                    r'<svg [^>]*class="pathway pathway-art".*?</svg>', page, re.S)[0])
                layer = hero[0]
                self.assertEqual(layer.get("id"), "journey-art")
                self.assertEqual(layer.get("display"), "none")
                self.assertEqual(layer.get("pointer-events"), "none")
                hero.remove(layer)
                self.assertEqual(ElementTree.tostring(hero, encoding="unicode"), static)
                replay = "Ponovno predvajaj animacijo" if lang == "sl" else "Replay animation"
                self.assertEqual(page.count(f'class="journey-replay" aria-label="{replay}" hidden'), 1)
                index = home.page(labels)
                self.assertIn(static, index)
                leadership = TOOLS_BY_SLUG["pot-voditeljstva"]["url_" + lang]
                other = (ROOT / "public" / (leadership.lstrip("/") + ".html")).read_text()
                for document in (index, other):
                    self.assertNotIn("journey-replay", document)
                    self.assertNotIn("journey-art", document)

    def test_home_sources(self):
        import build_viri as home
        from copy import deepcopy
        for labels in (home.SL, home.EN):
            original = home.sections(labels)
            pathway = deepcopy(home.PATHWAY)
            pathway[labels["lang"]]["blocks"][0]["paragraphs"].reverse()
            with patch.object(home, "PATHWAY", pathway):
                self.assertEqual(home.sections(labels), original)
            with patch.object(home, "TOOLS", home.TOOLS[::-1]):
                reordered = home.sections(labels)
            for key in ("cas-z-bogom", "sejmo-myfriends", "odkrivanje-svetega-pisma",
                        "druzinska-miza", "mentorski-coaching", "zdrave-ekipe"):
                href = TOOLS_BY_SLUG[key][labels["url_key"]]
                self.assertIn(f'class="movement-feature" role="list"><li><a class="tool-card" href="{href}"', reordered)

    def test_meeting_links(self):
        for path, entry in BY_PATH.items():
            if entry.get("family") == "meeting":
                self.assertEqual(guide_link(path+"?x=1#notes"), path+"?x=1&mode=guide#notes")
                self.assertEqual(guide_link(path+"?mode=facilitate"), path+"?mode=facilitate")

    def test_starters(self):
        for family in ("meeting", "general"):
            key = "test-" + family
            copy = {lang: dict(slug=key+"-en", title=lang, description=lang, category=lang,
                               intro=lang, notes_title=lang, notes_intro=lang, process=lang,
                               stages=[dict(title=lang, prompts=[lang]) for _ in range(3)],
                               steps=[(str(i), lang) for i in range(4)], application=lang)
                    for lang in ("sl", "en")}
            copy["sl"]["pdf"] = "test.pdf"
            tool, entry = resource(key, family, "abide", copy)
            paths = {entry["url_"+lang]: entry for lang in copy}
            with patch.dict(TOOLS_BY_SLUG, {key: entry}), patch.dict(BY_PATH, paths), \
                 patch.dict(RELATED_TOOLS, {key: ["post", "cas-z-bogom", "izzivi"]}):
                for lang in copy:
                    html = build(tool, lang)
                    self.assertEqual('class="btn tool-pdf-download"' in html, lang == "sl")
                    self.assertEqual('onclick="window.print()"' in html, lang == "en")
                    self.assertEqual(html.count('class="step"'), 4 if family == "general" else 0)
                    self.assertEqual('class="dbs-modes"' in html, family == "meeting")
                    self.assertEqual('mode=guide' in tool_card(entry, lang, guide=True), family == "meeting")
                    self.assertNotIn('mode=guide', tool_card(entry, lang))

    def test_practice_control(self):
        for lang, labels in (("sl", ("Razširite vse", "Strnite vse")), ("en", ("Expand all", "Collapse all"))):
            entry = TOOLS_BY_SLUG["sejmo-myfriends"]
            source = (ROOT / "public" / (entry["url_" + lang].lstrip("/") + ".html")).read_text()
            self.assertIn(f'data-expand="{labels[0]}" data-collapse="{labels[1]}"', source)
            targets = re.search(r'class="practice-bulk".*?aria-controls="([^"]+)"', source)[1].split()
            self.assertEqual(len(targets), source.count('class="pathway-role practice"'))
            for number, target in enumerate(targets, 1):
                self.assertEqual(source.count(f'id="{target}"'), 1)
                anchor = target.removesuffix("-section")
                title = re.search(
                    rf'<h2 id="{anchor}"[^>]*><span class="n">{number}</span> ([^<]+)</h2>', source
                )[1]
                self.assertIn(f'</i>{number}. {title}</span>', source)
            self.assertEqual(source.count('class="arrow-list"'), 1)

    def test_training(self):
        for directory in ("", "en"):
            source = (ROOT / "public" / directory / "myfriends.html").read_text()
            self.assertNotIn('→', source.split('<main>', 1)[-1].split('</main>')[0])
            self.assertEqual(source.count('class="hero-callout"'), 1)
            self.assertLess(source.index('class="course-actions"'), source.index('class="hero-callout"'))
            self.assertIn('href="#gostimo"', source)
            self.assertIn('href="#udelezba"', source)

    def test_phone_roles_are_screen_only(self):
        # The browser suite verifies the cascade, not just these shared endpoints.
        expected = {
            "resources-layout": {"header-row": 52, "resource-hero-top": 12},
            "resource-design": {"large": 25, "medium": 22, "small": 19,
                                "phone-gutter": 16, "pad": 14, "section": 28,
                                "block": 16, "paragraph": 12, "title-gap": 12,
                                "action-height": 32},
        }
        for sheet, roles in expected.items():
            source = (ROOT / f"public/assets/{sheet}.css").read_text()
            phone = re.search(r"@media screen and \(max-width:767px\)\s*\{(.*?)\n\}", source, re.S)
            self.assertIsNotNone(phone, sheet)
            for role, value in roles.items():
                with self.subTest(sheet=sheet, role=role):
                    declaration = re.search(rf"--{role}:([^;]+);", phone[1])
                    self.assertIsNotNone(declaration, role)
                    self.assertTrue(declaration[1].startswith(f"calc({value}px + var(--phone-growth)"),
                                    f"{role} expected {value}px phone endpoint, got {declaration[1]}")
        self.assertIn("--action-inset:calc((44px - var(--action-height)) / 2)", phone[1])
