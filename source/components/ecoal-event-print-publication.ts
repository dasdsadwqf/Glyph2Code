import type {EcoalEventInput} from './ecoal-event.ts';

export const ecoalEventPrintKey = '40927024dc30-p006-b5e9ac220e:1';

export function ecoalEventPrintPlan(data: EcoalEventInput, key: string) {
  if (key !== ecoalEventPrintKey || data.inputKind !== 'display-proxy' || !data.publication ||
      data.layout.frame[0] !== 236 || data.layout.frame[1] !== 76) return null;
  // The original publication XObject at its 4x PDF placement, and the unchanged review crop.
  const nativeSize = [2604, 1152] as const;
  const grid = [180, 198, 1182, 642] as const;
  const pageBounds = [536, 384, 772, 460] as const;
  return {nativeSize, grid, pageBounds, pageIntersection: pageBounds,
    frameSize: [236, 76] as const, nativeViewBox: [-356, -186, 1002, 444] as const};
}
