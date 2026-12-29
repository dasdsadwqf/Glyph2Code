// Check Figure 5, or trace the seven historical examples in the older pack.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {records, protocol} from '../../evaluation/sampling/regenerate.mjs'
import {serialize} from '../../evaluation/sampling/sampler.mjs'
import {Random} from '../../evaluation/sampling/random.mjs'
import {cells, cellMeans, count, lambda, loadArchive, loadDiagnostics, mean, options,
  readJson, row, samples, score, sum} from './archive.mjs'

const models=['glm-5.4','kimi-k3.1-pro','qwen3.8-flash','qwen4-35b-a3b']
const keys=['Direct Vue','DesignBench','nocode','plan','critique','repair','piccl']
const example=name=>readJson(join(import.meta.dirname,'example',name+'.json'))
const frequencies=items=>Object.fromEntries(Object.entries(Object.groupBy(items,k=>k)).map(([k,v])=>[k,v.length]))

function qualitySample() {
  const {highRisk,randomFrame,randomSeed,randomSample,problems}=example('quality-sample')
  assert.deepEqual([highRisk.length,randomFrame.length,new Set([...highRisk,...randomFrame]).size],[65,546,611])
  assert.deepEqual(new Random(randomSeed).sample(randomFrame,60),randomSample)
  const affected=names=>count(names,name=>Object.hasOwn(problems,name))
  assert.deepEqual([affected(randomSample),affected(highRisk)],[18,44])
  const rows=Object.values(problems)
  assert.ok(rows.every(v=>v.decision==='repaired_pass'))
  assert.equal(count(rows,v=>v.retainedKeys.length>0),61)
  assert.equal(sum(rows.map(v=>v.retainedKeys.length)),63)
  return frequencies(rows.filter(v=>v.cohort==='random').map(v=>v.primaryCategory))
}

function formationEvent(r) {
  const ids=r.boundaryPlayerIds??[]
  if(ids.length<3) return 'short'
  if(r.players===null) return 'unknown'
  const positions=new Set(r.players.filter(p=>p.x!==null && p.y!==null).map(p=>p.id))
  return ids.every(id=>positions.has(id))?'full':'missing'
}

function checkExamples(d,diag,domains) {
  const a=example('diagnostic-cases')
  const index=(name,key)=>{
    const i=d.task.indexOf(name), model=models.indexOf(a[name].model), strategy=keys.indexOf(key)
    assert.ok(i>=0 && model>=0 && strategy>=0,'Unknown case '+name+' '+key)
    return i*cells+model*keys.length+strategy
  }
  for(const [name,design] of Object.entries(a)) for(const [key,v] of Object.entries(design.methods)) {
    const i=index(name,key)
    assert.ok(Math.abs(d.old[i]-v.score)<1e-10,name+' '+key)
    assert.deepEqual([diag.old_n[i],diag.old_success[i]],[v.n,v.rendered])
    if(v.values) {
      assert.ok(Math.abs(score(Object.values(v.values))-v.score)<1e-10)
      assert.ok(Math.abs(d.public[i]-v.public)<1e-10)
    }
  }

  const formation='forvizor-formation', v=a[formation].methods.piccl
  const full=Object.entries(a[formation].records).filter(([k,r])=>k!=='public' && formationEvent(r)==='full')
  assert.deepEqual(new Set(v.lockedMissing),new Set(full.map(([k])=>k)))
  assert.deepEqual([v.n,v.rendered,v.lockedMissing.length],[8,4,4])
  assert.deepEqual(frequencies(records(domains[formation]).map(formationEvent)),{short:104,unknown:8,missing:16})
  const fi=index(formation,'piccl')
  assert.ok(Math.abs(d.scores[fi]-.000001533495)<1e-12 && d.ok[fi])

  const finger='finger-voronoi', vi=index(finger,'repair')
  const empty=records(domains[finger]).map(r=>Number(!r.sites.length))
  assert.deepEqual([sum(empty),sum(empty.slice(0,32))],[29,8])
  assert.deepEqual(empty,Array.from(row(d.loss,vi)))
  assert.ok(d.ok[vi] && a[finger].methods.repair.score===0 && Object.values(a[finger].records).every(r=>r.sites.length))
  assert.equal(d.scores[vi].toFixed(4),'0.8146')

  const hedge=a['flow-study-hedgehog']
  assert.deepEqual([hedge.records.public.bearing,hedge.records.vertical.bearing],[0,-90])
  assert.equal(hedge.methods.DesignBench.values.vertical.toFixed(3),'0.992')
  const repair=hedge.methods.repair.values.vertical
  assert.ok(repair>0 && repair<.001)
  const tangram=a['tangram-duration']
  assert.deepEqual(tangram.records['shorter-visit'],{duration:.38,guideShare:.27})
  assert.deepEqual([0,1,3,4].map(j=>tangram.methods[keys[j]].values['shorter-visit'].toFixed(3)),
    ['0.313','0.000','0.000','0.313'])
  assert.equal(a['connectedcharts-rectangle'].methods.nocode.values['hidden-001'].toFixed(4),'0.0283')
  const particle=a['particle-spot'].methods.plan
  assert.equal(particle.values.zero,1)
  assert.equal(particle.score.toFixed(4),'0.8268')
  assert.deepEqual(['speed-0','speed-1'].map(k=>a.C.records[k].speed),[0,.81])
  assert.equal(records(domains.C)[0].speed.toFixed(5),'0.37051')
  const pilot=row(d.loss,index('C','repair')).subarray(0,32)
  assert.equal((mean(pilot.map(x=>Math.expm1(lambda*x)))/Math.expm1(lambda)).toFixed(6),'0.000177')
  return Object.keys(a).length
}

