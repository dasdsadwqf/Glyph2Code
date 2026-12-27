;(() => {
  const baseReference = GlyphReference.resolve;
  const palette = ['#db453d', '#f6986a', '#fae195', '#dbe697', '#9ccf70', '#2da464'];
  const colors = palette.map(color => [1, 3, 5].map(i => Number.parseInt(color.slice(i, i + 2), 16)));

  function cdf(value) {
    const z = Math.abs(value) / Math.SQRT2;
    const t = 1 / (1 + .3275911 * z);
    const erf = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t
      - .284496736) * t + .254829592) * t) * Math.exp(-z * z);
    return (1 + Math.sign(value) * erf) / 2;
  }
  function interval(p, low, high, s) {
    return Math.max(0, cdf((p - low) / s) - cdf((p - high) / s));
  }

  function geometry(record) {
    const x = 6, y = 5, w = record.duration, h = record.clicks;
    const right = x + w, bottom = y + h;
    const anomaly = bottom - h * record.anomaly;
    const releaseAxis = right + 2.5, onsetAxis = bottom + 2.409;
    const onset = x + w * record.onset, release = y + h * record.release;
    const total = record.grades.reduce((sum, value) => sum + value, 0);
    let at = x;
    const grades = record.grades.map((value, i) => {
      const width = w * value / total, band = [at, width, palette[i]];
      at += width;
      return band;
    });
    return {view:'0 0 37 35', body:[x,y,w,h], anomaly:[anomaly,anomaly],
      onset:[onset-1.75,onsetAxis-1.2,3.5,2.4], release:[releaseAxis-1.2,release-1.75,2.4,3.5],
      onsetAxis:[x,right,onsetAxis,onsetAxis], releaseAxis:[releaseAxis,releaseAxis,y,bottom], grades};
  }

  function layers(g, paint) {
    const [x,y,w,h] = g.body, right = x+w, bottom = y+h;
    const [leftShift,rightShift,topShift,bottomShift,bandSigmaX,bandSigmaY] = paint.grades;
    const correctedEdge = position => x + leftShift + (position - x) * (w + rightShift - leftShift) / w;
    const grades = g.grades.map(([left,width], i) => ({
      x:[correctedEdge(left),correctedEdge(left+width),bandSigmaX],
      y:[y+topShift,bottom+bottomShift,bandSigmaY], rgb:colors[i],
    }));
    const stroke = (key, axis, vertical, first, last) => {
      const [offset,width,sigma,start,end,gray,alpha]=paint[key];
      const cross = [axis+offset-width/2,axis+offset+width/2,sigma];
      const along = [first+start,last+end,.25];
      return {x:vertical?cross:along,y:vertical?along:cross,rgb:[gray,gray,gray],alpha};
    };
    const marker = (key, box) => {
      const [left,top,w,h]=box;
      const [shiftX,shiftY,width,height,sx,sy,alpha]=paint[key];
      const cx=left+w/2+shiftX, cy=top+h/2+shiftY;
      return {x:[cx-width/2,cx+width/2,sx],y:[cy-height/2,cy+height/2,sy],
        rgb:[...paint.blue,255],alpha};
    };
    const strokes = [
      stroke('left',x,true,y,bottom), stroke('right',right,true,y,bottom),
      stroke('top',y,false,x,right), stroke('bottom',bottom,false,x,right),
      stroke('anomaly',g.anomaly[0],false,x,right),
      stroke('onsetAxis',g.onsetAxis[2],false,x,right),
      stroke('releaseAxis',g.releaseAxis[0],true,y,bottom),
      marker('onset',g.onset), marker('release',g.release),
    ];
    return {grades, strokes};
  }

  function draw(canvas, g, paint) {
    const context = canvas.getContext('2d', {alpha:false});
    const pixels = context.createImageData(canvas.width, canvas.height);
    const {grades, strokes} = layers(g, paint);
    for (let j=0; j<canvas.height; j+=1) {
      for (let i=0; i<canvas.width; i+=1) {
        const x = i+.5, y = j+.5;
        const coverage = layer => interval(x,...layer.x) * interval(y,...layer.y);
        let rgb = [255,255,255];
        for (const band of grades) {
          const alpha = coverage(band);
          rgb = rgb.map((value,c) => value + alpha * (band.rgb[c]-255));
        }
        for (const stroke of strokes) {
          const alpha = stroke.alpha * coverage(stroke);
          rgb = rgb.map((value,c) => value + alpha * (stroke.rgb[c]-value));
        }
        pixels.data.set([...rgb.map(Math.round),255],4*(j*canvas.width+i));
      }
    }
    context.putImageData(pixels,0,0);
  }

  const ScoredPeakVizorGlyph = Vue.defineComponent({
    __name:'ScoredPeakVizorGlyph',
    props:['record','nativePaint'],
    setup(props) {
      const target = Vue.ref();
      Vue.onMounted(() => {
        const canvas=target.value;
        const marks=geometry(props.record);
        draw(canvas,marks,props.nativePaint);
        canvas.dataset.geometry=JSON.stringify(marks);
        canvas.dataset.nativeRendered='true';
      });
      return () => Vue.h('canvas',{ref:target,width:37,height:35,role:'img','aria-label':'PeakVizor peak'});
    },
  });

  GlyphReference = {...GlyphReference, resolve(input) {
    if (input.design !== 'peakvizor') return baseReference(input);
    return {component:ScoredPeakVizorGlyph,props:{record:input.record,nativePaint:input.style.nativePaint}};
  }};
})();
