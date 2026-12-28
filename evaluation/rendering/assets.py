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
    if not path.is_file():raise FileNotFoundError('Supply your own local PDF named '+pin+'.pdf via --papers')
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
def resolve(task,bundle,directory):
    if not task['localAssets']:return task['payload'],bundle
    if not directory: raise ValueError('Read the local artwork instructions and pass --papers')
    payload=json.dumps(task['payload'])
    for key in task['localAssets']:
        data=uri(directory,key)
        marker='__LOCAL__'+key+'__'
        if marker not in payload+bundle: raise ValueError('Missing asset token '+key)
        payload=payload.replace(marker,data)
        bundle=bundle.replace(marker,data)
    return json.loads(payload),bundle
if __name__=='__main__':
    import sys
    for key in SPECS:
        uri(sys.argv[1],key)
        print('verified',key)
