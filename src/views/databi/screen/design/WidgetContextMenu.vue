<template>
  <Teleport to="body">
    <div v-if="modelValue" class="ctx-menu" :style="{left:x+'px',top:y+'px'}">
      <div class="ctx-item" @click="act('copy')">复制</div>
      <div class="ctx-item" @click="act('cut')">剪切</div>
      <div class="ctx-item" @click="act('paste')">粘贴</div>
      <div class="ctx-item" @click="act('duplicate')">复制一份</div>
      <div class="ctx-divider"></div>
      <div class="ctx-item" @click="act('to-front')">置顶</div>
      <div class="ctx-item" @click="act('bring-forward')">上移一层</div>
      <div class="ctx-item" @click="act('send-backward')">下移一层</div>
      <div class="ctx-item" @click="act('to-back')">置底</div>
      <div class="ctx-divider"></div>
      <div class="ctx-item danger" @click="act('delete')">删除</div>
    </div>
    <div v-if="modelValue" class="ctx-mask" @click="emit('update:modelValue',false)"></div>
  </Teleport>
</template>
<script setup lang="ts">
const props = defineProps<{ modelValue:boolean;x:number;y:number;component?:any }>()
const emit = defineEmits(['update:modelValue','copy','cut','paste','duplicate','delete','to-front','to-back','bring-forward','send-backward'])
function act(name:string){emit(name as any);emit('update:modelValue',false)}
</script>
<style scoped>
.ctx-mask {
  position: fixed;
  inset: 0;
  z-index: 9998
}

.ctx-menu {
  position: fixed;
  z-index: 9999;
  min-width: 130px;
  padding: 4px 0;
  background: #252540;
  border: 1px solid #444;
  border-radius: 6px;
  box-shadow: 0 4px 16px rgb(0 0 0 / 40%)
}

.ctx-item {
  padding: 7px 16px;
  font-size: 12px;
  color: #e0e0e0;
  cursor: pointer
}

.ctx-item:hover {
  background: #3a3a5e
}

.ctx-item.danger {
  color: #f56c6c
}

.ctx-divider {
  height: 1px;
  margin: 4px 0;
  background: #444
}
</style>
