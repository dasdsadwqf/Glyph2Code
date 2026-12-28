"""Regression checks for the direct renderer and per-session reference cache."""
from contextlib import contextmanager
import unittest,threading,os,tempfile
from pathlib import Path
from unittest.mock import patch
from types import SimpleNamespace
import base64
import numpy as np
import evaluate as e
import rgba

class Direct(unittest.TestCase):
    def test_bad_direct_read_is_not_failure_loss(self):
        for data in ('','T','R','LAA==','R!!!!','R'+base64.b64encode(bytes.fromhex('ffffffff01020304')).decode()):
            with self.assertRaises(RuntimeError):
                rgba.decode(data)
        msg='R'+base64.b64encode((1024*1024).to_bytes(4,'little')+b'\x01\x02\x03\x04').decode()
        a=rgba.decode(msg)
        self.assertEqual(a.shape,(1024,1024,4))
        self.assertTrue(np.all(a==[1,2,3,4]))

    def test_native_tail_overflow_strides_and_exterior(self):
        rng=np.random.default_rng(14)
        for shape in [(1,1,4),(3,7,4),(12,37,4),(1024,1024,4)]:
            a,b=rng.integers(0,256,(2,*shape),dtype=np.uint8)
            a=a[:,::-1,:]
            shared=np.minimum(a[:,:,3],b[:,:,3]).astype(np.int32)
            union=int(np.maximum(a[:,:,3],b[:,:,3]).sum())
            c=int((np.abs(a[:,:,:3].astype(np.int32)-b[:,:,:3])*shared[:,:,None]).sum())
            self.assertEqual(e.p.loss(a,b),(1-int(shared.sum())/union)+c/(765*union))
        a=np.full((1024,1024,4),255,np.uint8)
        b=a.copy();b[:,:,:3]=0
        self.assertEqual(e.p.loss(a,b),1)
        b[0,0]=255;b[1,1]=255
        result=e.p.foreground(b)
        self.assertEqual((result[0,0,3],result[1,1,3]),(0,255))

    def test_cache_boundaries_and_thread_ownership(self):
        calls=[]; opened=[]; closed=[]
        @contextmanager
        def fake_browser(channel):
            worker=threading.get_ident()
            opened.append(worker)
            try:yield SimpleNamespace(version='test',contexts=[],owner=worker)
            finally:closed.append(threading.get_ident())
        def render(b,n,items,*args,**kw):
            self.assertEqual(b.owner,threading.get_ident())
            calls.append((n,len(items)))
            return [np.array([[[1,2,3,4]]],np.uint8) for _ in items]
        def predict(b,n,items,*a):
            self.assertEqual(b.owner,threading.get_ident())
            return {},{i:'failed' for i in range(len(items))}
        with patch.object(e,'browser',fake_browser),patch.object(e,'compile_submission',return_value=('','')), \
             patch.object(e,'ref_batch',render),patch.object(e,'pred_batch',predict), \
             patch.object(e,'reference',return_value=({},'js')),e.EvaluationSession(workers=2) as s:
            for n,count in [('C',19),('C',19),('C',17),('D',19),('C',19)]:
                row=s.score(n,None,count)
                self.assertEqual(row['failed'],list(range(count)))
            self.assertEqual(len(opened),2)
            self.assertEqual(s.cache_hits,35)
            self.assertCountEqual(calls,[('C',16),('C',3),('C',1),('D',16),('D',3),('C',16),('C',3)])
        self.assertCountEqual(opened,closed)

    @unittest.skipUnless(os.environ.get('GLYPH_RENDER_TEST')=='1', 'Requires Node, Edge and runtime pack')
    def test_real_browser_reuse_compile_failure_and_partial_group(self):
        examples=e.ROOT/'examples/smartadp'
        ok,bad=examples/'Complete.vue',examples/'Incomplete.vue'
        with tempfile.TemporaryDirectory() as folder, e.EvaluationSession(workers=2) as pool:
            broken=Path(folder)/'Broken.vue'
            broken.write_text('<template><svg>',encoding='utf-8')
            first=pool.score('C',ok,19)
            error=pool.score('C',broken,19)
            self.assertIn('compile_error',error)
            self.assertEqual(error['failed'],list(range(19)))
            partial=pool.score('C',bad,19)
            repeat=pool.score('C',ok,19)
            self.assertEqual(first,repeat)
            self.assertEqual(first['failed'],[])
            self.assertEqual(partial['failed'],[])
            self.assertLess(first['score'],partial['score'])
            self.assertEqual(pool.cache_hits,38)
            self.assertEqual(first['renderer'],'direct-rgba-v1')
            self.assertEqual(error['renderer'],first['renderer'])
            for lane in pool.lanes:
                self.assertEqual(lane.executor.submit(lambda: len(lane.driver.contexts)).result(),0)
        self.assertTrue(all(not lane.refs for lane in pool.lanes))
        with self.assertRaises(RuntimeError):
            pool.score('C',ok,19)
        with e.EvaluationSession(workers=1) as serial:
            self.assertEqual(first,serial.score('C',ok,19))
            self.assertEqual(partial,serial.score('C',bad,19))

if __name__=='__main__':unittest.main()
