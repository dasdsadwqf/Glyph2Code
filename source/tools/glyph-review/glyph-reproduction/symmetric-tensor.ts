export type SymmetricShape = 'linear' | 'exponential' | 'reynolds' | 'dupin' | 'implicit' | 'superellipse';

const positiveColor = '#ffa98b';
const negativeColor = '#537dff';
const steps = 720;
const superellipseScale = 91;

function coordinate(value: number) {
  return Math.round(value*1000)/1000;
}

function point(x: number, y: number) {
  return `${coordinate(x)} ${coordinate(y)}`;
}

function cross(width: number, height: number) {
  return `M-${coordinate(width)} 0H${coordinate(width)}M0 -${coordinate(height)}V${coordinate(height)}`;
}

export function symmetricGeometry(shape: SymmetricShape, a: number, b: number, exponent = 1) {
  const result = {
    body: '', positive: '', negative: '', line: '', positiveCone: '',
    axes: 'M-27 0H27M0 -27V27',
    fill: a < 0 || b < 0 ? negativeColor : a > 0 || b > 0 ? positiveColor : '#b7b7b7',
  };
  const conic = shape === 'dupin' || shape === 'implicit';
  if (shape === 'dupin' && ((!a && b) || (a && !b))) {
    const offset = coordinate(41/Math.sqrt(Math.abs(a || b)));
    result[(a || b) > 0 ? 'positive' : 'negative'] = a
      ? `M-${offset} -85V85M${offset} -85V85`
      : `M-100 -${offset}H100M-100 ${offset}H100`;
    return result;
  }
  if ((!a || !b) && (shape === 'linear' || shape === 'implicit' || shape === 'superellipse')) {
    const scale = shape === 'implicit' ? 92 : shape === 'superellipse' ? superellipseScale : 88;
    const radius = coordinate(scale*Math.abs(a || b));
    result.line = a ? `M-${radius} 0H${radius}` : `M0 -${radius}V${radius}`;
    result.axes = '';
    return result;
  }
  if (conic) {
    const xCoefficient = shape === 'dupin' ? a : Math.sign(a)/a**2;
    const yCoefficient = shape === 'dupin' ? b : Math.sign(b)/b**2;
    const scale = shape === 'dupin' ? 41 : 92;
    if (shape === 'implicit') result.axes = cross(scale*Math.abs(a), scale*Math.abs(b));
    let previousSign = 0;
    for (let i = 0; i <= steps; i++) {
      const angle = 2*Math.PI*i/steps;
      const x = Math.cos(angle), y = Math.sin(angle);
      const q = xCoefficient*x*x+yCoefficient*y*y;
      if (Math.abs(q) < 1e-12) {
        previousSign = 0;
        continue;
      }
      const sign = Math.sign(q);
      const radius = Math.min(2200, scale/Math.sqrt(Math.abs(q)));
      result[sign > 0 ? 'positive' : 'negative'] +=
        (sign === previousSign ? 'L' : 'M')+point(radius*x, -radius*y);
      previousSign = sign;
    }
    return result;
  }

  const base = shape === 'superellipse' ? superellipseScale : 88;
  const width = shape === 'exponential' ? 33*Math.exp(a) : base*Math.abs(a);
  const height = shape === 'exponential' ? 33*Math.exp(b) : base*Math.abs(b);
  if (shape !== 'exponential') result.axes = cross(width, height);
  const power = shape === 'superellipse' ? Math.max(.01, exponent) : 1;
  for (let i = 0; i < steps; i++) {
    const angle = 2*Math.PI*i/steps;
    const x = Math.cos(angle), y = Math.sin(angle);
    const radius = 88*Math.abs(a*x*x+b*y*y);
    result.body += (i ? 'L' : 'M')+(shape === 'reynolds'
      ? point(radius*x, -radius*y)
      : point(width*Math.sign(x)*Math.abs(x)**power, -height*Math.sign(y)*Math.abs(y)**power));
  }
  result.body += 'Z';

  // The comparison's exponential panel broadens the negative sectors.
  // The factor reproduces their width in the source's embedded image.
  if (a*b < 0) {
    const extent = 150;
    const colorScale = shape === 'exponential' ? 3 : 1;
    const spread = extent*Math.sqrt(a > 0 ? a/-b : b/-a)/colorScale;
    result.positiveCone = a > 0
      ? `M0 0L${point(extent, -spread)}L${point(extent, spread)}ZM0 0L${point(-extent, -spread)}L${point(-extent, spread)}Z`
      : `M0 0L${point(-spread, -extent)}L${point(spread, -extent)}ZM0 0L${point(-spread, extent)}L${point(spread, extent)}Z`;
  }
  return result;
}
