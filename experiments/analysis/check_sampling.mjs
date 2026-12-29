// Recompute the precision diagnostic. All 128 inputs enter the reported score.
import assert from 'node:assert/strict'
import {cells, cellMeans, lambda, loadArchive, loadDiagnostics, mean, options, precisionDiagnostic,
  row, samples, sensitivity, strategies, sum, writeFiles} from './archive.mjs'

assert.deepEqual(precisionDiagnostic,{pilot:32,checkpoints:[48,64,80,96,112,128],
  alpha:.05,tolerance:.01,earlyStopping:false},'Unexpected precision policy')
const {alpha,tolerance:eps,pilot,checkpoints} = precisionDiagnostic
const scale=Math.expm1(lambda), unit=x=>Math.expm1(lambda*x)/scale
const fromUnit=x=>Math.log1p(scale*x)/lambda
const margins=[-Math.expm1(-lambda*eps),Math.expm1(lambda*eps)]
const fractions=[.99,.9,.75,.5,.25,.125,.0625,.03125,.015625,.0078125]

// Predictable bets use only the pilot or the last doubling checkpoint.
// The slope approximation selects the bet; the wealth tests themselves are exact.
function target(prefix) {
  const mu=mean(prefix), variance=mean(prefix.map(x=>(x-mu)**2))
  return margins.map(m=>{
    const d=(mu+1/scale)*m
    return d/(variance+d*d)
  })
}

export function confidencePath(loss) {
  if(!loss.length || !loss.every(x=>x>=0 && x<=1)) throw Error('Invalid loss sequence')
  const z=Float64Array.from(loss,unit)
  const bets=[new Float64Array(z.length),new Float64Array(z.length)]
  for(let k=pilot;k<z.length;k*=2) {
    const rates=target(z.subarray(0,k))
    bets.forEach((a,i)=>a.fill(rates[i],k,2*k))
  }
  const prefix=z.subarray(0,pilot)
  const adaptive=z.length>=pilot && target(prefix)[1]*(1-mean(prefix))>=.99
  const budget=adaptive ? .1 : .5
  const boundary=[-Math.log(alpha*budget),-Math.log(alpha*(1-budget))]
  const mixture=new Float64Array(fractions.length)

  // Does any prefix reject the candidate mean on this side?
  function hit(n,m,up) {
    const den=up?1-m:m, threshold=boundary[Number(up)]
    if(-(n-pilot)*Math.log(den)<threshold) return false
    if(adaptive) {
      const cap=.99/den, rates=bets[Number(up)]
      let logWealth=0
      for(let k=pilot;k<n;k++) {
        logWealth+=Math.log1p(Math.min(rates[k],cap)*(up?m-z[k]:z[k]-m))
        if(logWealth>=threshold) return true
      }
    } else {
      const limit=fractions.length*Math.exp(threshold)
      mixture.fill(0)
      for(let k=pilot;k<n;k++) {
        const ratio=(up?m-z[k]:z[k]-m)/den
        let capital=0
        for(let j=0;j<fractions.length;j++) {
          mixture[j]+=Math.log1p(fractions[j]*ratio)
          capital+=Math.exp(Math.min(100,mixture[j]))
        }
        if(capital>=limit) return true
      }
    }
    return false
  }
  function candidate(n) {
    if(!Number.isInteger(n) || n<1 || n>z.length) throw Error('Bad prefix')
    if(n<=pilot) return false
    const center=fromUnit(mean(z.subarray(0,n)))
    return (center+eps>=1 || hit(n,unit(center+eps),true)) &&
      (center-eps<=0 || hit(n,unit(center-eps),false))
  }
  function end(up) {
    let lo=0, hi=1
    for(let i=0;i<48;i++) {
      const m=(lo+hi)/2
      if(hit(z.length,m,up)===up) hi=m
      else lo=m
    }
    return fromUnit(up?hi:lo)
  }
  return {adaptive,candidate,bounds:()=>z.length<=pilot?[0,1]:[end(false),end(true)]}
}

