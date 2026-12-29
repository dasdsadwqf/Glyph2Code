<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { paintAsymmetric, type AsymmetricValues } from '../_shared/asymmetric-tensor';
import{paintAsymmetricField,type AsymmetricFieldData}from'./asymmetric-field';

const props = defineProps<{ values?: AsymmetricValues; displayScale?: number;fieldData?:AsymmetricFieldData }>();
const canvas = ref<HTMLCanvasElement>();const error=ref('');
watchEffect(() => {
  if(!canvas.value)return;try{if(props.fieldData)paintAsymmetricField(canvas.value,props.fieldData);else if(props.values){if(canvas.value.width!==240)canvas.value.width=240;if(canvas.value.height!==240)canvas.value.height=240;paintAsymmetric(canvas.value,props.values,props.displayScale);}error.value='';}catch(e){canvas.value.getContext('2d')?.clearRect(0,0,canvas.value.width,canvas.value.height);error.value=e instanceof Error?e.message:String(e);}
});
</script>

<template>
  <p v-if="error" role="status">{{error}}</p>
  <canvas v-show="!error" ref="canvas" width="240" height="240" role="img"
    aria-label="Asymmetric two-dimensional tensor glyph" data-asymmetric-tensor />
</template>

<style scoped>
canvas { width:240px; display: block; max-width: 100%; margin-inline: auto; height: auto; }
</style>
