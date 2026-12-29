<script lang="ts">
export const actionPalette = {
  pink: '#fbcde4', blue: '#80b0d2', orange: '#fcb461', green: '#b3de69',
  purple: '#bdb9da', gray: '#444444', salmon: '#fa8071', mint: '#8dd2c6',
} as const;
export type SessionAction = keyof typeof actionPalette;
</script>

<script setup lang="ts">
defineProps<{ kind: SessionAction }>();
</script>

<template>
  <svg viewBox="-1 -1 15 20" role="img" aria-label="Session event glyph" data-session-action>
    <path d="M6 0H7L13 9L7 18H6L0 9Z" :fill="actionPalette[kind]" />
  </svg>
</template>
