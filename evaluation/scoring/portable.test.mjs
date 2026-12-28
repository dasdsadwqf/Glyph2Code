import test from 'node:test'
import assert from 'node:assert/strict'
import {portable,scalar} from './portable.mjs'
test('transparent metric, non-vector tails, and a full white/black frame',()=>{
  for(const n of [1,7,17,1024*1024]){
    const white=Buffer.alloc(n*4,255)
    const black=Buffer.alloc(n*4,Buffer.from([0,0,0,255]))
    assert.equal(portable.loss(white,black),1)
    assert.equal(portable.loss(black,black),0)
    const a=Buffer.alloc(n*4),b=Buffer.alloc(n*4)
    for(let i=0;i<n*4;i++){a[i]=(i*113+i%13)%256;b[i]=(i*77+i%37)%256}
    assert.equal(portable.loss(a,b),scalar(a,b))
  }
  assert.equal(portable.aggregate([1,1],8),1)
  assert.throws(()=>portable.aggregate([Infinity],8))
})
test('aggregate in archived binary64 order',()=>{
  assert.equal(portable.aggregate([0.02,0.3,0.04],8),0.1886912852125567)
})
