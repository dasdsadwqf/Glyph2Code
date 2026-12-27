;(function () {
const regionColors = {
  northeast: '#1f77b4',
  midwest: '#ff7f0e',
  southwest: '#2ca02c',
  'west-coast': '#d62728',
}         ;

                          
               
                                    
               
                     
               
                  
               
                            
  

                                                            
                                       

function normalized(value        , min        , max        ) {
  return Math.max(0, Math.min(1, ((Number(value) || 0) - min) / (max - min)));
}

function dropEncoding(row              ) {
  return { angle: 180 * normalized(row.population, 385810, 8537673),
    radius: 5.2 + 5.8 * normalized(row.area, 214, 1345) };
}

function hexagonEncoding(row              ) {
  return { angle: 180 * normalized(row.area, 214, 1345),
    opacity: .3 + .4 * normalized(row.population, 385810, 8537673) };
}

function scoreRotation(value        ) {
  return 180 * normalized(value, 29, 89);
}

function waveAmplitude(value        , floor = 3, span = 14.6) {
  return floor + span * normalized(value, 29, 89);
}

function vertices(tips        , radius        , inset         ) {
  const n = inset === undefined ? tips : 2 * tips;
  return Array.from({ length: n }, (_, i) => {
    const a = i * 2 * Math.PI / n;
    const r = i % 2 && inset !== undefined ? radius * inset : radius;
    return `${r * Math.cos(a)},${r * Math.sin(a)}`;
  }).join(' ');
}

function mobilityWave(start       , end       , amplitude        , cycles        ) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const length = Math.hypot(dx, dy);
  return Array.from({ length: 65 }, (_, i) => {
    const t = i / 64;
    const d = Math.sin(t * 2 * Math.PI * cycles) * amplitude;
    return `${start[0] + dx * t - dy * d / length},${start[1] + dy * t + dx * d / length}`;
  }).join(' ');
}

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
      return Vue.h('svg',{role:'img','aria-label':'Diatoms 城市出行波形 glyph',viewBox: `0 0 ${cfg.frame.join(' ')}`},[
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

})();
