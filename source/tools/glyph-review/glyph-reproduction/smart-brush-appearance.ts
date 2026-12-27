type Stroke = { outlineWidth: number; outlineOpacity: number };
type Divider = { leftWidth: number; rightWidth: number; leftOpacity: number; rightOpacity: number };
type Rims = { innerWidth: number; outerWidth: number; innerPaint: string; outerOpacity: number };
type ArrowAppearance = { centerX: number; rims: Rims };

export interface SmartBrushPublicationAppearance {
  histogram?: Stroke;
  divider?: Divider;
  arrows?: Partial<Record<'above' | 'below', ArrowAppearance>>;
}

function displayCoordinate(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= Number.MAX_SAFE_INTEGER / 8;
}

function width(value: unknown): value is number {
  return displayCoordinate(value) && value >= 0;
}

function opacity(value: unknown): value is number {
  return width(value) && value <= 1;
}

export function brushPublicationAppearance(data: {
  inputKind: 'display-proxy' | 'record';
  publicationAppearance?: SmartBrushPublicationAppearance;
}) {
  const source = data.publicationAppearance;
  if (data.inputKind !== 'display-proxy' || source === undefined) return undefined;
  if (!source || typeof source !== 'object' || Array.isArray(source)) throw Error('原刊线边样式须为对象');
  const { histogram, divider, arrows } = source;
  if (histogram !== undefined && (!histogram || !width(histogram.outlineWidth) || !opacity(histogram.outlineOpacity)))
    throw Error('直方箱边线宽或透明度无效');
  if (divider !== undefined && (!divider || !width(divider.leftWidth) || !width(divider.rightWidth) ||
      !opacity(divider.leftOpacity) || !opacity(divider.rightOpacity))) throw Error('直方箱中隔线样式无效');
  if (arrows !== undefined) {
    if (!arrows || typeof arrows !== 'object' || Array.isArray(arrows)) throw Error('箭头样式须为分方向对象');
    for (const value of [arrows.above, arrows.below]) {
      if (value === undefined) continue;
      const rims = value?.rims;
      if (!displayCoordinate(value?.centerX) || !rims || !width(rims.innerWidth) || !width(rims.outerWidth) ||
          typeof rims.innerPaint !== 'string' || !/^#[\da-f]{6}$/i.test(rims.innerPaint) || !opacity(rims.outerOpacity))
        throw Error('箭头显示坐标或双描边样式无效');
    }
  }
  return source;
}

export function translatedArrowPoints(points: readonly number[][], axisX: number, arrowCenter?: number) {
  if (arrowCenter === undefined) return points.map(point => point.join(',')).join(' ');
  return points.map(([x, y]) => [x + (arrowCenter - axisX), y].join(',')).join(' ');
}
