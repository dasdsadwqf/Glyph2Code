import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mkdtempSync,rmSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {zipSync} from 'fflate'
import {fetchPack,unpack,treeHash,verify} from '../../scripts/setup.mjs'
import {sha} from '../../evaluation/inputs.mjs'

function folder(t){
  const path=mkdtempSync(join(tmpdir(),'glyph-pack-'))
  t.after(()=>rmSync(path,{recursive:true,force:true}))
  return path
}
test('resume truncated downloads and handle ignored Range',async()=>{
  for(const resume of [true,false]){
    const ranges=[]
    const request=async (url,{headers})=>{
      ranges.push(headers.Range)
      if(ranges.length===1)return new Response('abcd',{headers:{'content-length':8}})
      return resume?new Response('efgh',{status:206,headers:{'content-range':'bytes 4-7/8'}}):new Response('abcdefgh')
    }
    const bytes=await fetchPack('mock',request,0)
    assert.equal(bytes.toString(),'abcdefgh')
    assert.deepEqual(ranges,[undefined,'bytes=4-'])
  }
  await assert.rejects(fetchPack('mock',async()=>new Response('bad',{status:206}),0),/range/)
})
test('reject paths outside pinned ZIP root before writing files',t=>{
  const dir=folder(t)
  for(const bad of ['../leak','/absolute','xs/../leak','xs\\..\\leak','other/file','xs/D:/test']){
    const zip=zipSync({[bad]:Buffer.from('x')})
    assert.throws(()=>unpack(zip,dir,{path:'xs'}),/Invalid path/)
  }
  assert.equal(existsSync(join(dir,'leak')),false)
})
test('check tree hash, translate aliases on installation, preserve existing files',t=>{
  const dir=folder(t)
  const bytes=zipSync({'xs/a.json':Buffer.from('["before"]\n')})
  const spec={path:'xs',valueAliases:{a:{before:'after'}},count:1}
  const dest=join(dir,'xs'), file=join(dest,'a.json')
  unpack(bytes,dir,spec)
  assert.equal(readFileSync(file,'utf8'),'["after"]\n')
  spec.tree=sha(sha('["after"]\n')+'  a.json\n')
  assert.equal(treeHash(dest).tree,spec.tree)
  verify(dest,spec)
  writeFileSync(file,'changed')
  assert.throws(()=>verify(dest,spec),/mismatch/)
  assert.throws(()=>unpack(bytes,dir,spec),/EEXIST/)
  assert.equal(readFileSync(file,'utf8'),'changed')
})
