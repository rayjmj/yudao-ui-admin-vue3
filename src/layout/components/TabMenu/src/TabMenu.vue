<script lang="tsx">
import { usePermissionStore } from '@/store/modules/permission'
import { useAppStore } from '@/store/modules/app'

import { ElScrollbar } from 'element-plus'
import { Icon } from '@/components/Icon'
import { Menu } from '@/layout/components/Menu'
import { pathResolve } from '@/utils/routerHelper'
import { cloneDeep } from 'lodash-es'
import { filterMenusPath, initTabMap, tabPathMap } from './helper'
import { useDesign } from '@/hooks/web/useDesign'
import { useTranslateMenuTitle } from '@/hooks/web/useI18n'
import { isUrl } from '@/utils/is'

const { getPrefixCls, variables } = useDesign()

const prefixCls = getPrefixCls('tab-menu')

export default defineComponent({
  name: 'TabMenu',
  setup() {
    const { push, currentRoute } = useRouter()

    const translateMenuTitle = useTranslateMenuTitle()

    const appStore = useAppStore()

    const collapse = computed(() => appStore.getCollapse)

    const fixedMenu = computed(() => appStore.getFixedMenu)

    const permissionStore = usePermissionStore()

    const routers = computed(() => permissionStore.getRouters)

    const tabRouters = computed(() => unref(routers).filter((v) => !v?.meta?.hidden))

    const setCollapse = () => {
      appStore.setCollapse(!unref(collapse))
    }

    onMounted(() => {
      if (unref(fixedMenu)) {
        const path = `/${unref(currentRoute).path.split('/')[1]}`
        const children = unref(tabRouters).find(
          (v) =>
            (v.meta?.alwaysShow || (v?.children?.length && v?.children?.length > 1)) &&
            v.path === path
        )?.children

        tabActive.value = path
        if (children) {
          permissionStore.setMenuTabRouters(
            cloneDeep(children).map((v) => {
              v.path = pathResolve(unref(tabActive), v.path)
              return v
            })
          )
        }
      }
    })

    watch(
      () => routers.value,
      (routers: AppRouteRecordRaw[]) => {
        initTabMap(routers)
        filterMenusPath(routers, routers)
      },
      {
        immediate: true,
        deep: true
      }
    )

    // 必须与 collapse 严格同步：曾用 setTimeout 延迟显示标题，若在200ms 内再次折叠，过时回调仍会把标题打开，
    // 窄栏里文字+图标挤作一团，表现为一闪正常后图标「消失」。
    const showTitle = computed(() => !unref(collapse))

    // 是否显示菜单
    const showMenu = ref(unref(fixedMenu) ? true : false)

    // tab高亮
    const tabActive = ref('')

    // tab点击事件：同源或 dataease 路径用 SPA 路由，避免新标签页
    const tabClick = (item: AppRouteRecordRaw) => {
      if (isUrl(item.path)) {
        try {
          const u = new URL(item.path)
          const sameOrigin =
            u.origin === window.location.origin ||
            (u.hostname === window.location.hostname && u.pathname.includes('/dataease'))
          if (sameOrigin) {
            push(u.pathname + u.search + u.hash)
            return
          }
        } catch {
          /* ignore */
        }
        window.open(item.path)
        return
      }
      const newPath = item.children ? item.path : item.path.split('/')[0]
      const oldPath = unref(tabActive)
      tabActive.value = item.children ? item.path : item.path.split('/')[0]
      if (item.children) {
        if (newPath === oldPath || !unref(showMenu)) {
          showMenu.value = unref(fixedMenu) ? true : !unref(showMenu)
        }
        if (unref(showMenu)) {
          permissionStore.setMenuTabRouters(
            cloneDeep(item.children).map((v) => {
              v.path = pathResolve(unref(tabActive), v.path)
              return v
            })
          )
        }
      } else {
        push(item.path)
        permissionStore.setMenuTabRouters([])
        showMenu.value = false
      }
    }

    // 设置高亮
    const isActive = (currentPath: string) => {
      const { path } = unref(currentRoute)
      const paths = tabPathMap[currentPath]
      return paths ? paths.includes(path) : false
    }

    const mouseleave = () => {
      if (!unref(showMenu) || unref(fixedMenu)) return
      showMenu.value = false
    }

    return () => (
      <div
        id={`${variables.namespace}-menu`}
        class={[
          prefixCls,
          'relative bg-[var(--left-menu-bg-color)] layout-border__right layout-sidebar',
          {
            'w-[var(--tab-menu-max-width)]': !unref(collapse),
            'w-[var(--tab-menu-min-width)]': unref(collapse)
          }
        ]}
        onMouseleave={mouseleave}
      >
        <ElScrollbar class="!h-[calc(100%-var(--tab-menu-collapse-height))]">
          {/* 顶/侧留白避免首项图标被滚动视口裁切；与折叠 Menu 项的圆角边距一致 */}
          <div class="px-6px pt-10px pb-8px">
            {() => {
              return unref(tabRouters).map((v) => {
                const item = (
                  v.meta?.alwaysShow || (v?.children?.length && v?.children?.length > 1)
                    ? v
                    : {
                        ...(v?.children && v?.children[0]),
                        path: pathResolve(v.path, (v?.children && v?.children[0])?.path as string)
                      }
                ) as AppRouteRecordRaw
                const expanded = unref(showTitle)
                return (
                  <div
                    class={[
                      `${prefixCls}__item`,
                      'text-12px relative flex cursor-pointer flex-col items-center justify-center rounded-[10px] transition-colors duration-200',
                      expanded ? 'py-12px' : 'min-h-44px py-10px',
                      {
                        'is-active': isActive(v.path)
                      }
                    ]}
                    onClick={() => {
                      tabClick(item)
                    }}
                  >
                    <div class="flex h-22px w-22px flex-shrink-0 items-center justify-center">
                      <Icon icon={item?.meta?.icon} size={18}></Icon>
                    </div>
                    {!expanded ? undefined : (
                      <p class="mt-5px break-words px-2px text-center leading-tight">
                        {translateMenuTitle(item.meta?.title)}
                      </p>
                    )}
                  </div>
                )
              })
            }}
          </div>
        </ElScrollbar>
        {appStore.getHamburger ? (
          <div
            class={[
              `${prefixCls}--collapse`,
              'text-center h-[var(--tab-menu-collapse-height)] leading-[var(--tab-menu-collapse-height)] cursor-pointer'
            ]}
            onClick={setCollapse}
          >
            <Icon icon={unref(collapse) ? 'ep:d-arrow-right' : 'ep:d-arrow-left'}></Icon>
          </div>
        ) : undefined}
        <Menu
          class={[
            '!absolute top-0 z-11',
            {
              '!left-[var(--tab-menu-min-width)]': unref(collapse),
              '!left-[var(--tab-menu-max-width)]': !unref(collapse),
              '!w-[var(--left-menu-max-width)]': unref(showMenu) || unref(fixedMenu),
              '!w-0': !unref(showMenu) && !unref(fixedMenu)
            }
          ]}
          style="transition: width var(--transition-time-02), left var(--transition-time-02);"
        ></Menu>
      </div>
    )
  }
})
</script>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-tab-menu;

.#{$prefix-cls} {
  transition: all var(--transition-time-02);

  &__item {
    color: var(--left-menu-text-color);
    transition: all var(--transition-time-02);

    &:not(.is-active):hover {
      color: var(--left-menu-text-active-color);
      background-color: rgba(255, 255, 255, 0.07);
    }
  }

  &--collapse {
    color: var(--left-menu-text-color);
    background-color: var(--left-menu-bg-light-color);
  }

  .is-active {
    color: var(--left-menu-text-active-color);
    background-color: var(--left-menu-bg-active-color);
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
  }

  /* 避免横向裁切圆角选中块（折叠列极窄时） */
  :deep(.el-scrollbar__view) {
    overflow-x: visible;
  }
}
</style>
