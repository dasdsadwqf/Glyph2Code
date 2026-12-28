import type { Channel, DiatomVariantData, MarkShape, Measure, Scaffold, VariantDesign, VariantMark } from './diatom-variants';

const brown='#8c564b', violet='#9467bd', pink='#e377c2', grey='#676662';
const scores=['bike','transit','walk'] as const;
const scoreInks=[violet,brown,pink];
// Figure 1 preprint gallery. Fit radius to the observed cross sizes, then
// register the gallery pixels to the reviewed crop's SVG coordinate system.
const figure1CrossRadius=[4.8,.1875] as const;

// Author Figure 1 sample 1. The retained print crop fixes the appearance of
// the NYC circle. Its area and population channels are still unidentified.
const printedCrossRadius = [31.75 * .515 / 2, 1.25 * .515 / 2] as const;
const figure1Print: VariantDesign = {
  scaffold: 'triangle',
  marks: [
    {...mark('circle', 96.5, 145.5, 35.3, 0, .49, '#1f77b4'),
      channels: {region: 'color'}, pip: [.49, .49]},
    {...mark('cross', 71.5, 101.5, 0, 0, .55, '#9f75b4'),
      channels: {bike: 'size'}, pip: [0, -.64], scoreSize: printedCrossRadius},
    {...mark('cross', 96.5, 58.25, 0, 0, .60, '#99685f'),
      channels: {transit: 'size'}, pip: [0, -.64], scoreSize: printedCrossRadius},
    {...mark('cross', 171.5, 101.75, 0, 0, .60, '#da82b7'),
      channels: {walk: 'size'}, pip: [0, -.64], scoreSize: printedCrossRadius},
  ],
  print: {
    frame: '0 0 254 228',
    scaffoldPath: 'M51 9L216 102L51 194Z',
    crossPath: 'M-.37-1H.37V-.37H1V.37H.37V1H-.37V.37H-1V-.37H-.37Z',
  },
};

function mark(shape:MarkShape,x:number,y:number,size:number,angle=0,alpha=.59,fill=grey):VariantMark {
  return {shape,x,y,size,angle,fill,alpha,channels:{},pip:shape==='drop'?[-.91,0]:[-.51,-.60]};
}

function wave(x:number,y:number,size:number,angle:number,amplitude:number,frequency:number):VariantMark {
  return {...mark('wave',x,y,size,angle,.48),wave:[amplitude,frequency]};
}

const design = (scaffold:Scaffold, marks:VariantMark[]):VariantDesign => ({scaffold,marks});
const bind = (subject:VariantMark, channels:Partial<Record<Measure,Channel>>):VariantMark => ({...subject,channels});
function cityJoint(subject:VariantMark) {
  return bind(subject,subject.shape==='wave' ? {region:'color',area:'length',population:'frequency'} :
    {region:'color',area:'rotation',population:'alpha'});
}

function singleFields(scaffold:Scaffold,marks:VariantMark[], measures:Measure[]) {
  return design(scaffold,marks.map((item,i) => bind(item,{
    [measures[i]]:measures[i]==='region'?'color':item.shape==='wave'?'amplitude':i%3===0?'rotation':i%3===1?'size':'alpha',
  })));
}

function joint(scaffold:Scaffold, primary:VariantMark, mobility:VariantMark) {
  return design(scaffold,[cityJoint(primary),bind(mobility,mobility.shape==='wave'
    ? {bike:'amplitude',transit:'frequency',walk:'length'} : {bike:'size',transit:'rotation',walk:'alpha'})]);
}

function repeat(scaffold:Scaffold, primary:VariantMark, repeated:VariantMark[], channel:Channel) {
  return design(scaffold,[cityJoint(primary),...repeated.map((item,i) =>
    bind({...item,fill:scoreInks[i]},{[scores[i]]:channel}))]);
}

const six:Measure[]=['region','area','population','bike','transit','walk'];
const three:Measure[]=['region','area','population'];

