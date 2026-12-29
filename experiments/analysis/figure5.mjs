// Offline verification of the English paper's diagnostic examples. These are the
// archived pixels supplied to the metric, before any background added for print.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import sharp from 'sharp'
import {loadTask,sha} from '../../evaluation/inputs.mjs'
import {scalar,portable} from '../../evaluation/scoring/portable.mjs'
import {cells,englishDir,lambda,loadArchive,models,strategies,writeFiles} from './archive.mjs'
import {manifest,methodIds,modelIds} from './submissions.mjs'
import {probeRecords,probeLosses} from './replay-results.mjs'

const digest='bd170f523a1b62325a90f4c807a80d11582eb8d18dc62e2e62dac602d2b9187a'
const columns=['ref',...methodIds]
const titles={A:'Flow needle under a change of direction',B:'Dot layout at a higher level'}

function alphaSummary(data){
  let visible=0,opaque=0,mass=0,left=1024,top=1024,right=0,bottom=0
  for(let i=3;i<data.length;i+=4){
    const a=data[i]
    if(!a)continue
    const x=(i>>>2)%1024,y=i>>>12
    visible++
    if(a===255)opaque++
    mass+=a
    left=Math.min(left,x)
    top=Math.min(top,y)
    right=Math.max(right,x+1)
    bottom=Math.max(bottom,y+1)
  }
  return {visible,opaque,mass,boundsXYXY:[left,top,right,bottom]}
}

function checkPanel(p,d,records,diagnostic){
  const {task,model,probe,example,probeInput,diagnosticInputs:inputs,methods}=p
  const published=loadTask(task)
  assert.equal(p.contractSHA256,published.meta.contractSHA256,task)
  assert.deepEqual(example,published.example,task)
  assert.equal(sha(JSON.stringify(inputs)),p.inputsSHA256,task)
  assert.deepEqual(inputs,records,task)
  for(const field of ['platform','browser','kernel'])assert.equal(p[field],diagnostic[field],task)
  assert.equal(inputs.name,task)
  const k=inputs.ids.indexOf(probe),n=inputs.ids.length
  assert.ok(k>=0 && inputs.records.length===n && new Set(inputs.ids).size===n)
  assert.deepEqual(probeInput,inputs.records[k],probe)
  const t=d.task.indexOf(task),m=modelIds.indexOf(model)
  assert.ok(t>=0 && m>=0)
  assert.deepEqual(Object.keys(methods),methodIds)
  const submissions=manifest.tasks[task].submissions[model]
  for(const [j,method] of methodIds.entries()){
    const r=methods[method],column=m*methodIds.length+j,i=t*cells+column
    const {status,decision,sha256}=submissions[method]
    const ok=decision==='ok'
    const key=[task,model,method].join('/')
    assert.deepEqual([r.sha256,r.decision],[sha256,decision],key)
    assert.deepEqual([status,decision,!!d.ok[i],!!d.fixed[i]],
      ok?['generated','ok',true,false]:['format_error','format_error',false,true],key)
    assert.deepEqual([r.success,r.loss.length],[ok?n:0,n],key)
    assert.deepEqual(r.loss,diagnostic.loss[column],key)
    if(!ok)assert.deepEqual(r.loss,Array(n).fill(1),key)
    assert.equal(r.public,Number.isNaN(d.public[i])?null:d.public[i],key)
    // The diagnostic score uses every probe, excluding the public example.
    assert.equal(portable.aggregate(r.loss,lambda),r.score,key)
    assert.equal(r.score,d.old[i],key)
  }
  return k
}

