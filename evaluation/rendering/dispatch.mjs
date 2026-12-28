// Queue only complete groups. A running browser page never changes owners.
export class Dispatch {
  constructor(lanes,policy,accept=()=>{}) {
    this.accept=accept
    this.lanes=lanes
    this.policy=policy
    this.queue=[]
    this.busy=new Set()
    this.writing=new Set()
    this.metrics={busyMs:lanes.map(()=>0),groups:lanes.map(()=>0),steals:0,
      compileMs:0,overlapMs:0,waitMs:0,peakPending:0,completionSpreadMs:[]}
  }
  updateClock(){
    const now=performance.now()
    if(this.compiling){
      this.metrics.compileMs+=now-this.last
      if(this.busy.size)this.metrics.overlapMs+=now-this.last
    }
    this.last=now
  }
  send(message,slot){
    return new Promise((resolve,reject)=>{
      this.queue.push({message,slot,resolve,reject,since:performance.now()})
      this.metrics.peakPending=Math.max(this.queue.length,this.metrics.peakPending)
      if(!this.queued){this.queued=true;queueMicrotask(()=>{this.queued=false;this.pump()})}
    })
  }
  pump(){
    // Try each free worker's own groups before distributing its unstarted backlog.
    const free=this.lanes.map((_,i)=>i).filter(i=>!this.busy.has(i))
    const eligible=j=>!this.writing.has(j.slot)
    for(const i of free){
      const j=this.queue.find(j=>eligible(j)&&(!j.slot||this.policy==='queue'||j.slot.owner===i))
      if(j)this.start(i,j)
    }
    if(this.policy!=='steal')return
    for(const i of free)if(!this.busy.has(i)){
      const load=this.lanes.map(()=>0)
      for(const j of this.queue)if(j.slot&&eligible(j))load[j.slot.owner]++
      const owner=load.indexOf(Math.max(...load))
      if(!load[owner])break
      const j=this.queue.find(j=>j.slot?.owner===owner&&eligible(j))
      this.metrics.steals++
      this.start(i,j)
    }
  }
  start(i,job){
    this.updateClock()
    const start=this.last
    this.metrics.waitMs+=start-job.since
    this.queue.splice(this.queue.indexOf(job),1)
    this.busy.add(i)
    const {message,slot}=job
    if(slot){
      if(!slot.images)this.writing.add(slot)
      message.target=slot.images
      this.metrics.groups[i]++
    }
    const done=()=>{
      this.updateClock()
      this.metrics.busyMs[i]+=this.last-start
      this.busy.delete(i)
      if(slot)this.writing.delete(slot)
      this.pump()
    }
    this.lanes[i].send(message).then(reply=>{
      // Validate the browser before publishing immutable reference bytes.
      this.accept(reply)
      if(slot&&reply.target){
        slot.images=reply.target
        slot.owner=i
        delete reply.target
      }
      job.resolve(reply)
    }).catch(job.reject).finally(done)
  }
}
