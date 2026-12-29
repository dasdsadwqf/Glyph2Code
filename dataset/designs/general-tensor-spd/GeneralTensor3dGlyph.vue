<script setup lang="ts">
import { computed } from 'vue';
import { projectSurface, type Vec3 } from '../_shared/tensor';
import { generalTensor2d } from '../_shared/general-tensor-2d';
import { eigenPairRadial, normalizedTensorAxes, tensorCamera, tensorMesh, type GeneralTensor3dData } from '../_shared/general-tensor-3d';

const props=defineProps<{ values: GeneralTensor3dData }>();
const axes=computed(()=>normalizedTensorAxes(props.values.eigenvalues));
const active=computed(()=>[0,1,2].filter(i=>axes.value[i]>1e-7).sort((a,b)=>axes.value[b]-axes.value[a]));
const camera=computed(()=>tensorCamera(props.values.yaw,props.values.pitch,props.values.roll));
const faces=computed(()=>active.value.length===3
  ? projectSurface(tensorMesh(axes.value,props.values.sharpness),camera.value,[.18,.40,.90]) : []);
const planar=computed(()=>{
  const [a,b]=active.value;
  if (a===undefined) return [];
  if (b===undefined) return [-1,1].map(sign=>{
    const vertex: [number,number,number]=[0,0,0];
    vertex[a]=sign*axes.value[a];
    return camera.value(vertex);
  });
  return generalTensor2d(0,eigenPairRadial(axes.value[a],axes.value[b])).outline.map(([u,v])=>{
    const vertex: [number,number,number]=[0,0,0];
    vertex[a]=u*axes.value[a]; vertex[b]=v*axes.value[a];
    return camera.value(vertex);
  });
});
const eigenstick=computed(()=>{
  if (active.value.length!==2) return undefined;
  const [a,b]=active.value;
  const point: [number,number,number]=[0,0,0];
  point[3-a-b]=axes.value[a]*axes.value[b];
  const projected=camera.value(point);
  const [x,y,z]=projected;
  return z>0 ? { near:projected,far:[-x,-y,-z] as Vec3 }
    : { near:[-x,-y,-z] as Vec3,far:projected };
});
const xy=([x,y]: Vec3)=>`${(44*x).toFixed(4)},${(-44*y).toFixed(4)}`;
const extent=computed(()=>Math.max(68,2.14*Math.max(0,...faces.value.map(f=>f.extent),
  ...planar.value.map(([x,y])=>44*Math.max(Math.abs(x),Math.abs(y))))));
const red=(shade: number)=>`rgb(${Math.round(61+shade*.73)},${Math.round(14+shade*.20)},${Math.round(14+shade*.17)})`;
</script>

<template>
  <svg role="img" aria-label="General three-dimensional tensor glyph" :viewBox="`${-extent/2} ${-extent/2} ${extent} ${extent}`">
    <polygon v-for="(face,i) in faces" :key="i" :points="face.points" :fill="red(face.shade)"
      :stroke="red(face.shade)" stroke-width=".12" data-general-3d-face />
    <polyline v-if="eigenstick" :points="`0,0 ${xy(eigenstick.far)}`" stroke="#89756f" stroke-width=".35" />
    <polygon v-if="active.length === 2" :points="planar.map(xy).join(' ')" fill="#ad3731" data-general-3d-plane />
    <polyline v-if="eigenstick" :points="`0,0 ${xy(eigenstick.near)}`" stroke="#89756f" stroke-width=".35" data-general-3d-stick />
    <polyline v-if="active.length === 1" :points="planar.map(xy).join(' ')" fill="none" stroke="#a63a35"
      stroke-width=".55" data-general-3d-line />
  </svg>
</template>
