import {renderTrajectoryChoiceUpPrint, type TrajectoryChoiceUpPrintProfile} from './trajectory-choice-up-print.ts';
import {renderTrajectoryChoiceCurvePrint, type TrajectoryChoiceCurvePrintProfile} from './trajectory-choice-curve-print.ts';

type Point = readonly [number, number];
type Bounds = readonly [number, number, number, number];

type LegacyTrajectoryChoicePrintProfile = {
  profileKind?: never;
  sourceKey: string;
  frame: Point;
  nativeSize: Point;
  publishedImageBounds: Bounds;
  shaft: {centerX: number; tailY: number; leftRadius: number; rightRadius: number};
  head: {tip: Point; baseY: number; leftX: number; rightX: number};
  softness: number;
};

export type TrajectoryChoicePrintProfile =
  LegacyTrajectoryChoicePrintProfile | TrajectoryChoiceUpPrintProfile | TrajectoryChoiceCurvePrintProfile;

const MAX_DIMENSION = 1024;

function validSize([width, height]: Point) {
  return [width, height].every(value => Number.isInteger(value) && value > 0 && value <= MAX_DIMENSION);
}

function validate(profile: LegacyTrajectoryChoicePrintProfile) {
  const {frame, nativeSize, publishedImageBounds, shaft, head, softness} = profile;
  const [left, top, right, bottom] = publishedImageBounds;
  if (!validSize(frame) || !validSize(nativeSize) || !profile.sourceKey || ![left, top, right, bottom,
    shaft.centerX, shaft.tailY, shaft.leftRadius, shaft.rightRadius, head.tip[0], head.tip[1], head.baseY,
    head.leftX, head.rightX, softness].every(Number.isFinite) || right <= left || bottom <= top ||
    softness <= 0 || shaft.leftRadius <= 0 || shaft.rightRadius <= 0 ||
    !(head.leftX < head.tip[0] && head.tip[0] < head.rightX) ||
    (head.tip[1] - head.baseY) * (head.baseY - shaft.tailY) <= 0) {
    throw new RangeError('Invalid print trajectory geometry');
  }
}

export function trajectoryChoicePrintPixels(profile: TrajectoryChoicePrintProfile, showHead = true) {
  if (profile.profileKind === 'upward-gaussian-jpeg') {
    return renderTrajectoryChoiceUpPrint(profile, showHead);
  }
  if (profile.profileKind === 'curved-gaussian-jpeg') {
    return renderTrajectoryChoiceCurvePrint(profile, showHead);
  }
  validate(profile);
  const {frame: [width, height], nativeSize: [nativeWidth, nativeHeight], publishedImageBounds,
    shaft, head, softness} = profile;
  const [left, top, right, bottom] = publishedImageBounds;
  const direction = Math.sign(head.tip[1] - shaft.tailY);
  const headLength = direction * (head.tip[1] - head.baseY);
  const leftSlope = (head.tip[0] - head.leftX) / headLength;
  const rightSlope = (head.rightX - head.tip[0]) / headLength;
  const leftNormal = Math.hypot(1, leftSlope);
  const rightNormal = Math.hypot(1, rightSlope);

  function nativeGray(column: number, row: number) {
    const x = Math.max(0, Math.min(nativeWidth - 1, column)) + .5;
    const y = Math.max(0, Math.min(nativeHeight - 1, row)) + .5;
    const shaftDistance = Math.min(direction * (y - shaft.tailY),
      direction * (head.baseY - y) + .8, x - shaft.centerX + shaft.leftRadius,
      shaft.centerX + shaft.rightRadius - x);
    const depth = direction * (head.tip[1] - y);
    const headDistance = Math.min(depth, headLength - depth,
      (x - head.tip[0] + leftSlope * depth) / leftNormal,
      (head.tip[0] + rightSlope * depth - x) / rightNormal);
    const distance = showHead ? Math.max(shaftDistance, headDistance) : shaftDistance;
    return Math.round(255 * (1 - 1 / (1 + Math.exp(-distance / softness))));
  }

  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const sourceY = (y + .5 - top) * nativeHeight / (bottom - top) - .5;
    const row = Math.floor(sourceY);
    const weightY = Math.floor((sourceY - row) * 256) / 256;
    for (let x = 0; x < width; x++) {
      const sourceX = (x + .5 - left) * nativeWidth / (right - left) - .5;
      const col = Math.floor(sourceX);
      const weightX = Math.floor((sourceX - col) * 256) / 256;
      const a = nativeGray(col, row) * (1 - weightX) + nativeGray(col + 1, row) * weightX;
      const b = nativeGray(col, row + 1) * (1 - weightX) + nativeGray(col + 1, row + 1) * weightX;
      const inPaperImage = x + .5 >= left && x + .5 < right && y + .5 >= top && y + .5 < bottom;
      const gray = inPaperImage ? Math.floor(a * (1 - weightY) + b * weightY) : 255;
      const pixel = (y * width + x) * 4;
      rgba[pixel] = rgba[pixel + 1] = rgba[pixel + 2] = gray;
      rgba[pixel + 3] = 255;
    }
  }
  return {width, height, rgba};
}
