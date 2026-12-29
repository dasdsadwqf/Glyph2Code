<script setup lang="ts">
import {computed} from 'vue';
import {musicThemeGeometry,type MusicThemeData} from '../_shared/music-theme';
const props=defineProps<{data:MusicThemeData;autoExtent?:boolean}>();
const geometry=computed(()=>musicThemeGeometry(props.data,props.autoExtent));
</script>
<template>
 <svg :viewBox="geometry.viewport.join(' ')" role="img" aria-label="Classical music theme glyph">
  <g :transform="geometry.transform" :fill="data.color">
   <ellipse v-if="data.form==='round'" :rx="geometry.head.rx" :ry="geometry.head.ry" :transform="`rotate(${geometry.head.rotation})`" data-music-head />
   <path v-else :d="geometry.head.path" data-music-head />
   <path v-if="geometry.stem" :d="geometry.stem" :stroke="data.color" stroke-width="5.007" stroke-linecap="round" fill="none" data-music-stem />
   <path v-for="(flag,i) in geometry.flags" :key="i" :d="flag" :stroke="data.color" stroke-width="5.244" stroke-linecap="round" fill="none" :data-music-flag="i" />
   <path v-for="(path,i) in geometry.decoration" :key="`d${i}`" :d="path" :fill="data.decoration==='different-key'?'#99969f':'none'" :stroke="data.decoration==='echo'?'#aaa7b0':'none'" stroke-width="4" stroke-linecap="round" data-music-decoration />
  </g>
 </svg>
</template>
