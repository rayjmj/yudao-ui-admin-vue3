<script lang="tsx">
import { ElBreadcrumb, ElBreadcrumbItem } from 'element-plus'
import { ref, watch, computed, unref, defineComponent, TransitionGroup } from 'vue'
import { useRouter } from 'vue-router'
import { usePermissionStore } from '@/store/modules/permission'
import { filterBreadcrumb } from './helper'
import { filter, findPath, treeToList } from '@/utils/tree'
import type { RouteLocationNormalizedLoaded, RouteMeta } from 'vue-router'

import { Icon } from '@/components/Icon'
import { useAppStore } from '@/store/modules/app'
import { useDesign } from '@/hooks/web/useDesign'
import { useTranslateMenuTitle } from '@/hooks/web/useI18n'

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('breadcrumb')

const appStore = useAppStore()

// 面包屑图标
const breadcrumbIcon = computed(() => appStore.getBreadcrumbIcon)

export default defineComponent({
  name: 'Breadcrumb',
  setup() {
    const { currentRoute } = useRouter()

    const translateMenuTitle = useTranslateMenuTitle()

    const levelList = ref<AppRouteRecordRaw[]>([])
    const isLinearPath = ref(false)

    const permissionStore = usePermissionStore()

    const menuRouters = computed(() => {
      const routers = permissionStore.getRouters
      return filterBreadcrumb(routers)
    })

    const getBreadcrumb = () => {
      const route = currentRoute.value
      const currentPath = route.matched.slice(-1)[0]?.path ?? route.path

      // 仅 /dataease/embed 需按 dvId 区分（多个嵌入菜单共用同一 path）
      if (currentPath === '/dataease/embed') {
        const dvId = (route.query?.dvId as string) || (route.query?.dvid as string) || ''
        let pathList: AppRouteRecordRaw[] | null = null
        if (dvId) {
          pathList = findPath<AppRouteRecordRaw>(
            unref(menuRouters),
            (node: AppRouteRecordRaw) => {
              if (node.path !== currentPath) return false
              if (node.children?.length) return false
              const q = (node.meta as RouteMeta)?.query as Record<string, string> | undefined
              const nodeDvId = q?.dvId || q?.dvid || ''
              return nodeDvId === dvId
            }
          ) as AppRouteRecordRaw[] | null
        }
        if (pathList && pathList.length > 0) {
          levelList.value = pathList
          isLinearPath.value = true
        } else {
          levelList.value = filter<AppRouteRecordRaw>(unref(menuRouters), (node: AppRouteRecordRaw) => {
            return node.path === currentPath
          })
          isLinearPath.value = false
        }
      } else {
        levelList.value = filter<AppRouteRecordRaw>(unref(menuRouters), (node: AppRouteRecordRaw) => {
          return node.path === currentPath
        })
        isLinearPath.value = false
      }
    }

    const renderBreadcrumb = () => {
      const list = unref(levelList)
      const route = currentRoute.value
      const isEmbedPage = route.path === '/dataease/embed'
      // findPath 返回线性路径 [根,父,叶]，直接使用；filter 返回树结构，需 treeToList 展平
      const breadcrumbList = isLinearPath.value ? list : treeToList<AppRouteRecordRaw[]>(list)
      return breadcrumbList.map((v, index) => {
        const disabled = !v.redirect || v.redirect === 'noredirect'
        // 嵌入页：父级（数据分析、数字大屏等）不响应点击，避免导航报错
        const isParentOnEmbed = isEmbedPage && index < breadcrumbList.length - 1
        const meta = v.meta as RouteMeta
        const query = meta?.query as Record<string, string> | undefined
        const to = (disabled || isParentOnEmbed)
          ? undefined
          : (query && Object.keys(query).length ? { path: v.path, query } : { path: v.path })
        return (
          <ElBreadcrumbItem to={to} key={v.name}>
            {meta?.icon && breadcrumbIcon.value ? (
              <div class="flex items-center">
                <Icon icon={meta.icon} class="mr-[2px]" svgClass="inline-block"></Icon>
                {translateMenuTitle(v?.meta?.title)}
              </div>
            ) : (
              translateMenuTitle(v?.meta?.title)
            )}
          </ElBreadcrumbItem>
        )
      })
    }

    watch(
      () => currentRoute.value,
      (route: RouteLocationNormalizedLoaded) => {
        if (route.path.startsWith('/redirect/')) {
          return
        }
        getBreadcrumb()
      },
      {
        immediate: true
      }
    )

    return () => (
      <ElBreadcrumb separator="/" class={`${prefixCls} flex items-center h-full ml-[10px]`}>
        <TransitionGroup appear enter-active-class="animate__animated animate__fadeInRight">
          {renderBreadcrumb()}
        </TransitionGroup>
      </ElBreadcrumb>
    )
  }
})
</script>

<style lang="scss" scoped>
$prefix-cls: #{$elNamespace}-breadcrumb;

.#{$prefix-cls} {
  :deep(.#{$prefix-cls}__separator) {
    margin: 0 6px;
    font-weight: 300;
    color: var(--el-text-color-placeholder);
    opacity: 0.55;
  }

  :deep(.#{$prefix-cls}__item) {
    display: flex;
    .#{$prefix-cls}__inner {
      display: flex;
      align-items: center;
      font-size: 13px;
      color: var(--top-header-text-color);

      &:hover {
        color: var(--el-color-primary);
      }
    }
  }

  :deep(.#{$prefix-cls}__item):not(:last-child) {
    .#{$prefix-cls}__inner {
      font-weight: 500;
      color: var(--top-header-text-color);

      &:hover {
        color: var(--el-color-primary);
      }
    }
  }

  /* 当前页：中性浅灰底，不偏蓝、不抢主内容 */
  :deep(.#{$prefix-cls}__item):last-child {
    .#{$prefix-cls}__inner {
      display: inline-flex;
      align-items: center;
      padding: 5px 14px;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.01em;
      color: var(--el-text-color-primary) !important;
      background: var(--el-fill-color-light, #ebedf0);
      border: 1px solid rgba(15, 23, 42, 0.06);
      border-radius: 8px;
      box-shadow: none;
      transition:
        color 0.15s ease,
        background-color 0.15s ease,
        border-color 0.15s ease;

      &:hover {
        color: var(--el-text-color-primary) !important;
        background: var(--el-fill-color, #e4e7ed);
        border-color: rgba(15, 23, 42, 0.09);
      }
    }
  }
}

html.dark .#{$prefix-cls} {
  :deep(.#{$prefix-cls}__item):last-child .#{$prefix-cls}__inner {
    color: rgba(248, 250, 252, 0.92) !important;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.1);
    box-shadow: none;

    &:hover {
      color: rgba(248, 250, 252, 0.95) !important;
      background: rgba(255, 255, 255, 0.14);
      border-color: rgba(255, 255, 255, 0.12);
    }
  }
}
</style>
