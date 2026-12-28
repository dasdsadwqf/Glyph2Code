# Numerical check of Appendix D on archived record losses.
from pathlib import Path
import json, math, numpy as np
base=Path(__file__).resolve().parents[2]/'benchmark'
sampling=json.loads((base/'sampling.json').read_bytes())
diag=sampling['precisionDiagnostic']
assert not diag['earlyStopping'] and diag['checkpoints'][-1]==sampling['samples']
ALPHA, EPS, N0=diag['alpha'],diag['tolerance'],diag['pilot']
LAMBDA=json.loads((base/'scoring.json').read_bytes())['lambda']
SCALE=math.expm1(LAMBDA)
FRACTIONS=np.array([.99,.9,.75,.5,.25,.125,.0625,.03125,.015625,.0078125])
TAIL={'T90':(.99,.1)}
MARGIN=np.array([-math.expm1(-LAMBDA*EPS),math.expm1(LAMBDA*EPS)])
def score(q):
    return np.log1p(SCALE*q)/LAMBDA

def unit(s):
    return np.expm1(LAMBDA*s)/SCALE

def target(mu,var):
    # For score epsilon, the two candidate means of Z are mu +/- d.
    # Maximize the quadratic log-wealth approximation at these alternatives.
    # The approximation only chooses the slope. Inference uses exact wealth.
    d=(np.asarray(mu)[...,None]+1/SCALE)*MARGIN
    return d/(np.maximum(0.,np.asarray(var))[...,None]+d*d)

def choose(z):
    """Select after 32 inputs, before observing the suffix. True means T90."""
    prefix=z[...,:N0]
    assert prefix.shape[-1]==N0
    mu=prefix.mean(axis=-1)
    return target(mu,prefix.var(axis=-1))[...,1]*(1-mu)>=TAIL['T90'][0]

class Paths:
    """Rows are normalized losses (Z); use all prefixes for both Ville tests."""
    def __init__(self,z):
        self.z=z=np.asarray(z,dtype=float)
        if z.ndim!=2 or not z.shape[1] or not ((z>=0)&(z<=1)).all():
            raise ValueError('invalid matrix of normalized losses')
        self.rows=np.arange(len(z))
        self.t=choose(z) if z.shape[1]>=N0 else np.zeros(len(z),bool)
        self.budget=np.where(self.t,TAIL['T90'][1],.5)
        self.bets=np.zeros((2,len(z),max(0,z.shape[1]-N0)))
        k=N0
        while k<z.shape[1]:
            past=z[:,:k]
            self.bets[:,:,k-N0:2*k-N0]=target(past.mean(1),past.var(1)).T[:,:,None]
            k*=2

    def hit(self,n,idx,m,up):
        """At fixed candidates m in (0,1), did any prefix reject on this side?"""
        if n<=N0:return np.zeros(len(idx),bool)
        den=1-m if up else m
        b=self.budget[idx]
        boundary=-np.log(ALPHA*(1-b if up else b))
        # An individual factor never exceeds 1/den.
        possible=-(n-N0)*np.log(den)>=boundary
        result=np.zeros(len(idx),bool)
        for adaptive in [True,False]:
            ii=np.flatnonzero(possible & (self.t[idx]==adaptive))
            if not len(ii):continue
            r=idx[ii]
            gap=self.z[r,N0:n]-m[ii,None]
            if up:gap=-gap
            if adaptive:
                c=TAIL['T90'][0]/den[ii,None]
                bet=np.minimum(self.bets[int(up),r,:n-N0],c)
                logs=np.log1p(bet*gap).cumsum(1)
                result[ii]=logs.max(1)>=boundary[ii]
            else:
                ratio=gap/den[ii,None]
                capital=np.zeros_like(gap)
                for f in FRACTIONS:
                    w=np.log1p(f*ratio).cumsum(1)
                    capital+=np.exp(np.minimum(w,100.))
                result[ii]=capital.max(1)>=len(FRACTIONS)*np.exp(boundary[ii])
        return result

    def candidates(self,n,idx=None):
        """Fast necessary/sufficient radius test given a nonempty intersection."""
        if not 1<=n<=self.z.shape[1]:raise ValueError('bad prefix')
        if idx is None:idx=self.rows
        if n<=N0:return np.zeros(len(idx),bool)
        center=score(self.z[idx,:n].mean(1))
        ok=np.ones(len(idx),bool)
        for up in (True,False):
            edge=center+(EPS if up else -EPS)
            ids=np.flatnonzero(ok & ((edge<1) if up else (edge>0)))
            if len(ids):
                ok[ids]=self.hit(n,idx[ids],unit(edge[ids]),up)
        return ok

    def bounds(self):
        n=self.z.shape[1]
        if n<=N0:return np.zeros(len(self.z)),np.ones(len(self.z))
        def end(up):
            lo=np.zeros(len(self.z))
            hi=np.ones(len(self.z))
            for _ in range(48):
                m=(lo+hi)/2
                crossed=self.hit(n,self.rows,m,up)
                left=crossed if up else ~crossed
                hi=np.where(left,m,hi)
                lo=np.where(left,lo,m)
            return score(hi if up else lo)
        return end(False),end(True)


