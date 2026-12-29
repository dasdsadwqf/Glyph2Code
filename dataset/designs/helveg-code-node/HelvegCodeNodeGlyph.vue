<script setup lang="ts">
import { ref, shallowRef, useId, watch } from 'vue';
import {
  HELVEG_ICON_NOTICE,
  helvegCodeNodeGeometry,
  type HelvegCodeNodeData,
  type HelvegCodeNodeGeometry,
} from './helveg-code-node';

const props = withDefaults(defineProps<{
  data: HelvegCodeNodeData;
  showBody?: boolean;
  showDonut?: boolean;
  showIcon?: boolean;
  showContour?: boolean;
  showCollapse?: boolean;
  showDiagnostics?: boolean;
}>(), {
  showBody: true, showDonut: true, showIcon: true, showContour: true,
  showCollapse: true, showDiagnostics: true,
});

const uid = useId();
const model = shallowRef<HelvegCodeNodeGeometry>();
const error = ref('');

watch(() => props.data, data => {
  try {
    model.value = helvegCodeNodeGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, {deep: true, immediate: true});

function iconTransform(icon: HelvegCodeNodeGeometry['icon']) {
  return `translate(${icon.center[0] - icon.size / 2} ${icon.center[1] - icon.size / 2}) scale(${icon.size / icon.sizeUnits})`;
}
</script>

<template>
  <svg v-if="model" :viewBox="model.viewBox.join(' ')" role="img" :aria-labelledby="`${uid}-title`"
    :data-input-kind="model.inputKind" :data-helveg-id="model.record.id" :data-helveg-entity="model.record.kind"
    :data-helveg-member-state="model.memberState" :data-helveg-member-count="model.memberCount ?? 'unknown'"
    :data-helveg-static-fraction="model.staticFraction" :data-helveg-ring-origin="model.ringOrigin"
    :data-helveg-direct-diagnostic="model.directSeverity ?? 'unknown'"
    :data-helveg-descendant-diagnostic="model.descendantSeverity ?? 'unknown'">
    <title :id="`${uid}-title`">Helveg {{ model.record.typeKind ?? model.record.kind }} {{ model.record.id }},
      Member count {{ model.memberCount ?? 'Unknown' }}, Direct diagnosis {{ model.directSeverity ?? 'Unknown' }},
      Descendant diagnostics {{ model.descendantSeverity ?? 'Unknown' }}.</title>
    <metadata>{{ HELVEG_ICON_NOTICE }}</metadata>
    <rect :width="model.viewBox[2]" :height="model.viewBox[3]" :fill="model.background" />
    <defs>
      <pattern :id="`${uid}-hatch`" patternUnits="userSpaceOnUse" :width="model.hatchWidth" :height="model.hatchWidth"
        :x="model.center[0]" :y="model.center[1] + model.hatchPhase"
        :patternTransform="`rotate(45 ${model.center.join(' ')})`">
        <rect :width="model.hatchWidth" :height="model.hatchWidth / 3" :fill="model.colors.instanceHatch" />
      </pattern>
      <mask v-if="model.shadow" :id="`${uid}-collapse`" maskUnits="userSpaceOnUse"
        x="0" y="0" :width="model.viewBox[2]" :height="model.viewBox[3]">
        <rect :width="model.viewBox[2]" :height="model.viewBox[3]" fill="white" />
        <circle :cx="model.center[0]" :cy="model.center[1]" :r="model.shadow.cutoutRadius" fill="black" />
      </mask>
    </defs>
    <circle v-if="showCollapse && model.shadow" :cx="model.shadow.center[0]" :cy="model.shadow.center[1]"
      :r="model.shadow.radius" :fill="model.colors.shadow" :mask="`url(#${uid}-collapse)`" data-helveg-collapse />
    <circle v-if="showBody" :cx="model.center[0]" :cy="model.center[1]" :r="model.innerRadius"
      :fill="model.colors.body" data-helveg-body />
    <template v-if="showDonut">
      <g v-for="slice in model.slices" :key="slice.kind" :data-helveg-slice="slice.kind">
        <path :d="slice.path" :fill="slice.fill" />
        <path v-if="slice.kind === 'instance'" :d="slice.path" :fill="`url(#${uid}-hatch)`" data-helveg-hatch />
      </g>
    </template>
    <path v-if="showContour && model.contour" :d="model.contour.path" :fill="model.colors.contour"
      fill-rule="evenodd" :data-helveg-contour="model.contour.kind" />
    <g v-if="showIcon" :transform="iconTransform(model.icon)" :fill="model.icon.color"
      :data-helveg-icon="model.icon.key" :data-helveg-filled-icon="model.icon.filled">
      <text v-if="model.icon.fallback" x="7.5" y="10.75" font-size="7" font-family="Arial, sans-serif"
        font-weight="bold" text-anchor="middle">{{ model.icon.fallback }}</text>
      <path v-for="(path, index) in model.icon.paths" :key="index" :d="path" fill-rule="evenodd" />
    </g>
    <template v-if="showDiagnostics">
      <g v-if="model.badge" :transform="iconTransform(model.badge)" :fill="model.badge.color"
        :data-helveg-badge="model.badge.key">
        <path v-for="(path, index) in model.badge.paths" :key="index" :d="path" fill-rule="evenodd" />
      </g>
      <g v-if="model.particles.length" :data-helveg-effect="model.directSeverity">
        <rect v-for="(particle, index) in model.particles" :key="index"
          :x="particle.center[0] - particle.size / 2" :y="particle.center[1] - particle.size / 2"
          :width="particle.size" :height="particle.size" :fill="particle.color" :opacity="particle.opacity"
          :transform="particle.angle ? `rotate(${particle.angle} ${particle.center.join(' ')})` : undefined" />
      </g>
    </template>
  </svg>
  <p v-if="error" role="status" data-helveg-error>{{ error }}</p>
</template>
