<template>
  <div class="screen-toolbar">
    <div class="tl">
      <el-input
:model-value="name" size="small" style="

--el-input-bg-color:#252540;--el-input-border-color:#444;--el-input-text-color:#fff;

width:180px;" placeholder="大屏名称" @update:model-value="emit('update:name',$event)" />
      <el-tag :type="status==='published'?'success':'info'" size="small" effect="dark">{{ status==='published'?'已发布':'草稿' }}</el-tag>
    </div>
    <div class="tc">
      <el-button :disabled="!canUndo" size="small" @click="emit('undo')">↩</el-button>
      <el-button :disabled="!canRedo" size="small" @click="emit('redo')">↪</el-button>
      <el-select :model-value="zoom" size="small" style="width:80px" @change="emit('update:zoom',$event)">
        <el-option :value="0.25" label="25%" /><el-option :value="0.5" label="50%" /><el-option :value="0.75" label="75%" /><el-option :value="1" label="100%" /><el-option :value="1.25" label="125%" />
      </el-select>
    </div>
    <div class="tr">
      <el-button size="small" :loading="saving" @click="emit('save')">保存</el-button>
      <el-button size="small" type="primary" @click="emit('publish')">发布</el-button>
    </div>
  </div>
</template>
<script setup lang="ts">
defineProps<{ name:string; status:string; dirty:boolean; saving:boolean; canUndo:boolean; canRedo:boolean; zoom:number }>()
const emit = defineEmits(['undo','redo','save','publish','update:name','update:zoom'])
</script>
<style scoped>
.screen-toolbar {
  display: flex;
  height: 44px;
  padding: 0 12px;
  background: #1a1a2e;
  border-bottom: 1px solid #333;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  gap: 12px
}

.tl,
.tc,
.tr {
  display: flex;
  align-items: center;
  gap: 8px
}
</style>
