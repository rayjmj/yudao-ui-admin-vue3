<script lang="tsx">
import { PropType } from 'vue'
import { ElMenu, ElScrollbar } from 'element-plus'
import qs from 'qs'
import { useAppStore } from '@/store/modules/app'
import { usePermissionStore } from '@/store/modules/permission'
import { useRenderMenuItem } from './components/useRenderMenuItem'
import { isUrl } from '@/utils/is'
import { useDesign } from '@/hooks/web/useDesign'
import { LayoutType } from '@/types/layout'

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('menu')

export default defineComponent({
  // eslint-disable-next-line vue/no-reserved-component-names
  name: 'Menu',
  props: {
    menuSelect: {
      type: Function as PropType<(index: string) => void>,
      default: undefined
    }
  },
  setup(props) {
    const appStore = useAppStore()

    const layout = computed(() => appStore.getLayout)

    const { push, currentRoute } = useRouter()

    const permissionStore = usePermissionStore()

    const menuMode = computed((): 'vertical' | 'horizontal' => {
      // 竖
      const vertical: LayoutType[] = ['classic', 'topLeft', 'cutMenu']

      if (vertical.includes(unref(layout))) {
        return 'vertical'
      } else {
        return 'horizontal'
      }
    })

    const routers = computed(() =>
      unref(layout) === 'cutMenu' ? permissionStore.getMenuTabRouters : permissionStore.getRouters
    )

    const collapse = computed(() => appStore.getCollapse)

    const uniqueOpened = computed(() => appStore.getUniqueOpened)

    const activeMenu = computed(() => {
      const { meta, path, query } = unref(currentRoute)
      // if set path, the sidebar will highlight the path you set
      if (meta.activeMenu) {
        return meta.activeMenu as string
      }
      // 菜单 index 含 query 时（如 /dataease/embed?dvId=xxx），高亮需匹配完整路径
      if (query && Object.keys(query).length > 0) {
        return path + '?' + qs.stringify(query)
      }
      return path
    })

    const menuSelect = (index: string) => {
      if (props.menuSelect) {
        props.menuSelect(index)
      }
      // 自定义事件：同源或 dataease 路径用 SPA 路由，避免新标签页
      if (isUrl(index)) {
        try {
          const u = new URL(index)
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
        window.open(index)
      } else {
        push(index)
      }
    }

    const renderMenuWrap = () => {
      if (unref(layout) === 'top') {
        return renderMenu()
      } else {
        return <ElScrollbar>{renderMenu()}</ElScrollbar>
      }
    }

    const renderMenu = () => {
      return (
        <ElMenu
          defaultActive={unref(activeMenu)}
          mode={unref(menuMode)}
          collapse={
            unref(layout) === 'top' || unref(layout) === 'cutMenu' ? false : unref(collapse)
          }
          uniqueOpened={unref(layout) === 'top' ? false : unref(uniqueOpened)}
          backgroundColor="var(--left-menu-bg-color)"
          textColor="var(--left-menu-text-color)"
          activeTextColor="var(--left-menu-text-active-color)"
          popperClass={
            unref(menuMode) === 'vertical'
              ? `${prefixCls}-popper--vertical`
              : `${prefixCls}-popper--horizontal`
          }
          onSelect={menuSelect}
        >
          {{
            default: () => {
              const { renderMenuItem } = useRenderMenuItem(unref(menuMode))
              return renderMenuItem(unref(routers))
            }
          }}
        </ElMenu>
      )
    }

    return () => (
      <div
        id={prefixCls}
        class={[
          `${prefixCls} ${prefixCls}__${unref(menuMode)}`,
          'h-[100%] overflow-hidden flex-col bg-[var(--left-menu-bg-color)]',
          {
            'w-[var(--left-menu-min-width)]': unref(collapse) && unref(layout) !== 'cutMenu',
            'w-[var(--left-menu-max-width)]': !unref(collapse) && unref(layout) !== 'cutMenu'
          }
        ]}
      >
        {renderMenuWrap()}
      </div>
    )
  }
})
</script>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-menu;

.#{$prefix-cls} {
  position: relative;
  transition: width var(--transition-time-02);

  /* 垂直侧栏：极细内高光边，和内容区形成材质分界 */
  &.#{$prefix-cls}__vertical {
    box-shadow: inset -1px 0 0 rgba(255, 255, 255, 0.055);
  }

  :deep(.#{$elNamespace}-menu) {
    width: 100% !important;
    border-right: none;

    // 设置选中时子标题的颜色
    .is-active {
      &>.#{$elNamespace}-sub-menu__title {
        color: var(--left-menu-text-active-color) !important;
      }
    }

    // 悬停
    .#{$elNamespace}-sub-menu__title,
    .#{$elNamespace}-menu-item {
      &:hover {
        color: var(--left-menu-text-active-color) !important;
        background-color: rgba(255, 255, 255, 0.07) !important;
      }
    }

    .#{$elNamespace}-menu-item.is-active {
      position: relative;
      color: var(--left-menu-text-active-color) !important;
      background-color: var(--left-menu-bg-active-color) !important;

      &:hover {
        background-color: var(--left-menu-bg-active-color) !important;
      }
    }

    // 子级：不再额外左 padding（层级缩进由 --el-menu-level-padding 控制，避免三级过窄栏里「…」）
    .#{$elNamespace}-menu {
      margin: 0 0 2px 0;
      padding: 2px 0;
      background: transparent !important;

      .#{$elNamespace}-sub-menu__title,
      .#{$elNamespace}-menu-item:not(.is-active) {
        background-color: transparent !important;
      }

      .#{$elNamespace}-sub-menu__title:hover,
      .#{$elNamespace}-menu-item:not(.is-active):hover {
        color: var(--left-menu-text-active-color) !important;
        background-color: rgba(255, 255, 255, 0.075) !important;
      }
    }
  }

  // 折叠时的最小宽度
  :deep(.#{$elNamespace}-menu--collapse) {
    width: var(--left-menu-min-width);

    &>.is-active,
    &>.is-active>.#{$elNamespace}-sub-menu__title {
      position: relative;
      background-color: var(--left-menu-collapse-bg-active-color) !important;
    }
  }

  // 折叠动画的时候，就需要把文字给隐藏掉
  :deep(.horizontal-collapse-transition) {

    // transition: 0s width ease-in-out, 0s padding-left ease-in-out, 0s padding-right ease-in-out !important;
    .#{$prefix-cls}__title {
      display: none;
    }
  }

  // 垂直菜单：留白、圆角、选中投影
  &__vertical {
    :deep(.#{$elNamespace}-menu--vertical:not(.#{$elNamespace}-menu--collapse)) {
      /* 默认20+level*20 在窄侧栏里三级即挤爆；略减以换多语言文案空间，不增加侧栏宽度 */
      --el-menu-base-level-padding: 12px;
      --el-menu-level-padding: 8px;
      --el-menu-icon-width: 20px;

      padding: 8px 10px;
      box-sizing: border-box;

      & > .#{$elNamespace}-sub-menu > .#{$elNamespace}-sub-menu__title,
      & > .#{$elNamespace}-menu-item {
        margin: 3px 0;
        border-radius: 10px;
        min-height: 42px;
        transition:
          background-color 0.2s ease,
          color 0.2s ease,
          box-shadow 0.2s ease;
      }

      .#{$elNamespace}-menu-item.is-active {
        font-weight: 600;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);
      }

      .#{$elNamespace}-menu .#{$elNamespace}-menu-item,
      .#{$elNamespace}-menu .#{$elNamespace}-sub-menu__title {
        margin: 2px 0;
        border-radius: 8px;
        min-height: 38px;
      }

      .#{$elNamespace}-sub-menu__icon-arrow {
        font-size: 11px;
        opacity: 0.48;
      }

      .v-menu__icon {
        opacity: 0.88;
      }

      .#{$elNamespace}-menu-item.is-active .v-menu__icon {
        opacity: 1;
      }

      .#{$elNamespace}-sub-menu.is-opened > .#{$elNamespace}-sub-menu__title .v-menu__icon {
        opacity: 1;
      }
    }

    :deep(.#{$elNamespace}-menu--vertical) {
      &:not(.#{$elNamespace}-menu--collapse) .#{$elNamespace}-sub-menu__title {
        /* 为右侧箭头留位，略小于 EP 默认以多给标题一点宽度 */
        padding-right: 26px;
      }

      .#{$elNamespace}-menu-item {
        padding-right: 8px;
      }
    }

    :deep(.#{$elNamespace}-menu--vertical.#{$elNamespace}-menu--collapse) {
      padding: 8px 6px;

      .#{$elNamespace}-menu-item,
      .#{$elNamespace}-sub-menu > .#{$elNamespace}-sub-menu__title {
        border-radius: 10px;
        margin: 4px 0;
        justify-content: center;
      }
    }
  }

  // 水平菜单
  &__horizontal {
    height: calc(var(--top-tool-height)) !important;

    :deep(.#{$elNamespace}-menu--horizontal) {
      height: calc(var(--top-tool-height));
      border-bottom: none;

      // 重新设置底部高亮颜色
      &>.#{$elNamespace}-sub-menu.is-active {
        .#{$elNamespace}-sub-menu__title {
          border-bottom-color: var(--el-color-primary) !important;
        }
      }

      .#{$elNamespace}-menu-item.is-active {
        position: relative;

        &::after {
          display: none !important;
        }
      }

      .#{$prefix-cls}__title {
        /* stylelint-disable-next-line */
        max-height: calc(var(--top-tool-height) - 2px) !important;
        /* stylelint-disable-next-line */
        line-height: calc(var(--top-tool-height) - 2px);
      }
    }
  }
}
</style>

<style lang="scss">
$prefix-cls: #{$namespace}-menu-popper;

.#{$prefix-cls}--vertical,
.#{$prefix-cls}--horizontal {

  // 设置选中时子标题的颜色
  .is-active {
    &>.el-sub-menu__title {
      color: var(--left-menu-text-active-color) !important;
    }
  }

  // 设置子菜单悬停的高亮和背景色
  .el-sub-menu__title,
  .el-menu-item {
    &:hover {
      color: var(--left-menu-text-active-color) !important;
      background-color: rgba(255, 255, 255, 0.07) !important;
    }
  }

  // 设置选中时的高亮背景
  .el-menu-item.is-active {
    position: relative;
    background-color: var(--left-menu-bg-active-color) !important;

    &:hover {
      background-color: var(--left-menu-bg-active-color) !important;
    }
  }
}
</style>