// Locations and reference shape parameters are read in a common 148×121 grid.
// The paper specifies which fields form each conjunction and repeat set. Within
// the set, assignments without a printed legend are reconstruction estimates.
const groupedDesigns:VariantDesign[] = [
  singleFields('horizontal',[
    mark('drop',18,56,12),mark('square',72,56,18),mark('circle',122,56,21),
    mark('star',62,62,18),mark('cross',100,56,23),wave(43,53,29,90,11,1.15),
  ],six),
  singleFields('spiral',[
    mark('triangle',84,56,23),mark('cross',87,22,21),mark('circle',83,58,25),
    mark('star',55,52,22),mark('hound',85,90,19),wave(44,64,14,-23,9,1.4),
  ],six),
  singleFields('vertical',[
    wave(67,28,24,-6,8,1.4),mark('square',75,39,20),mark('circle',75,86,21),
    mark('star',74,57,22),mark('drop',78,88,12,-35),mark('hex',74,125,21),
  ],six),
  singleFields('circle',[
    wave(87,94,20,82,9,1),mark('square',40,68,19),mark('circle',114,68,20),
    mark('cross',56,42,22),mark('hound',83,103,20),mark('drop',98,38,13,164),
  ],six),
  singleFields('vertical',[
    mark('hex',74,17,21),mark('circle',74,56,21),mark('square',74,96,21),
  ],three),
  singleFields('oct',[
    mark('drop',56,81,12),mark('triangle',106,58,21),wave(67,42,12,66,5,1.05),
  ],three),
  singleFields('hex',[
    mark('drop',42,113,12),mark('square',47,21,20),wave(106,67,25,0,5.1,5.7),
  ],three),
  singleFields('hex',[
    mark('star',68,80,23,-4),mark('drop',69,55,15,177),wave(84,68,9,-28,6,1.15),
  ],three),
  joint('triangle',mark('hound',65,59,19,12),mark('drop',108,56,13,180)),
  joint('hex',mark('star',67,57,22,-8),mark('hex',87,58,23,21)),
  joint('circle',mark('square',42,68,20),wave(95,68,27,0,23,5)),
  joint('triangle',mark('cross',60,67,20),mark('triangle',101,60,24,13)),
  repeat('square',wave(92,38,23,-42,6,4.1),[
    mark('square',119,90,17),mark('square',52,90,20),mark('square',52,24,21),
  ],'size'),
  repeat('spiral',mark('circle',74,58,20),[
    wave(72,63,24,2,3,4),wave(74,53,24,10,4,3),wave(64,63,28,90,5,3.2),
  ],'amplitude'),
  repeat('vertical',mark('hound',81,16,23,14),[
    wave(82,53,29,0,6,4),wave(82,82,29,0,6,5),wave(82,111,29,0,6,5.6),
  ],'frequency'),
  repeat('circle',mark('triangle',74,99,20),[
    mark('circle',40,67,17),mark('circle',74,35,20),mark('circle',108,67,21),
  ],'size'),
];

const galleryDesigns:Partial<Record<number,VariantDesign>> = {
  1: repeat('triangle',mark('circle',57,81,20),[
    {...mark('cross',41.5,54.5,17),scoreSize:figure1CrossRadius,pip:[0,-.64]},
    {...mark('cross',56,31,20.7),scoreSize:figure1CrossRadius,pip:[0,-.64]},
    {...mark('cross',100,54.5,21.5),scoreSize:figure1CrossRadius,pip:[0,-.64]},
  ],'size'),
  2: repeat('vertical',mark('drop',72,12,12,178),[mark('square',62,33,20),mark('square',62,61,20),mark('square',62,88,20)],'alpha'),
  4: repeat('oct',mark('drop',58,61,11,-11),[mark('hound',64,57,17,32),mark('hound',77,40,19,38),mark('hound',92,58,19,30)],'rotation'),
  5: repeat('circle',mark('hex',70,90,19,0),[mark('star',34,58,20),mark('star',70,24,22),mark('star',101,54,22)],'rotation'),
  6: repeat('oct',mark('triangle',66,80,22,48),[wave(58,50,20,0,7,1.1),wave(60,38,13,0,6,1.25),wave(83,47,16,70,8,1.2)],'amplitude'),
  7: repeat('oct',mark('triangle',62,80,22,180),[mark('hex',46,60,20),mark('hex',63,44,21),mark('hex',81,60,21)],'size'),
  8: repeat('triangle',wave(64,86,22,90,11,1.3),[mark('square',42,64,21),mark('square',62,28,21),mark('square',94,64,22)],'size'),
  9: repeat('circle',wave(74,87,20,90,26,4.8),[mark('square',42,63,22),mark('square',74,21,23),mark('square',108,62,22)],'size'),
  10: repeat('hex',mark('drop',72,90,13),[wave(40,58,16,0,5,1.2),wave(69,39,19,-90,5,1.15),wave(92,56,17,8,5,1.2)],'amplitude'),
  11: repeat('triangle',mark('hex',56,82,20),[mark('square',48,67,20),mark('square',56,43,21),mark('square',87,53,22)],'alpha'),
  13: repeat('circle',mark('circle',66,92,22),[mark('hound',37,62,18,-17),mark('hound',61,31,19,17),mark('hound',97,55,23,43)],'rotation'),
  14: repeat('spiral',mark('cross',66,66,18),[mark('drop',81,63,12,0),mark('drop',66,44,12,21),mark('drop',42,59,13,-3)],'alpha'),
  15: repeat('square',wave(70,56,19,-28,6,1.1),[mark('square',84,79,21,19),mark('square',56,76,23,-11),mark('square',56,48,22,-1)],'rotation'),
  16: repeat('hex',mark('drop',70,91,13,179),[mark('hex',31,63,21,13),mark('hex',66,39,23,16),mark('hex',99,62,21,30)],'rotation'),
  17: repeat('horizontal',mark('triangle',27,63,22,179),[mark('circle',52,66,20),mark('circle',82,65,22),mark('circle',105,65,22)],'size'),
  18: repeat('triangle',mark('drop',70,98,13,181),[mark('square',31,63,20),mark('square',65,25,22),mark('square',104,63,22)],'size'),
  19: repeat('hex',mark('square',66,84,21),[wave(49,63,13,0,5,2.1),wave(65,52,15,90,5,4.1),wave(87,62,15,0,5,2.3)],'frequency'),
  20: repeat('triangle',mark('star',60,78,23,21),[mark('hex',50,57,19,18),mark('hex',63,43,23,10),mark('hex',94,66,21,35)],'rotation'),
};

export function diatomVariantDesign(data:DiatomVariantData) {
  if (data.sourceProfile === 'figure1-print' && data.figure === 1 && data.sample === 1) {
    return figure1Print;
  }
  return data.figure===1 ? galleryDesigns[data.sample]! : groupedDesigns[data.sample-1];
}
