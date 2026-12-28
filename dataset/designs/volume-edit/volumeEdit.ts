type Run = [offset: number, length: number, coverage: number];

export interface VolumeSlice {
  object: Run[];
  edit: Run[];
}

export interface VolumeEditData {
  reference: [number, number, number, number];
  circle: [number, number, number];
  grid: [number, number, number, number];
  opacity: number;
  selected: boolean;
  operation: 'object' | 'complement';
  shape: 'round' | 'square';
  slices: VolumeSlice[];
}

const levels = 8;

export function maximumProjection(width: number, height: number, slices: VolumeSlice[]) {
  const cells = width * height;
  const projection = { object: new Uint8Array(cells), edit: new Uint8Array(cells) };
  for (const slice of slices) {
    for (const field of ['object', 'edit'] as const) {
      const plane = projection[field];
      for (const [offset, length, value] of slice[field]) {
        if (![offset, length, value].every(Number.isInteger)
          || offset < 0 || length < 1 || offset + length > cells || value < 0 || value > levels) {
          throw new RangeError('Voxel run is outside its plane or coverage range');
        }
        for (let i = offset; i < offset+length; i++) plane[i] = Math.max(plane[i], value);
      }
    }
  }
  return projection;
}

const unchanged = [80, 160, 80];
const operationColors = {
  object: { edit: [238, 58, 43], overlap: [114, 88, 50], outline: '#d4473d' },
  complement: { edit: [67, 106, 212], overlap: [51, 127, 137], outline: '#486bd0' },
};

export function projectedColor(object: number, edit: number, operation: VolumeEditData['operation'], gain: number) {
  const coverage = object / levels;
  const correction = Math.min(1, Math.max(0, gain * edit / levels));
  const colors = operationColors[operation];
  return unchanged.map((color, i) => {
    const before = 255 + coverage * (color - 255);
    const after = colors.edit[i] + coverage * (colors.overlap[i] - colors.edit[i]);
    return Math.round(before + correction * (after - before));
  });
}

export function projectedInk(object: number, edit: number, operation: VolumeEditData['operation'], gain: number) {
  const objectFraction = object / levels;
  const editFraction = Math.min(1, Math.max(0, gain * edit / levels));
  const objectOnly = objectFraction * (1 - editFraction);
  const editOnly = editFraction * (1 - objectFraction);
  const overlap = editFraction * objectFraction;
  const coverage = objectOnly + editOnly + overlap;
  if (coverage === 0) return { color: [0, 0, 0], coverage };

  const colors = operationColors[operation];
  const color = unchanged.map((value, index) =>
    (value * objectOnly + colors.edit[index] * editOnly + colors.overlap[index] * overlap) / coverage);
  return { color, coverage };
}

export const outlineColor = (operation: VolumeEditData['operation']) => operationColors[operation].outline;
