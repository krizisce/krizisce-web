"""Protect the two static MyFriends training pages and their shared practice text."""
from html import escape
from pathlib import Path
import re
import unittest

from resource_cards import practice_card


PUBLIC = Path(__file__).resolve().parents[1] / "public"


class MyFriendsCycle(unittest.TestCase):
    def test_intro_is_separate_from_movements(self):
        for folder, title in ((PUBLIC, "MyFriends Lajfstajl"), (PUBLIC / "en", "MyFriends Lifestyle")):
            page = (folder / "myfriends.html").read_text()
            intro = page.split('<article class="mf-panel" data-intro>')
            self.assertEqual(len(intro), 2)
            card, rest = intro[1].split('</article>', 1)
            self.assertIn(f"<h3>{title}</h3>", card)
            self.assertEqual(card.count("<p>"), 1)
            self.assertEqual(card.count('<ul class="tool-cards mf-principles"'), 1)
            self.assertLess(card.index('</p>'), card.index('<ul'))
            self.assertEqual(card.count('<li><div class="tool-card mf-practice">'), 5)
            self.assertEqual(card.count('<span class="tool-title"><i class="kz-s kz-s-ochre"'), 5)
            self.assertEqual(card.count('<span class="tool-desc">'), 5)
            self.assertNotRegex(card, r"button|tabindex|onclick|href")
            self.assertIn('data-movement="abide"', rest)

    def test_training_panels(self):
        for lang, folder in (("en", PUBLIC / "en"), ("sl", PUBLIC)):
            with self.subTest(lang=lang):
                page = (folder / "myfriends.html").read_text()
                self.assertIn(f'src="/assets/myfriends-cycle-{lang}.js"', page)
                section = page.split('id="ucenje"', 1)[1].split('</section>', 1)[0]
                self.assertNotIn("pathway-slider", section)
                self.assertNotIn("mf-track", section)
                controls = section.split('class="mf-controls"', 1)[1].split('</div>', 1)[0]
                self.assertEqual(controls.count('<button '), 3)
                self.assertEqual(re.findall(r'<button [^>]*?data-(\w+)', controls),
                                 ["replay", "pause", "next"])
                self.assertNotRegex(section, r"<a\b")
                panels = re.findall(r'<article class="mf-panel" data-movement="(\w+)">(.*?)</article>', section, re.S)
                self.assertEqual([key for key, _ in panels], ["abide", "sow", "root", "grow", "harvest"])
                for (_, body), size in zip(panels, (3, 4, 4, 3, 3)):
                    self.assertEqual(body.count("<h3>"), 1)
                    self.assertEqual(body.count('<div class="tool-card mf-practice">'), size)
                    self.assertEqual(body.count('class="tool-desc"'), size)
                    self.assertNotRegex(body, r"button|tabindex|onclick")
                practices = re.findall(r'<li data-mf-practice="(\w+)">(.*?)</li>', section, re.S)
                self.assertEqual([key for key, _ in practices], [
                    "love", "pray", "care", "share", "experience", "connect", "release",
                    "gather", "discover", "celebrate", "commit",
                ])
                for key, html in practices:
                    practice = practice_card(key, lang)
                    for field in ("title_", "card_"):
                        self.assertIn(escape(practice[field + lang]) + "</span>", html)
