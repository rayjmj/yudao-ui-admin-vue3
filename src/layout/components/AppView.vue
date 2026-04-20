<script lang="ts" setup>
import { useTagsViewStore } from '@/store/modules/tagsView'
import { useAppStore } from '@/store/modules/app'
import { Footer } from '@/layout/components/Footer'
import { useRoute } from 'vue-router'

defineOptions({ name: 'AppView' })

const appStore = useAppStore()
const route = useRoute()

const layout = computed(() => appStore.getLayout)

// 嵌入页（DataEase 大屏等）去掉 padding，使内容铺满
// fullPage: true 的路由（报表设计器、预览）同样去除 padding 填满可用区域
const isEmbedPage = computed(() =>
  String(route.path || '').includes('/dataease/embed') ||
  route.meta?.fullPage === true
)

const fixedHeader = computed(() => appStore.getFixedHeader)

const footer = computed(() => appStore.getFooter)

const tagsViewStore = useTagsViewStore()

const getCaches = computed((): string[] => {
  return tagsViewStore.getCachedViews
})

const tagsView = computed(() => appStore.getTagsView)

//region 无感刷新
const routerAlive = ref(true)
// 无感刷新，防止出现页面闪烁白屏
const reload = () => {
  routerAlive.value = false
  nextTick(() => (routerAlive.value = true))
}
// 为组件后代提供刷新方法
provide('reload', reload)
//endregion
</script>

<template>
  <section
    :class="[
      'w-full',
      isEmbedPage
        ? [
            'p-0',
            'overflow-hidden',
            'flex flex-col min-h-0',
            footer
              ? '!h-[calc(100vh-var(--top-tool-height)-var(--tags-view-height)-var(--app-footer-height))]'
              : '!h-[calc(100vh-var(--top-tool-height)-var(--tags-view-height))]'
          ]
        : 'p-[var(--app-content-padding)] bg-[var(--app-content-bg-color)] dark:bg-[var(--el-bg-color)]',
      {
        '!min-h-[calc(100vh-var(--top-tool-height)-var(--tags-view-height)-var(--app-footer-height))] pb-0':
          footer && !isEmbedPage
      }
    ]"
  >
    <div :class="isEmbedPage ? 'flex-1 min-h-0 min-w-0 flex flex-col' : ''">
      <router-view v-if="routerAlive">
        <template #default="{ Component, route: routeMatch }">
          <div :class="isEmbedPage ? 'flex-1 min-h-0 min-w-0 block' : undefined">
            <keep-alive :include="getCaches">
              <component v-if="Component" :is="Component" :key="routeMatch.fullPath" />
            </keep-alive>
          </div>
        </template>
      </router-view>
    </div>
  </section>
  <Footer v-if="footer" />
</template>
