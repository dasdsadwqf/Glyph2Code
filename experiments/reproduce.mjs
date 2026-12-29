// Offline reproduction of the historical results pack and the English rerun.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {bootstrap, interval} from './analysis/bootstrap.mjs'
import {cells, cellMeans, count, experiments, inversions, loadArchive, loadDiagnostics, mean, models,
  options, readJson, row, samples, score, sensitivity, strategies, sum, writeFiles} from './analysis/archive.mjs'

const width=strategies.length
const matrix=flat=>models.map((_,i)=>Array.from(flat.slice(i*width,(i+1)*width)))
const comma=n=>n.toLocaleString('en-US')
const signed=n=>(n>=0?'+':'')+n.toFixed(4)
const limits=([,lo,hi])=>'$['+signed(lo)+', '+signed(hi)+']$'
const pretty=q=>'$'+signed(q[0])+'$ ('+limits(q)+')'
const macro=(name,rows)=>'\\newcommand{\\'+name+'}{%\n'+rows.join('\n')+'\n}\n'
const csv=rows=>rows.map(r=>r.join(',')).join('\r\n')+'\r\n'

function verify(expected,actual,path='results') {
  if(typeof expected==='number') {
    assert.ok(typeof actual==='number' && Math.abs(expected-actual)<=1e-12,'Mismatch at '+path)
  } else if(expected && typeof expected==='object') {
    assert.equal(Array.isArray(expected),Array.isArray(actual),path)
    assert.deepEqual(Object.keys(expected).sort(),Object.keys(actual).sort(),path)
    for(const [key,value] of Object.entries(expected)) verify(value,actual[key],path+'.'+key)
  } else assert.equal(expected,actual,path)
}

function historicalDiagnostics(d,data,means) {
  const {old,scores,ok,task,loss,seen}=d
  const q=loadDiagnostics(data)
  const tight=scores.map((v,i)=>Number(!q.empty[i] && Math.max(v-q.low[i],q.high[i]-v)<=.01))
  assert.deepEqual([sum(tight),count(tight,(x,i)=>x && ok[i])],[4767,1978])
  assert.deepEqual([count(seen),count(seen,x=>x===128)],[97,31])
  const changed=scores.map((v,i)=>Number(Math.abs(v-old[i])>.1))
  assert.equal(count(changed,(v,i)=>v && ok[i] && q.old_n[i]===q.old_success[i]),1255)
  assert.equal(sum(changed),1314)
  const order=v=>Array.from(v.keys()).sort((i,j)=>v[i]-v[j])
  const ranks=order(means)
  assert.deepEqual(order(cellMeans(old)).filter((x,i)=>x!==ranks[i]),[10,7])
  assert.equal(count(ok,(x,i)=>x && Number.isNaN(d.public[i])),3)
  const v=row(loss,task.indexOf('finger-voronoi')*cells+5)
  assert.deepEqual([count(v,x=>x===1),count(v,x=>x===0),score(v).toFixed(4)],[29,99,'0.8146'])
}

function stability({scores,loss,historical},means) {
  const split=scores.map((_,i)=>{
    const v=row(loss,i)
    return Math.abs(score(v.subarray(0,samples/2))-score(v.subarray(samples/2)))
  })
  const blocks=[],changes=[]
  for(let start=0;start<samples;start+=samples/4) {
    const part=scores.map((_,i)=>score(row(loss,i).subarray(start,start+samples/4)))
    const block=cellMeans(part)
    const difference=historical?cellMeans(part.map((x,i)=>x-scores[i])):block.map((x,i)=>x-means[i])
    blocks.push(Math.max(...difference.map(Math.abs)))
    changes.push(inversions(means,block))
  }
  return {split_above_01:count(split,x=>x>.01),split_above_10:count(split,x=>x>.10),
    block_max_delta:Math.max(...blocks),block_inversions:changes,blocks}
}

export function reproduce(data) {
  return report(loadArchive(data),data)
}

