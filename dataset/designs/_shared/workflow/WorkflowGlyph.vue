<script setup lang="ts">
import { computed } from 'vue';
import { workflowPlanGeometry, workflowLoadGeometry, type WorkflowPlanData, type WorkflowLoadData } from './workflowGlyph';
const props = defineProps<{ plan?: WorkflowPlanData; load?: WorkflowLoadData }>();
const planGeometry = computed(() => props.plan && workflowPlanGeometry(props.plan));
const loadGeometry = computed(() => props.load && workflowLoadGeometry(props.load));
</script>

<template>
  <svg v-if="plan && planGeometry" :viewBox="`0 0 ${plan.frame.join(' ')}`" role="img" aria-label="FlowForge subtask plan">
    <rect width="100%" height="100%" fill="white" />
    <path v-for="arc in planGeometry.arcs" :key="`${arc.step}-${arc.lane}`" :data-workflow-step="arc.step"
          :data-workflow-lane="arc.lane" :d="arc.path" :fill="plan.color" />
  </svg>
  <svg v-else-if="load && loadGeometry" :viewBox="`0 0 ${load.frame.join(' ')}`" role="img" aria-label="FlowForge agent calls">
    <rect width="100%" height="100%" fill="white" />
    <rect v-for="(bar,i) in loadGeometry.bars" :key="i" :data-workflow-call="i" v-bind="bar" :fill="loadGeometry.fill"
          :stroke="loadGeometry.stroke" :stroke-width="loadGeometry.strokeWidth" />
  </svg>
</template>
