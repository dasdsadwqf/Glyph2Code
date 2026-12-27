import events from './matchpad-events.json' with { type: 'json' };

export const matchpadEvents = events;
export type MatchpadData = {
  event: string;
  team: 'neutral' | 'home' | 'away';
  variant: 'metaphor' | 'abstract' | 'shape' | 'color';
  value: string | null;
  outcome?: 'success' | 'failure' | null;
  outcomeRadius?: number | null;
  duration?: number | null;
  players?: number[];
  diagramStyle?: 'comparison' | 'parody';
};

export const teamStyles = {
  neutral: { stops: ['#fff','#f6f6f6','#d0d1d4','#b9babc','#acaeb2'], abstract: '#f2f2f2', line: '#b3b3b3' },
  home: { stops: ['#fff5ed','#fde7dc','#f59678','#f05a41','#ed352a'], abstract: '#ffa9a7', line: '#ee7775' },
  away: { stops: ['#eef6ff','#e2effb','#73bee9','#00a2dd','#0099dc'], abstract: '#a3c2db', line: '#749fbd' },
} as const;

export function eventBadge(event: string, value?: string | null) {
  const fallback = matchpadEvents.find(row => row.id === event)?.defaultValue;
  if (!fallback) return null;
  return { text: value || fallback, kind: event === 'territory' ? 'letter' : 'square' };
}

export function durationGeometry(ratio: number | null | undefined, team: MatchpadData['team'], diagram = false) {
  const width = Math.max(0, Number(ratio) || 0) * 256;
  if (diagram) return { y: 277, width, height: 42.6 };
  return { y: team === 'away' ? -44 : 268, width, height: 32 };
}
