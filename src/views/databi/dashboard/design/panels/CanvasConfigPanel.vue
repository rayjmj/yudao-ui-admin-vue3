<template>
  <div class="canvas-config" style="padding:12px">
    <div class="section-title">画布配置</div>
    <el-form label-width="70px" size="small">
      <el-form-item label="列数">
        <el-input-number :model-value="layoutConfig.cols" :min="12" :max="48" @change="emit('updateLayout',{cols:$event})" />
      </el-form-item>
      <el-form-item label="行高(px)">
        <el-input-number :model-value="layoutConfig.rowHeight" :min="10" :max="100" @change="emit('updateLayout',{rowHeight:$event})" />
      </el-form-item>
      <el-form-item label="间距(px)">
        <el-input-number :model-value="layoutConfig.gap" :min="0" :max="40" @change="emit('updateLayout',{gap:$event})" />
      </el-form-item>
    </el-form>
    <div class="section-title" style="margin-top:16px">全局样式</div>
    <el-form label-width="70px" size="small">
      <el-form-item label="背景色">
        <el-color-picker :model-value="globalStyle.chartBgColor||'#ffffff'" show-alpha @change="emit('updateStyle',{chartBgColor:$event})" />
      </el-form-item>
      <el-form-item label="水印">
        <el-switch :model-value="globalStyle.watermark" @update:model-value="emit('updateStyle',{watermark:$event})" />
      </el-form-item>
      <el-form-item v-if="globalStyle.watermark" label="水印文字">
        <el-input :model-value="globalStyle.watermarkContent" @update:model-value="emit('updateStyle',{watermarkContent:$event})" />
      </el-form-item>
    </el-form>
  </div>
</template>
<script setup lang="ts">
import type { LayoutConfig, GlobalStyle } from '@/databi-core/types'
defineProps<{ layoutConfig: LayoutConfig; globalStyle: GlobalStyle }>()
const emit = defineEmits(['updateLayout','updateStyle'])
</script>
<style
  scoped>
  .section-title {
    margin-bottom: 8px;
    font-size: 12px;
    font-weight: 600;
    color: #909399;
    text-transform: uppercase
  }
</style>