export function report(d,data) {
  const {task,ok,none,scores,units,old}=d
  const means=cellMeans(scores)
  const match=ok.map((v,i)=>Number(v && d.public[i]===0))
  const drift=match.map((v,i)=>Number(v && scores[i]>0))
  const over=match.map((v,i)=>Number(v && scores[i]>.1))
  const perCell=v=>Array.from({length:cells},(_,j)=>count(v,(x,i)=>x && i%cells===j))
  const complete=perCell(ok),failed=perCell(none)
  const reps=bootstrap(d.groups)
  const ci=(v,mask)=>{
    const {estimate,draws}=reps(v,mask)
    return interval(estimate,draws)
  }
  const delta=(a,b)=>task.map((_,t)=>scores[t*cells+a]-scores[t*cells+b])
  const pooled=j=>ci(task.map((_,t)=>mean(models.map((_,i)=>{
    const k=t*cells+i*width
    return scores[k+j]-scores[k]
  }))))

  const bars=[],transfers=[],revisions=[],rows=[]
  const figure=[['model','strategy','mean_error','complete','partial','no_image']]
  const table3=[['model','revision','joint_N','mean_delta','lo','hi','joint_delta','joint_lo','joint_hi']]
  const table4=[['strategy','complete','error','exact_public','any_difference','above_0.1']]
  for(const [i,model] of models.entries()) {
    for(const [j,arm] of strategies.entries()) {
      const k=i*width+j, v=means[k], n=complete[k]
      bars.push('\\valuebar{'+[i,j,0,v.toFixed(10),n,v.toFixed(4)].join('}{')+'}')
      figure.push([model,arm,v,n,task.length-n-failed[k],failed[k]])
    }
    for(const [j,b] of [[4,0],[5,1]]) {
      const z=delta(i*width+j,i*width+b)
      const joint=task.map((_,t)=>ok[t*cells+i*width+j] && ok[t*cells+i*width+b])
      const all=ci(z), subset=ci(z,joint), n=sum(joint)
      revisions.push([model,strategies[j],n,all,subset])
      table3.push([model,strategies[j],n,...all,...subset])
      rows.push([j===4?model:'',strategies[j],'$'+signed(all[0])+'$',limits(all),n,
        '$'+signed(subset[0])+'$',limits(subset)].join(' & ')+'\\\\')
    }
  }
  for(const [j,arm] of [...strategies,'All'].entries()) {
    const all=j===width
    const [n,...measures]=[ok,match,drift,over].map(arr=>count(arr,(x,i)=>x && (all || i%width===j)))
    const error=all?mean(scores):mean(means.filter((_,i)=>i%width===j))
    table4.push([arm,n,error,...measures])
    if(all) break
    if(j===width-1) transfers.push('\\hline')
    transfers.push([arm,comma(n),error.toFixed(4),...measures].join(' & ')+'\\\\')
  }
  const files={'bars.tex':bars.join('\n')+'\n','intervals.tex':macro('RevisionRows',rows),
    'strategy-total.tex':macro('TransferRows',transfers)}

  // Exclude the factory-only PiCCL strategy from the mapping comparison.
  const few=units.map(x=>x>0 && x<=3), many=units.map(x=>x>3)
  assert.deepEqual([count(few),count(many)],[137,133])
  const vue=(_,i)=>i%width!==width-1
  const tasksOf=v=>task.map((_,t)=>v.subarray(t*cells,(t+1)*cells).filter(vue))
  const avg=tasksOf(scores).map(mean)
  const low=reps(avg,few), high=reps(avg,many)
  const gap=interval(high.estimate-low.estimate,high.draws.map((x,i)=>x-low.draws[i]))
  const {blocks,...checks}=stability(d,means)

  if(!d.historical) {
    const [lambda4,arithmetic]=sensitivity(d)
    const report={
      mean_error:mean(scores),complete:sum(ok),partial:scores.length-sum(ok)-sum(none),failed:sum(none),
      matched:sum(match),drift:sum(drift),above_point_one:sum(over),
      mean_feedback_minus_direct:pooled(4),qwen38_db_minus_feedback:ci(delta(2*width+1,2*width+4)),
      high_minus_low:gap,...checks,diagnostic_mean:mean(old),diagnostic_inversions:inversions(means,cellMeans(old)),
      lambda4_inversions:lambda4.inversions,arithmetic_inversions:arithmetic.inversions
    }
    return {...files,'figure4.csv':csv(figure),'table3.csv':csv(table3),'table4.csv':csv(table4),
      'summary.json':JSON.stringify(report,null,2)}
  }

  assert.deepEqual(checks.block_inversions,[0,0,0,0])
  assert.deepEqual([checks.split_above_01,checks.split_above_10],[2622,112])
  if(existsSync(join(data,'diagnostics.npz'))) historicalDiagnostics(d,data,means)
  const expected=readJson(join(experiments,'results','historical','results.json'))
  const total=v=>sum(v.filter(vue))
  const done=sel=>mean(tasksOf(ok).filter((_,t)=>sel[t]).map(mean))
  const percent=x=>(100*x).toFixed(1)+'\\%'
  // The separate raster-density study has no per-draw records in this pack.
  // Preserve those published annotations, as in the original reproduction.
  const annotations=['nRaster','densityAbs','densityMax','densityBig','densitySvg','densityOther']
  const values={
    ...Object.fromEntries(annotations.map(k=>[k,expected.values[k]])),
    exactN:comma(total(match)),lostN:total(drift),overN:total(over),
    smallN:count(drift,(x,i)=>x && vue(x,i) && scores[i]<.01),
    lostShare:percent(total(drift)/total(match)),
    matchedTasks:count(tasksOf(match),v=>v.some(Boolean)),divergentTasks:count(tasksOf(drift),v=>v.some(Boolean)),
    fewError:low.estimate.toFixed(4),manyError:high.estimate.toFixed(4),
    fewDone:percent(done(few)),manyDone:percent(done(many)),mappingGap:gap[0].toFixed(4),mappingCI:limits(gap),
    gapDirect:pretty(ci(delta(0,width))),gapRepair:pretty(ci(delta(5,width+5))),
    deltaDB:pretty(pooled(1)),deltaPlan:pretty(pooled(3)),deltaFeedback:pretty(pooled(4))
  }
  const results={models,strategies,means:matrix(means),complete:matrix(complete),revisions,values,max_block_abs:blocks}
  verify(expected,results)
  files['values.tex']=Object.entries(values).map(([k,v])=>'\\newcommand{\\'+k+'}{'+v+'}').join('\n')+'\n'
  files['results.json']=JSON.stringify(results,null,2)
  return files
}

if(import.meta.main) {
  const {data,output}=options()
  const files=reproduce(data)
  writeFiles(output,files)
  if(files['summary.json']) console.log(files['summary.json'])
  else console.log('Verified historical comparisons. Raster-density annotations are preserved from the archive.')
  console.log('Wrote',Object.keys(files).join(', '),'in',output)
}
