// Native marks identified in SeqDynamics Figure 4(a) and Figure 7(a).
;(() => {
  const original = GlyphReference.resolve;
  const { h } = Vue;
  const polygon = (points, attrs) => h('polygon', {
    ...attrs, points: points.map(point => point.join(',')).join(' '),
  });
  const line = ([x1,y1],[x2,y2],attrs) => h('line', { ...attrs, x1,y1,x2,y2 });
  const projected = (center, axis, value) => center.map((origin,i) => origin + axis[i]*value);
  const root = (data, marks, title) => h('svg', {
    viewBox:`0 0 ${data.viewport.join(' ')}`, role:'img', 'aria-label':title,
  }, marks);
  const colors = ['#fac458','#6977a4','#fd7094','#ff6667','#a1ddda','#65bfa9'];

  function radar(data) {
    const {series,center,axes,ticks} = data;
    const vertices = axes.map((axis,i) => projected(center,axis,series[0].values[i]));
    const guide = {'data-seq-guide':'',stroke:'#000','stroke-width':.12561};
    return root(data,[
      h('defs',[h('clipPath',{id:'seq-radar-axes'},[polygon(vertices,{})])]),
      polygon(vertices,{'data-seq-series':0,fill:'#6884b8',stroke:'#000','stroke-width':.25122}),
      h('g',{'clip-path':'url(#seq-radar-axes)'},[
        ...axes.map(axis=>line(center,projected(center,axis,1),guide)),
        ...ticks.map(([a,b])=>line(a,b,{...guide,'data-seq-tick':''})),
      ]),
    ],'SeqDynamics learner radar');
  }

  function comparison(data) {
    const {center,axes,frame,series} = data;
    const inks = ['#caabd8','#ffaf59'];
    const vertices = series.map(s=>axes.map((axis,i)=>projected(center,axis,s.values[i])));
    return root(data,[
      ...vertices.map((points,i)=>polygon(points,{'data-seq-series':i,fill:inks[i],opacity:.29})),
      ...axes.map((axis,i)=>line(center,projected(center,axis,1), {
        'data-seq-guide':'',stroke:colors[i],'stroke-width':3,'stroke-opacity':.45,
      })),
      ...frame.map((point,i)=>line(point,frame[(i+1)%6], {
        'data-seq-frame':'',stroke:colors[i],'stroke-width':11,'stroke-linecap':'round',
      })),
      ...vertices.flatMap((points,i)=>points.map(([cx,cy],j)=>h('circle',{
        'data-seq-dot':`${i}-${j}`, cx,cy,r:2.35,fill:inks[i], opacity:.83,
      }))),
    ],'SeqDynamics two learner comparison');
  }

  const nativeRadar = Vue.defineComponent({name:'SeqDynamicsNativeRadar',props:{data:Object},
    setup: props => () => radar(props.data)});
  const nativeComparison = Vue.defineComponent({name:'SeqDynamicsNativeComparison',props:{data:Object},
    setup: props => () => comparison(props.data)});
  const bindings = {'seq-dynamics-radar':nativeRadar,'seq-dynamics-coop':nativeComparison};
  GlyphReference = {...GlyphReference, resolve(input) {
    const resolved = original(input);
    const component = bindings[input.design];
    return component ? {...resolved, component} : resolved;
  }};
})();
