"""Bilingual rendering contracts for tools, guides and shared set definitions."""
import json
import re
import unittest

from build_tool import (ROOT, build, curated_passages, handbook_content, library_set,
                        meeting_scripture_set, needs_major_divider, rich, scripture_library)
from test_post_release import page


def source(slug):
    return json.loads((ROOT / "content/tools" / (slug + ".json")).read_text())


class SecondReview(unittest.TestCase):
    def test_curated_sets(self):
        for lang in ("en", "sl"):
            sections = scripture_library(lang)["sections"]
            by_id = {section["id"]: section for section in sections}
            self.assertEqual(len(sections), len(by_id))
            self.assertFalse(any("passages_from" in section for section in sections))
            meeting = source("odkrivanje-svetega-pisma")[lang]["blocks"][0]
            self.assertNotIn("passages", meeting)
            self.assertEqual(meeting["passage_ids"], ["life-principles", "genesis-to-jesus"])
            groups = list(curated_passages(meeting["passage_ids"], lang))
            self.assertEqual([len(g["items"]) for g in groups], [24, 22])
            self.assertTrue(groups[1]["numbered"])
            self.assertTrue(any(row.get("first_meeting") for g in groups for row in g["items"]))
            guide = page("odkrivanje-svetega-pisma", lang).split('id="b1-passages"')[1].split('</section>')[0]
            library = page("svetopisemski-sklopi", lang)
            for group in groups:
                title = group["h"]
                self.assertEqual(guide.count(title + "</b></summary>"), 1)
                self.assertIn('<summary><b>' + title + '</b></summary>', guide)
                section = library.split('id="' + group["id"] + '"')[1].split('</details>')[0]
                rows = re.findall(r'<span>([^<]*)</span><u>', section)
                self.assertEqual(rows, [(str(n)+'. ' if group.get('numbered') else '')+rich(item["t"]) for n,item in enumerate(group["items"],1)])
            for slug in ("mestna-cerkev", "druzinska-miza"):
                link = source(slug)[lang]["blocks"][0]["passages_from"]
                key = link.get("section") or link["id"]
                self.assertEqual(meeting_scripture_set(link, lang), library_set(by_id[key], lang))

    def test_dbs_reading_order_and_drawings(self):
        from kz_icons import assignment, inline_icon
        for lang in ("en", "sl"):
            html = page("odkrivanje-svetega-pisma", lang)
            order = ['id="b1-stage-3"', 'id="tips"', 'class="guide wrap columns group-tips"',
                     'id="b1-passages"', 'id="related-heading"', '<footer>']
            self.assertEqual(sorted(order, key=html.index), order)
            self.assertNotIn('data-coaching', html)
            self.assertEqual(html.count('class="passage-set"'), 2)
            for tag in ('nav', 'h2 class="stage-title"'):
                parts = re.findall('<'+tag+r'[^>]*>(.*?)</'+tag.split()[0]+'>', html, re.S)
                ids = re.findall(r'<use href="#(drawing-\d+)"', ''.join(parts))
                self.assertEqual(len(ids), 3)
                names = ['ui/recent-items', 'tool/odkrivanje-svetega-pisma', 'extra/disciple-making-lifestyle']
                self.assertEqual([assignment(key)['icon'] for key in names], ['t:history', 't:book', 'l:footprints'])
                for drawing, key in zip(ids, names):
                    symbol = inline_icon(key).replace('width="24" height="24"', '')
                    symbol = symbol.replace('<svg ', f'<symbol id="{drawing}" ', 1).replace('</svg>', '</symbol>')
                    self.assertIn(symbol, html)

    def test_short_step_headings(self):
        for lang in ("en", "sl"):
            for slug in ("pet-sluzb", "srecanja"):
                steps = next(b for b in source(slug)[lang]["blocks"] if b["type"] == "steps")
                markup = page(slug, lang).split('<ol class="step-list">')[1].split("</ol>")[0]
                self.assertEqual(len(steps["items"]), 5)
                self.assertEqual(re.findall(r'<h3 [^>]+>(.*?)</h3>', markup),
                                 [rich(item["h"]) for item in steps["items"]])
                self.assertNotIn("**", markup)
                if slug == "pet-sluzb":
                    for step in steps["items"]:
                        question = rich(step["t"])
                        self.assertEqual(markup.count(question), 1)
                        self.assertRegex(markup, re.escape(step["h"]) + r'</h3><p [^>]+>' + re.escape(question))
                else:
                    self.assertIn("<b>DNA</b>" if lang == "en" else "<b>DNK</b>", markup)

    def test_instruction_markers(self):
        rows = handbook_content([{"steps": ["**Start** here", "Here **later**",
                                            {"t": "**Next**", "sub": ["nested"]}]}], "test")
        self.assertEqual(rows[0].count('class="labelled-instruction"'), 2)
        self.assertIn("<ul><li>nested</li></ul>", rows[0])
        for lang in ("en", "sl"):
            for slug in ("sejmo-myfriends", "prakse-mikrocerkve"):
                self.assertIn('class="labelled-instruction"><b>', page(slug, lang))

    def test_teaching_lists_after_intro(self):
        for lang in ("en", "sl"):
            for slug in ("srecanja", "pocitek-in-obnova"):
                tool = source(slug)
                intro, teaching = tool[lang]["blocks"][:2]
                html = page(slug, lang)
                self.assertEqual(html.count('class="major-divider"'), 1)
                before, after = html.split('<div class="major-divider">')
                self.assertIn('<section class="intro">', before)
                self.assertIn('class="kz-break"', after.split('<section', 1)[0])
                self.assertIn(teaching["heading_html"], after.split('</section>', 1)[0])
                self.assertIn('KZ.breaks()', html)
                self.assertFalse(needs_major_divider(intro, teaching))
                for override in (dict(paper=True), dict(major_start=False), dict(panel=True),
                                 dict(heading_html=None, subheading="Supporting list")):
                    self.assertFalse(needs_major_divider(intro, {**teaching, **override}, after_intro=True))

    def test_open_topic_libraries(self):
        for lang in ("en", "sl"):
            for slug, count in (("srecanja", 5), ("molitev-preobrazbe", 7)):
                tool = source(slug)
                topics = tool[lang]["blocks"][-1]
                html = page(slug, lang)
                library = html.split('<section class="tool-topics">')[1].split('</section>')[0]
                self.assertNotIn("<details", library)
                self.assertNotIn('class="kz-break"', library)
                bands = re.findall(r'<article class="tool-topic( paper)?" aria-labelledby="([^"]+)">(.*?)</article>',
                                   library, flags=re.S)
                self.assertEqual(len(bands), count)
                for i, ((surface, anchor, body), topic) in enumerate(zip(bands, topics["items"])):
                    self.assertEqual(surface, " paper" if i % 2 == 0 else "")
                    self.assertEqual(anchor, topic["id"])
                    self.assertIn(f'href="#{anchor}"', html)
                    self.assertIn(f'<h3 id="{anchor}"', body)
                    if slug == "srecanja":
                        self.assertIn(f'<h4>{topics["questions_heading"]}</h4>', body)
                        if topic.get("scripture"):
                            self.assertIn(f'<h4>{topics["scripture_heading"]}</h4>', body)
                        if topic.get("resource"):
                            self.assertIn(rich(topic["resource"]) + "</h4>", body)
                        self.assertEqual(body.count("<li "), len(topic["questions"]))
                # Both libraries currently have an odd count. Exercise the other ending too.
                for expected in (1, 0):
                    closing = html.split('class="tool-related paper"')[1].split('<h2')[0]
                    self.assertEqual(closing.count('class="kz-break"'), expected)
                    if expected:
                        topics["items"].pop()
                        html = build(tool, lang)

    def test_adjacent_section_headings(self):
        for lang in ("en", "sl"):
            previous, review, application = source("zdrave-ekipe")[lang]["blocks"][-3:]
            self.assertTrue(needs_major_divider(previous, review))
            for override in (dict(paper=True), dict(major_start=False), dict(panel=True),
                             dict(heading_html=None, subheading="Supporting list")):
                self.assertFalse(needs_major_divider(previous, {**review, **override}))
            self.assertFalse(needs_major_divider(review, application))
            html = page("zdrave-ekipe", lang)
            before, after = html.split('<div class="major-divider">')
            self.assertIn(previous["heading_html"], before)
            self.assertIn('class="kz-break"', after.split('<section', 1)[0])
            listing = after.split('</section>', 1)[0]
            self.assertIn(review["heading_html"], listing)
            self.assertEqual(listing.count('<li '), 7)
            self.assertIn('class="next-action"', after)

    def test_sections_and_bands(self):
        for lang in ("en", "sl"):
            for slug in ("mnozenje-mikrocerkva", "molitev-preobrazbe"):
                tool = source(slug)
                blocks = tool[lang]["blocks"]
                self.assertEqual([i for i, b in enumerate(blocks) if b.get("major_start")], [1, 4])
                markup = page(slug, lang)
                self.assertEqual(markup.count('class="major-divider"'), 2)
                self.assertIn('KZ.breaks()', markup)
                blocks[1]["paper"] = True
                self.assertEqual(build(tool, lang).count('class="major-divider"'), 1)
            practices = page("prakse-mikrocerkve", lang)
            self.assertIn('class="wrap handbook-nav-intro"', practices)
            self.assertNotIn('class="overview-nav"', practices)
            self.assertEqual(practices.count('<details class="pathway-role practice">'), 8)
            covenant = page("zaveza-partnerstva", lang)
            self.assertIn('class="overview-nav"', covenant)
            self.assertEqual(re.findall(r'<section class="handbook-section handbook-band( paper)?"', covenant),
                             [" paper", ""] * 3)

    def test_lists_and_closings(self):
        for lang in ("en", "sl"):
            priestly = page("duhovniska-molitev", lang)
            title = source("duhovniska-molitev")[lang]["blocks"][2]["subheading"]
            self.assertEqual(priestly.count(title), 1)
            listing = priestly.split('<h2 class="list-subheading"')[1].split("</ul>")[0]
            self.assertEqual(listing.count("<li "), 7)
            rhythm = page("ritem-222", lang)
            self.assertIn('<ul class="truths" role="list" aria-label=', rhythm)
            self.assertNotIn("rhythm-summary", rhythm)
            worship = rhythm.split('id="worship-section"')[1].split("</section>")[0]
            self.assertEqual(worship.count("?mode=guide"), 3)
            self.assertIn(("Discovery Bible Study (DBS)" if lang == "en" else "Odkrivanja Svetega pisma") + "</a>", worship)
            for slug in ("multiply-app", "zdrave-ekipe"):
                markup = page(slug, lang)
                self.assertNotIn('class="list-panel"', markup)
                self.assertEqual(markup.count('class="next-action"'), 1)
