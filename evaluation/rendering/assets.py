"""Reconstruct restricted artwork in memory from the reader's own copies. No downloads."""
from pathlib import Path
import json, base64, hashlib
from functools import lru_cache
ROOT=Path(__file__).resolve().parents[2]
SPECS=json.loads((ROOT/'evaluation/rendering/external.json').read_bytes())
@lru_cache(maxsize=2)
def source(directory,pin):
    import pymupdf
    path=Path(directory)/(pin+'.pdf')
    if not path.is_file():raise FileNotFoundError('Supply your own local PDF named '+pin+'.pdf in the supplied directory')
    if hashlib.sha256(path.read_bytes()).hexdigest()!=pin:raise ValueError('Source edition mismatch')
    return pymupdf.open(path)
@lru_cache(maxsize=10)
def uri(directory,key):
    import pymupdf
    s=SPECS[key]
    page=source(directory,s['pdf'])[s['page']-1]
    f=s['scale']
    pix=page.get_pixmap(matrix=pymupdf.Matrix(f,f),clip=pymupdf.Rect(*s['rect']),alpha=False)
    if key.endswith('.jpg'):
        data=pix.tobytes('jpeg',jpg_quality=s['quality'])
        mime='jpeg'
    else:
        from PIL import Image
        import io
        im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples).crop((54,58,158,162))
        stream=io.BytesIO()
        im.save(stream,'WEBP',lossless=True)
        data=stream.getvalue()
        mime='webp'
    if hashlib.sha256(data).hexdigest()!=s['sha256']:
        raise ValueError('Artwork hash differs for '+key)
    return 'data:image/'+mime+';base64,'+base64.b64encode(data).decode()
if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description='Verify local artwork, or pipe selected verified assets to Node.')
    parser.add_argument('directory',type=Path)
    parser.add_argument('--stream',nargs='+',choices=sorted({s['task'] for s in SPECS.values()}))
    args=parser.parse_args()
    if args.stream:
        import sys
        if sys.stdout.isatty(): parser.error('Pipe the private assets directly to the scoring process.')
        print(json.dumps({k:uri(args.directory,k) for k,v in SPECS.items() if v['task'] in args.stream}))
    else:
        for key in SPECS:
            uri(args.directory,key)
            print('verified',key)
