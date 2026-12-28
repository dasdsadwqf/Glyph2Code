export type PrismTopic = 'focused' | 'unlabeled' | 'semantic' | 'language' | 'speech';
export type Prism = {
  frame: [number,number];
  center: [number,number];
  scale: number;
  tier: 'low' | 'medium' | 'high';
  label: string;
  layers: { role:'influx' | 'focused' | 'efflux'; topic:PrismTopic; extent:number }[];
};

export const prismColors: Record<PrismTopic,string> = {
  focused:'#fccf98',unlabeled:'#fc97cc',semantic:'#bcdf87',language:'#ffff9c',speech:'#7fb1d4',
};
const tierRadii = { low:20,medium:32,high:39 };

export function prismGeometry(data: Prism) {
  const [cx,cy] = data.center;
  const size = tierRadii[data.tier]*Math.max(0,data.scale);
  let cap = size;
  return data.layers.map(layer => {
    const radius = Math.min(cap,size*Math.max(0,layer.extent));
    cap = radius;
    const points = Array.from({length:6},(_,i) => {
      const angle = i*Math.PI/3;
      return `${cx+Math.cos(angle)*radius},${cy+Math.sin(angle)*radius}`;
    }).join(' ');
    return { radius,points,fill:prismColors[layer.topic],role:layer.role };
  });
}
