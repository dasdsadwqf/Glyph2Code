import test from 'node:test'
import assert from 'node:assert/strict'
import {copyFileSync,cpSync,existsSync,mkdtempDisposableSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import {englishDir,experiments,loadArchive,cells} from '../../experiments/analysis/archive.mjs'

test('cases reconstructs both English panels from archived RGBA and keeps the two missing images',()=>{
  using dir=mkdtempDisposableSync(join(tmpdir(),'glyph-cases-'))
  const run=spawnSync(process.execPath,[join(experiments,'analysis/check_cases.mjs'),'--output',dir.path],{encoding:'utf8'})
  assert.equal(run.status,0,run.stderr)
  const {cases,verifiedPNGs,exactLossComparisons,formatErrorCells,sourceDigests,panels}=JSON.parse(run.stdout)
  assert.deepEqual([cases,verifiedPNGs,exactLossComparisons,formatErrorCells,sourceDigests],[2,30,26,2,13])
  assert.deepEqual([panels.A.example,panels.A.probeInput],[{bearing:0},{bearing:-90}])
  assert.deepEqual([panels.B.example,panels.B.probeInput],[{level:4},{level:6}])
  const svg=readFileSync(join(dir.path,'figure5.svg'),'utf8')
  assert.equal(svg.match(/data:image\/png;base64,/g).length,30)
  assert.equal(svg.match(/>Format</g).length,1)
  assert.equal(svg.match(/>0\.413</g).length,2)
  assert.match(svg,/>0\.992</)
  assert.match(svg,/>0\.870</)
  assert.match(svg,/>0\.799</)
  assert.equal(svg.match(/>1</g).length,2)
})

test('a substituted reference or altered manifest stops reconstruction before output',async()=>{
  const {checkFigure5}=await import('../../experiments/analysis/figure5.mjs')
  using dir=mkdtempDisposableSync(join(tmpdir(),'glyph-cases-'))
  const directory=join(dir.path,'frames'),output=join(dir.path,'output')
  cpSync(join(englishDir,'figure5'),directory,{recursive:true})
  copyFileSync(join(directory,'A-probe-ref.png'),join(directory,'A-public-ref.png'))
  await assert.rejects(checkFigure5({directory,output}),/A-public-ref\.png/)
  writeFileSync(join(directory,'manifest.json'),'{}')
  await assert.rejects(checkFigure5({directory,output}),/manifest/i)
  assert.equal(existsSync(join(output,'figure5.svg')),false)
})

test('the public score, probe aggregate and completion status must agree with the experiment',async()=>{
  const {checkFigure5}=await import('../../experiments/analysis/figure5.mjs')
  const archive=loadArchive(englishDir)
  const i=archive.task.indexOf('flow-study-hedgehog')*cells
  for(const field of ['public','old','ok']){
    const values=archive[field].slice()
    values[i]=1-values[i]
    await assert.rejects(checkFigure5({archive:{...archive,[field]:values}}),/flow-study-hedgehog\/glm-5\.4\/direct/)
  }
})
