;(function () {
                                                           

const sourceWidth = 1280;
const sourceHeight = 720;

                                                      
                                           
                                                                          
                   
                 
                                          
 

function animatedSharePublication(data                    ) {
  if (data.inputKind !== 'display-proxy' || !data.layout.publication ||
      data.observed.reportedShare !== .9 || data.observed.topic !== 'restaurant' ||
      data.observed.displayedShare === null || !(data.observed.displayedShare > 0 && data.observed.displayedShare < 1)) return null;
  const { nativeQuad, numerals, unit } = data.layout.publication;
  const [left, top, width, height] = nativeQuad;
  const [frameWidth, frameHeight] = data.layout.frame;
  if (![...nativeQuad, ...numerals, ...unit].every(Number.isFinite) ||
      !nativeQuad.every(Number.isInteger) || ![frameWidth,frameHeight].every(Number.isInteger) ||
      frameWidth <= 0 || frameHeight <= 0 || width > sourceWidth || height > sourceHeight ||
      width <= 0 || height <= 0 || numerals[0] >= numerals[2] || numerals[1] >= numerals[3] || unit[2] <= 0 ||
      left > 0 || top > 0 || left + width < frameWidth || top + height < frameHeight) return null;
  return { nativeQuad, numerals, unit, share: data.observed.displayedShare, frameWidth, frameHeight, marker:
    data.layout.endpointRadius * sourceWidth / width };
}

                                                                     

// Two distinct published frames share the same 1280 × 720 ring and utensil design.
// The ellipse, fork bars and numeral shapes are redrawn in that common coordinate system.
function frameMarkup({ numerals, unit, share, marker }      ) {
  const [x, y, right, bottom] = numerals;
  const [ux, uy, unitScale] = unit;
  const radius = 257.95;
  const angle = share * 2 * Math.PI;
  const ex = 640 + radius * Math.sin(angle);
  const ey = 360 - radius * Math.cos(angle);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
 <rect width="1280" height="720" fill="#ebe9ec"/>
 <g fill="#7db0e9" transform="translate(702 395) rotate(29)">
  <rect x="-12.5" y="-3" width="33" height="234" rx="10"/>
  <ellipse cx="5" cy="-44" rx="56" ry="81"/>
 </g>
 <g fill="#262626" transform="translate(555 374) rotate(-31)">
  <path d="M-38 -12 L-40 25 Q-39 48 -20 56 L-19 62 L-25 229 L14 229 L10 63 L10 57 Q30 49 33 33 L34 -13 Z"/>
  <path d="M-28 -108 L-34 -16 M-11 -111 L-11.5 -10 M6 -111 L5.5 -10 M23 -109 L26 -15"
   fill="none" stroke="#262626" stroke-width="12" stroke-linecap="round"/>
 </g>
 <circle cx="640" cy="360" r="${radius}" fill="none" stroke="#c7c5c8" stroke-width="94.57"/>
 <path d="M640 ${360-radius} A${radius} ${radius} 0 ${Number(share > .5)} 1 ${ex} ${ey}"
  fill="none" stroke="#262626" stroke-width="94.57" stroke-linecap="round"/>
 <circle cx="${ex}" cy="${ey}" r="${marker}" fill="#fcfaff"/>
 <g fill="#7db0e9" transform="translate(${x},${y}) scale(${(right-x)/161},${(bottom-y)/98})">
  <path fill-rule="evenodd" d="M39 0C15 0 0 16 0 39C0 61 19 73 36 68L12 98H39L68 62C81 46 81 36 75 22C69 8 57 0 39 0Z M39 20a16 17 0 1 0 .001 0Z"/>
  <path fill-rule="evenodd" d="M122 0C98 0 82 21 82 49S97 98 122 98S161 77 161 49S145 0 122 0Z M122 20c10 0 15 12 15 29s-5 29-15 29s-15-12-15-29s5-29 15-29Z"/>
 </g>
 <g transform="translate(${ux} ${uy}) scale(${unitScale})" fill="none" stroke="#262626">
  <ellipse rx="12.1" ry="10.6" stroke-width="9.5"/>
  <ellipse cx="42" cy="33" rx="12.1" ry="10.6" stroke-width="9.5"/>
  <path d="M39 -13L6 46" stroke-width="9.3"/>
 </g>
</svg>`;
}

function boxPixels(source                   , target           , quad      ) {
  const [left, top, width, height] = quad;
  const bounds = (count        , offset        , extent        , size        ) =>
    Array.from({length: count+1}, (_, position) => Math.round((position-offset)*size/extent));
  const xs = bounds(target.width, left, width, sourceWidth);
  const ys = bounds(target.height, top, height, sourceHeight);
  for (let y=0; y<target.height; y++) {
    const y0 = ys[y] , y1 = ys[y+1] ;
    for (let x=0; x<target.width; x++) {
      const x0 = xs[x] , x1 = xs[x+1] ;
      const out = 4*(y*target.width+x);
      for (let channel=0; channel<3; channel++) {
        let columnTotal = 0;
        for (let row=y0; row<y1; row++) {
          let rowTotal = 0;
          for (let col=x0; col<x1; col++) rowTotal += source[4*(row*sourceWidth+col)+channel] ;
          columnTotal += Math.round(rowTotal/(x1-x0));
        }
        target.data[out+channel] = Math.round(columnTotal/(y1-y0));
      }
      target.data[out+3] = 255;
    }
  }
}

async function paintAnimatedSharePublication(target                   , plan      , active               ) {
  const source = target.ownerDocument.createElement('canvas');
  source.width = sourceWidth;
  source.height = sourceHeight;
  const native = source.getContext('2d', {alpha:false, willReadFrequently:true});
  const output = target.getContext('2d', {alpha:false});
  if (!native || !output) throw Error('动画比例环的原刊画布不可用。');
  const url = URL.createObjectURL(new Blob([frameMarkup(plan)], {type:'image/svg+xml'}));
  try {
    const image = target.ownerDocument.createElement('img');
    image.src = url;
    await image.decode();
    if (!active()) return false;
    native.drawImage(image,0,0);
    const pixels = native.getImageData(0,0,sourceWidth,sourceHeight).data;
    const reduced = output.createImageData(plan.frameWidth, plan.frameHeight);
    boxPixels(pixels,reduced,plan.nativeQuad);
    output.putImageData(reduced,0,0);
    return true;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const component = {
  name: 'AnimatedShareFrameGlyph',
  props: ['plan', 'record'],
  setup(props) {
    return () => {
      const share = props.record.displayedShare;
      if (!Number.isFinite(share) || share < .1 || share > .95) throw Error('Invalid source display arc');
      const plan = { ...props.plan, share };
      const doc = new DOMParser().parseFromString(frameMarkup(plan), 'image/svg+xml');
      const svg = doc.documentElement;
      const [x, y, width, height] = plan.nativeQuad;
      const roles = ['background', 'spoon', 'fork', 'track', 'arc', 'endpoint', 'numerals', 'unit'];
      for (const [i, child] of [...svg.children].entries()) child.setAttribute('data-share-role', roles[i]);
      return Vue.h('svg', { viewBox: `0 0 ${plan.frameWidth} ${plan.frameHeight}`, overflow: 'hidden', role: 'img',
        'aria-label': '动画比例环', 'data-source-display-frame': 'true' }, [
        Vue.h('g', { transform: `translate(${x} ${y}) scale(${width / 1280} ${height / 720})`, innerHTML: svg.innerHTML }),
      ]);
    };
  },
};

window.GlyphReference = {
  resolve({ design, record, style }) {
    if (design !== 'animated-share') throw Error(`Unexpected design ${design}`);
    return { component, props: { ...style, record } };
  },
};

})();
