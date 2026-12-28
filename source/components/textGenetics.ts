export type TextGeneticsMode = 'status' | 'fade' | 'ticks' | 'naive' | 'overflow';
export type DocumentStatus = 'none' | 'outside' | 'match' | 'selected';
type Box = [number, number, number, number];

export interface TextDocumentGlyph {
  figure: 'states' | 'search';
  reference: Box;
  frame: Box;
  bar?: Box;
  tickOffset?: number;
  mode: TextGeneticsMode;
  status: DocumentStatus;
  binCount: number;
  hits: number[];
  essentials: number[];
  compatibleAllocations?: number;
}

export function occupiedBins(positions: number[], count: number, overflow: boolean) {
  const slots = Math.max(1, Math.floor(count));
  const initial = positions.filter(Number.isFinite).map(position =>
    Math.max(0, Math.min(slots-1, Math.floor(position*slots)))).sort((a, b) => a-b);
  const occupied = new Set(initial);
  const seen = new Set<number>();
  if (overflow) {
    for (const bin of initial) {
      if (!seen.has(bin)) {
        seen.add(bin);
        continue;
      }
      if (occupied.size === slots) break;
      for (let offset = 1; offset < slots; offset++) {
        const nearest = [bin-offset, bin+offset].find(i => i>=0 && i<slots && !occupied.has(i));
        if (nearest !== undefined) {
          occupied.add(nearest);
          break;
        }
      }
    }
  }
  return [...occupied].sort((a, b) => a-b);
}

function tint(channels: number[], opacity: number) {
  return '#' + channels.map(value => Math.round(255 + (value-255)*opacity).toString(16).padStart(2,'0')).join('');
}

export function phraseAppearance(data: TextDocumentGlyph) {
  const count = data.hits.filter(Number.isFinite).length;
  const slots = Math.max(1, Math.floor(data.binCount));
  const activeStatus = data.mode === 'status';
  const opacity = activeStatus ? ({ none: .1, outside: .4, match: 1, selected: 1 })[data.status]
    : data.mode === 'fade' ? (count>=6 ? 1 : count>=4 ? .66 : count ? .33 : .1) : count ? 1 : .1;
  const background = activeStatus && data.status === 'selected' ? '#ffd150' : tint([0,0,0], opacity);
  const width = (data.bar ?? data.frame)[2];
  const step = width/slots;
  const markerBox = (i: number) => ({ x: step*(i+.1), width: step*.8 });
  const showBins = activeStatus || data.mode === 'naive' || data.mode === 'overflow';
  const markers = showBins ? occupiedBins(data.hits, slots, data.mode==='overflow').map(markerBox) : [];
  const essentials = activeStatus ? occupiedBins(data.essentials, slots, false).map(markerBox) : [];
  const ticks = data.mode === 'ticks' ? Array.from({ length: Math.min(11,count) }, (_, i) =>
    ({ x: width*(146.85-13.75*i)/161 + (data.tickOffset ?? 0), width: width*4.55/161 })) : [];
  return {
    background, markers, essentials, ticks,
    hitColor: tint([154,205,50], opacity),
    essenceColor: tint([255,0,0], opacity),
  };
}
