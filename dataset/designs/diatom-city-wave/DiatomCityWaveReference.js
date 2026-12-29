const dropPath='M1.52 0 C.5 .03 -.19 1 -1.04 1 C-1.64 1 -1.88 .58 -1.88 0 C-1.88 -.58 -1.64 -1 -1.04 -1 C-.19 -1 .5 -.03 1.52 0 Z';

function scaffold(profile) {
  const [x,y]=profile.center;
  const sides=[[],[]];
  for(let i=0;i<=300;i++) {
    const t=i/300, a=profile.start+profile.sweep*t, radius=profile.radius*(1-t);
    const width=(.9+12*t)*Math.min(1,(1.02-t)*8);
    for(const [side,offset] of [-1,1].entries()) {
      const edge=radius+offset*width/2;
      sides[side].push(`${x+edge*Math.cos(a)},${y+edge*Math.sin(a)}`);
    }
  }
  return sides[0].concat(sides[1].reverse()).join(' ');
}

const component={
  name:'DiatomCityWaveReference',
  props:['record','calibration'],
  setup(props) {
    return ()=>{
      const d=props.record, cfg=props.calibration, c=cfg.drop.center;
      const r=cfg.drop.minRadius+(d.area-214)*(cfg.drop.nycRadius-cfg.drop.minRadius)/(1213-214);
      const angle=(d.population-385810)*180/(8537673-385810);
      const waves=Object.entries(cfg.waves).map(([field,shape])=>{
        const amp=shape.amplitude*d[field]/shape.anchorScore;
        return Vue.h('g',{'data-role':field},[
          Vue.h('polyline',{points:mobilityWave(shape.start,shape.end,amp,shape.cycles),stroke:shape.color,fill:'none',
            'stroke-opacity':shape.opacity,'stroke-width':shape.lineWidth,'stroke-linecap':'round'}),
          Vue.h('circle',{cx:shape.start[0],cy:shape.start[1],r:shape.pipRadius,fill:'#fafafa',stroke:shape.color,
            'stroke-opacity':shape.opacity,'stroke-width':shape.pipWidth}),
        ]);
      });
      return Vue.h('svg',{role:'img','aria-label':'Diatoms urban mobility wave glyph',viewBox: `0 0 ${cfg.frame.join(' ')}`},[
        Vue.h('polygon',{points:scaffold(cfg.scaffold),fill:'#f3f3f3','data-role':'scaffold'}),
        ...waves,
        Vue.h('g',{transform:`translate(${c.join(' ')}) rotate(${angle}) scale(${r})`,'data-role':'drop'},[
          Vue.h('path',{d:dropPath,fill:regionColors[d.region],'fill-opacity':'.50',stroke:'#999999','stroke-width':'.10'}),
          Vue.h('circle',{cx:-1.12,cy:0,r:.40,fill:'#f4f4f4',stroke:'#999999','stroke-width':'.064'}),
        ]),
      ]);
    };
  },
};

window.GlyphReference={resolve({design,record,style}){
  if(design!=='diatom-city-wave') throw Error(`Unexpected design ${design}`);
  return {component,props:{...style,record}};
}};
