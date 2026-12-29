import {planSbssKernelImageSampling, sampleSbssKernelGray} from '../_shared/sbss-kernel-publication-sampling';

type Pair = readonly [number, number];
type Edges = readonly [number, number, number, number];
export type SchoolCapacityPublicationRole = 'body' | 'fill' | 'outer' | 'capacity';

export interface SchoolCapacityPublicationProfile {
  sourceKey: string;
  schoolId: string;
  nativeImageSize: Pair;
  sourceImagePage4x: Edges;
  fixedCropPage4x: Edges;
  nativeCenter: Pair;
  capacityRadii: Pair;
  outerRatio: number;
  outerCenterShift: Pair;
  outerRadiusShift: number;
  outerRailSpacing: number;
  outerRailHalfWidth: number;
  hue: readonly [number, number, number];
}

const factor = 2;

function validate(profile: SchoolCapacityPublicationProfile) {
  const {nativeCenter, capacityRadii, sourceImagePage4x, fixedCropPage4x, outerRatio,
    outerCenterShift, outerRadiusShift, outerRailSpacing, outerRailHalfWidth, hue} = profile;
  if (!profile.sourceKey || !profile.schoolId || ![...nativeCenter, ...capacityRadii, ...sourceImagePage4x,
    ...fixedCropPage4x, outerRatio, ...outerCenterShift, outerRadiusShift, outerRailSpacing,
    outerRailHalfWidth, ...hue].every(Number.isFinite) || !capacityRadii.every(r => r > 0) ||
    !hue.every(c => Number.isInteger(c) && c >= 0 && c <= 255) || outerRatio <= 1 ||
    outerRailSpacing <= 0 || outerRailHalfWidth <= 0) {
    throw new RangeError('Invalid published school capacity outline parameters');
  }
}

export function renderSchoolCapacityPublication(profile: SchoolCapacityPublicationProfile,
  role: SchoolCapacityPublicationRole = 'body') {
  validate(profile);
  const {nativeCenter: [cx, cy], capacityRadii: [rx, ry], outerRatio, outerCenterShift: [dx, dy],
    outerRadiusShift, outerRailSpacing, outerRailHalfWidth, hue} = profile;
  const [w, h] = profile.nativeImageSize;
  const [pageLeft, pageTop, pageRight, pageBottom] = profile.sourceImagePage4x;
  const [downW, downH] = [Math.ceil(w / factor), Math.ceil(h / factor)];
  const sampling = planSbssKernelImageSampling({sourceKey: profile.sourceKey, nativeImageSize: [downW, downH],
    nativeToPage4x: [(pageRight - pageLeft) / downW, 0, 0, (pageBottom - pageTop) / downH, pageLeft, pageTop],
    fixedPage4xBounds: profile.fixedCropPage4x});

  const normalizeY = rx / ry;
  const onePixelHalfWidth = (x: number, y: number, radius: number) =>
    Math.max(Math.abs(x), Math.abs(y) * normalizeY) / radius;
  function isMarked(x: number, y: number) {
    const localX = x - cx, localY = (y - cy) * normalizeY;
    const radius = Math.hypot(localX, localY);
    if (role === 'fill') return radius < rx * outerRatio;
    if (role !== 'outer' && radius > 0 && Math.abs(radius - rx) <= .5 * onePixelHalfWidth(localX, localY, radius)) {
      return true;
    }
    if (role === 'capacity') return false;
    const a = localX - dx, b = localY - dy;
    const outerDistance = Math.hypot(a, b);
    const offset = outerDistance - (rx * outerRatio + outerRadiusShift);
    const nearestRail = Math.min(Math.abs(offset - outerRailSpacing), Math.abs(offset), Math.abs(offset + outerRailSpacing));
    return outerDistance > 0 && nearestRail < outerRailHalfWidth * onePixelHalfWidth(a, b, outerDistance);
  }

  const [left, top, right, bottom] = sampling.nativePatch;
  const count = (right - left) * (bottom - top);
  const planes = [new Uint8Array(count), new Uint8Array(count), new Uint8Array(count)];
  const plain = role === 'body' ? hue : [255, 255, 255];
  let i = 0;
  for (let y = top * factor; y < bottom * factor; y += factor) {
    const rows = Math.min(h - y, factor);
    for (let x = left * factor; x < right * factor; x += factor) {
      const cols = Math.min(w - x, factor);
      let clean = 0;
      for (let iy = 0; iy < rows; iy++) {
        for (let ix = 0; ix < cols; ix++) {
          if (!isMarked(x + ix + .5, y + iy + .5)) clean++;
        }
      }
      const unmarked = clean / (cols * rows);
      for (let k = 0; k < 3; k++) planes[k][i] = Math.floor(plain[k] * unmarked);
      i++;
    }
  }
  const [width, height] = sampling.outputSize;
  const [red, green, blue] = planes.map(plane => sampleSbssKernelGray(sampling, plane));
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < red.length; i++) {
    rgba[i * 4] = red[i];
    rgba[i * 4 + 1] = green[i];
    rgba[i * 4 + 2] = blue[i];
    rgba[i * 4 + 3] = 255;
  }
  return {width, height, rgba};
}
