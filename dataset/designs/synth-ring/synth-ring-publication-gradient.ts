import { annularPath } from '../_shared/smartadp.ts';

type Pair = [number, number];

interface EdgeProfile {
  /** Signed inward inner/outer offsets in the fixed publication renderer's pixels. */
  edgeInsetsPx: Pair;
  /** Standard deviations of the two opacity edges in the fixed renderer's pixels. */
  sigmaPx: Pair;
}

export interface SynthRingPublicationGradientPaint {
  durationBase: EdgeProfile;
  durationFront: EdgeProfile;
  difficulty: EdgeProfile;
  /** Additional compilation softness for the yield arc pair, in frame pixels. */
  yieldBlurSigmaPx?: number;
}

type Arc = { channel: string; inner:number; outer:number; start:number; end:number; color:string; path:string };
type Sector = { field:string; start:number; end:number; color:string };
type Stop = { offset:number; color:string; alpha:number };
type Gradient = { role:string; radius:number; path:string; stops:Stop[] };

function shift(inner: number, outer: number, profile: EdgeProfile) {
  const width = outer - inner;
  const valid = (pair: Pair, positive = false) => Array.isArray(pair) && pair.length === 2 &&
    pair.every(value => Number.isFinite(value) && Math.abs(value) < width &&
      (!positive || value > 0));
  if (!profile || !valid(profile.edgeInsetsPx) || !valid(profile.sigmaPx,true)) {
    throw Error('Printed gradient offsets and softening must fit the band');
  }
  const [innerSoft,outerSoft] = profile.sigmaPx;
  inner += profile.edgeInsetsPx[0];
  outer -= profile.edgeInsetsPx[1];
  const low = inner - 3*innerSoft;
  const high = outer + 3*outerSoft;
  if (![width,inner,outer,low,high].every(Number.isFinite) || !(low > 0 && outer > inner)) {
    throw Error('Printed gradient boundaries must form a nonempty ring');
  }
  return {inner,outer,innerSoft,outerSoft,low,high};
}

function normalCdf(value: number) {
  // Standard normal CDF approximation for the measured publication edge softness.
  const x = Math.abs(value);
  const t = 1/(1+.2316419*x);
  const correction = .39894228*Math.exp(-x*x/2)*t*
    (.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
  return value < 0 ? correction : 1-correction;
}

function rgbComponents(color: string) {
  return [1,3,5].map(index => Number.parseInt(color.slice(index,index+2),16));
}

export function synthRingPublicationGradients(
  paint: SynthRingPublicationGradientPaint | undefined,
  [cx,cy]: Pair, [base,front]: [Arc,Arc], [difficultyInner,difficultyOuter]: Pair, sectors: Sector[]
) {
  if (paint === undefined) return [];
  if (!paint || typeof paint !== 'object') throw Error('Printed gradient requires parameters for three rings');
  const gradients: Gradient[] = [];
  const baseEdge = shift(base.inner,base.outer,paint.durationBase);
  const frontEdge = shift(base.inner,base.outer,paint.durationFront);
  if (frontEdge.inner < baseEdge.inner || frontEdge.outer > baseEdge.outer) {
    throw Error('Printed foreground arc must lie inside the cumulative duration band');
  }
  const baseColor = rgbComponents(base.color);
  const frontColor = rgbComponents(front.color);
  const radialSteps = Math.min(512,Math.ceil((baseEdge.high-baseEdge.low)/.20));
  for (const arc of [base,front]) {
    const isFront = arc === front;
    // A small overlap at the radial seam avoids a white antialias gap.
    const start = isFront ? arc.start : front.path ? front.end-.08 : arc.start;
    if (!arc.path) continue;
    if (arc.end <= start || (!isFront && front.end >= arc.end)) {
      gradients.push({role:arc.channel,radius:baseEdge.high,stops:[],path:''});
      continue;
    }
    const stops = Array.from({length:radialSteps+1}, (_,index) => {
      const radial = baseEdge.low+(baseEdge.high-baseEdge.low)*index/radialSteps;
      const opacity = (e: ReturnType<typeof shift>) => normalCdf((radial-e.inner)/e.innerSoft) *
        normalCdf((e.outer-radial)/e.outerSoft);
      const mix = isFront ? opacity(frontEdge) : 0;
      const components = baseColor.map((value,i) => Math.round(value+(frontColor[i]!-value)*mix));
      return {offset:radial/baseEdge.high,color:`rgb(${components.join(',')})`,alpha:opacity(baseEdge)};
    });
    gradients.push({role:arc.channel,radius:baseEdge.high,stops,
      path:annularPath(cx,cy,baseEdge.high,baseEdge.low,start,arc.end)});
  }

  const edge = shift(difficultyInner,difficultyOuter,paint.difficulty);
  const opacitySteps = [0,.00135,.02275,.15865,.5,.84135,.97725,.99865,1];
  const levels = (position: number, sigma: number, direction: number) => opacitySteps.map((alpha,index) => {
    const factor = index===0 ? -3.5 : index===opacitySteps.length-1 ? 3.5 : index-4;
    return {alpha,radial:position+direction*factor*sigma};
  });
  const sorted = [...levels(edge.inner,edge.innerSoft,1), ...levels(edge.outer,edge.outerSoft,-1)]
    .sort((a,b) => a.radial-b.radial);
  for (const sector of sectors) {
    const stops = sorted.map(({alpha,radial}) =>
      ({alpha,offset:Math.min(1,Math.max(0,radial/edge.high)),color:sector.color}));
    gradients.push({role:sector.field,radius:edge.high,stops,
      path:annularPath(cx,cy,edge.high,edge.low,sector.start,sector.end)});
  }
  return gradients;
}
