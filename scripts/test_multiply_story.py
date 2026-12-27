"""Preserve the bilingual Multiply story through a full resource rebuild."""
import json
import re
import unittest

from build_tool import ROOT, build, versioned_asset


class MultiplyStory(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tool = json.loads((ROOT / "content/tools/multiply-app.json").read_text())

    def test_screens_and_controls_match_language(self):
        names = ("today", "note", "soup", "invite", "circle", "group")
        for lang, prefix in (("en", "story-"), ("sl", "story-sl-")):
            with self.subTest(lang=lang):
                page = build(self.tool, lang)
                screens = re.findall(r'<img id="alt-([^"]+)" src="([^"]+)"[^>]* alt="[^"]+"', page)
                self.assertEqual([key for key, _ in screens], re.findall(r'class="scene" id="([^"]+)"', page))
                self.assertEqual([key for key, _ in screens], re.findall(r'class="point"[^>]+aria-controls="([^"]+)"', page))
                expected = [f"/assets/multiply/{prefix}{name}.webp" for name in names]
                self.assertEqual([src for _, src in screens], expected)
                for src in expected:
                    self.assertTrue((ROOT / "public" / src.lstrip("/")).is_file(), src)
                self.assertEqual(re.findall(r'<image href="([^"]+)"', page), [expected[i] for i in (1, 2, 3, 5)])
                self.assertEqual(page.count(f'href="https://multiply.krizisce.com/?lang={lang}"'), 2)
                for suffix in ("css", "js"):
                    self.assertIn(versioned_asset("/viri/multiply-story." + suffix), page)
                self.assertIn('content="noindex,nofollow"', page)
                self.assertIn('class="btn tool-share-open"', page)
                self.assertIn("window.print()", page)

    def test_explanation_privacy_and_direct_links(self):
        for lang, terms in (("en", ("web app", "any device", "steps of faith", "Jesus")),
                            ("sl", ("spletna aplikacija", "vseh napravah", "koraki vere", "Jezusa"))):
            with self.subTest(lang=lang):
                page = build(self.tool, lang)
                intro = page.split('id="overview"')[1].split('id="how"')[0]
                for term in terms:
                    self.assertIn(term, intro)
                privacy = page.split('class="multiply-privacy">')[1].split("</div>")[0]
                self.assertIn("never shares it with Križišče" if lang == "en" else
                              "nikoli ne posreduje Križišču", privacy)
                self.assertNotIn("usemultiply.krizisce.com", page)

    def test_single_friend_in_story_and_invitation(self):
        # The resource cards below the story also speak about groups.
        story, closing = self.tool["en"]["blocks"]
        for text in (story["scenes"]["how"]["text"], closing["text"]):
            self.assertRegex(text, r"\bher\b")
            self.assertNotRegex(text, r"(?i)\b(they|them|their)\b")
        story, closing = self.tool["sl"]["blocks"]
        self.assertIn("Prijateljica Sara", story["scenes"]["how"]["text"])
        self.assertIn("zanjo", closing["text"])
