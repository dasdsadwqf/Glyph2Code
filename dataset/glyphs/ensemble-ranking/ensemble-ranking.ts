import palette from '../_shared/ensemble-rank-palette.json' with { type: 'json' };

export interface RankingRow {
  mode: 'gap' | 'table' | 'width';
  frame: [number, number];
  left: number;
  top: number;
  height: number;
  width: number;
  gap: number;
  score: number;
  sourceScore: number;
  attributes: number[];
  tableWidths?: number[];
  tableStarts?: number[];
  columnEdges?: number[];
}

export function rankAttributeColor(value: number) {
  const p = Math.max(0, Math.min(palette.length - 1, (value + 1) * (palette.length - 1) / 2));
  const i = Math.min(palette.length - 2, Math.floor(p));
  const rgb = palette[i]!.map((channel,j) => Math.round(channel + (palette[i+1]![j]!-channel)*(p-i)));
  return `rgb(${rgb.join(' ')})`;
}

export function rankingBars(row: RankingRow) {
  const score = Math.max(0, Math.min(1, row.score));
  // The six printed scores and widths imply about 165 pixels per score unit.
  const width = row.mode === 'width' ? row.width + 165 * (score - row.sourceScore) : row.width;
  const part = Math.max(0, width) / row.attributes.length;
  return row.attributes.map((value,i) => ({
    x: row.mode === 'table' ? row.tableStarts?.[i] ?? row.left : row.left+i*part,
    width: row.mode === 'table' ? row.tableWidths?.[i] ?? 0 : Math.max(0,part-row.gap),
    y: row.top, height: row.height, fill: rankAttributeColor(value),
  }));
}
