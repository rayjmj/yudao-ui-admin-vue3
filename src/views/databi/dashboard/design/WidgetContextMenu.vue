<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="gv-ctx"
      :style="{ left: x + 'px', top: y + 'px' }"
      @click.stop
    >
      <div class="gv-ctx__group">
        <button class="gv-ctx__item" @click="act('copy')">
          <Icon icon="ep:document-copy" :size="13" class="gv-ctx__icon" />
          <span>复制</span><span class="gv-ctx__kbd">Ctrl+C</span>
        </button>
        <button class="gv-ctx__item" @click="act('cut')">
          <Icon icon="ep:scissors" :size="13" class="gv-ctx__icon" />
          <span>剪切</span><span class="gv-ctx__kbd">Ctrl+X</span>
        </button>
        <button class="gv-ctx__item" :disabled="!canPaste" @click="act('paste')">
          <Icon icon="ep:document-add" :size="13" class="gv-ctx__icon" />
          <span>粘贴</span><span class="gv-ctx__kbd">Ctrl+V</span>
        </button>
      </div>
      <div class="gv-ctx__divider"></div>
      <div class="gv-ctx__group">
        <button class="gv-ctx__item" @click="act('rename')">
          <Icon icon="ep:edit" :size="13" class="gv-ctx__icon" /><span>重命名</span>
        </button>
        <button class="gv-ctx__item" @click="act('lock')">
          <Icon :icon="isLocked ? 'ep:unlock' : 'ep:lock'" :size="13" class="gv-ctx__icon" />
          <span>{{ isLocked ? '解锁' : '锁定' }}</span>
        </button>
        <button class="gv-ctx__item" @click="act('hide')">
          <Icon :icon="isHidden ? 'ep:view' : 'ep:hide'" :size="13" class="gv-ctx__icon" />
          <span>{{ isHidden ? '显示' : '隐藏' }}</span>
        </button>
      </div>
      <div class="gv-ctx__divider"></div>
      <div class="gv-ctx__group">
        <button class="gv-ctx__item" @click="act('toTop')"><Icon icon="ep:top" :size="13" class="gv-ctx__icon" /><span>置于顶层</span></button>
        <button class="gv-ctx__item" @click="act('moveUp')"><Icon icon="ep:arrow-up" :size="13" class="gv-ctx__icon" /><span>上移一层</span></button>
        <button class="gv-ctx__item" @click="act('moveDown')"><Icon icon="ep:arrow-down" :size="13" class="gv-ctx__icon" /><span>下移一层</span></button>
        <button class="gv-ctx__item" @click="act('toBottom')"><Icon icon="ep:bottom" :size="13" class="gv-ctx__icon" /><span>置于底层</span></button>
      </div>
      <div class="gv-ctx__divider"></div>
      <div class="gv-ctx__group">
        <button class="gv-ctx__item gv-ctx__item--danger" @click="act('delete')">
          <Icon icon="ep:delete" :size="13" class="gv-ctx__icon" /><span>删除</span><span class="gv-ctx__kbd">Del</span>
        </button>
      </div>
    </div>
    <div v-if="visible" class="gv-ctx__backdrop" @click="emit('close')" @contextmenu.prevent="emit('close')"></div>
  </Teleport>
</template>

<script setup lang="ts">
defineOptions({ name: 'WidgetContextMenu' })
const props = defineProps<{ visible: boolean; x: number; y: number; canPaste?: boolean; isLocked?: boolean; isHidden?: boolean }>()
const emit = defineEmits<{ close: []; action: [type: string] }>()
const act = (type: string) => { emit('action', type); emit('close') }
</script>

<style lang="scss" scoped>
$bg: #1c2233; $border: #2e3a52; $text-1: #e2e8f5; $text-2: #8a94aa; $primary: #4f80ff; $danger: #f56c6c;

.gv-ctx {
  position: fixed; z-index: 9999; min-width: 192px;
  background: $bg; border: 1px solid $border; border-radius: 10px; padding: 5px;
  box-shadow: 0 12px 40px rgba(0,0,0,.65), 0 0 0 1px rgba(255,255,255,.04);
  backdrop-filter: blur(16px);
  animation: ctx-in .1s ease-out;
}
@keyframes ctx-in { from { opacity: 0; transform: scale(.94) translateY(-4px); } to { opacity: 1; transform: scale(1) translateY(0); } }

.gv-ctx__group { display: flex; flex-direction: column; gap: 1px; }
.gv-ctx__item {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 7px 10px; border: none; border-radius: 6px;
  background: transparent; color: $text-1; font-size: 13px; cursor: pointer; text-align: left;
  transition: background .1s;
  &:hover:not(:disabled) { background: rgba(255,255,255,.06); }
  &:disabled { opacity: .35; cursor: not-allowed; }
  &--danger { color: $danger; &:hover:not(:disabled) { background: rgba($danger,.1); } }
}
.gv-ctx__icon { color: $text-2; flex-shrink: 0; .gv-ctx__item--danger & { color: $danger; } }
.gv-ctx__kbd { margin-left: auto; font-size: 10px; color: #3d4a63; background: rgba(255,255,255,.05); padding: 1px 5px; border-radius: 3px; white-space: nowrap; }
.gv-ctx__divider { height: 1px; background: $border; margin: 4px 6px; }
.gv-ctx__backdrop { position: fixed; inset: 0; z-index: 9998; }
</style>
