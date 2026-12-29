import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { generationFiles } from '../../evaluation/protocol.mjs'
import { request, models, methods } from '../../experiments/generation/requests.mjs'
import { generate, plan } from '../../experiments/generation/run.mjs'
import { parseStage } from '../../experiments/generation/responses.mjs'

const model = 'qwen3.8-flash'
const tasks = ['C']
const root = join(import.meta.dirname, '../..')
const read = path => JSON.parse(readFileSync(path))

test('paper axes and historical request dispatch have the same members', () => {
  const paper = read(join(root, 'experiments/configs/english.json'))
  assert.deepEqual(paper.models, ['glm-5.4','kimi-k3.1-pro','qwen3.8-flash','qwen4-35b-a3b'])
  assert.deepEqual(paper.methods, ['direct','db','nocode','plan','critique','repair','piccl'])
  assert.deepEqual(paper.models.toSorted(), models.toSorted())
  assert.deepEqual(paper.methods.toSorted(), methods.toSorted())
  assert.equal(models[0], model)
  assert.deepEqual(methods, ['direct','db','nocode','piccl','plan','critique','repair'])
})

test('flat and nested requests keep the original bytes in all draft modes', () => {
  // Frozen before splitting the adapters. Include JSON property order and CRLF.
  const hash = createHash('sha256')
  for (const task of ['C','algebraic-tensor']) {
    const files = generationFiles(task)
    for (const id of models) {
      const add = (method,draft,note) =>
        hash.update(JSON.stringify(request(files,id,method,draft,note))+'\n')
      for (const method of ['direct','db','nocode','piccl','plan']) add(method)
      add('plan',undefined,'A.\nB.')
      for (const draft of [
        {mode:'both', image:files['example.png']},
        {mode:'code'},
        {mode:'compile', error:'No <$title>.'}
      ]) {
        draft.source = '<template>\r\n<svg/>\r\n</template>'
        add('critique',draft)
        add('critique',draft,'Review.')
        add('repair',draft)
      }
    }
  }
  assert.equal(hash.digest('hex'),'bfbca43df85db1ccd4f74b6351706ffe3787bffcf797ff7edff988f253bd699f')
})

test('planning resolves draft dependencies once and rejects unknown methods', () => {
  const selection = {tasks, models:[model], methods:['critique','repair','direct']}
  assert.deepEqual(plan(selection), {
    tasks:1, models:[model], methods:['direct','db','critique','repair'], configurations:4, maxRequests:5
  })
  assert.throws(() => plan({...selection,methods:['not-registered']}), /Unknown/)
})

test('the example can run offline through the CLI and stays outside the paper matrix', () => {
  const cli = method => spawnSync(process.execPath, [
    '--import','./examples/custom-method/index.mjs','experiments/generate.mjs','--method',method
  ],{cwd:root, encoding:'utf8', env:{}})
  const example = cli('circles')
  assert.equal(example.status,0,example.stderr)
  const summary = JSON.parse(example.stdout)
  assert.equal(summary.dryRun,true)
  assert.deepEqual(summary.methods,['circles'])
  assert.equal(summary.checkedFirstStages,1)
  assert.notEqual(summary.firstStageSHA256,'b916543154806d199dc606cb7e272083cc7c461888581428c952e528123c3b41')
  const all = cli('all')
  assert.equal(all.status,0,all.stderr)
  assert.deepEqual(JSON.parse(all.stdout).methods,methods)
})

test('one registration controls prompts, parsing, shared drafts, output and ledger replay', async t => {
  const {registerMethod} = await import('../../experiments/methods/registry.mjs')
  const method = {
    id:'check-draft', parent:'direct', format:'text',
    prompt({rules,spec,draft,note}) {
      return {system:rules, text:[spec,draft.source,note].join('\n')}
    },
    parseNote: text => text.toUpperCase(),
    parse: text => text === 'good' ? 'fixed\n' : undefined
  }
  registerMethod(method)
  assert.throws(() => registerMethod(method), /duplicate/i)
  assert.throws(() => registerMethod({...method,id:'../bad'}))
  assert.throws(() => registerMethod({...method,id:'direct'}))
  assert.throws(() => registerMethod({...method,id:'invalid',parent:'piccl'}))
  assert.throws(() => registerMethod({...method,id:'invalid',parse:undefined}))
  const out = mkdtempSync(join(tmpdir(),'glyph-custom-'))
  t.after(() => rmSync(out,{recursive:true,force:true}))
  const packets = []
  const options = {out, endpoint:'test', tasks, models:[model], methods:[method.id],
    files:generationFiles, maxCalls:3, budget:1_000_000, rpm:60000, concurrency:1,
    render: async () => ({mode:'code',browser:'test'}),
    send: async q => {
      const content = ['{"component":"draft"}','revise','good'][packets.length]
      packets.push(q)
      return {status:200,body:{model,id:String(packets.length),
        usage:{prompt_tokens:100,completion_tokens:10,total_tokens:110},
        choices:[{finish_reason:'stop',message:{content}}]}}
    }
  }
  assert.equal(plan(options).maxRequests,3)
  for (let i=0; i<2; i++) assert.deepEqual((await generate(options)).status,{generated:2})
  assert.equal(packets.length,3)
  assert.equal(packets[1].response_format,undefined)
  assert.ok(packets[2].messages.at(-1).content.at(-1).text.endsWith('draft\r\n\nREVISE'))
  assert.equal(readFileSync(join(out,model,'jobs','C',method.id,'Submission.vue'),'utf8'),'fixed\r\n')
  assert.equal(parseStage(method.id,{finish:'stop',text:'bad'}).status,'format_error')
  assert.throws(() => request(generationFiles('C'),model,method.id),/draft/)
})
