"""Contracts for the bilingual closing sections and shared resource cards."""
import json
import re
import unittest

from build_tool import RELATED_TOOLS, ROOT, build, challenge_resource, versioned_asset
from check_resources import local_file
from resource_cards import TOOLS_BY_SLUG, tool_card


def page(slug, lang):
    return local_file(TOOLS_BY_SLUG[slug]["url_" + lang]).read_text()


class PostRelease(unittest.TestCase):
    def test_library_actions(self):
        for lang, root, default_short, suffix in (("en", "/viri/en/", "View more", " resources"),
                                          ("sl", "/viri/", "Poglej več", " virov")):
            for slug in RELATED_TOOLS:
                with self.subTest(slug=slug, lang=lang):
                    reviewed = slug in {
                        "izzivi", "kdo-smo", "pot-delanja-ucencev", "pot-voditeljstva",
                        "cas-z-bogom", "prebivajmo-myfriends", "zemljevid-oikos",
                        "biti-napolnjen-s-svetim-duhom", "molitev-poslusanja", "molitveni-koledar",
                        "sejmo-myfriends", "vizija", "molitev-za-svobodo", "pouk",
                        "molitveni-sprehod", "post", "duhovniska-molitev", "multiply-app",
                        "odkrivanje-svetega-pisma", "ukoreninimo-se-myfriends", "diagram-treh-krogov",
                        "molitev-preobrazbe", "svetopisemski-sklopi",
                        "druzinska-miza", "kaj-je-mikrocerkev", "ritem-222", "kako-postati-mikrocerkev",
                        "mnozenje-mikrocerkva", "prakse-mikrocerkve", "pesmarica",
                        "mentorski-coaching", "pet-sluzb", "pocitek-in-obnova", "mestna-cerkev",
                    }
                    short = "Poglejte več" if lang == "sl" and reviewed else default_short
                    actions = page(slug, lang).split('class="related-actions">')[1].split('</div>')[0]
                    self.assertIn('aria-controls="tool-contact"', actions)
                    self.assertIn('<noscript><a class="btn" href="mailto:info@krizisce.com">', actions)
                    self.assertIn(f'href="{root}#tool-library" aria-label="{short}{suffix}"', actions)
                    self.assertIn(f'{short}<span class="library-suffix">{suffix}</span>', actions)

    def test_closing_surfaces(self):
        for lang in ("sl", "en"):
            for slug, divider in (("kaj-je-mikrocerkev", False), ("prakse-mikrocerkve", False),
                                  ("kdo-smo", True), ("mentorski-coaching", True),
                                  ("kolegialni-coaching", False), ("mestna-cerkev", False),
                                  ("biti-napolnjen-s-svetim-duhom", True)):
                tool = json.loads((ROOT / "content/tools" / (slug + ".json")).read_text())
                # A legacy override must not win over the actual final surface.
                html = build(dict(tool, related_divider=not divider), lang)
                closing = html.split('class="tool-related paper"')[1].split('<h2')[0]
                self.assertEqual(closing.count('class="kz-break"'), int(divider), slug)
                self.assertEqual('KZ.breaks()' in html, 'class="kz-break' in html, slug)

    def test_practice_control_dividers(self):
        for lang in ("sl", "en"):
            for slug in ("prebivajmo-myfriends", "sejmo-myfriends", "ukoreninimo-se-myfriends",
                         "prakse-mikrocerkve"):
                html = page(slug, lang)
                before, after = html.split('class="practice-bulk" hidden>')
                last = before.rsplit('<section class="', 1)[1].split('"')[0]
                control = after.split('<button', 1)[0]
                self.assertNotIn("kz-break", control)
                self.assertEqual(control.count('<hr aria-hidden="true">'), int("paper" not in last.split()))
                if slug.endswith("-myfriends"):
                    invitation = after.split('class="training-invitation"')[1].split('<h2')[0]
                    self.assertEqual(invitation.count('class="kz-break"'), 1)

    def test_pouk_card_matches_catalogue(self):
        tool = TOOLS_BY_SLUG["pouk"]
        self.assertEqual(challenge_resource("pouk", "sl", {"pouk": "old"}), tool)
        for lang in ("sl", "en"):
            card = tool_card(tool, lang)
            self.assertIn(card, local_file("/viri/" if lang == "sl" else "/viri/en/").read_text())
            self.assertEqual(page("izzivi", lang).count(card), 4)
            for slug, links in RELATED_TOOLS.items():
                if "pouk" in links:
                    self.assertIn(card, page(slug, lang))

    def test_vision_and_training(self):
        for lang in ("sl", "en"):
            vision = page("vizija", lang)
            teaching, action = vision.split('class="next-action"')
            self.assertIn("Ubesedite svojo vizijo" if lang == "sl" else "Put Your Vision into Words", teaching)
            self.assertEqual(action.split("</section>")[0].count("<p "), 2)
            training = page("myfriends", lang)
            facts = training.split('<aside class="facts"')[1].split("</aside>")[0]
            self.assertEqual(facts.count("<p>"), 4)
            for paragraph in re.findall(r"<p>(.*?)</p>", facts):
                self.assertEqual(training.count(paragraph), 1)
            lower = training.split('id="poteka"')[1].split("</section>")[0]
            self.assertEqual(lower.count('class="step-number"'), 4)
            self.assertEqual(lower.split('class="lifestyle">')[1].count("<p>"), 1)
            self.assertIn('href="#udelezba"', training)

    def test_hymnal_asset_version(self):
        for lang in ("sl", "en"):
            self.assertIn(versioned_asset("/viri/hymnal.js"), page("pesmarica", lang))
