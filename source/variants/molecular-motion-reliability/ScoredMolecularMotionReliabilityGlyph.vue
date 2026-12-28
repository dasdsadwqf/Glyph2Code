<script setup lang="ts">
import {createApp,h,nextTick,onMounted,ref} from 'vue';
import MolecularMotionReliabilityGlyph from '../../components/MolecularMotionReliabilityGlyph.vue';
import {molecularPublicationImage,type MolecularPublicationProfile} from '../../components/molecular-arrow-publication';
import {motionReliabilityGeometry,type MolecularMotionData} from '../../components/molecular-motion-reliability';

const props=defineProps<{data:MolecularMotionData; profile?:MolecularPublicationProfile}>();
const canvas=ref<HTMLCanvasElement>();

type Point=readonly [number,number];
type Geometry=ReturnType<typeof motionReliabilityGeometry>;
const points=(values:readonly Point[])=>values.map(([x,y])=>`${x},${y}`).join(' ');

function publishGeometry(target:HTMLCanvasElement,model:Geometry) {
  const arrow=model.arrows[0];
  target.dataset.geometry=JSON.stringify({ribbon:points(model.ribbon.points),arrow:arrow?points(arrow.points):null,
    fill:arrow?.fill??null,stripes:arrow?.stripes.length??0,fitBars:model.errorBars.map(bar=>points(bar.points)),
    fit:model.fitClass??'unknown',energy:model.energyClass??'unknown'});
  target.dataset.ready='true';
}

function paintDisplay(context:CanvasRenderingContext2D,model:Geometry) {
  const path=(vertices:readonly Point[],close=false)=>{
    const p=new Path2D();
    p.moveTo(vertices[0]![0],vertices[0]![1]);
    vertices.slice(1).forEach(([x,y])=>p.lineTo(x,y));
    if (close) p.closePath();
    return p;
  };
  const stroke=(vertices:readonly Point[],width:number,color:string)=>{
    context.lineWidth=width;
    context.strokeStyle=color;
    context.stroke(path(vertices));
  };
  context.fillStyle='#ffffff';
  context.fillRect(0,0,...model.frame);
  context.lineJoin='round';
  stroke(model.ribbon.points,model.ribbon.width+2*model.ribbon.borderWidth,model.ribbon.border);
  stroke(model.ribbon.points,model.ribbon.width,model.ribbon.color);
  for (const bar of model.errorBars) stroke(bar.points,bar.width,bar.color);
  for (const arrow of model.arrows) {
    const surface=path(arrow.points,true);
    context.fillStyle=arrow.fill;
    context.fill(surface);
    context.save();
    context.clip(surface);
    for (const stripe of arrow.stripes) stroke(stripe.points,stripe.width,stripe.color);
    context.restore();
    stroke(arrow.points,arrow.outlineWidth,arrow.outline);
  }
}

onMounted(async () => {
  const target=canvas.value!;
  try {
    const context=target.getContext('2d',{alpha:false});
    if (!context) throw new Error('Screen drawing unavailable');
    const model=motionReliabilityGeometry(props.data);
    if (!props.profile) paintDisplay(context,model);
    else {
      const holder=document.createElement('div');
      const app=createApp({render:()=>h(MolecularMotionReliabilityGlyph,{data:props.data})});
      app.mount(holder);
      try {
        await nextTick();
        const svg=holder.querySelector('svg');
        if (!svg) throw new Error('Screen observation unavailable');
        context.putImageData(await molecularPublicationImage(svg,props.profile),0,0);
      } finally { app.unmount(); }
    }
    publishGeometry(target,model);
  } catch (error) {
    target.dataset.error=String(error);
  }
});
</script>

<template>
  <canvas ref="canvas" width="345" height="590" aria-label="可靠性箭头和轨迹带的屏幕显示" />
</template>
