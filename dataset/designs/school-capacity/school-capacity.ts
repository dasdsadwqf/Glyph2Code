import{annularPath}from'../_shared/smartadp.ts';
import type {SchoolCapacityPublicationProfile} from './school-capacity-publication';
type Pair=[number,number];
export interface SchoolCapacityRecord{schoolId:string;enrolled:number;capacity:number;color:string}
export interface SchoolCapacityOptions{referenceCapacity:number;referenceRadius:number;sizeMapping:'area'|'radius'}
export interface SchoolCapacitySourceExample{figure:8|9;record:SchoolCapacityRecord;options:SchoolCapacityOptions}
export interface SchoolCapacityDistrictExample {
  enrollmentDate: string;
  record: SchoolCapacityRecord;
  options: SchoolCapacityOptions;
}
export interface SchoolCapacityData{inputKind:'display-proxy'|'record';frame:Pair;center:Pair;capacityRadius:number;radiusRatio:number;occupiedFraction:number;overflow:boolean;startAngle:number;strokeWidth:number;innerStrokeWidth:number;strokeOpacity?:number;innerStrokeOpacity?:number;softness?:number;background:string;color:string;outlineColor:string;vacancyColor:string;schoolId:string;record:SchoolCapacityRecord|null;options:SchoolCapacityOptions|null;reference?:[number,number,number,number];atlasSize?:Pair;sourceEvidence?:any;sourceExamples?:SchoolCapacitySourceExample[];districtExample?:SchoolCapacityDistrictExample}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const rgb=(v:unknown)=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);

const printFields = ['capacityRadius', 'radiusRatio', 'occupiedFraction', 'overflow', 'startAngle', 'strokeWidth',
  'innerStrokeWidth', 'strokeOpacity', 'innerStrokeOpacity', 'softness', 'background', 'color', 'outlineColor',
  'vacancyColor'] as const satisfies readonly (keyof SchoolCapacityData)[];

export function schoolCapacityOriginalPublication(data: SchoolCapacityData, source: SchoolCapacityData | undefined,
  profile: SchoolCapacityPublicationProfile | undefined) {
  if (!source || !profile || data.inputKind !== 'display-proxy' || !data.overflow ||
      data.schoolId !== source.schoolId || data.schoolId !== profile.schoolId) return undefined;
  const [left, top, right, bottom] = profile.fixedCropPage4x;
  if (data.frame[0] !== right - left || data.frame[1] !== bottom - top ||
      data.center[0] !== source.center[0] || data.center[1] !== source.center[1] ||
      printFields.some(field => data[field] !== source[field])) return undefined;
  return profile;
}

