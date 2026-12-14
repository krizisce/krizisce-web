"""Exercise the validator against rendered HTML, including intentional copy drift."""
import unittest
from unittest.mock import Mock

from check_resources import Page, check_cards, local_file
from resource_cards import TOOLS_BY_SLUG, tool_card


class CardValidation(unittest.TestCase):
    def validate(self, html, entry, lang):
        source = Page(Mock(read_text=lambda: html))
        errors = set()
        ordinary = check_cards(source, entry, lang, errors)
        return ordinary, "\n".join(sorted(errors))

    def test_featured_cards_and_contextual_links(self):
        for lang in ("sl", "en"):
            entry = TOOLS_BY_SLUG["pot-delanja-ucencev"]
            guide = TOOLS_BY_SLUG["odkrivanje-svetega-pisma"]
            html = tool_card(entry, lang, featured="Start here")
            html += tool_card(guide, lang, guide=True).replace("?mode=guide", "?mode=guide#dbs-everyone-shares")
            # Whitespace, character references and inline formatting are presentation.
            title = entry["card_title_" + lang]
            html = html.replace(title, "<b>" + title.replace(" ", "&#32;  ") + "</b>")
            self.assertEqual(self.validate(html, entry, lang), (2, ""))

    def test_each_occurrence_including_search_templates(self):
        tool = TOOLS_BY_SLUG["pouk"]
        for lang in ("sl", "en"):
            good = tool_card(tool, lang)
            bad = good.replace(tool["title_" + lang], "Wrong name").replace(tool["card_" + lang], "Old copy")
            html = good + "\n<template>" + bad + "</template>" + good
            count, errors = self.validate(html, TOOLS_BY_SLUG["izzivi"], lang)
            self.assertEqual(count, 3)
            self.assertIn("line 2 → " + tool["url_" + lang], errors)
            self.assertIn(lang + " toolcard title", errors)
            self.assertIn(lang + " toolcard description", errors)
            self.assertIn("Old copy", errors)

    def test_named_cards_require_declared_copy(self):
        for lang in ("sl", "en"):
            entry = TOOLS_BY_SLUG["sejmo-myfriends"]
            html = local_file(entry["url_" + lang]).read_text()
            _, errors = self.validate(html, entry, lang)
            self.assertEqual(errors, "")
            bad = html.replace('class="tool-desc"', 'class="missing"', 1)
            _, errors = self.validate(bad, entry, lang)
            self.assertIn("#share", errors)
            self.assertIn("description", errors)

    def test_ordinary_card_with_fragment_still_checked(self):
        for lang in ("sl", "en"):
            entry = TOOLS_BY_SLUG["zemljevid-oikos"]
            card = tool_card(entry, lang, featured="Start here")
            card = card.replace(entry["url_" + lang], "?from=library#example-map")
            card = card.replace('class="tool-desc"', 'class="missing"')
            count, errors = self.validate(card, entry, lang)
            self.assertEqual(count, 1)
            self.assertIn("description", errors)
            self.assertIn("found ''", errors)
