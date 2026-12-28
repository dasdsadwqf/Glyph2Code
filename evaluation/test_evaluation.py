import unittest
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
    def test_source_assets(self):
        self.assertEqual({n for n,t in e.tasks.items() if t['localAssets']},{'dataquilt-coffee','dataquilt-texture-ring','eye-flower'})
        with self.assertRaises(ValueError): e.reference('eye-flower',None)
if __name__=='__main__': unittest.main()
