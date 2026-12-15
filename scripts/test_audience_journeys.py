"""Contracts for the bilingual journey data and generated destinations."""
import json
import re
import unittest

from build_tool import ROOT, reference_translations
from resource_cards import TOOLS_BY_SLUG
from test_post_release import page


class AudienceJourneys(unittest.TestCase):
    def test_localized_meeting_references(self):
        for lang, mark, psalm in (("en", "Marko 4,35–41", "Psalm 56,2–14"),
                                  ("sl", "Mark 4:35–41", "Psalm 56:1–13")):
            other = "sl" if lang == "en" else "en"
            translations = reference_translations(lang)
            reverse = reference_translations(other)
            for ref in (mark, psalm):
                self.assertEqual(translations[reverse[ref]], ref)
            for slug in ("odkrivanje-svetega-pisma", "druzinska-miza", "mestna-cerkev"):
                html = page(slug, lang)
                data, = re.findall(r'<script type="application/json" class="dbs-reference-translations">(.*?)</script>', html)
                self.assertEqual(json.loads(data), translations)
            for slug in ("mentorski-coaching", "kolegialni-coaching"):
                self.assertNotIn("dbs-reference-translations", page(slug, lang))

    def test_library_destinations(self):
        for lang, recovery in (("sl", "Počisti iskanje in prikaži vse svetopisemske sklope"),
                               ("en", "Clear search and show all Scripture sets")):
            library = page("svetopisemski-sklopi", lang)
            self.assertIn('<summary id="fear-and-anxiety"', library)
            self.assertIn(f'<a class="tlink" href="#scripture-search">{recovery}</a>', library)
            for anchor in ("protecting-friendships", "getting-started"):
                self.assertIn(f'<details id="{anchor}"', page("izzivi", lang))

    def test_finder_and_confirmation_destinations(self):
        handoff = (ROOT / "content/TALLY-AUDIENCE-HANDOFF.md").read_text()
        for lang, prefix in (("sl", ""), ("en", "en/")):
            home = (ROOT / f"public/viri/{prefix}index.html").read_text()
            destination = TOOLS_BY_SLUG["izzivi"]["url_" + lang] + "#getting-started"
            quiz, rest = home.split('<a class="finder-starter"')
            self.assertEqual(quiz.split('class="finder-choices"')[-1].count("<a "), 5)
            self.assertTrue(rest.startswith(f' href="{destination}">'))
            self.assertIn('class="finder-browse"', rest)
            self.assertIn("https://krizisce.com" + destination, handoff)
            training = (ROOT / f"public/{prefix}myfriends.html").read_text()
            self.assertNotIn("#getting-started", training)

    def test_contact_labels_match_tally_handoff(self):
        config = (ROOT / "public/assets/site.js").read_text()
        handoff = (ROOT / "content/TALLY-AUDIENCE-HANDOFF.md").read_text()
        labels = re.findall(r'^      (?:odkrivam|zacenjam|partner|coaching): "([^"]+)"', config, re.M)
        self.assertEqual(len(set(labels)), 8)
        for label in labels:
            self.assertIn(f" | {label} |", handoff)
        for file in ("index.html", "assets/municipality-map.js", "viri/contact.js"):
            integration = (ROOT / "public" / file).read_text()
            self.assertIn(".interests", integration)
            self.assertNotIn("Predstavljam organizacijo", integration)
            self.assertNotIn("I represent an organization", integration)
