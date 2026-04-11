<script lang="ts" setup>
import { computed, onMounted, ref, unref, watch } from 'vue'
import { useAppStore } from '@/store/modules/app'
import { useDesign } from '@/hooks/web/useDesign'

defineOptions({ name: 'Logo' })

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('logo')

const appStore = useAppStore()

const show = ref(true)

const title = computed(() => appStore.getTitle)

const layout = computed(() => appStore.getLayout)

const collapse = computed(() => appStore.getCollapse)

onMounted(() => {
  if (unref(collapse)) show.value = false
})

watch(
  () => collapse.value,
  (collapse: boolean) => {
    if (unref(layout) === 'topLeft' || unref(layout) === 'cutMenu') {
      show.value = true
      return
    }
    if (!collapse) {
      setTimeout(() => {
        show.value = !collapse
      }, 400)
    } else {
      show.value = !collapse
    }
  }
)

watch(
  () => layout.value,
  (layout) => {
    if (layout === 'top' || layout === 'cutMenu') {
      show.value = true
    } else {
      if (unref(collapse)) {
        show.value = false
      } else {
        show.value = true
      }
    }
  }
)
</script>

<template>
  <div>
    <router-link
      :class="[
        prefixCls,
        layout !== 'classic' ? `${prefixCls}__Top` : '',
        layout === 'classic' ? `${prefixCls}--sidebar` : '',
        'flex cursor-pointer decoration-none overflow-hidden relative',
        layout === 'classic'
          ? collapse
            ? '!min-h-[var(--logo-height)] flex-col items-center justify-center py-10px px-8px'
            : '!min-h-[var(--sidebar-logo-height)] flex-col items-center justify-center gap-8px py-14px px-12px h-auto'
          : '!h-[var(--logo-height)] items-center pl-18px pr-12px'
      ]"
      to="/"
    >
      <span
        :class="[
          `${prefixCls}__mark`,
          layout === 'classic'
            ? collapse
              ? `${prefixCls}__mark--sidebar-round ${prefixCls}__mark--sidebar-round--sm`
              : `${prefixCls}__mark--sidebar-round`
            : `${prefixCls}__mark--plain`,
          'shrink-0'
        ]"
      >
        <img :class="`${prefixCls}__img`" src="@/assets/imgs/logo.png" alt="" />
      </span>
      <div
        v-if="show"
        :class="[
          layout === 'classic' ? 'w-full max-w-[min(200px,92%)] min-w-0 shrink px-4px' : 'min-w-0 flex-1 pl-12px',
          layout === 'classic' ? `${prefixCls}__brand` : '',
          layout === 'classic' ? '' : 'text-16px font-semibold tracking-wide',
          {
            'text-[var(--logo-title-text-color)]': layout === 'classic',
            'text-[var(--top-header-text-color)]':
              layout === 'topLeft' || layout === 'top' || layout === 'cutMenu'
          }
        ]"
      >
        <span
          v-if="layout === 'classic'"
          class="block truncate text-center text-15px font-semibold leading-tight"
        >
          {{ title }}
        </span>
        <template v-else>{{ title }}</template>
      </div>
    </router-link>
  </div>
</template>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-logo;

.#{$prefix-cls} {
  &__mark {
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
  }

  &__img {
    display: block;
    width: auto;
    height: auto;
    max-width: calc(100% - 8px);
    max-height: calc(100% - 8px);
    object-fit: contain;
  }

  /* 侧栏：圆形放大 Logo，内图等比不拉伸 */
  &__mark--sidebar-round {
    flex-shrink: 0;
    width: 56px;
    height: 56px;
    overflow: hidden;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.22);
    background-color: #fff;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18);
  }

  &__mark--sidebar-round--sm {
    width: 42px;
    height: 42px;
    border-width: 1px;
    box-shadow: 0 1px 6px rgba(0, 0, 0, 0.14);
  }

  /* 顶栏等浅色背景：无底板，圆形与侧栏一致风格略小 */
  &__mark--plain {
    width: calc(var(--logo-height) - 14px);
    height: calc(var(--logo-height) - 14px);
    overflow: hidden;
    border-radius: 50%;
    border: none;
    background: transparent;
    box-shadow: none;
  }

  &__mark--plain .#{$prefix-cls}__img {
    max-width: calc(var(--logo-height) - 10px);
    max-height: calc(var(--logo-height) - 10px);
  }

  /* 侧栏：底部分界用渐变发丝线，避免厚重色条 */
  &--sidebar::after {
    position: absolute;
    right: 14px;
    bottom: 0;
    left: 14px;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent 0%,
      rgba(255, 255, 255, 0.14) 35%,
      rgba(255, 255, 255, 0.14) 65%,
      transparent 100%
    );
    content: '';
  }

  &__brand {
    letter-spacing: 0.04em;
  }

}
</style>
