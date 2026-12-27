"""Keep the public question guides connected to one another and to the DBS source."""
from html import unescape
import json
from pathlib import Path
import re
import unittest
from xml.etree import ElementTree


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
SITE = "https://krizisce.com"
DIRS = {"sl": "/vprasanja/", "en": "/en/questions/"}
READING = {"sl": "kako-zaceti-brati-sveto-pismo", "en": "how-to-start-reading-the-bible"}
SOURCE = ROOT / "content/tools/odkrivanje-svetega-pisma.json"


class QuestionGuides(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pages = {}
        for folder in DIRS.values():
            for page in (PUBLIC / folder.strip("/")).glob("*.html"):
                slug = "" if page.stem == "index" else page.stem
                cls.pages[folder + slug] = page.read_text(encoding="utf-8")

    def test_questions_have_reciprocal_translations_and_a_canonical_url(self):
        tree = ElementTree.parse(PUBLIC / "sitemap.xml")
        urls = [node.text for node in tree.findall(".//{*}loc")]
        for path, doc in self.pages.items():
            with self.subTest(path=path):
                self.assertIn(f'rel="canonical" href="{SITE}{path}"', doc)
                self.assertEqual(urls.count(SITE + path), 1)
                for lang, folder in DIRS.items():
                    alt = re.search(f'rel="alternate" hreflang="{lang}" href="([^"]+)"', doc)
                    self.assertIsNotNone(alt)
                    target = alt[1].removeprefix(SITE)
                    self.assertTrue(target.startswith(folder))
                    self.assertIn(f'href="{SITE}{path}"', self.pages[target])
                    self.assertIn(f'href="{target}"', doc)
                self.assertNotIn('href="/viri/', doc)

    def test_question_index_and_practices(self):
        for folder in DIRS.values():
            index = self.pages[folder]
            self.assertGreaterEqual(index.count('class="item"'), 6)
            for path, doc in self.pages.items():
                if path == folder or not path.startswith(folder):
                    continue
                with self.subTest(path=path):
                    self.assertIn(f'href="{path}"', index)
                    self.assertIn(f'href="{folder}"', doc)
                    for key in ("will", "with", "when"):
                        self.assertIn(f'data-part="{key}"', doc)
                    self.assertIn('data-copy="step"', doc)
                    self.assertIn('id="again"', doc)
                    self.assertNotIn('<form', doc)
                    self.assertIn('data-interest="odkrivam"', doc)
                    if 'id="support"' in doc:
                        self.assertIn('https://hospic.si/zalujem-kot-odrasel/', doc)
                        self.assertNotIn('data-interest="zacenjam"', doc)

    def test_reading_preserves_the_full_question_set(self):
        dbs = json.loads(SOURCE.read_text(encoding="utf-8"))
        for lang, folder in DIRS.items():
            doc = self.pages[folder + READING[lang]]
            self.assertIn('data-part="observe"', doc)
            questions = [unescape(q) for q in re.findall(r'<li>(.*?)</li>', doc)]
            for stage in dbs[lang]["blocks"][0]["stages"]:
                for prompt in stage["prompts"]:
                    self.assertIn(prompt, questions, lang)

    def test_articles_open_the_passage_the_reader_just_saw(self):
        for lang, folder in DIRS.items():
            read = folder + READING[lang]
            reader = self.pages[read]
            refs = dict(re.findall(r'<option value="([^"]+)" data-url="([^"]+)"', reader))
            self.assertGreaterEqual(len(refs), 8)
            self.assertEqual(set(refs), set(re.findall(r'data-example="([^"]+)"', reader)))
            for path, doc in self.pages.items():
                if path in (folder, read) or not path.startswith(folder):
                    continue
                with self.subTest(path=path):
                    targets = re.findall(f'href="{read}#([^"]+)"', doc)
                    self.assertTrue(targets)
                    for key in targets:
                        self.assertIn(f'href="{refs[key]}"', doc)
