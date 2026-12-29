"""Protocol boundary tests. No browser or installed packs required."""
import json
import re
import unittest
import tempfile
from pathlib import Path
from unittest.mock import patch
import protocol as p
from sampling.regenerate import sample


class ProtocolTests(unittest.TestCase):
    def test_visibility(self):
        self.assertEqual(list(p.generation_files('C')), ['contract.json', 'example.png'])
        self.assertEqual(json.loads(p.generation_files('C')['contract.json']), p.contract('C'))
        with patch.dict(p.generation, input=['contract.json','reference.json']):
            with self.assertRaises(ValueError):
                p.generation_files('C')
        with self.assertRaises(ValueError):
            p.generation_files('eye-flower')

    def test_language_boundary(self):
        for name in p.tasks:
            with self.subTest(name=name):
                packet = p.contract(name)
                self.assertEqual(packet['design'], name)
                # Encoding instructions may contain JSON literals with escaped labels.
                text = re.sub(r'\\u([0-9a-fA-F]{4})', lambda m: chr(int(m[1], 16)),
                              json.dumps(packet, ensure_ascii=False))
                self.assertNotRegex(text, r'[\u3400-\u9fff\uf900-\ufaff\U00020000-\U000323af]')
                if 'input' in packet:
                    json.loads(packet['input'].split('Field definitions and legal input domain: ', 1)[1])
                if p.settings(name)['localAssets']:
                    with self.assertRaises(ValueError):
                        p.generation_files(name)
                    continue
                files = p.generation_files(name)
                self.assertEqual(list(files), ['contract.json', 'example.png'])
                self.assertEqual(json.loads(files['contract.json']), packet)

    def test_reject_mixed_label_sets(self):
        from sampling import materialize as m
        with tempfile.TemporaryDirectory() as work:
            dest = Path(work)
            names = list(m.ALIASES)
            for name in names:
                (dest / (name+'.json')).write_text(json.dumps(list(m.ALIASES[name].values())), 'utf8')
            self.assertFalse(m.archive_labels(dest))
            first = names[0]
            (dest / (first+'.json')).write_text(json.dumps(list(m.ALIASES[first]), ensure_ascii=False), 'utf8')
            with self.assertRaisesRegex(ValueError, 'Mixed'):
                m.archive_labels(dest)

    def test_draws(self):
        d = p.domain('C')
        policy = dict(p.sampling, samples=3)
        rows = sample(d, policy)
        self.assertEqual(len(rows), 3)
        self.assertEqual(rows[0]['speed'], 0.37051084774933174)
        self.assertEqual(rows, sample(d, dict(policy, samples=4))[:3])
        self.assertNotEqual(rows, sample(d, dict(policy, seed=41)))
        with self.assertRaises(ValueError):
            sample(d, dict(policy, method='unrecognized'))

    def test_public_exclusion_and_repetition(self):
        d = dict(design='binary',domain={'fields':{'x':{'type':'integer','min':0,'max':1}}},
                 published_record={'x':0},extraPublic=[])
        policy = dict(p.sampling,samples=3)
        self.assertEqual(sample(d,policy),[{'x':1}]*3)
        with self.assertRaises(ValueError):
            sample(dict(d, extraPublic=[{'x':1}]), policy)

    def test_task_resolution(self):
        for name in p.tasks:
            spec = p.domain(name)
            self.assertEqual(p.public_value(spec['nested'],spec['published_record']),p.contract(name)['example'])
        self.assertEqual(p.entry('ovis')['source'],p.entry('ovis-sea-level-threshold')['source'])
        self.assertNotEqual(p.entry('ovis')['contract'],p.entry('ovis-sea-level-threshold')['contract'])
        self.assertEqual(p.entry('lbsn-anonymization-degree')['source'],p.entry('lbsn-anonymization-displacement')['source'])
        self.assertIn('surface.js', p.entry('eigenvalue-wheel-surface')['related'][0])


if __name__ == '__main__':
    unittest.main()