export function schoolCapacityExample(data:SchoolCapacityData, figure?:8|9){
 const match=figure===undefined?data.sourceExamples?.[0]:data.sourceExamples?.find(source=>source.figure===figure);
 if(match)return{figure:match.figure,record:{...match.record},options:{...match.options}};
 return{
  figure:null,
  record:{schoolId:'fresh-school',enrolled:data.overflow?500:1600,capacity:1000,color:'#4477bb'},
  options:{referenceCapacity:1000,referenceRadius:data.capacityRadius,sizeMapping:'area'as const},
 };
}
export function schoolCapacityFromRecord(base:SchoolCapacityData,record:SchoolCapacityRecord,options:SchoolCapacityOptions):SchoolCapacityData{const d={...base,inputKind:'record'as const,record:structuredClone(record),options:structuredClone(options)};schoolCapacityGeometry(d);return d;}
export function schoolCapacityGeometry(d:SchoolCapacityData){
 if(!d||!['display-proxy','record'].includes(d.inputKind)||!Array.isArray(d.frame)||d.frame.length!==2||!d.frame.every(x=>finite(x)&&x>0)||!Array.isArray(d.center)||d.center.length!==2||!d.center.every(finite)||![d.startAngle,d.strokeWidth,d.innerStrokeWidth].every(finite)||d.strokeWidth<0||d.innerStrokeWidth<0)throw Error('Invalid school canvas, position, start angle or outline');
 for(const color of[d.background,d.outlineColor,d.vacancyColor])if(!rgb(color))throw Error('Background, outline and spare capacity colors require six-digit RGB values');
 const softness=d.softness??0;if(!finite(softness)||softness<0)throw Error('Image interpolation softening must be finite and nonnegative');
 for(const opacity of[d.strokeOpacity===undefined?1:d.strokeOpacity,d.innerStrokeOpacity===undefined?1:d.innerStrokeOpacity])if(!finite(opacity)||opacity<0||opacity>1)throw Error('Specify finite rim opacity from 0 to 1');
 let capacityRadius=d.capacityRadius,radiusRatio=d.radiusRatio,occupiedFraction=d.occupiedFraction,overflow=d.overflow,color=d.color,schoolId=d.schoolId;let counts:{enrolled:number;capacity:number}|null=null;
 if(d.inputKind==='record'){
  const r=d.record,o=d.options;if(!r||typeof r.schoolId!=='string'||!r.schoolId.trim()||!Number.isSafeInteger(r.enrolled)||r.enrolled<0||!Number.isSafeInteger(r.capacity)||r.capacity<=0||!rgb(r.color))throw Error('Provide school ID, nonnegative integer headcount, positive integer capacity and category colors. Missing data cannot count as 0');
  if(!o||!finite(o.referenceCapacity)||o.referenceCapacity<=0||!finite(o.referenceRadius)||o.referenceRadius<=0||!['area','radius'].includes(o.sizeMapping))throw Error('Specify shared capacity and radius scales and proportional area or radius mapping');
  const exponent=o.sizeMapping==='area'?.5:1;capacityRadius=o.referenceRadius*(r.capacity/o.referenceCapacity)**exponent;radiusRatio=r.enrolled>r.capacity?(r.enrolled/r.capacity)**exponent:1;occupiedFraction=Math.min(1,r.enrolled/r.capacity);overflow=r.enrolled>r.capacity;color=r.color;schoolId=r.schoolId;counts={enrolled:r.enrolled,capacity:r.capacity};
 }
 if(typeof schoolId!=='string'||!schoolId.trim()||!rgb(color)||![capacityRadius,radiusRatio,occupiedFraction].every(finite)||capacityRadius<=0||radiusRatio<1||occupiedFraction<0||occupiedFraction>1||typeof overflow!=='boolean'||overflow!==(radiusRatio>1)||overflow&&occupiedFraction!==1)throw Error('Invalid school scale or outline. Overcapacity status must agree with outer radius and occupancy');
 const [cx,cy]=d.center,bodyRadius=capacityRadius*radiusRatio,vacantFraction=1-occupiedFraction,pad=Math.max(d.strokeWidth,d.innerStrokeWidth)/2+1+3*softness;const left=Math.min(0,Math.floor(cx-bodyRadius-pad)),top=Math.min(0,Math.floor(cy-bodyRadius-pad)),right=Math.max(d.frame[0],Math.ceil(cx+bodyRadius+pad)),bottom=Math.max(d.frame[1],Math.ceil(cy+bodyRadius+pad));const viewBox:[number,number,number,number]=[left,top,right-left,bottom-top];if(!finite(bodyRadius)||!viewBox.every(finite))throw Error('School scale exceeds finite numeric range');
 return{schoolId,color,counts,occupiedFraction,vacantFraction,overflow,capacityRing:overflow,fullVacancy:vacantFraction===1,body:{cx,cy,r:bodyRadius},capacity:{cx,cy,r:capacityRadius},vacancyPath:vacantFraction>0&&vacantFraction<1?annularPath(cx,cy,bodyRadius,0,d.startAngle+360*occupiedFraction,d.startAngle+360):'',viewBox};
}
