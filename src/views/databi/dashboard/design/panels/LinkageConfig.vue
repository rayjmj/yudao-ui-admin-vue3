<template>
  <div class="linkage-config">
    <div class="section-title">图表联动</div>

    <el-form label-width="80px" size="small">
      <el-form-item label="开启联动">
        <el-switch
          :model-value="widget.style.enableLinkage"
          @update:model-value="emit('updateStyle', { enableLinkage: $event })"
        />
      </el-form-item>

      <template v-if="widget.style.enableLinkage">
        <el-form-item label="联动维度">
          <el-input
            :model-value="widget.style.linkageDimension"
            placeholder="字段名，点击图表时以此维度过滤其他图表"
            @update:model-value="emit('updateStyle', { linkageDimension: $event })"
          />
        </el-form-item>
      </template>

      <el-form-item label="跳转链接">
        <el-switch
          :model-value="widget.style.jumpConfig?.enabled"
          @update:model-value="(v) => emit('updateStyle', { jumpConfig: { ...(widget.style.jumpConfig || {}), enabled: v, url: widget.style.jumpConfig?.url || '', openMode: '_blank', params: {} } })"
        />
      </el-form-item>

      <template v-if="widget.style.jumpConfig?.enabled">
        <el-form-item label="跳转 URL">
          <el-input
            :model-value="widget.style.jumpConfig?.url"
            placeholder="https://..."
            @update:model-value="(v) => emit('updateStyle', { jumpConfig: { ...widget.style.jumpConfig!, url: v } })"
          />
        </el-form-item>
        <el-form-item label="打开方式">
          <el-radio-group
            :model-value="widget.style.jumpConfig?.openMode || '_blank'"
            @update:model-value="(v) => emit('updateStyle', { jumpConfig: { ...widget.style.jumpConfig!, openMode: v } })"
          >
            <el-radio-button value="_blank">新标签页</el-radio-button>
            <el-radio-button value="_self">当前页</el-radio-button>
          </el-radio-group>
        </el-form-item>
      </template>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import type { DashboardWidget, StyleConfig } from '@/databi-core/types'
const props = defineProps<{ widget: DashboardWidget }>()
const emit = defineEmits<{
  update: [patch: Partial<DashboardWidget>]
  updateStyle: [patch: Partial<StyleConfig>]
}>()
</script>

<style scoped>
.linkage-config { padding: 4px 0; }

.section-title { margin-bottom: 12px; font-size: 12px; font-weight: 600; color: #909399; }
</style>
