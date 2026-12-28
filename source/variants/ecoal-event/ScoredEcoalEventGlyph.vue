<script setup lang="ts">
import {createApp,h,nextTick,onMounted,ref} from 'vue';
import EcoalEventPrintPublicationGlyph from '../../components/EcoalEventPrintPublicationGlyph.vue';
import {ecoalEventGeometry,type EcoalEventInput} from '../../components/ecoal-event';

type Proxy = Extract<EcoalEventInput,{inputKind:'display-proxy'}>;
type Icon = {path:string;scale:number;hasRim:boolean};
const props=defineProps<{data:Proxy; published:boolean; icon:Icon|null; iconName:string; sourceKey:string}>();
const target=ref<HTMLCanvasElement>();

function paintCard(ctx:CanvasRenderingContext2D,data:Proxy,icon:Icon|null) {
  const g=ecoalEventGeometry(data);
  const p=data.publication!;
  const layout=data.layout;
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,...layout.frame);
  ctx.fillStyle=layout.background;ctx.fillRect(...p.cardBox);
  ctx.strokeStyle=layout.outline;ctx.lineWidth=p.cardStroke;ctx.strokeRect(...p.cardBox);
  if (g.trendShape) {ctx.fillStyle=layout.trendColor;ctx.fill(new Path2D(g.trendShape));}
  ctx.fillStyle=g.stageColor;ctx.fillRect(...p.stageBox);
  ctx.save();ctx.translate(p.sensor.cx,p.sensor.cy);ctx.fillStyle='#ffffff';
  if (icon) {
    ctx.scale(icon.scale,icon.scale);ctx.fill(new Path2D(icon.path),'evenodd');
  } else {
    ctx.beginPath();ctx.arc(0,0,p.sensor.radius,0,2*Math.PI);ctx.strokeStyle='#ffffff';
    ctx.lineWidth=p.sensor.strokeWidth;ctx.stroke();
    ctx.fill(new Path2D(g.sensorShape!));
  }
  ctx.restore();
  ctx.save();ctx.fillStyle=layout.textColor;ctx.filter=`blur(${p.label.edgeSoftness}px)`;
  ctx.font=`${p.label.fontSize}px Arial, sans-serif`;
  ctx.fillText(g.eventPrefix,p.label.prefixX,p.label.baseline);
  ctx.translate(p.label.nameX,p.label.baseline);ctx.scale(...p.label.nameScale);
  ctx.fillText(g.sensorName!,0,0);ctx.restore();
}

function available(canvas:HTMLCanvasElement) {
  if (!canvas.hidden) return Promise.resolve();
  return new Promise<void>((resolve,reject)=>{
    const observer=new MutationObserver(()=>{
      if (!canvas.hidden) {observer.disconnect();clearTimeout(timer);resolve();}
    });
    const timer=setTimeout(()=>{observer.disconnect();reject(new Error('Publication sampler did not finish'));},4000);
    observer.observe(canvas,{attributes:true,attributeFilter:['hidden']});
  });
}

onMounted(async () => {
  const canvas=target.value!;
  try {
    const ctx=canvas.getContext('2d',{alpha:false});
    if (!ctx) throw new Error('Canvas is unavailable');
    if (props.published) {
      const holder=document.createElement('div');
      const app=createApp({render:()=>h(EcoalEventPrintPublicationGlyph,{data:props.data,sourceKey:props.sourceKey})});
      app.mount(holder);
      try {
        await nextTick();
        const native=holder.querySelector('canvas');
        if (!native) throw new Error('Native sampler rejected the registered input');
        await available(native);ctx.drawImage(native,0,0);
      } finally {app.unmount();}
    } else paintCard(ctx,props.data,props.icon);
    canvas.dataset.geometry=JSON.stringify({stage:props.data.observed.stageColor,icon:props.iconName,
       iconRim:props.icon?.hasRim??true,name:props.data.observed.sensorName,
       prefix:props.data.observed.eventKind==='state'?'S':'V',trend:props.data.observed.trend});
    canvas.dataset.ready='true';
  } catch (error) {canvas.dataset.error=String(error);}
});
</script>

<template><canvas ref="target" width="236" height="76" aria-label="ECoalVis 传感器事件" /></template>
