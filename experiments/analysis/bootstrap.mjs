// The paper sampled publication groups with NumPy 2.2.6 default_rng(18536).
// Implement only the single uint32 seed and low-mean binomials needed here.
const groups = 317, replicates = 10000

function seedWords(seed) {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw Error('Expected a uint32 seed')
  let key = 0x43b0d7e5
  function hash(n, multiplier) {
    const input = n ^ key
    key = Math.imul(key,multiplier)
    const v = Math.imul(input,key)
    return v ^ (v>>>16)
  }
  const mix = n=>hash(n,0x931e8875)
  const pool = [seed,0,0,0].map(mix)
  for(let i=0;i<4;i++) for(let j=0;j<4;j++) if(i!==j) {
    const v = Math.imul(0xca01f9dd,pool[j])-Math.imul(0x4973f715,mix(pool[i]))
    pool[j] = v ^ (v>>>16)
  }
  key = 0x8b51f9dd
  const next = i=>BigInt(hash(pool[i%4],0x58f38ded)>>>0)
  return [0,2,4,6].map(i=>next(i)+(next(i+1)<<32n))
}

export function pcg64(seed) {
  const [a,b,c,d] = seedWords(seed)
  const inc = BigInt.asUintN(128,(((c<<64n)+d)<<1n)+1n)
  const step = x=>BigInt.asUintN(128,x*0x2360ed051fc65da44385df649fccf645n+inc)
  let state = step(inc+(a<<64n)+b)
  return () => {
    state = step(state)
    const x = BigInt.asUintN(64,state^(state>>64n)), r = state>>122n
    return BigInt.asUintN(64,(x>>r)|(x<<(64n-r)))
  }
}

// Conditional binomial inversion, with the same upper-tail restart as NumPy.
// The expected count is small in every conditional draw of this experiment.
function binomial(n,p,uniform) {
  if(p>.5) return n-binomial(n,1-p,uniform)
  if(n*p>30) throw Error('Unsupported binomial mean')
  const q=1-p, first=Math.exp(n*Math.log(q))
  const bound=Math.min(n,Math.floor(n*p+10*Math.sqrt(n*p*q+1)))
  for(;;) {
    let u=uniform(),prob=first
    for(let k=0;k<=bound;k++) {
      if(u<=prob) return k
      u-=prob
      prob*=(n-k)*p/((k+1)*q)
    }
  }
}

export function publicationCounts() {
  const next = pcg64(18536), uniform = ()=>Number(next()>>11n)/2**53
  const counts = new Uint8Array(groups*replicates), p=1/groups
  for(let start=0;start<counts.length;start+=groups) {
    let n=groups,remaining=1
    for(let j=0;j<groups && n;j++) {
      const k = j===groups-1 ? n : binomial(n,p/remaining,uniform)
      if(k>255) throw Error('Group multiplicity overflow')
      counts[start+j]=k
      n-=k
      remaining-=p
    }
  }
  return counts
}

export function interval(estimate,draws) {
  draws.sort()
  const quantile=p=>{
    const i=p*(draws.length-1), lo=Math.floor(i)
    return draws[lo]+(draws[lo+1]-draws[lo])*(i-lo)
  }
  return [estimate,quantile(.025),quantile(.975)]
}

export function bootstrap(publication) {
  // Every contrast, including subgroups, uses the same paired draws.
  const weights=publicationCounts()
  return (values,selected)=>{
    const sums=new Float64Array(groups), sizes=new Uint16Array(groups)
    let sum=0, n=0
    for(let i=0;i<publication.length;i++) if(!selected || selected[i]) {
      const g=publication[i]
      sums[g]+=values[i]
      sizes[g]++
      sum+=values[i]
      n++
    }
    const draws=new Float64Array(replicates)
    for(let r=0;r<replicates;r++) {
      let numerator=0, denominator=0
      for(let j=0;j<groups;j++) {
        const w=weights[r*groups+j]
        numerator+=w*sums[j]
        denominator+=w*sizes[j]
      }
      if(!denominator) throw Error('Empty bootstrap replicate')
      draws[r]=numerator/denominator
    }
    return {estimate:sum/n,draws}
  }
}
