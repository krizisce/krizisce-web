"""Contracts for the bilingual journey data and generated destinations."""
import json
import re
import unittest
from html import unescape
from urllib.parse import parse_qs, quote, urlsplit

from build_tool import library_set, ROOT, reference_translations, scripture_library, source_scripture_set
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

    def test_catalog_passages_and_practices(self):
        for lang in ("en", "sl"):
            library = scripture_library(lang)
            self.assertEqual(len(library["categories"]), 12)
            self.assertEqual(len(library["sections"]), 78)
            catalog = page("svetopisemski-sklopi", lang)
            destination = TOOLS_BY_SLUG["odkrivanje-svetega-pisma"]["url_" + lang]
            refs = re.findall(r'<a href="([^"]+\?mode=facilitate[^"]+)"><span>[^<]*</span><u><span>([^<]+)</span></u>(?:<i class="arrow"></i>)?</a>', catalog)
            self.assertEqual(len(refs), 760)
            translations = reference_translations(lang)
            for href, label in refs:
                url = urlsplit(unescape(href))
                self.assertEqual(url.path, destination)
                query=parse_qs(url.query)
                section, = [s for s in library['sections'] if s['id']==query['set'][0]]
                self.assertIn(unescape(label),[item['ref'] for g in library_set(section,lang)['groups'] for item in g['items']])
                self.assertEqual(query, {"mode": ["facilitate"], "ref": [unescape(label)], "set":[section['id']]})
                self.assertIn(unescape(label), translations)
            movement = catalog.split('id="disciple-making-lifestyle"')[1].split('</details>')[0]
            self.assertEqual(movement.count('class="readings"'), 5)
            self.assertEqual(movement.count('data-ref='), 19)
            self.assertEqual(movement.count('<span></span>'), 6)
            self.assertEqual(movement.count('class="reading paired"'), 19)
            self.assertEqual(movement.count('class="practice-label"'), 1)
            self.assertNotIn('class="arrow"', movement.split('data-collapse')[0])
            links = re.findall(r'<span><a href="([^"]+)"', movement)
            self.assertEqual(len(links), 13)
            for tool, anchors in (("prebivajmo-myfriends", ("love", "pray", "care")),
                                  ("sejmo-myfriends", ("share", "experience", "connect", "release")),
                                  ("ukoreninimo-se-myfriends", ("gather", "discover", "celebrate", "commit"))):
                for anchor in anchors:
                    self.assertIn(TOOLS_BY_SLUG[tool]["url_" + lang] + "#" + anchor, links)
            for tool in ("molitev-za-svobodo", "pet-sluzb"):
                self.assertIn(TOOLS_BY_SLUG[tool]["url_" + lang], links)

    def test_harvest_meeting_links_and_transition(self):
        for lang, first in (("en", "John 13:1–17, 34–35"), ("sl", "Janez 13,1–17.34–35")):
            mentor = page("mentorski-coaching", lang)
            rest = TOOLS_BY_SLUG["pocitek-in-obnova"]["url_" + lang]
            self.assertEqual(page("pocitek-in-obnova", lang).count('id="whole-person-check-in"'), 1)
            note = mentor.split('<details class="dbs-note">', 1)[1].split('</details>', 1)[0]
            self.assertIn(f'href="{rest}#whole-person-check-in"', note)

            city = page("mestna-cerkev", lang)
            self.assertEqual(city.count('class="dbs-note"'), 13)
            self.assertEqual(city.count('data-key="b1-stage-3-transition"'), 1)
            before, after = city.split('<p class="dbs-context" data-key="b1-stage-3-transition">')
            self.assertTrue(before.endswith('</details></li></ol>'))
            self.assertIn('data-key="b1-stage-3-prompt-2"', before)
            self.assertIn('data-key="b1-stage-3-prompt-3"', after)
            catalog = page("svetopisemski-sklopi", lang).split('id="the-one-another-life"')[1].split('</details>')[0]
            pattern = r'<a class="scripture-ref" href="([^"]+)">([^<]+)</a>'
            readings = re.findall(r'data-ref="([^"]+)"',catalog)
            self.assertEqual(len(readings), 17)
            self.assertEqual(readings[0], first)
            destination = TOOLS_BY_SLUG["mestna-cerkev"]["url_" + lang]
            self.assertEqual(re.findall(pattern, city),
                             [(f'{destination}?mode=facilitate&amp;ref={quote(ref, safe="")}', ref)
                              for ref in readings])

    def test_acts_two_passage_destinations(self):
        for lang in ("en", "sl"):
            family = TOOLS_BY_SLUG["druzinska-miza"]["url_" + lang]
            dbs = TOOLS_BY_SLUG["odkrivanje-svetega-pisma"]["url_" + lang]
            acts = source_scripture_set("kako-postati-mikrocerkev", "acts-2-scripture-set", lang)
            readings = [item["ref"] for group in acts["groups"] for item in group["items"]]
            self.assertEqual(len(readings), 18)
            catalog = page("svetopisemski-sklopi", lang).split('id="acts-2-scripture-set"')[1].split('</details>')[0]
            self.assertNotIn(acts["meeting_hint"], catalog)
            for slug in ("druzinska-miza", "kako-postati-mikrocerkev", "svetopisemski-sklopi"):
                with self.subTest(lang=lang, slug=slug):
                    embedded = slug != "svetopisemski-sklopi"
                    body = page(slug, lang) if embedded else catalog
                    if embedded:
                        self.assertEqual(body.count(acts["meeting_hint"]), 1)
                        self.assertLess(body.index(acts["meeting_hint"]), body.index('<table'))
                    if not embedded:
                        self.assertEqual(body.count('class="readings"'),3)
                        self.assertEqual(re.findall(r'data-ref="([^"]+)"',body),readings)
                        self.assertEqual(body.count(f'href="{dbs}?mode=facilitate&amp;set=acts-2-scripture-set&amp;ref='),18)
                        self.assertIn(family+'?mode=guide',body)
                        self.assertEqual(len(re.findall(r'<span><a href="',body)),13)
                        for anchor in ('generosity','reconciliation'):
                            self.assertRegex(body,rf'<a href="[^"]+#{anchor}" aria-label="[^"]+"><span>[^<]+</span></a>')
                        continue
                    tables = re.findall(r'<table class="scripture-practice".*?</table>', body, re.S)
                    self.assertEqual(len(tables), 3)
                    rows = "".join(tables)
                    refs = re.findall(r'<a class="scripture-ref" href="([^"]+)">([^<]+)</a>', rows)
                    destination = family if embedded else dbs
                    self.assertEqual(refs, [(f'{destination}?mode=facilitate&amp;ref={quote(ref, safe="")}', ref)
                                            for ref in readings])
                    tools = re.findall(r'<a href="([^"]+)">', rows)
                    self.assertEqual(len(tools), 13)
                    self.assertIn(family + "?mode=guide", tools)
                    for anchor in ("generosity", "reconciliation"):
                        self.assertRegex(rows, rf'<th [^>]+><a href="[^"]+#{anchor}">[^<]+</a></th>'
                                               r'<td [^>]+><a [^>]+>[^<]+</a></td><td role="cell"></td>')

    def test_corrected_passage_ranges(self):
        forward, reverse = reference_translations("en"), reference_translations("sl")
        for english, slovene in (
            ("Genesis 31:22–55", "1 Mojzes 31,22–32,1"),
            ("Genesis 32:1–21", "1 Mojzes 32,2–22"),
            ("Genesis 32:22–32", "1 Mojzes 32,23–33"),
            ("Jonah 1:1–17", "Jona 1,1–2,1"),
            ("Song of Songs 6:13–8:4", "Visoka pesem 7,1–8,4"),
            ("1 Samuel 24:1–22", "1 Samuel 24,2–23"),
            ("1 Samuel 20:1–42", "1 Samuel 20,1–21,1"),
            ("Daniel 6:1–24", "Daniel 6,2–25"),
            ("1 Samuel 24; Matthew 5:43–48", "1 Samuel 24; Matej 5,43–48"),
        ):
            self.assertEqual(forward[english], slovene)
            self.assertEqual(reverse[slovene], english)

    def test_library_destinations(self):
        for lang, recovery in (("sl", "Počistite iskanje in prikažite vse svetopisemske sklope"),
                               ("en", "Clear search and show all Scripture sets")):
            library = page("svetopisemski-sklopi", lang)
            self.assertIn('id="fear-and-anxiety"', library)
            self.assertIn(f'{recovery}</button>', library)
            for anchor in ("protecting-friendships", "getting-started"):
                self.assertIn(f'<details id="{anchor}"', page("izzivi", lang))

    def test_finder_and_confirmation_destinations(self):
        handoff = (ROOT / "content/TALLY-AUDIENCE-HANDOFF.md").read_text()
        for lang, prefix in (("sl", ""), ("en", "en/")):
            home = (ROOT / f"public/viri/{prefix}index.html").read_text()
            destination = TOOLS_BY_SLUG["izzivi"]["url_" + lang] + "#getting-started"
            self.assertLess(home.index('id="query"'),home.index('id="browse"'))
            self.assertIn(f'href="{destination}"', home)
            self.assertIn('id="browse" aria-expanded="false"',home)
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
