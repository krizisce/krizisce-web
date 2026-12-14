"""Run with python3 scripts/test_challenge_links.py. Uses only in-memory content edits."""
import json
import unittest

from build_tool import ROOT, build, url, validate_challenge_ids


class ChallengeLinks(unittest.TestCase):
    def setUp(self):
        self.tool = json.loads((ROOT / "content/tools/izzivi.json").read_text(encoding="utf-8"))
        self.groups = self.tool["en"]["blocks"][0]["groups"]

    def test_move_and_edit(self):
        for lang in ("en", "sl"):
            groups = self.tool[lang]["blocks"][0]["groups"]
            for group in groups:
                group["items"].reverse()
            moved = groups[0]["items"].pop()
            moved["prompt"] = "Temporary wording"
            groups[-1]["items"].insert(0, moved)
            validate_challenge_ids(self.tool)
            page = build(self.tool, lang)
            anchor = moved["id"]
            self.assertIn(f'data-url="https://krizisce.com{url(self.tool, lang)}#{anchor}"', page)
            details = page.split(f'<details id="{anchor}"', 1)[1].split('</details>', 1)[0]
            self.assertIn('Temporary wording', details)
            self.assertIn(f'id="{self.tool["challenge_anchors"][anchor]}"', details)

    def test_missing(self):
        del self.groups[0]["items"][0]["id"]
        with self.assertRaises(ValueError):
            validate_challenge_ids(self.tool)

    def test_duplicate(self):
        self.groups[0]["items"][0]["id"] = self.groups[1]["items"][0]["id"]
        with self.assertRaises(ValueError):
            validate_challenge_ids(self.tool)

    def test_retired(self):
        self.tool["retired_challenge_ids"].append(self.groups[0]["items"][0]["id"])
        with self.assertRaises(ValueError):
            validate_challenge_ids(self.tool)


if __name__ == "__main__":
    unittest.main()
