<template>
  <div style="padding:12px;color:#e0e0e0">
    <div class="st">画布尺寸</div>
    <el-form label-width="50px" size="small">
      <el-form-item label="宽度"><el-input-number :model-value="canvasWidth" :min="320" @change="emit('update',{canvasWidth:$event})" /></el-form-item>
      <el-form-item label="高度"><el-input-number :model-value="canvasHeight" :min="240" @change="emit('update',{canvasHeight:$event})" /></el-form-item>
    </el-form>
    <div class="st" style="margin-top:16px">背景</div>
    <el-radio-group :model-value="background.type" size="small" @update:model-value="emit('updateBg',{type:$event})">
      <el-radio-button value="color">纯色</el-radio-button>
      <el-radio-button value="image">图片</el-radio-button>
      <el-radio-button value="gradient">渐变</el-radio-button>
    </el-radio-group>
    <div style="margin-top:8px">
      <el-color-picker v-if="background.type==='color'" :model-value="background.color||'#0d1117'" @change="emit('updateBg',{color:$event})" />
      <el-input v-else-if="background.type==='image'" :model-value="background.image" placeholder="图片URL" size="small" @update:model-value="emit('updateBg',{image:$event})" />
      <el-input v-else :model-value="background.gradient" placeholder="CSS渐变，如 linear-gradient(135deg,#0d1117,#1a1a2e)" size="small" @update:model-value="emit('updateBg',{gradient:$event})" />
    </div>
  </div>
</template>
<script setup lang="ts">
import type { BackgroundConfig } from '@/databi-core/types'
defineProps<{ canvasWidth: number; canvasHeight: number; background: BackgroundConfig }>()
const emit = defineEmits(['update', 'updateBg'])
</script>
<style
  scoped>
  .st {
    margin-bottom: 8px;
    font-size: 11px;
    font-weight: 600;
    color: rgb(255 255 255 / 40%);
    text-transform: uppercase
  }
</style>