function verifySensitivity(d) {
  const best=means=>{
    assert.equal(new Set(means).size,cells)
    const indices=[]
    for(let j=0;j<cells;j+=strategies.length) {
      const values=means.subarray(j,j+strategies.length)
      indices.push(values.indexOf(Math.min(...values)))
    }
    return indices
  }
  const base=best(cellMeans(d.scores))
  for(const {lam,inversions,means} of sensitivity(d)) {
    assert.equal(inversions,lam===4?0:1)
    assert.deepEqual(best(means),base)
  }
  return base
}

export function checkSampling(data) {
  return samplingReport(loadArchive(data),data)
}

export function samplingReport(d,data) {
  const {scores,loss,ok,none,fixed}=d
  const reference=d.historical?loadDiagnostics(data):null
  let T90=0,ever=0,final=0,complete=0,common=0,zero=0,zeroUpper=0,minPassing=Infinity
  let drift=reference?0:null
  // All-zero and all-one loss paths occur thousands of times. Their confidence
  // bounds are identical, but their failure flags and task membership can differ.
  const constants=new Map()
  let shared
  for(let i=0;i<scores.length;i++) {
    const v=row(loss,i), y=scores[i]
    const constant=(v[0]===0 || v[0]===1) && v.every(x=>x===v[0])
    let result=constant && constants.get(v[0])
    if(!result) {
      const path=confidencePath(v)
      result={bounds:path.bounds(),hits:checkpoints.map(path.candidate),adaptive:path.adaptive}
      if(constant) constants.set(v[0],result)
    }
    const {bounds:[l,h],hits,adaptive}=result
    assert.ok(l<=h,'Empty confidence intersection at row '+i)
    if(reference) drift=Math.max(drift,Math.abs(l-reference.low[i]),Math.abs(h-reference.high[i]))
    const met=Math.max(y-l,h-y)<=eps
    assert.equal(met,hits.at(-1),'Inconsistent final checkpoint at row '+i)
    if(adaptive) {
      T90++
      assert.ok(!fixed[i])
    }
    if(hits.some(Boolean)) ever++
    if(met) final++
    if(met && ok[i]) {
      complete++
      minPassing=Math.min(minPassing,y)
    }
    if(none[i]) assert.ok(met && y===1)
    if(y===0) {
      zero++
      zeroUpper=Math.max(zeroUpper,h)
      if(reference) assert.equal(h.toFixed(4),'0.5714')
    }
    if(i%cells===0) shared=hits.slice()
    else for(let k=0;k<hits.length;k++) shared[k]&&=hits[k]
    if(i%cells===cells-1 && shared.some(Boolean)) common++
  }
  const details={T90,B:scores.length-T90,fixed:sum(fixed),ever,final,complete_final:complete,
    tasks_with_common_checkpoint:common,min_complete_passing:minPassing,zero,zero_upper:zeroUpper}
  if(reference) {
    assert.ok(drift<1e-10,'Archived interval drift '+drift)
    assert.deepEqual([T90,sum(fixed),ever,final,complete,common,zero],[9912,1912,4777,4767,1978,0,1102])
    assert.equal(minPassing.toFixed(4),'0.8320')
  }
  const i=d.task.indexOf('C')*cells
  return {details,drift,best:d.rendered?null:verifySensitivity(d),example:[loss[i*samples],scores[i]]}
}

if(import.meta.main) {
  const {data,output}=options()
  const {details,drift,best,example}=checkSampling(data)
  writeFiles(output,{'sampling.json':JSON.stringify(details,null,2)})
  if(drift!==null) console.log('Largest archived bound difference',drift)
  console.log('Best strategy indices by model at lambda 8, 4 and 0',best)
  console.log('C, GLM Direct, first draw and score',example)
  console.log(details)
}
