// One page belongs to one group. Never pass reference records into a submission page.
(() => {
  const host=document.querySelector('#render')
  let capture
  const read=()=> (capture??=window.createCamera())()

  function mount(data,mode) {
    const limit=mode.piccl?6500:7000
    const start=performance.now()
    if(mode.piccl) window.schedulePiccl(data)
    else window.scheduleRender(data,mode.ref)
    return new Promise((resolve,reject)=>{
      const observer=new MutationObserver(check)
      const timer=setTimeout(expired,limit)
      function expired(){
        observer.disconnect()
        clearTimeout(timer)
        if(mode.ref)reject(Error('Reference mount timed out'))
        else resolve({error:'Submission mount timed out',timedOut:true})
      }
      function check(){
        if(performance.now()-start>=limit)return expired()
        if(!['ok','error'].includes(host.dataset.state))return
        observer.disconnect()
        clearTimeout(timer)
        resolve(host.dataset.state==='ok'?null:host.dataset.error||'Render failed')
      }
      observer.observe(host,{attributes:true,attributeFilter:['data-state']})
      check()
    })
  }
  async function frame(input,mode,index){
    const error=await mount(input,mode)
    if(error){
      if(mode.ref)throw Error(error)
      return error.timedOut?{index,...error}:{index,error}
    }
    if(mode.piccl)window.stripPiccl()
    if(mode.ref) {
      window.inspectBacking(mode)
      return {index,raw:await read()}
    }
    const raw=await read()
    const evidence=window.inspectBacking(mode)
    return {index,raw,sign:evidence.sign,edited:evidence.edit?await read():null}
  }

  window.beginGroup=({inputs,mode,start})=>{
    let offset=0
    window.pullFrames=async()=>{
      const chunk=[]
      let chars=0
      while(offset<inputs.length && chunk.length<4 && chars<1048576){
        // Playwright preserves shared references in a group, including fixed options.
        const row=await frame(structuredClone(inputs[offset]),mode,start+offset)
        offset++
        chunk.push(row)
        if(row.timedOut)break
        chars+=(row.raw?.length||0)+(row.edited?.length||0)
      }
      return chunk
    }
    return window.pullFrames()
  }
})()
