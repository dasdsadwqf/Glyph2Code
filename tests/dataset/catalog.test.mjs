import test from 'node:test'
import assert from 'node:assert/strict'
import {basename,dirname,join} from 'node:path'
import {existsSync,readFileSync,readdirSync,statSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {root,tasks,read,drawChecks,entry,assertEnglish} from '../../evaluation/protocol.mjs'

const designs=read('dataset/designs/index.json')
const instances=read('dataset/glyphs/index.json')
const designPath=join(root,'dataset/designs')

test('612 designs, 427 source entries and 571 task variants are linked both ways',()=>{
  const counts=Object.create(null),owners=new Map(),variants=[]
  for(const i of Object.values(instances))counts[i.designId]=(counts[i.designId]??0)+1
  assert.equal(Object.keys(designs).length,612)
  assert.deepEqual(new Set(Object.keys(counts)),new Set(Object.keys(designs)))
  let catalog=0
  for(const [id,info] of Object.entries(designs)){
    assert.equal(info.file,'dataset/designs/'+id+'/design.json')
    const doc=read(info.file)
    assert.equal(doc.designId,id)
    assert.equal(doc.description.verifiedInstances,counts[id])
    assert.ok(doc.description.semantics,id)
    const keys=Object.keys(info.variants)
    assert.deepEqual(Object.keys(doc.variants).sort(),[...keys].sort())
    if(!keys.length){
      catalog++
      assert.equal(doc.input.design,id)
      assert.equal(instances[info.instance].designId,id)
      if(info.example)assert.ok(existsSync(join(root,info.example)),info.example)
      else assert.ok(['chung-rugby-sorting','matchpad-metaphor'].includes(id),id)
    }
    for(const key of keys)variants.push([id,key])
    for(const item of keys.length?Object.values(info.variants):[info]){
      if(!owners.has(item.source))owners.set(item.source,new Set())
      owners.get(item.source).add(id)
      for(const path of [item.source,...item.related??[]]){
        assert.ok(path.startsWith('dataset/designs/')&&!path.includes('..'),path)
        assert.ok(statSync(join(root,path)).isFile(),path)
      }
    }
  }
  assert.equal(catalog,43)
  let shared=0
  for(const [file,ids] of owners){
    if(ids.size>1)shared++
    const dir=ids.size>1?'_shared':[...ids][0]
    assert.ok(file.startsWith('dataset/designs/'+dir+'/'),file)
  }
  assert.deepEqual([owners.size,shared],[427,91])
  assert.equal(variants.length,571)
  assert.deepEqual(Object.values(tasks).map(s=>[s.designId,s.variant??'default']).sort(),variants.sort())
  assert.deepEqual(Object.keys(tasks).sort(),Object.keys(drawChecks()).sort())
  for(const [task,selector] of Object.entries(tasks)){
    const {designId,variant}=selector
    assert.ok(Object.keys(selector).every(k=>['designId','variant'].includes(k)))
    const item=entry(task)
    assert.equal(instances[item.reference.frozenAnchor].designId,designId)
    assert.ok(item.domain.fields,task)
    assert.match(item.reference.bundle,/^bundles\/[a-f0-9]{64}\.js$/)
    assert.equal(item.example===null,item.reference.localAssets.length>0)
    const page=readFileSync(join(root,dirname(designs[designId].file),variant??'','README.md'),'utf8')
    for(const label of [basename(item.source),'design.json',task])assert.ok(page.includes(label),task+' '+label)
    assert.ok(!page.includes('](public-example/contract.json)'))
    if(item.example)assert.ok(page.includes('](public-example/example.png)'),task)
  }
})

test('source annotations, crops and design boundaries',()=>{
  const report=execFileSync(process.execPath,[join(root,'scripts/glyph-sources.mjs'),'--check'],{encoding:'utf8'})
  assert.match(report,/612 designs, 14780 crops, 14826 annotations/)
  for(const name of Object.keys(designs)){
    const dir=join(root,'dataset/glyphs',name)
    for(const file of readdirSync(dir))assert.ok(file==='sources.json'||file.endsWith('.webp'),file)
  }
})
test('catalog text is English, contracts are embedded in the design record',()=>{
  let count=0
  for(const d of ['designs','glyphs']){
    const dir=d==='designs'?designPath:join(root,'dataset/glyphs')
    for(const file of readdirSync(dir,{recursive:true})){
      if(!/\.(md|json|vue|ts|js|mjs|txt)$/i.test(file))continue
      if(basename(file)==='design.json')count++
      assert.notEqual(basename(file),'contract.json')
      assert.doesNotThrow(()=>assertEnglish(readFileSync(join(dir,file),'utf8')),file)
    }
  }
  assert.equal(count,612)
})
