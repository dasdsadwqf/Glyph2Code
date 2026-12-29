import test from 'node:test'
import assert from 'node:assert/strict'
import {portable,scalar} from '../../evaluation/scoring/portable.mjs'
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
test('only explicit 129-probe diagnostics can exceed the 128 draw limit',()=>{
  const values=Array(129).fill(1)
  assert.throws(()=>portable.aggregate(values,8),/Invalid aggregation/)
  assert.throws(()=>portable.aggregate(values,8,130),/Invalid aggregation/)
  assert.throws(()=>portable.aggregate([...values,1],8,129),/Invalid aggregation/)
  assert.equal(portable.aggregate(values,8,129),1)
})
test('retained temporal-cluster inputs reproduce the direct reference reduction',()=>{
  const loss=[
     .42243295420962357, .45500358321949963, .4739218875748613, .36005533042632965,
     .4582008949982789, .4157502933185895, .4318596804192414, .47310681924474063,
     .5259793031275248, .44731847052969537, .5058914838686029, .4385217934725423,
     .44752476464016966, .504182442906238, .46038532797776627, .5226904133541621,
     .4598805100322304, .4432881144897977, .3870734222775833
  ]
  assert.equal(portable.aggregate(loss,8),0.46107983784074663)
})
