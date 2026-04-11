<script lang="ts" setup>
import { propTypes } from '@/utils/propTypes'
import { isNumber } from '@/utils/is'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'Dialog' })

const slots = useSlots()
const emits = defineEmits(['update:modelValue'])

const props = defineProps({
  modelValue: propTypes.bool.def(false),
  title: propTypes.string.def('Dialog'),
  fullscreen: propTypes.bool.def(true),
  width: propTypes.oneOfType([String, Number]).def('40%'),
  scroll: propTypes.bool.def(false), // 是否开启滚动条。如果是的话，按照 maxHeight 设置最大高度
  maxHeight: propTypes.oneOfType([String, Number]).def('400px')
})

const getBindValue = computed(() => {
  const delArr: string[] = ['fullscreen', 'title', 'maxHeight', 'appendToBody']
  const attrs = useAttrs()
  const obj = { ...attrs, ...props }
  for (const key in obj) {
    if (delArr.indexOf(key) !== -1) {
      delete obj[key]
    }
  }
  return obj
})

const isFullscreen = ref(false)

const toggleFull = () => {
  isFullscreen.value = !unref(isFullscreen)
}

const dialogHeight = ref(isNumber(props.maxHeight) ? `${props.maxHeight}px` : props.maxHeight)

watch(
  () => isFullscreen.value,
  async (val: boolean) => {
    await nextTick()
    if (val) {
      const windowHeight = document.documentElement.offsetHeight
      dialogHeight.value = `${windowHeight - 55 - 60 - (slots.footer ? 63 : 0)}px`
    } else {
      dialogHeight.value = isNumber(props.maxHeight) ? `${props.maxHeight}px` : props.maxHeight
    }
  },
  {
    immediate: true
  }
)

const dialogStyle = computed(() => {
  return {
    maxHeight: unref(dialogHeight),
    minHeight: '120px'
  }
})

const closing = ref(false)

function closeHandler() {
  emits('update:modelValue', false)
  closing.value = true
}

function closedHandler() {
  closing.value = false
}
</script>

<template>
  <ElDialog
    v-bind="getBindValue"
    :close-on-click-modal="true"
    :fullscreen="isFullscreen"
    :width="width"
    align-center
    destroy-on-close
    lock-scroll
    draggable
    class="com-dialog"
    modal-class="com-dialog-overlay"
    :show-close="false"
    @close="closeHandler"
    @closed="closedHandler"
  >
    <template #header="{ close }">
      <div class="com-dialog__header-bar relative flex min-h-56px items-center justify-between pl-20px pr-52px">
        <div class="com-dialog__title-wrap min-w-0 flex-1 pr-12px">
          <slot name="title">
            <span class="com-dialog__title-text">{{ title }}</span>
          </slot>
        </div>
        <div
          class="absolute right-16px top-1/2 flex h-56px -translate-y-1/2 items-center gap-2"
        >
          <Icon
            v-if="fullscreen"
            class="is-hover cursor-pointer"
            :icon="isFullscreen ? 'radix-icons:exit-full-screen' : 'radix-icons:enter-full-screen'"
            color="var(--el-color-info)"
            hover-color="var(--el-color-primary)"
            @click="toggleFull"
          />
          <Icon
            class="is-hover cursor-pointer"
            icon="ep:close"
            hover-color="var(--el-color-primary)"
            color="var(--el-color-info)"
            @click.stop="close"
          />
        </div>
      </div>
    </template>

    <ElScrollbar v-if="scroll" :style="dialogStyle">
      <slot></slot>
    </ElScrollbar>
    <slot v-else></slot>
    <template v-if="slots.footer" #footer>
      <div
        class="com-dialog__footer-inner"
        :style="{ 'pointer-events': closing ? 'none' : 'auto' }"
      >
        <slot name="footer"></slot>
      </div>
    </template>
  </ElDialog>
</template>

<style lang="scss">
/* 蒙版：透明，仅保留点击拦截与居中布局，不压暗/不磨砂背景 */
.#{$elNamespace}-overlay.com-dialog-overlay {
  --#{$elNamespace}-overlay-color: transparent;
  --#{$elNamespace}-overlay-color-lighter: transparent;
  background-color: transparent !important;
  backdrop-filter: none;
}

html.dark .#{$elNamespace}-overlay.com-dialog-overlay {
  --#{$elNamespace}-overlay-color: transparent;
  --#{$elNamespace}-overlay-color-lighter: transparent;
  background-color: transparent !important;
  backdrop-filter: none;
}

/* align-center 时 EP 给 overlay-dialog 设 display:flex 但未设交叉轴对齐，子项会 stretch拉高；同时用 margin:auto 居中 */
.#{$elNamespace}-overlay.com-dialog-overlay .#{$elNamespace}-overlay-dialog {
  align-items: center;
  justify-content: center;
}

.com-dialog.#{$elNamespace}-dialog {
  /* 禁止 margin:0 !important：会盖掉 is-align-center 的 margin:auto，弹窗会黏在视口左上 */
  padding: 0;
  overflow: hidden;
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 14px;
  box-shadow:
    0 28px 56px rgba(15, 23, 42, 0.16),
    0 10px 24px rgba(15, 23, 42, 0.1),
    0 0 0 1px rgba(255, 255, 255, 0.06) inset;

  .#{$elNamespace}-dialog__header {
    margin: 0;
    padding: 0;
    margin-right: 0 !important;
    border-bottom: 1px solid rgba(15, 23, 42, 0.1);
    background: color-mix(in srgb, var(--el-fill-color-light) 72%, var(--el-bg-color));
  }

  .#{$elNamespace}-dialog__body {
    padding: 16px 20px 18px !important;
    background-color: var(--el-bg-color);
  }

  .#{$elNamespace}-dialog__footer {
    padding: 0 !important;
    border-top: 1px solid rgba(15, 23, 42, 0.08);
    background: color-mix(in srgb, var(--el-fill-color-blank) 50%, var(--el-bg-color));
  }

  .#{$elNamespace}-dialog__headerbtn {
    top: 0;
  }
}

.com-dialog__title-text {
  display: block;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: -0.02em;
  color: var(--el-text-color-primary);
}

.com-dialog__footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  padding: 12px 20px 16px;
}

html.dark .com-dialog.#{$elNamespace}-dialog {
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow:
    0 28px 64px rgba(0, 0, 0, 0.55),
    0 0 0 1px rgba(255, 255, 255, 0.06) inset;

  .#{$elNamespace}-dialog__header {
    background: rgba(255, 255, 255, 0.06);
    border-bottom-color: rgba(255, 255, 255, 0.1);
  }

  .#{$elNamespace}-dialog__footer {
    border-top-color: rgba(255, 255, 255, 0.1);
    background: rgba(0, 0, 0, 0.22);
  }
}

/* 全屏时弱化装饰边框，避免与视口边缘打架 */
.com-dialog.#{$elNamespace}-dialog.is-fullscreen {
  border-radius: 0;
  border: none;
  box-shadow: none;
}
</style>
