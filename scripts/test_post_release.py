"""Contracts for the bilingual closing sections and shared resource cards."""
import json
from html import escape
import re
import unittest
from collections import defaultdict

from build_tool import RELATED_TOOLS, ROOT, build, challenge_resource, versioned_asset
from check_resources import local_file
from resource_cards import TOOLS_BY_SLUG, tool_card


def page(slug, lang):
    return local_file(TOOLS_BY_SLUG[slug]["url_" + lang]).read_text()


class PostRelease(unittest.TestCase):
    def test_resource_contact_response(self):
        from html import escape
        from build_viri import EN, SL

        for labels in (EN, SL):
            paragraph = f'<p class="contact-response">{escape(labels["contact_response"])}</p>'
            for slug in [None, *RELATED_TOOLS]:
                with self.subTest(lang=labels["lang"], slug=slug):
                    html = page(slug, labels["lang"]) if slug else local_file(labels["base"]).read_text()
                    self.assertEqual(html.count('class="contact-response"'), 1)
                    self.assertEqual(html.count('id="contact-form"'), 1)
                    container = 'id="tool-contact" hidden>' if slug else 'class="contact-panel" id="contact-panel" hidden>'
                    panel = html.split(container, 1)[1].split('</section>', 1)[0]
                    self.assertRegex(panel, re.escape(paragraph) + r'\s*<div id="contact-form"')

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
                        "zdrave-ekipe", "kolegialni-coaching", "skupni-cas-molitve",
                        "srecanja", "spremljanje-gibanja", "zaveza-partnerstva",
                    }
                    short = "Poglejte več" if lang == "sl" and reviewed else default_short
                    actions = page(slug, lang).split('class="related-actions">')[1].split('</div>')[0]
                    self.assertIn('aria-controls="tool-contact"', actions)
                    self.assertIn('<noscript><a class="btn" href="mailto:info@krizisce.com">', actions)
                    if slug in ("svetopisemski-sklopi", "odkrivanje-svetega-pisma"):
                        label = "Vsi viri" if lang == "sl" else "All resources"
                        self.assertIn(f'href="{root}#tool-library" aria-label="{label}">{label}</a>', actions)
                        self.assertIn('<i class="plus"', actions)
                        continue
                    self.assertIn(f'href="{root}#tool-library" aria-label="{short}{suffix}"', actions)
                    self.assertIn(f'{short}<span class="library-suffix">{suffix}</span>', actions)

    def test_network_resource_sections(self):
        for lang in ("sl", "en"):
            prayer = page("skupni-cas-molitve", lang)
            self.assertEqual(prayer.count("Biglife"), 1)
            self.assertEqual(prayer.count('class="intro-bullets"'), 1)
            wheel = prayer.split('id="prayer-wheel"', 1)[1].split('</section>', 1)[0]
            self.assertIn('</h2><p class="attr">', wheel)
            self.assertLess(wheel.index("Biglife"), wheel.index('class="intro-bullets"'))
            self.assertLess(wheel.index('class="intro-bullets"'), wheel.index('class="prayer-wheel-figure"'))
            self.assertEqual(wheel.count('class="step"'), 12)

            worship = page("srecanja", lang).split('aria-labelledby="worship"', 1)[1].split('</article>', 1)[0]
            hymnal = TOOLS_BY_SLUG["pesmarica"]["url_" + lang]
            scripture, questions = worship.split(f'href="{hymnal}"')
            self.assertEqual(scripture.count("Scripture Options" if lang == "en" else "Možni svetopisemski odlomki"), 1)
            refs = scripture.split('-scripture">')[1].split('</p>')[0]
            self.assertEqual(len(refs.split("; ")), 8)
            self.assertEqual(questions.count("<li "), 5)

    def test_who_we_are_map_uses_tracking_directory(self):
        public = ROOT / "public"
        regions = json.loads((ROOT / "content/tracking-regions.json").read_text())
        source = (public / "viri/regional-geometry.js").read_text()
        geometry = json.loads(source.split("window.KZMAP=", 1)[1].strip().rstrip(";"))
        municipalities = [p for region in regions if not region.get("districts") for p in region["places"]]
        districts = next(r["places"] for r in regions if r.get("districts"))
        self.assertCountEqual([p["n"] for p in geometry["o"]], municipalities + ["Ljubljana"])
        self.assertCountEqual([p["n"] for p in geometry["districts"]], districts)
        for place in geometry["o"] + geometry["districts"]:
            self.assertRegex(place["d"], r"^M.+Z$")
        for lang in ("sl", "en"):
            html = page("kdo-smo", lang)
            for asset in ("regional-geometry.js", "regional-map.js", "regional-map.css"):
                self.assertIn(versioned_asset("/viri/" + asset), html)
            self.assertNotIn("/assets/slovenia.js", html)
        home = (public / "index.html").read_text()
        self.assertIn("assets/slovenia.js", home)
        self.assertNotIn("regional-geometry.js", home)

    def test_map_starts_with_one_visible_country_card_below_the_map(self):
        for lang, country in (("en", "Slovenia"), ("sl", "Slovenija")):
            section = page("kdo-smo", lang).split('id="obcine"', 1)[1].split('</section>', 1)[0]
            self.assertEqual(section.count('class="mcard"'), 1)
            self.assertEqual(section.count('class="map-close"'), 1)
            self.assertNotIn('class="map-zoom"', section)
            card = section.split('id="gmap"', 1)[1].split('id="mcard"', 1)[1]
            self.assertNotIn('hidden', card.split('>', 1)[0])
            self.assertIn(f'id="mName">{country}</b>', card)
            self.assertRegex(card, r'class="map-close"[^>]* hidden>')
            self.assertRegex(card, r'id="mBtn"[^>]* hidden>')
            for count in ("nE", "nF", "nV"):
                self.assertIn(f'id="{count}"', card)

    def test_map_edges_form_one_outline_and_match_region_lines(self):
        source = (ROOT / "public/viri/regional-geometry.js").read_text()
        geometry = json.loads(source.split("window.KZMAP=", 1)[1].strip().rstrip(";"))
        directory = json.loads((ROOT / "content/tracking-regions.json").read_text())
        regions = {p: r["name"] for r in directory if not r.get("districts") for p in r["places"]}
        regions["Ljubljana"] = "MOL"

        # The artwork uses straight segments with absolute coordinates.
        def segments(path):
            for part in path.split("M")[1:]:
                points = part.rstrip("Z").split()
                if part.endswith("Z"):
                    points.append(points[0])
                for a, b in zip(points, points[1:]):
                    yield tuple(sorted((a, b)))

        for layer in ("o", "districts"):
            owners = defaultdict(list)
            for place in geometry[layer]:
                for edge in segments(place["d"]):
                    owners[edge].append(place["n"])
            perimeter = defaultdict(set)
            borders = set()
            for (a, b), names in owners.items():
                if len(names) == 1:
                    perimeter[a].add(b)
                    perimeter[b].add(a)
                else:
                    self.assertEqual(len(names), 2)
                    self.assertNotEqual(*names)
                    if layer == "o" and regions[names[0]] != regions[names[1]]:
                        borders.add((a, b))
            # Unpaired edges must trace a single continuous exterior, with no interior gaps.
            exterior = [edge for edge, names in owners.items() if len(names) == 1]
            if layer == "o":
                self.assertCountEqual(exterior, segments(geometry["perimeter"]))
            else:
                capital = next(place for place in geometry["o"] if place["n"] == "Ljubljana")
                self.assertCountEqual(exterior, segments(capital["d"]))
            self.assertTrue(all(len(neighbors) == 2 for neighbors in perimeter.values()))
            pending = [next(iter(perimeter))]
            while pending:
                pending.extend(perimeter.pop(pending.pop(), ()))
            self.assertFalse(perimeter)
            if layer == "o":
                self.assertCountEqual(borders, [edge for path in geometry["boundaries"] for edge in segments(path)])

    def test_tracking_directory(self):
        regions = json.loads((ROOT / "content/tracking-regions.json").read_text())
        self.assertEqual(len(regions), 13)
        ljubljana, = [r for r in regions if r.get("districts")]
        self.assertEqual(ljubljana["name"], "Mestna občina Ljubljana")
        self.assertEqual(len(set(ljubljana["places"])), 17)
        places = [name for r in regions if not r.get("districts") for name in r["places"]]
        self.assertEqual(len(places), 211)
        self.assertEqual(len(set(places)), 211)
        self.assertNotIn("Ljubljana", places)
        for lang in ("sl", "en"):
            directory = page("spremljanje-gibanja", lang).split('class="region-directory">')[1].split('</details>')[0]
            self.assertEqual(re.findall(r'<span lang="sl">([^<]+)</span>', directory), [r["name"] for r in regions])
            self.assertEqual(re.findall(r'<li>([^<]+)</li>', directory), [n for r in regions for n in r["places"]])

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
            self.assertIn(escape(tool["action_"+lang]), local_file("/viri/" if lang == "sl" else "/viri/en/").read_text())
            self.assertEqual(page("izzivi", lang).count(card), 4)
            for slug, links in RELATED_TOOLS.items():
                if "pouk" in links:
                    if slug == "odkrivanje-svetega-pisma":
                        self.assertIn(escape(tool["card_"+lang]),page(slug,lang).split('data-slug="pouk"')[1].split('</a>')[0])
                    else:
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
