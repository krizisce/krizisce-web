"""Rebuild in a disposable tree and verify localized owners and generated consumers."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

from build_tool import ROOT


class V2Sources(unittest.TestCase):
    def test_isolated_copy(self):
        with tempfile.TemporaryDirectory() as temporary:
            work = Path(temporary)
            for name in ('scripts','content','public'):
                shutil.copytree(ROOT / name, work / name)
            catalog = work / 'content/tools.json'
            original = catalog.read_bytes()
            data = json.loads(original)
            entry = next(t for t in data['tools'] if t['slug_sl']=='svetopisemski-sklopi')
            marker = 'FixtureScriptureEnglish'
            entry['card_en'] = marker
            catalog.write_text(json.dumps(data))
            def rebuild():
                for script in ('build_tool','build_viri','build_training'):
                    subprocess.run([sys.executable,'scripts/'+script+'.py'],cwd=work,
                                   stdout=subprocess.DEVNULL,check=True)
            rebuild()
            changes = {p.relative_to(work).as_posix() for p in (work/'public').rglob('*')
                       if p.is_file() and p.read_bytes()!=(ROOT/p.relative_to(work)).read_bytes()}
            self.assertIn('public/viri/en/scripture-sets.html',changes)
            self.assertIn('public/viri/en/discovery-bible-study.html',changes)
            self.assertIn('public/viri/catalog.js',changes)
            for name in changes:
                self.assertTrue(name.startswith('public/viri/en/') or name=='public/viri/catalog.js',name)
                self.assertIn(marker,(work/name).read_text())
            catalog.write_bytes(original)
            rebuild()
            for name in changes:
                self.assertEqual((work/name).read_bytes(),(ROOT/name).read_bytes(),name)
