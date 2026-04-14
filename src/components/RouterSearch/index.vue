<template>
  <ElDialog v-if="isModal" v-model="showSearch" :show-close="false" :title="t('shared.u.caiDanSouSuo')">
    <el-select
      filterable
      :reserve-keyword="false"
      remote
      :placeholder="t('shared.u.qingShuRuCaiDanNeiRong')"
      :remote-method="remoteMethod"
      style="width: 100%"
      @change="handleChange"
    >
      <el-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
  </ElDialog>
  <div v-else class="app-tool-header-icon-pill" @click.stop="showTopSearch = !showTopSearch">
    <Icon icon="ep:search" :color="color"/>
    <el-select
      @click.stop
      filterable
      :reserve-keyword="false"
      remote
      :placeholder="t('shared.u.qingShuRuCaiDanNeiRong')"
      :remote-method="remoteMethod"
      class="router-search__select overflow-hidden transition-all-600"
      :class="showTopSearch ? '!w-220px ml2' : '!w-0'"
      popper-class="app-tool-header-popper"
      @change="handleChange"
    >
      <el-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
  </div>
</template>

<script lang="ts" setup>
import { propTypes } from '@/utils/propTypes'
import { useI18n } from 'vue-i18n'
import { usePermissionStore } from '@/store/modules/permission'
import { useTranslateMenuTitle } from '@/hooks/web/useI18n'

const { t } = useI18n()
const translateMenuTitle = useTranslateMenuTitle()

defineProps({
  isModal: {
    type: Boolean,
    default: true
  },
  color: propTypes.string.def('')
})

const router = useRouter() // 路由对象
const showSearch = ref(false) // 是否显示弹框
const showTopSearch = ref(false) // 是否显示顶部搜索框
const value: Ref = ref('') // 用户输入的值

// 使用权限过滤后的路由，而非 router.getRoutes()（后者包含所有路由，不区分权限）
const permissionStore = usePermissionStore()

/** 递归展平嵌套路由树，仅收集叶子页面路由（跳过目录/容器路由），同时构建面包屑 */
function flattenRoutes(routes: any[], parentPath = '', breadcrumb: string[] = []): any[] {
  const result: any[] = []
  for (const route of routes) {
    const fullPath = route.path.startsWith('/') ? route.path : `${parentPath}/${route.path}`
    const translatedTitle = translateMenuTitle(route.meta?.title)
    const currentBreadcrumb = [...breadcrumb]
    if (translatedTitle) {
      currentBreadcrumb.push(translatedTitle)
    }
    const hasChildren = route.children && route.children.length > 0
    if (hasChildren) {
      // 有子级 → 目录/容器路由，不加入搜索结果，但继续递归子级
      result.push(...flattenRoutes(route.children, fullPath, currentBreadcrumb))
    } else if (!route.meta?.hidden && route.meta?.title) {
      // 无子级 → 叶子页面路由，加入搜索结果
      result.push({
        ...route,
        path: fullPath,
        meta: { ...route.meta },
        _displayTitle: translatedTitle,
        _breadcrumb: currentBreadcrumb
      })
    }
  }
  return result
}

const routers = computed(() => flattenRoutes(permissionStore.getRouters))

const options = computed(() => {
  if (!value.value) {
    return []
  }
  const keyword = value.value.toLowerCase()
  const list = routers.value.filter((item: any) => {
    // 使用翻译后的显示标题进行匹配，而非原始 i18n key
    const displayTitle = (item._displayTitle || '').toLowerCase()
    // 同时匹配面包屑中的父级标题（如搜"审批"也能匹配"审批 > 发起申请"）
    const breadcrumbText = (item._breadcrumb || []).join(' ').toLowerCase()
    return displayTitle.includes(keyword) || breadcrumbText.includes(keyword)
  })
  return list.map((item) => {
    // 构建显示标签：仅显示标题，不显示路径
    const breadcrumb = item._breadcrumb || []
    const label = breadcrumb.length > 1
      ? breadcrumb.join(' > ')  // 有父级时显示层级：审批中心 > 发起申请
      : item._displayTitle
    return {
      label,
      value: item.path
    }
  })
})

function remoteMethod(data) {
  value.value = data
}

function handleChange(path) {
  router.push({ path })
  hiddenSearch()
  hiddenTopSearch()
}

function hiddenSearch() {
  showSearch.value = false
}

function hiddenTopSearch() {
  showTopSearch.value = false
}

onMounted(() => {
  window.addEventListener('keydown', listenKey)
  window.addEventListener('click', hiddenTopSearch)
})

onUnmounted(() => {
  window.removeEventListener('keydown', listenKey)
  window.removeEventListener('click', hiddenTopSearch)
})

// 监听 ctrl + k
function listenKey(event) {
  if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
    event.preventDefault()
    showSearch.value = !showSearch.value
  }
}

defineExpose({
  openSearch: () => {
    showSearch.value = true
  }
})
</script>

<style lang="scss" scoped>
/* 去掉 el-select 输入框的边框和背景，融入顶栏 */
.router-search__select {
  :deep(.el-input__wrapper) {
    box-shadow: none !important;
    background: transparent !important;
  }
  :deep(.el-input__wrapper:hover) {
    box-shadow: none !important;
  }
  :deep(.el-input__wrapper.is-focus) {
    box-shadow: none !important;
  }
}
</style>
