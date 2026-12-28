import unittest
from unittest.mock import patch
from contextlib import nullcontext
from threading import get_ident
from types import SimpleNamespace
import numpy as np
import evaluate as e
from policy import foreground,loss
class Evaluation(unittest.TestCase):
    def test_weights(self):
        a=np.zeros((4,4,4),np.uint8)
        b=a.copy();b[:]=255
        self.assertEqual(loss(a,a),0)
        self.assertEqual(loss(a,b),1)
        self.assertEqual(loss(a,foreground(b)),0)
        red=b.copy();red[:,:,1:3]=0
        self.assertAlmostEqual(loss(red,b),2/3)
        self.assertAlmostEqual(e.aggregate([0.]*127+[1.]),0.3987,places=4)
        self.assertEqual(e.aggregate([1.]*128),1.)
    def test_ordered_groups(self):
        # The last group can be partial. Its failure index is relative to that group.
        result=e.combine("C", 19, [(16,[0.,1.,0.],[1]),(0,[0.]*16,[])])
        self.assertEqual(result['failed'],[17])
        self.assertEqual(result['loss'],[0.]*17+[1.,0.])
        with self.assertRaises(ValueError):
            e.combine("C", 19, [(0,[0.]*16,[]),(0,[0.]*3,[])])
        with self.assertRaises(ValueError):
            e.combine("C", 19, [(0,[0.]*16,[])])
    def test_tasks(self):
        self.assertEqual(len(e.tasks),571)
        self.assertEqual(sum(d['nested'] for d in e.domains.values()),56)
        for n in e.tasks:
            pack=e.contract(n)
            pub=e.domains[n]['published_record']
            self.assertEqual(e.to_public(n,pub),pack['example'])
    def test_compile_failure(self):
        with patch.object(e,'compile_submission',side_effect=ValueError('invalid')):
            info=e.parallel_evaluate('msedge','C',None,17,workers=2)
        self.assertIsNone(info['browser'])
        self.assertEqual(info['failed'],list(range(17)))
        self.assertEqual(info['loss'],[1.]*17)
    def test_prepare_once(self):
        thread_ids=[]
        def prepare(*args):
            thread_ids.append(get_ident())
            return {}, "reference"
        with patch.object(e, "compile_submission",return_value=("","")), \
             patch.object(e, "reference",side_effect=prepare), \
             patch.object(e, "browser",side_effect=lambda _: nullcontext(SimpleNamespace(version="test"))), \
             patch.object(e, "page",side_effect=lambda *a: nullcontext(SimpleNamespace(evaluate=lambda *a: {}))), \
             patch.object(e, "mount"), patch.object(e, "snap"), patch.object(e.p, "rule",return_value=None), \
             patch.object(e.p, "foreground"), \
             patch.object(e, "pred_batch",side_effect=lambda b,n,x,*a: ({},{i:"bad" for i in range(len(x))})):
            result=e.parallel_evaluate("msedge","eye-flower",None,35,workers=3)
        self.assertEqual(thread_ids,[get_ident()])
        self.assertEqual(result['failed'],list(range(35)))
        self.assertEqual(result['score'],1)
    def test_source_assets(self):
        self.assertEqual({n for n,t in e.tasks.items() if t['localAssets']},{'dataquilt-coffee','dataquilt-texture-ring','eye-flower'})
        with self.assertRaises(ValueError): e.reference('eye-flower',None)
if __name__=='__main__': unittest.main()