export async function checkFigure5({directory=join(englishDir,'figure5'),output,archive}={}){
  const bytes=readFileSync(join(directory,'manifest.json'))
  assert.equal(sha(bytes),digest,'Figure 5 manifest digest')
  const {panels}=JSON.parse(bytes)
  const d=archive??loadArchive(englishDir)
  assert.equal(d.historical,false)
  const inputs=probeRecords(),losses=probeLosses()
  const summary={cases:0,verifiedPNGs:0,exactLossComparisons:0,formatErrorCells:0,sourceDigests:0,panels:{}}
  const pngs=new Map()
  for(const [label,p] of Object.entries(panels)){
    const k=checkPanel(p,d,inputs[p.task],losses[p.task])
    const {task,model,probe,example,probeInput,methods}=p
    summary.panels[label]={task,model,probe,example,probeInput}
    summary.cases++
    summary.sourceDigests+=Object.values(methods).filter(r=>r.sha256).length
    assert.deepEqual([p.width,p.height,p.cells.length],[1024,1024,16])
    for(const row of ['public','probe']){
      let reference
      for(const method of columns){
        const c=p.cells.find(x=>x.row===row && x.method===method)
        const file=label+'-'+row+'-'+method+'.png'
        assert.ok(c,file)
        const r=methods[method]
        assert.equal(c.id,row==='public'?'public':probe,file)
        assert.equal(c.decision,r?r.decision:'reference',file)
        assert.equal(c.loss,r?(row==='public'?r.public:r.loss[k]):null,file)
        if(c.decision==='format_error'){
          assert.deepEqual([label,method,c.file,c.rgbaSHA256],['B','nocode',null,null])
          summary.formatErrorCells++
          continue
        }
        assert.equal(c.file,file)
        const png=readFileSync(join(directory,file))
        assert.equal(sha(png),c.pngSHA256,file)
        const {data,info}=await sharp(png).raw().toBuffer({resolveWithObject:true})
        assert.deepEqual([info.width,info.height,info.channels],[p.width,p.height,4],file)
        assert.equal(sha(data),c.rgbaSHA256,file)
        assert.deepEqual(alphaSummary(data),c.alpha,file)
        pngs.set(file,png)
        if(method==='ref')reference=data
        else {
          assert.equal(scalar(reference,data),c.loss,file)
          summary.exactLossComparisons++
        }
      }
    }
  }
  summary.verifiedPNGs=pngs.size
  assert.deepEqual([summary.cases,pngs.size,summary.exactLossComparisons,summary.formatErrorCells,summary.sourceDigests],
    [2,30,26,2,13])
  if(output)writeFiles(output,{'figure5.svg':figureSVG(panels,pngs)})
  return summary
}

// The print layout is independent of the checks. No submission is executed.
function figureSVG(panels,pngs){
  const lines=[
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 253" width="1536" height="759" role="img" aria-labelledby="title description">',
    '<title id="title">Figure 5. Two diagnostic cases</title>',
    '<desc id="description">Public examples and probes with record losses. Slashes indicate a format failure. The dark background in panel A is for display only.</desc>',
    '<rect width="512" height="253" fill="white"/>',
    '<g transform="translate(1 1)" font-family="Arial, sans-serif" text-anchor="middle" font-weight="bold" font-size="7.65" fill="#1A2835">',
    '<path fill="#EFF2F4" d="M44 18h56v14H44z M450 18h60v14h-60z"/>',
    '<path fill="#F0EBF8" d="M101 18h347v14H101z"/>',
    '<path stroke="#BCC7CF" stroke-width=".4" d="M0 134h510 M100 36v96 M449 36v96 M100 153v96 M449 153v96"/>'
  ]
  const x=j=>71.6+58.2*j
  for(const [j,name] of ['Reference',...strategies].entries())
    lines.push(`<text x="${x(j)}" y="27.7">${name}</text>`)
  for(const [label,p] of Object.entries(panels)){
    const y=label==='A'?0:137, offset=label==='A'?0:117
    lines.push(`<g transform="translate(0 ${y})"><rect width="14" height="14"/>`,
      `<text x="7" y="10" fill="white" font-size="8.7">${label}</text>`,
      `<text x="19" y="10" text-anchor="start" font-size="9.5">${titles[label]}</text>`,
      `<text x="509" y="10" text-anchor="end" font-size="8.4">${models[modelIds.indexOf(p.model)]}</text></g>`,
      `<text x="0" y="${56+offset}" text-anchor="start" fill="#145C97">Public</text>`,
      `<text x="0" y="${102+offset}" text-anchor="start" fill="#755000">Probe</text>`)
    for(const {row,method,file,loss} of p.cells){
      const cx=x(columns.indexOf(method)),cy=53+offset+(row==='probe'?47:0)
      lines.push(`<g transform="translate(${cx} ${cy})"><title>${label} ${row} ${method}</title>`)
      if(file){
        if(label==='A')lines.push('<rect x="-17.5" y="-17.5" width="35" height="35"/>')
        lines.push(`<image x="-17.5" y="-17.5" width="35" height="35" xlink:href="data:image/png;base64,${pngs.get(file).toString('base64')}"/>`)
      }else lines.push('<path d="M-4 4L4 -4" stroke="#BCC7CF" stroke-width=".65"/>')
      if(method!=='ref' && (file || row==='public')){
        const value=file?(Number.isInteger(loss)?loss:loss.toFixed(3)):'Format'
        lines.push(`<text y="25.8" font-weight="normal" font-size="7.4" fill="#475967">${value}</text>`)
      }
      lines.push('</g>')
    }
  }
  return [...lines,'</g></svg>',''].join('\n')
}
