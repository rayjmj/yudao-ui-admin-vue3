<template>
  <Teleport to="body">
    <div v-if="modelValue" class="ctx-menu" :style="{left:x+'px',top:y+'px'}" @click.stop>
      <div class="ctx-item" @click="act('copy')">复制</div>
      <div class="ctx-item" @click="act('cut')">剪切</div>
      <div class="ctx-item" @click="act('paste')">粘贴</div>
      <div class="ctx-item" @click="act('duplicate')">复制一份</div>
      <div class="ctx-divider"></div>
      <div class="ctx-item danger" @click="act('delete')">删除</div>
    </div>
    <div v-if="modelValue" class="ctx-mask" @click="emit('update:modelValue', false)"></div>
  </Teleport>
</template>
<script setup lang="ts">
const props = defineProps<{ modelValue: boolean; x: number; y: number; widget?: any }>()
const emit = defineEmits(['update:modelValue','copy','cut','paste','duplicate','delete','lock','to-top','to-bottom'])
function act(name: string) { emit(name as any); emit('update:modelValue', false) }
</script>
<style scoped>
.ctx-mask { position:fixed;inset:0;z-index:9998 }
.ctx-menu { position:fixed;z-index:9999;background:#fff;border:1px solid #e8e8e8;border-radius:6px;padding:4px 0;box-shadow:0 4px 12px rgba(0,0,0,.12);min-width:120px }
.ctx-item { padding:7px 16px;font-size:13px;cursor:pointer;color:#303133 }
.ctx-item:hover { background:#f5f7ff }
.ctx-item.danger { color:#f56c6c }
.ctx-divider { height:1px;background:#f0f0f0;margin:4px 0 }
</style>
