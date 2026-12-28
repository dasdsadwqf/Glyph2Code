"""Rebuild the internal ordered input sequences with the frozen draw function."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent/'constraints'))
from corpus_contracts import sample_hidden_records,valid_domain_record
import json,hashlib,collections
def draw(design,index,seed=18532):
    """Law v1: existing generator without directed samplingCases, conditional on nonpublic."""
    if type(index)!=int or index<0:raise ValueError('need a nonnegative record index')
    name=design['design']
    domain=dict(design['domain'])
    domain.pop('samplingCases',None)
    public=[x['record'] for x in design['records'] if not x['hidden']]
    if 'published_record' in design:public.append(design['published_record'])
    for attempt in range(128):
        token=json.dumps(['p32-law-v1',seed,name,index,attempt],separators=(',',':')).encode()
        s=int.from_bytes(hashlib.sha256(token).digest(),'big')
        record=sample_hidden_records(domain,s,1)[0]
        if not valid_domain_record(record,design['domain']):raise ValueError(name+' invalid record')
        if record not in public:return record
    raise ValueError(name+' no non-public draw; inspect the declared law')

def check():
 f=Path(__file__).resolve().parents[2]/'benchmark/domains.json'
 tasks=json.loads(f.read_bytes())
 assert len(tasks)==571
 total=0
 for name,d in tasks.items():
  records=[draw(d,i) for i in range(128)]
  assert hashlib.sha256(json.dumps(records,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()==d['sha256'],name
  assert len(set(json.dumps(x,sort_keys=True)for x in records))==d['distinct']
  if name=='lbsn-anonymization-degree':print(name,records[0])
  total+=d['distinct']
 assert total==65444
 print('571/571 ordered draw digests match, 73,088 draws, 65,444 distinct within tasks.')
if __name__=='__main__':check()
