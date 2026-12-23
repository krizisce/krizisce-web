import copy
from html import escape
import json
import re
import unittest
from unittest.mock import patch

from build_tool import build, RELATED_TOOLS, ROOT
from build_training import Translation
from check_resources import Page, check_source, check_pages, local_file
from preview_resources import example
from resource_cards import CATALOG, MYFRIENDS_PAGES, PRACTICES, TOOLS_BY_SLUG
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
            self.assertIn(escape(TOOLS_BY_SLUG["molitveni-koledar"]["action_"+lang]), local_file("/viri/en/" if lang == "en" else "/viri/").read_text())

    def test_myfriends_practice_cards(self):
        groups = (("love", "pray", "care"), ("share", "experience", "connect", "release"),
                  ("gather", "discover", "celebrate", "commit"))
        self.assertEqual(list(PRACTICES), [key for group in groups for key in group])
        self.assertEqual([p["number"] for p in PRACTICES.values()], [None] * 3 + list(range(1, 9)))
        challenge_source = json.loads((ROOT / "content/tools/izzivi.json").read_text(encoding="utf-8"))
        for lang in ("sl", "en"):
            expected = {}
            practice_urls = {}
            scripture = local_file(TOOLS_BY_SLUG["svetopisemski-sklopi"]["url_" + lang]).read_text()
            for slug, keys in zip(MYFRIENDS_PAGES, groups):
                route = TOOLS_BY_SLUG[slug]["url_" + lang]
                path = local_file(route)
                source = path.read_text()
                previews = [c for c in Page(path).cards if c["href"].startswith("#")]
                self.assertEqual([c["href"] for c in previews], ["#" + key for key in keys])
                for key, card in zip(keys, previews):
                    record = PRACTICES[key]
                    href = route + "#" + key
                    practice_urls[slug + "#" + key] = href
                    self.assertEqual(record["parent"], slug)
                    self.assertEqual(record["url_" + lang], href)
                    title, desc = record["title_" + lang], record["card_" + lang]
                    num = record["number"]
                    expected[href] = (f"{num}. {title}" if num else title, desc)
                    self.assertEqual((card["title"], card["desc"]), expected[href])
                    summary = source.split(f'<summary><h2 id="{key}"')[1].split('</summary>')[0]
                    prefix = f'<span class="n">{num}</span> ' if num else ""
                    self.assertIn(f'>{prefix}{escape(title)}</h2>', summary)
                    self.assertIn(f'<span class="practice-preview">{escape(desc)}</span>', summary)
                    name = re.escape(f'MyFriends · {escape(title)}')
                    self.assertRegex(scripture, rf'href="{re.escape(href)}" aria-label="[^"]+ · {name}"><span>{name}</span></a>')

            challenges = Page(local_file(TOOLS_BY_SLUG["izzivi"]["url_" + lang]))
            cards = [c for c in challenges.cards if c["href"] in expected]
            finder = next(b for b in challenge_source[lang]["blocks"] if b["type"] == "challenges")
            practice_links = [
                practice_urls[ref]
                for item in sorted((i for g in finder["groups"] for i in g["items"]),
                                   key=lambda i:i["id"]!="getting-started") for ref in item["resources"]
                if isinstance(ref, str) and ref in practice_urls
            ]
            self.assertEqual([c["href"] for c in cards], practice_links)
            for card in cards:
                self.assertEqual((card["title"], card["desc"]), expected[card["href"]])
            home = local_file("/viri/en/" if lang == "en" else "/viri/").read_text()
            self.assertEqual(home.split('id="tool-library"')[1].count('data-tool='), 39)
            # Practices remain searchable but Browse has one target per MyFriends parent.
            browse = home.split('id="groups"')[1].split('id="grid"')[0]
            self.assertFalse(any(f'href="{href}"' in browse for href in expected))
            for parent in MYFRIENDS_PAGES:
                self.assertEqual(browse.count(f'data-tool="{parent}"'), 1)
            catalog = json.loads((ROOT/'public/viri/catalog.js').read_text().split(' = ',1)[1].rstrip(';\n'))
            practice_links = {r['href'][int(lang=='sl')] for r in catalog['records'] if r.get('practice')}
            self.assertEqual(practice_links, set(expected))

    def test_section_share_destinations(self):
        counts = dict(zip(MYFRIENDS_PAGES, (3, 4, 4)))
        counts.update({"pot-voditeljstva": 8, "prakse-mikrocerkve": 8})
        for slug, tool in TOOLS_BY_SLUG.items():
            fragments = []
            for lang in ("sl", "en"):
                path = tool["url_" + lang]
                page = local_file(path).read_text()
                buttons = re.findall(r'</summary><button type="button" class="section-share" hidden [^>]*data-url="([^"]+)"', page)
                self.assertEqual(len(buttons), counts.get(slug, 0), path)
                self.assertEqual(page.count('class="section-share"'), len(buttons), path)
                ids = [url.split("#")[-1] for url in buttons]
                self.assertEqual(len(ids), len(set(ids)), path)
                for url, anchor in zip(buttons, ids):
                    self.assertEqual(url, f"https://krizisce.com{path}#{anchor}")
                    self.assertEqual(page.count(f'id="{anchor}"'), 1)
                fragments.append(ids)
            self.assertEqual(*fragments, slug)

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
                    self.assertIn('id="editor" hidden',source)
                    self.assertIn('id="record"',source)
                    self.assertLess(source.index('id="editor"'),source.index('id="people"'))
                    self.assertIn('<details><summary>',source.split('id="editor"')[1].split('id="people"')[0])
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
                if tool['slug_sl'] in {'odkrivanje-svetega-pisma','svetopisemski-sklopi'}:
                    self.assertIn('<button data-share ',page.split('</header>')[0])
                    if tool['family']=='meeting':
                        self.assertIn('dbs-bookmark.pdf' if lang=='en' else 'dbs-zaznamek.pdf',page.split('id="share"')[1])
                    continue
                actions = page.split('class="ctas">', 1)[1].split('</div>', 1)[0]
                controls = re.findall(r'<(?:button|a) class="btn([^"]*)"', actions)
                self.assertEqual(controls[-1].strip(), "tool-share-open", tool["slug_sl"])
                if tool["slug_sl"] == "odkrivanje-svetega-pisma":
                    self.assertEqual(controls[-2].strip(), "dbs-bookmark")
