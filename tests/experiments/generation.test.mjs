import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, existsSync, unlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { generationFiles } from '../../evaluation/protocol.mjs'
import { request, payloadHash, models, methods, checkEnglish } from '../../experiments/generation/requests.mjs'
import { parseStage, receipt } from '../../experiments/generation/responses.mjs'
import { generate } from '../../experiments/generation/run.mjs'
import { reserve } from '../../experiments/generation/ledger.mjs'
import { configureProvider } from '../../experiments/generation/provider.mjs'
import { whitePreview } from '../../experiments/generation/preview.mjs'
import sharp from 'sharp'

const task='C', model='qwen3.8-flash', vue='<template><svg/></template>'
const fence='```'
const block=fence+'vue\n'+vue+'\n'+fence
const answer=JSON.stringify({component:vue})
const normal=(content=answer,id='reply',m=model)=>({
  status:200, body:{id, model:m, choices:[{finish_reason:'stop',message:{content}}],
    usage:{prompt_tokens:259, completion_tokens:41, total_tokens:300}}
})
const received=(...args)=>receipt(normal(...args),model,10000)
function scratch(t) {
  const dir=mkdtempSync(join(tmpdir(),'glyph-generation-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  return dir
}
const selected={tasks:[task],models:[model],methods:['direct'],maxCalls:9,budget:1000000,
  rpm:60000,concurrency:1,files:generationFiles,endpoint:'test'}
const read=file=>JSON.parse(readFileSync(file))

test('frozen public SmartAdP requests and all four sampling configurations',()=>{
  const files=generationFiles(task)
  const expected={
    direct:'b916543154806d199dc606cb7e272083cc7c461888581428c952e528123c3b41',
    db:'0f1e4ab6ac167398aec709ae6c18a2cae69783b597a71160cbe2fb45aa40434f',
    piccl:'803b38d3bc11e38abe77212281f813bc6f90edabb9c8b3842b6127e7e969c506',
    plan:'885ddbd7f18a4db616c385ff24d0bd5f1b1301ca495dfe729a54487c7a29a24b',
    nocode:'734db7b67280f141e7236c07f581d6f21ccfe3cb273194b8665a4eca5b1a726a'
  }
  for(const [method,digest] of Object.entries(expected))
    assert.equal(payloadHash(request(files,model,method)),digest)
  assert.equal(models.length,4)
  for(const m of models){
    const q=request(files,m,'direct')
    assert.equal(q.max_completion_tokens,m==='glm-5.4'?12288:4096)
    assert.equal(q.enable_thinking,m==='glm-5.4')
    assert.equal(q.seed,3407)
    assert.equal(q.temperature,0)
  }
  assert.throws(()=>request({...files,'hidden.json':Buffer.from('[]')},model,'direct'))
  assert.throws(()=>request(files,model,'critique'))
  assert.throws(()=>request(files,model,'repair',{source:vue,mode:'both'}))
})
test('screens text, escaped characters and numeric HTML entities',()=>{
  for(const text of ['\u4e2d','\\u4e2d','\\u{4e2d}','\\U00020000','&#20013;','&#x4E2D;','\uff0c'])
    assert.throws(()=>checkEnglish(text),/language/)
  checkEnglish('English π ≤ ×')
})
test('public feedback uses the archived integer white-composite rule',async()=>{
  const rgba=Buffer.alloc(256*256*4)
  rgba.set([0,0,0,0, 3,5,240,127, 2,10,20,255])
  const transparent=await sharp(rgba,{raw:{width:256,height:256,channels:4}}).png().toBuffer()
  const png=await whitePreview(transparent)
  const pixels=await sharp(png).raw().toBuffer()
  assert.deepEqual([...pixels.subarray(0,9)],[255,255,255,129,130,248,2,10,20])
})
test('strict extraction preserves the author parsers and excludes wrapper diagnostics',()=>{
  const parse=(method,text,extra)=>parseStage(method,received(text),extra)
  assert.equal(parse('direct','['+answer+']').source,vue+'\n')
  assert.equal(parse('direct','{"component":"x","other":1}').status,'format_error')
  assert.equal(parse('direct',JSON.stringify({component:'π'.repeat(24001)})).status,'format_error')
  assert.equal(parse('db',block+'\n'+fence+'javascript\nbad').source,vue)
  assert.equal(parse('repair','[CODE]'+block+'[/CODE]',{mode:'code'}).source,vue+'\n')
  assert.equal(parse('repair','[CODE]'+vue+'[/CODE]',{mode:'both'}).status,'format_error')
  assert.equal(parse('repair',block,{mode:'compile'}).source,vue+'\n')
  assert.equal(parse('nocode',block).status,'format_error')
  assert.equal(parse('nocode','/front-end/src/views/GlyphView.vue\n'+block).source,vue+'\n')
  assert.equal(parse('piccl','{"factory":"function build(){return []}"}').status,'generated')
  assert.equal(parse('piccl','{"factory":"()=>[]"}').status,'format_error')
  assert.equal(parse('plan','[{"plan":"OK"}]',{intermediate:true}).note,'OK')
  assert.equal(parse('plan',answer,{intermediate:true}).status,'intermediate_format')
  assert.equal(parseStage('direct',{...received(),finish:'length'}).status,'format_error')
  assert.equal(parseStage('direct',{...received(),visible:4097}).status,'visible_budget')
  assert.equal(parseStage('direct',received([{text:answer}])).source,vue+'\n')
})
test('provider identity, GLM token accounting and explicit provider abort',()=>{
  const glm='glm-5.4'
  let r=normal(answer,'reply',glm)
  assert.throws(()=>receipt(r,model,50000),/model/)
  r.body.usage={prompt_tokens:100,completion_tokens:5999,total_tokens:6100}
  assert.throws(()=>receipt(r,glm,50000))
  r.body.usage.total_tokens=6099
  assert.throws(()=>receipt(r,glm,50000))
  r.body.usage.completion_tokens_details={reasoning_tokens:2000}
  assert.equal(receipt(r,glm,50000).visible,3999)
  const abort={status:400,body:{id:'abort',error:{code:'invalid_parameter_error',
    message:'Model output became abnormal while generating a JSON response for response_format'}}}
  const a=receipt(abort,model,50000)
  assert.equal(a.cost,50000)
  assert.equal(a.model,undefined)
  assert.equal(a.usage,undefined)
  assert.equal(parseStage('direct',a).status,'format_error')
  assert.throws(()=>receipt({...abort,status:429},model,50000))
  assert.throws(()=>receipt(normal(),model,1))
})
test('seven methods share exactly two drafts, with no network on resume',async t=>{
  const out=scratch(t)
  const sent=[],renders=[]
  const options={...selected,out,methods,
    send:async q=>{
      sent.push(q)
      const s=q.messages[0].content, u=q.messages.at(-1).content
      if(s.includes('at this stage')) {
        if(s.includes('critique'))assert.equal(u.length,3)
        return normal('{"plan":"P","critique":"R"}',String(sent.length))
      }
      if(s.includes('UI repair'))assert.equal(u.length,3)
      return normal(s.startsWith('You are an expert Vue 3')?block:answer,String(sent.length))
    },
    render:async({source,example})=>{
      assert.deepEqual(example,JSON.parse(generationFiles(task)['contract.json']).example)
      renders.push(source)
      return {mode:'both',image:generationFiles(task)['example.png'],browser:'test'}
    },
    ocr:async()=>'speed'}
  const first=await generate(options)
  assert.equal(first.calls,9)
  assert.equal(first.spent,2700)
  assert.deepEqual(renders,[vue+'\r\n',vue])
  const second=await generate(options)
  assert.equal(second.spent,2700)
  assert.equal(sent.length,9)
  assert.equal(renders.length,2)
  const job=(method)=>read(join(out,model,'jobs',task,method,'generation.json'))
  assert.equal(job('critique').stages.length,2)
  assert.equal(job('critique').draft,job('direct').source)
  assert.equal(job('repair').draft,job('db').source)
  assert.equal(job('nocode').status,'format_error')
  assert.equal(job('plan').status,'generated')
  writeFileSync(join(out,model,'jobs',task,'direct','Submission.vue'),'changed')
  await assert.rejects(generate(options))
  assert.equal(sent.length,9)
})
test('a missing draft is terminal and the failed attempt is counted once',async t=>{
  const out=scratch(t)
  let calls=0
  const options={...selected,out,methods:['critique'],send:async()=>normal('not JSON',String(++calls))}
  await generate(options)
  await generate(options)
  assert.equal(calls,1)
  assert.equal(read(join(out,model,'jobs',task,'critique','generation.json')).status,'no_draft')
})
test('uncertain transport blocks resume, and reservation guards precede dispatch',async t=>{
  const out=scratch(t)
  let calls=0
  const options={...selected,out,send:async()=>{calls++;throw Error('private detail')}}
  await assert.rejects(generate({...options,budget:100}),/budget/)
  assert.equal(calls,0)
  await assert.rejects(generate(options),/unresolved/)
  await assert.rejects(generate(options),/unresolved/)
  assert.equal(calls,1)
})
test('empty OCR requires an approved image hash before a dependent call',async t=>{
  const out=scratch(t)
  let sends=0
  const options={...selected,out,methods:['repair'],send:async()=>normal(block,String(++sends)),
    render:async()=>({mode:'both',image:generationFiles(task)['example.png'],browser:'test'}),ocr:async()=>''}
  const r=await generate(options)
  assert.equal(r.pending.length,1)
  assert.equal(sends,1)
  writeFileSync(join(out,'approved-images.json'),JSON.stringify([r.pending[0].sha]))
  assert.equal((await generate(options)).pending.length,0)
  assert.equal(sends,2)
})
test('default CLI is an offline dry run, validates selections and rejects incomplete payment options',t=>{
  const out=scratch(t)
  const cli=(...args)=>spawnSync(process.execPath,[join(import.meta.dirname,'../../experiments/generate.mjs'),'--out',join(out,'run'),...args],{encoding:'utf8',env:{}})
  const dry=cli('--method','all','--model','all')
  assert.equal(dry.status,0,dry.stderr)
  assert.equal(JSON.parse(dry.stdout).maxRequests,36)
  assert.equal(existsSync(join(out,'run')),false)
  assert.notEqual(cli('--task','../C').status,0)
  assert.notEqual(cli('--paid').status,0)
  assert.equal(existsSync(join(out,'run')),false)
})

test('cumulative caps, launch spacing, concurrency and conservative in-flight cost',async t=>{
  const batch=models.slice(0,3)
  const size=Math.max(...batch.map(m=>reserve(request(generationFiles(task),m,'direct'))))
  for(const [budget,peak] of [[size+600,1],[size*2+600,2]]){
    const out=scratch(t), starts=[]
    let active=0,seen=0
    const opts={...selected,models:batch,out,budget,concurrency:2,rpm:3000,send:async q=>{
      starts.push(performance.now())
      seen=Math.max(seen,++active)
      await new Promise(resolve=>setTimeout(resolve,80))
      active--
      return normal(answer,q.model,q.model)
    }}
    const r=await generate(opts)
    assert.equal(seen,peak)
    assert.equal(r.calls,3)
    assert.equal(r.spent,900)
    assert.ok(starts.every((x,i)=>i===0||x-starts[i-1]>15))
    await assert.rejects(generate({...opts,models,maxCalls:3}),/cap/)
    assert.equal(starts.length,3)
  }
})
test('resume after a partial plan reuses the paid note, and HOLD blocks new requests',async t=>{
  const out=scratch(t)
  let calls=0
  const opts={...selected,out,methods:['plan'],send:async q=>{
    calls++
    if(calls===1)return normal('{"plan":"Use circles."}','first')
    assert.ok(q.messages.at(-1).content.at(-1).text.endsWith('Use circles.'))
    return normal(answer,'second')
  }}
  await assert.rejects(generate({...opts,maxCalls:1}),/cap/)
  writeFileSync(join(out,'HOLD'),'')
  await assert.rejects(generate(opts),/held/)
  assert.equal(calls,1)
  unlinkSync(join(out,'HOLD'))
  const r=await generate(opts)
  assert.equal(calls,2)
  assert.equal(r.calls,2)
  assert.equal(r.spent,600)
})
test('reject a rolled-back ledger even when resuming on a different selection',async t=>{
  const out=scratch(t)
  let calls=0
  const opts={...selected,out,send:async()=>normal(answer,String(++calls))}
  await generate({...opts,maxCalls:1})
  const path=join(out,'ledger.jsonl')
  const direct=readFileSync(path)
  writeFileSync(path,'')
  await assert.rejects(generate({...opts,maxCalls:1,methods:['db']}),/Response without a claim/)
  assert.equal(calls,1)
  writeFileSync(path,direct)
  await generate({...opts,methods:['db']})
  writeFileSync(path,direct)
  await assert.rejects(generate({...opts,maxCalls:2,methods:['plan']}),/Response without a claim/)
  assert.equal(calls,2)
})
test('reconcile a durable receipt after interruption without accepting duplicate reply IDs',async t=>{
  const out=scratch(t)
  let calls=0
  const opts={...selected,out,send:async()=>{calls++;return normal()}}
  await generate(opts)
  const path=join(out,'ledger.jsonl')
  writeFileSync(path,readFileSync(path,'utf8').split('\n')[0]+'\n')
  assert.equal((await generate(opts)).spent,300)
  assert.equal(calls,1)
  await assert.rejects(generate({...opts,methods:['db']}),/unresolved/)
  await assert.rejects(generate(opts),/Duplicate/)
  assert.equal(calls,2)
})
test('language hold on one answer continues independent work and never resends it',async t=>{
  const out=scratch(t)
  let calls=0
  const options={...selected,out,methods:['critique','db'],send:async()=>normal(++calls===1?'\u4e2d':block,String(calls))}
  for(let i=0;i<2;i++){
    const r=await generate(options)
    assert.equal(r.pending.length,1)
    assert.deepEqual(r.status,{generated:1})
    assert.equal(r.spent,600)
    assert.equal(calls,2)
  }
})
test('mock provider never follows redirects, drops hidden reasoning and blocks reflected credentials',async t=>{
  const key='offline fixture'.replace(' ','-').repeat(2)
  const base='https://test.maas.aliyuncs.com/compatible-mode/v1'
  for(const host of ['http://example.org','https://user@host.maas.aliyuncs.com/compatible-mode/v1',
    'https://host.maas.aliyuncs.com.evil.example/compatible-mode/v1'])assert.throws(()=>configureProvider(host,key))
  const {send}=configureProvider(base,key)
  let calls=0
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    assert.equal(url,base+'/chat/completions')
    assert.equal(options.redirect,'error')
    const r=normal(++calls===1?answer:key)
    r.body.choices[0].message.reasoning_content='private'
    return Response.json(r.body)
  })
  assert.deepEqual(await send({model}),normal())
  await assert.rejects(send({model}),/echo/)
})