root=Path(__file__).resolve().parents[1]/'data'
ms=np.load(root/'measurements.npz',allow_pickle=False)
test=np.load(root/'diagnostics.npz',allow_pickle=False)
x=ms['loss']
s=x.reshape(-1,sampling['samples'])
ok=~ms['failed'].any(-1).ravel()
none=ms['failed'].all(-1).ravel()
y=np.log(np.exp(LAMBDA*s).mean(1))/LAMBDA
z=unit(s)
T=choose(z)
assert T.sum()==9912 and ms['fixed'].sum()==1912 and not T[ms['fixed'].ravel()].any()
lows=[]; highs=[]; hits=[]
for i in range(0,len(z),256):
    p=Paths(z[i:i+256])
    l,h=p.bounds()
    lows.extend(l);highs.extend(h)
    hits.append(np.stack([p.candidates(n) for n in diag['checkpoints']],axis=1))
L=np.array(lows);U=np.array(highs)
drift=max(abs(L-test['low'].ravel()).max(),abs(U-test['high'].ravel()).max())
assert drift<1e-10 and (L<=U).all()
met=(np.maximum(y-L,U-y)<=EPS)
# Since all final intersections are nonempty, every earlier one is nonempty too.
hits=np.vstack(hits)
assert np.array_equal(met,hits[:,-1]) and hits.any(1).sum()==4777
assert not hits.reshape(571,28,-1).all(1).any()
assert (met.sum(),met[ok].sum(),ok.sum(),none.sum())==(4767,1978,13086,2677)
assert met[none].all() and (y[none]==1).all()
assert (y==0).sum()==1102 and (U[y==0].round(4)==.5714).all()
assert round(y[met&ok].min(),4)==.8320
def means(lam):
    scores=np.log(np.exp(lam*x).mean(-1))/lam if lam else x.mean(-1)
    return scores.mean(0)
base=means(LAMBDA); r=np.triu_indices(28,1)
def order(a):
    assert len(np.unique(a))==28
    return np.subtract.outer(a.ravel(),a.ravel())[r]>0
for lam,num in [(4,0),(0,1)]:
    q=means(lam)
    assert (order(q)!=order(base)).sum()==num
    assert np.array_equal(q.argmin(1),base.argmin(1))
    print('lambda (0 = arithmetic)',lam,'inversions',num,'lowest indices',q.argmin(1))
i=list(ms['task']).index('C')
print('C, GLM Direct',x[i,0,0,0],y.reshape(571,4,7)[i,0,0])
print('branch T90',T.sum(),'ever',hits.any(1).sum(),'at 128',met.sum(),'complete',met[ok].sum(),'lowest qualifying score among complete',y[met&ok].min(),'upper for all-zero',U[y==0].min(),'bound difference',drift)
