<template><canvas ref="el" :width="width" :height="height" style="display:block;background:#1a1a2e" ></canvas></template>
<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
const props = defineProps<{ width:number; height:number; zoom:number; orientation?:'horizontal'|'vertical' }>()
const el = ref<HTMLCanvasElement>()
function draw() {
  const c = el.value?.getContext('2d'); if(!c) return
  c.clearRect(0,0,props.width,props.height)
  c.fillStyle='#1a1a2e'; c.fillRect(0,0,props.width,props.height)
  c.strokeStyle='#555'; c.fillStyle='#777'; c.font='9px sans-serif'; c.lineWidth=0.5
  const step = props.zoom>=1?20:50
  const total=(props.orientation==='vertical'?props.height:props.width)/props.zoom
  for(let v=0;v<=total;v+=step){
    const px=v*props.zoom
    if(props.orientation==='vertical'){ c.beginPath();c.moveTo(props.width-4,px);c.lineTo(props.width,px);c.stroke();if(v%(step*5)===0){c.save();c.translate(4,px);c.rotate(-Math.PI/2);c.fillText(String(v),0,0);c.restore()} }
    else { c.beginPath();c.moveTo(px,props.height-4);c.lineTo(px,props.height);c.stroke();if(v%(step*5)===0)c.fillText(String(v),px+1,props.height-6) }
  }
}
onMounted(draw); watch(()=>[props.zoom,props.width,props.height],draw)
</script>
