"""Write all ordered draws as public Vue props. Not part of model input."""
from pathlib import Path
from regenerate import draw
import json, hashlib
ROOT=Path(__file__).resolve().parents[2]

def public_value(nested, record):
    if not nested:return record
    return dict(record=record['record'],context={
        ('parameters' if k=='options' else k):v for k,v in record.items() if k!='record'})

def records(d):
    values=[draw(d,i) for i in range(128)]
    raw=json.dumps(values,sort_keys=True,separators=(',',':'),allow_nan=False).encode()
    if hashlib.sha256(raw).hexdigest()!=d['sha256']:raise ValueError('Draw mismatch: '+d['design'])
    return values

def main(check,output=None):
    dest=output or ROOT/'benchmark/heldout'
    if not check:dest.mkdir(parents=True,exist_ok=True)
    spec=json.loads((ROOT/'benchmark/domains.json').read_bytes())
    if len(spec)!=571:raise ValueError('Expected 571 tasks')
    for n,d in spec.items():
        path=dest/(n+'.json')
        out=[public_value(d['nested'],x) for x in records(d)]
        if d['published_record'] in out and not d['nested']:raise ValueError(n)
        if public_value(d['nested'],d['published_record']) in out:raise ValueError(n)
        body=(json.dumps(out,ensure_ascii=False,allow_nan=False,separators=(',',':'))+'\n').encode()
        if check:
            if path.read_bytes()!=body:raise ValueError('File mismatch: '+n)
        else:path.write_bytes(body)
    print('Verified' if check else 'Wrote',len(spec)*128,'ordered inputs.')
if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true')
    parser.add_argument('--output',type=Path)
    args=parser.parse_args()
    main(args.check,args.output)
