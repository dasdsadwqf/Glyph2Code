<script lang="ts">
export type PianoNote = [pitch: number, start: number, end: number];
export interface PianoDisplay {
  background: string;
  pitchDomain: [number, number];
  noteHeight: number;
}
export const pitchClasses = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
</script>

<script setup lang="ts">
import { computed } from 'vue';
import palette from '../_shared/piano-palette.json' with { type: 'json' };

const props = defineProps<{ notes: readonly PianoNote[]; steps: number; baseKey: number; display?: PianoDisplay }>();
const fifths = [6, 1, 8, 3, 10, 5, 0, 7, 2, 9, 4, 11];
const notes = computed(() => props.notes.filter(([pitch, start, end]) =>
  Number.isInteger(pitch) && pitch >= 0 && pitch <= 127 && start >= 0 && end > start && end <= props.steps));
const brightness = computed(() => {
  const column = fifths.indexOf(props.baseKey);
  const offsets = notes.value.map(([pitch]) => (fifths.indexOf(pitch % 12) - column + 18) % 12 - 6);
  const denominator = offsets.filter(offset => offset !== 0).length;
  const balance = offsets.filter(offset => offset !== -6).reduce((sum, offset) => sum + Math.sign(offset), 0);
  const tritones = offsets.filter(offset => offset === -6).length;
  return denominator ? (balance + Math.sign(balance) * tritones) / (2 * denominator) + .5 : .5;
});
const background = computed(() => props.display?.background ??
  palette[Math.min(Math.floor(brightness.value * palette.length), palette.length - 1)]);
const foreground = computed(() => {
  const [r, g, b] = [1, 3, 5].map(offset => Number.parseInt(background.value.slice(offset, offset + 2), 16));
  return Math.floor((3*r + 4*g + b)/8) < 127.5 ? '#fff' : '#000';
});
function tickStep(span: number) {
  const magnitude = 10 ** Math.floor(Math.log10(span / 10));
  const ratio = span / (10 * magnitude);
  return magnitude * (ratio >= Math.sqrt(50) ? 10 : ratio >= Math.sqrt(10) ? 5 : ratio >= Math.SQRT2 ? 2 : 1);
}
const markers = computed(() => {
  if (!notes.value.length) return [];
  if (props.display) {
    const { pitchDomain: [low,high], noteHeight } = props.display;
    return notes.value.map(([pitch,start,end]) => ({
      x: 22*start/props.steps, width: 22*(end-start)/props.steps,
      y: 22*(high-pitch)/(high-low)-noteHeight/2, height: noteHeight,
    }));
  }
  const pitches = notes.value.map(note => note[0]);
  let low = Math.min(...pitches);
  let high = Math.max(...pitches);
  while (high - low < 3) {
    low -= 1;
    high += 1;
  }
  const pitchTick = tickStep(high - low + 2);
  low = Math.floor((low - 1) / pitchTick) * pitchTick;
  high = Math.ceil((high + 1) / pitchTick) * pitchTick;
  const timeTick = tickStep(props.steps);
  const span = Math.ceil(props.steps / timeTick) * timeTick;
  const height = 19.2 / (high-low);
  return notes.value.map(([pitch, start, end]) => ({
    x: 1.4 + start / span * 19.2, width: (end - start) / span * 19.2,
    y: 20.6 - (pitch - low + 1) * height, height,
  }));
});
</script>

<template>
  <svg viewBox="0 0 22 22" role="img" aria-label="MAICo piano roll glyph">
    <rect width="22" height="22" :fill="background" data-piano="brightness" :data-value="brightness" />
    <rect v-for="(marker, index) in markers" :key="index" v-bind="marker" :fill="foreground" data-piano="note" />
  </svg>
</template>
