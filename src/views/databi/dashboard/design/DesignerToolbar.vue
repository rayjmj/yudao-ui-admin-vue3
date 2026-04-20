<template>
  <div class="designer-toolbar">
    <div class="toolbar-left">
      <el-input :model-value="name" size="small" style="width:200px" placeholder="仪表盘名称" @update:model-value="emit('update:name', $event)" />
      <el-tag :type="status === 'published' ? 'success' : 'info'" size="small">{{ status === 'published' ? '已发布' : '草稿' }}</el-tag>
      <span v-if="dirty" style="font-size:12px;color:#e6a23c">● 未保存</span>
    </div>
    <div class="toolbar-center">
      <el-button-group>
        <el-button :disabled="!canUndo" :icon="Back" size="small" title="撤销 Ctrl+Z" @click="emit('undo')" />
        <el-button :disabled="!canRedo" :icon="Right" size="small" title="重做 Ctrl+Y" @click="emit('redo')" />
      </el-button-group>
    </div>
    <div class="toolbar-right">
      <el-button size="small" :loading="saving" @click="emit('save')">保存</el-button>
      <el-button size="small" type="primary" @click="emit('publish')">发布</el-button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { Back, Right } from '@element-plus/icons-vue'
defineProps<{ name: string; status: string; dirty: boolean; saving: boolean; canUndo: boolean; canRedo: boolean }>()
const emit = defineEmits(['undo','redo','save','publish','update:name'])
</script>
<style scoped>
.designer-toolbar {
  display: flex;
  height: 48px;
  padding: 0 12px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  gap: 12px;
}

.toolbar-left,
.toolbar-center,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