function byMapping(d) {
  const best=v=>v.indexOf(Math.min(...v))
  const positive=d.units.map(u=>u>0)
  assert.equal(count(positive),270)
  return [positive,positive.map(x=>!x)].map((mask,i)=>{
    const means=cellMeans(d.scores,mask)
    const rows=models.map((_,m)=>means.subarray(m*keys.length,(m+1)*keys.length))
    const bestModel=keys.map((_,j)=>best(rows.map(r=>r[j])))
    assert.ok(rows.every(r=>r[4]<r[0]))
    assert.deepEqual(bestModel,i===0?[1,0,0,1,0,0,0]:keys.map(()=>0))
    return {tasks:count(mask),bestModel,bestStrategy:rows.map(best),
      feedbackMinusDirect:rows.map(r=>r[4]-r[0]),repairMinusDB:rows.map(r=>r[5]-r[1])}
  })
}

function checkRepeats(d,domains) {
  const key=(design,record)=>serialize(design,[record],{canonical:true})
  const publicCount=design=>new Set([design.published_record,...design.extraPublic].map(r=>key(design,r))).size
  assert.equal(count(Object.values(domains),design=>publicCount(design)===2),5)
  let repeatTasks=0
  const changes=[]
  for(const [t,name] of d.task.entries()) if(d.distinct[t]<samples) {
    repeatTasks++
    const design=domains[name],rows=records(design)
    const groups=Map.groupBy(rows.keys(),i=>key(design,rows[i]))
    assert.equal(groups.size,d.distinct[t],name+' distinct draws')
    for(const ids of groups.values()) if(ids.length>1) for(let j=0;j<cells;j++) {
      const start=(t*cells+j)*samples
      if([d.loss,d.failed].some(v=>ids.some(i=>v[start+i]!==v[start+ids[0]]))) {
        changes.push([name,models[Math.floor(j/keys.length)],keys[j%keys.length]].join(' / '))
      }
    }
  }
  assert.equal(repeatTasks,119)
  const differences=frequencies(changes)
  assert.deepEqual(differences,{'affective-intuitive / kimi-k3.1-pro / piccl':6})
  return {repeatTasks,differences}
}

export function checkCases(data,output) {
  const d=loadArchive(data)
  if(!d.historical) return import('./figure5.mjs').then(({checkFigure5})=>checkFigure5({archive:d,output}))
  const diag=loadDiagnostics(data)
  const domains=Object.fromEntries(d.task.map(name=>[name,protocol.domain(name)]))
  return {randomIssues:qualitySample(),cases:checkExamples(d,diag,domains),
    mapping:byMapping(d),...checkRepeats(d,domains)}
}

if(import.meta.main) {
  const {data,output}=options()
  console.log(JSON.stringify(await checkCases(data,output),null,2))
}
