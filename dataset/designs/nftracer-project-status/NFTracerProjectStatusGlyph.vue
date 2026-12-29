<script setup lang="ts">
import { computed, useId } from 'vue';
import { nftracerProjectStatusGeometry, type NFTracerProjectStatusInput } from './nftracer-project-status';

const props = defineProps<{ data: NFTracerProjectStatusInput }>();
const state = computed<{ geometry: ReturnType<typeof nftracerProjectStatusGeometry> | null; error: string }>(previous => {
  try {
    return { geometry: nftracerProjectStatusGeometry(props.data), error: '' };
  } catch (reason) {
    return { geometry: previous?.geometry ?? null, error: reason instanceof Error ? reason.message : String(reason) };
  }
});
const g = computed(() => state.value.geometry);
const logoClip = 'project-status-' + useId().replaceAll(':', '');
</script>

<template>
  <svg v-if="g" xmlns="http://www.w3.org/2000/svg" :viewBox="'0 0 '+g.frame.join(' ')" overflow="hidden"
    role="img" :aria-label="g.projectName ? 'NFTracer project status ·'+g.projectName : 'NFTracer project status'"
    :data-input-kind="g.inputKind" :data-project-role-total="g.total ?? 'unknown'">
    <rect width="100%" height="100%" fill="white" />
    <path v-for="arc in g.arcs" :key="arc.id" :d="arc.d" :fill="arc.color" :data-project-metric="arc.id"
      :data-project-value="arc.value ?? 'unknown'" :data-project-sweep="arc.sweep"><title>{{ arc.label }}</title></path>
    <g fill="none" stroke="#595959" :stroke-width="g.layout.outerStroke" data-project-outer-track>
      <circle :cx="g.layout.center[0]" :cy="g.layout.center[1]" :r="g.layout.outerRadius" />
      <circle :cx="g.layout.center[0]" :cy="g.layout.center[1]" :r="g.layout.innerRadius" />
      <line v-for="line in g.dividers" :key="line.id" :x1="line.from.x" :y1="line.from.y" :x2="line.to.x" :y2="line.to.y" />
    </g>
    <path v-for="slice in g.slices" :key="slice.role" :d="slice.d" :fill="slice.color"
      :data-project-role="slice.role" :data-project-share="slice.share" />
    <circle v-if="g.logoCells.length || g.slices.length" :cx="g.layout.logoCenter[0]" :cy="g.layout.logoCenter[1]"
      :r="g.layout.logoRadius" fill="#648596" data-project-logo-background />
    <defs><clipPath :id="logoClip">
      <circle :cx="g.layout.logoCenter[0]" :cy="g.layout.logoCenter[1]" :r="g.layout.logoRadius" />
    </clipPath></defs>
    <g v-if="g.logoCells.length" :clip-path="'url(#'+logoClip+')'" data-project-logo>
      <rect v-for="(cell,index) in g.logoCells" :key="index" v-bind="cell" data-project-logo-cell />
    </g>
    <g v-if="g.guides" data-project-publication-guides>
      <g v-for="leader in g.guides.leaders" :key="leader.id" :fill="leader.color" :data-project-guide="leader.id">
        <rect :x="Math.min(leader.center[0],leader.endX)" :y="leader.center[1]-leader.width/2"
          :width="Math.abs(leader.center[0]-leader.endX)" :height="leader.width" />
        <circle :cx="leader.center[0]" :cy="leader.center[1]" :r="leader.radius" />
      </g>
      <g fill="#595959" data-project-scale-guide>
        <path :d="g.guides.scale.path" fill="none" stroke="#595959" :stroke-width="g.guides.scale.width" />
        <polygon :points="g.guides.scale.tip" />
        <text v-for="label in g.guides.labels" :key="label.text" :x="label.position[0]" :y="label.position[1]"
          :font-size="label.size" :text-anchor="label.anchor" font-family="Segoe UI, Arial, sans-serif"
          stroke="#595959" :stroke-width="label.strokeWidth ?? 0">{{ label.text }}</text>
      </g>
    </g>
  </svg>
  <p v-if="state.error" role="alert" data-project-status-error>{{ state.error }}</p>
</template>
