<script lang="ts" setup>
import { useAppStore } from '@/store/modules/app'
import { useDesign } from '@/hooks/web/useDesign'
import { useRoute } from 'vue-router'

// eslint-disable-next-line vue/no-reserved-component-names
defineOptions({ name: 'Footer' })

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('footer')
const appStore = useAppStore()
const route = useRoute()

const title = computed(() => appStore.getTitle)
// 数据大屏嵌入页时 Footer 用白色背景
const isEmbedDataV = computed(
  () =>
    String(route.path || '').includes('/dataease/embed') &&
    String(route.query?.busiFlag || '').toLowerCase() === 'datav'
)

// 添加当前年份计算属性
const currentYear = computed(() => new Date().getFullYear())
</script>

<template>
  <div
    :class="[
      prefixCls,
      'h-[var(--app-footer-height)] text-center leading-[var(--app-footer-height)] overflow-hidden',
      isEmbedDataV
        ? 'bg-white text-[#666]'
        : 'bg-[var(--app-content-bg-color)] text-[var(--el-text-color-placeholder)] dark:bg-[var(--el-bg-color)]'
    ]"
  >
    <span class="text-14px">Copyright ©{{ currentYear }} {{ title }}</span>
  </div>
</template>
