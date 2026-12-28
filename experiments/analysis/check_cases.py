"""Trace Section 6 and 7 examples to the diagnostic set and replay random input conditions."""
import sys,json,random,collections
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root.parents[1]/'evaluation/sampling'))
from regenerate import draw, protocol
def read(path):return json.loads((root/path).read_bytes())
t={n:protocol.domain(n) for n in protocol.tasks}
a=read('example/diagnostic-cases.json')
q=read('example/quality-sample.json')
p=q['problems']
assert len(q['highRisk'])==65 and len(q['randomFrame'])==546 and len(set(q['highRisk']+q['randomFrame']))==611
assert random.Random(q['randomSeed']).sample(q['randomFrame'],60)==q['randomSample']
assert len(set(q['randomSample'])&p.keys())==18 and len(set(q['highRisk'])&p.keys())==44
assert all(v['decision']=='repaired_pass' for v in p.values())
assert sum(bool(v['retainedKeys']) for v in p.values())==61 and sum(len(v['retainedKeys'])for v in p.values())==63
print('Editorial coding of primary issues:',collections.Counter(v['primaryCategory']for v in p.values()if v['cohort']=='random'))
d=np.load(root.parent/'data'/'measurements.npz',allow_pickle=False)
b=np.load(root.parent/'data'/'diagnostics.npz',allow_pickle=False)
y=np.log(np.exp(d['loss']*8).mean(-1))/8
i=list(d['task']).index
models=['glm-5.4','kimi-k3.1-pro','qwen3.8-flash','qwen4-35b-a3b']
keys=['Direct Vue','DesignBench','nocode','plan','critique','repair','piccl']
for name,data in a.items():
 for key,v in data['methods'].items():
  idx=(i(name),models.index(data['model']),keys.index(key))
  assert abs(d['old'][idx]-v['score'])<1e-10,(name,key)
  assert b['old_n'][idx]==v['n'] and b['old_success'][idx]==v['rendered']
  if 'values'in v:
   assert abs(np.log(np.exp(8*np.array(list(v['values'].values()))).mean())/8-v['score'])<1e-10
   assert abs(d['public'][idx]-v['public'])<1e-10
def stats(n,k):return a[n]['methods'][k]
def draws(n):return [draw(t[n],j) for j in range(128)]
def event(r):
 ids=r['boundaryPlayerIds'] or []
 if len(ids)<3:return 'short'
 if r['players'] is None:return 'unknown'
 pos={m['id'] for m in r['players'] if None not in (m['x'],m['y'])}
 return 'full' if set(ids)<=pos else 'missing'
n='forvizor-formation'
v=stats(n,'piccl')
assert set(v['lockedMissing'])=={k for k,r in a[n]['records'].items()if k!='public' and event(r)=='full'}
assert (v['n'],v['rendered'],len(v['lockedMissing']))==(8,4,4)
assert collections.Counter(map(event,draws(n)))=={'short':104,'unknown':8,'missing':16}
assert np.isclose(y[i(n),3,6],.000001533495,atol=1.e-12) and not d['failed'][i(n),3,6].any()
n='finger-voronoi'
evt=np.array([len(r['sites'])==0 for r in draws(n)])
assert evt.sum()==29 and evt[:32].sum()==8 and np.array_equal(evt,d['loss'][i(n),0,5]) and not d['failed'][i(n),0,5].any()
assert stats(n,'repair')['score']==0 and all(x['sites']for x in a[n]['records'].values())
assert round(y[i(n),0,5],4)==.8146
n='flow-study-hedgehog'
assert [a[n]['records'][r]['bearing']for r in ['public','vertical']]==[0,-90]
assert round(stats(n,'DesignBench')['values']['vertical'],3)==.992 and 0<stats(n,'repair')['values']['vertical']<.001
n='tangram-duration'
assert a[n]['records']['shorter-visit']=={'duration':.38,'guideShare':.27}
assert [round(stats(n,k)['values']['shorter-visit'],3)for k in [keys[0],keys[1],keys[3],keys[4]]]==[.313,0,0,.313]
assert round(stats('connectedcharts-rectangle','nocode')['values']['hidden-001'],4)==.0283
assert stats('particle-spot','plan')['values']['zero']==1 and round(stats('particle-spot','plan')['score'],4)==.8268
assert [a['C']['records'][r]['speed'] for r in ['speed-0','speed-1']]==[0,.81]
assert round(draws('C')[0]['speed'],5)==.37051 and round(np.expm1(8*d['loss'][i('C'),0,5,:32]).mean()/np.expm1(8),6)==.000177
print('All seven named cases checked.')
for mask in [d['units']>0,d['units']==0]:
 z=y[mask].mean(0)
 print('tasks',mask.sum(),'best model by method',z.argmin(0),'Feedback - Direct',z[:,4]-z[:,0],'best strategy by model',z.argmin(1),'Repair - DB',z[:,5]-z[:,1])
 assert (z[:,4]<z[:,0]).all()
assert (d['units']>0).sum()==270
assert np.array_equal(y[d['units']>0].mean(0).argmin(0),[1,0,0,1,0,0,0])
assert not y[d['units']==0].mean(0).argmin(0).any()
assert sum(len(set(json.dumps(r,sort_keys=True)for r in [z['published_record']]+z['extraPublic']))==2 for z in t.values())==5
nr=0;changes=[]
items=list(d['task']);i=items.index
obs={c:d[c] for c in ['loss','failed']}
for name in d['task'][d['distinct']<128]:
 nr+=1
 groups=collections.defaultdict(list)
 for j,rec in enumerate(draws(name)):groups[json.dumps(rec,sort_keys=True)].append(j)
 for ids in groups.values():
  if len(ids)==1:continue
  for model,key in np.argwhere(np.logical_or.reduce([np.ptp(obs[c][i(name)][:,:,ids].astype(float),axis=2)>0 for c in ('loss','failed')])):
   changes.append((str(name),models[model],keys[key]))
print('Repeated inputs:',nr,collections.Counter(changes))
assert nr==119 and collections.Counter(changes)=={('affective-intuitive',models[1],'piccl'):6}
