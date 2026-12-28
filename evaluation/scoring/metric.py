"""Local AVX2 kernel. Build with 'python evaluation/scoring/metric.py'."""
import ctypes as c
from functools import lru_cache
from pathlib import Path
import os,subprocess
import numpy as np
from numpy._core._multiarray_umath import __cpu_features__

HERE=Path(__file__).resolve().parent
AVX2=bool(__cpu_features__.get('AVX2'))
BACKEND='avx2' if AVX2 else 'scalar'
SRC=HERE/'metric.cpp'
LIB=HERE/('metric_'+BACKEND+('.dll' if os.name=='nt' else '.so'))

def build():
    import tempfile
    with tempfile.TemporaryDirectory(dir=HERE) as temp:
        target=Path(temp)/LIB.name
        if os.name=='nt':
            flags=['/arch:AVX2','/DUSE_AVX2'] if AVX2 else []
            cmd=['cl','/nologo','/O2','/fp:precise','/EHsc','/LD',*flags,str(SRC),'/Fe:'+str(target)]
        else:
            flags=['-mavx2','-DUSE_AVX2'] if AVX2 else []
            cmd=[os.getenv('CXX','c++'),'-std=c++17','-O3','-ffp-contract=off','-fPIC','-shared',*flags,
                 str(SRC),'-o',str(target)]
        subprocess.run(cmd,cwd=temp,check=True)
        target.replace(LIB)
    print('Built',LIB)

@lru_cache(maxsize=1)
def kernel():
    if not LIB.exists() or SRC.stat().st_mtime_ns>LIB.stat().st_mtime_ns:
        raise RuntimeError('Build the local scoring kernel first: python evaluation/scoring/metric.py')
    lib=c.CDLL(str(LIB))
    lib.metric.argtypes=[c.c_void_p,c.c_void_p,c.c_size_t]
    lib.metric.restype=c.c_double
    lib.needsFlood.argtypes=[c.c_void_p,c.c_size_t,c.c_size_t]
    lib.needsFlood.restype=c.c_int
    return lib

def checked(im):
    if im.dtype!=np.uint8 or im.ndim!=3 or im.shape[2]!=4 or not im.size:
        raise ValueError('Expected a nonempty uint8 RGBA image')
    return np.require(im,requirements=['C','A'])

def has_white_edge(im):
    x=checked(im)
    return bool(kernel().needsFlood(x.ctypes.data,x.shape[1],x.shape[0]))

def loss(ref,pred):
    a,b=checked(ref),checked(pred)
    if a.shape!=b.shape:raise ValueError('Image size mismatch')
    return kernel().metric(a.ctypes.data,b.ctypes.data,a.size//4)

if __name__=='__main__':build()
