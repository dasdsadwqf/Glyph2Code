const palette = {
  pm10: { background: '#a0d5a3', distance: '#8fa561', direction: '#109517' },
  pm25: { background: '#c2dd9a', distance: '#b1ad58', direction: '#66aa00' },
};

export type ForecastCategory = keyof typeof palette;

export interface ForecastFeature {
  category: ForecastCategory;
  bearing: number | null;
  distanceFraction: number;
  frame: [number, number];
  face: [number, number, number, number];
  directionLength: number;
  directionWidth: number;
}

export function featureGeometry(data: ForecastFeature) {
  const [x, y, width, height] = data.face;
  const cx = x + width / 2;
  const cy = y + height / 2;
  const fraction = Math.min(1, Math.max(0, data.distanceFraction));
  const distanceWidth = width * fraction;
  const distanceHeight = height * fraction;
  const inset = 0.1;
  const angle = (data.bearing ?? 0) * Math.PI / 180;
  // Figure 6 labels north at the top and west at the right.
  return {
    face: { x, y, width, height, rx: width * 0.125, ry: height * 0.125 },
    center: [cx, cy],
    tip: [cx - data.directionLength * Math.sin(angle), cy - data.directionLength * Math.cos(angle)],
    showDirection: data.bearing !== null,
    colors: palette[data.category],
    isDot: fraction <= 0.2,
    distance: {
      x: cx - distanceWidth / 2, y: cy - distanceHeight / 2,
      width: distanceWidth, height: distanceHeight, rx: width * 0.125, ry: height * 0.125,
    },
    centerCutout: {
      x: cx - width * (fraction / 2 - inset), y: cy - height * (fraction / 2 - inset),
      width: width * Math.max(0, fraction - 2 * inset), height: height * Math.max(0, fraction - 2 * inset),
      rx: width * 0.125, ry: height * 0.125,
    },
  };
}
