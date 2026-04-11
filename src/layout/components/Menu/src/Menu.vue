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
          /* 关闭 EP 折叠宽度动画：过渡会给 ul 设 overflow:hidden 且整树 key 随 collapse 重建，易与 Icon 内联 SVG 注入冲突，出现「闪一下后图标没了」 */
          collapseTransition={false}
          uniqueOpened={unref(layout) === 'top' ? false : unref(uniqueOpened)}
          backgroundColor="var(--left-menu-bg-color)"
          textColor="var(--left-menu-text-color)"
          activeTextColor="var(--left-menu-text-active-color)"
          /* 默认仅作兜底；实际 SubMenu 按层级传 popperOffset（见 useRenderMenuItem） */
          /* 与 var.css --menu-flyout-gap、useRenderMenuItem MENU_FLYOUT_GAP_PX 同值 */
          popperOffset={14}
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

  /* 折叠宽度由 EP 与 --left-menu-min-width 共同约束；选中态样式在 __vertical 折叠块内做胶囊形 */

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
      width: var(--left-menu-min-width);
      /* 左右对称留白，条目本身 margin 只上下，避免整条图标列视觉偏左/偏右 */
      padding: 10px 10px;
      box-sizing: border-box;
      --el-menu-base-level-padding: 0px;
      --el-menu-icon-width: 20px;

      & > .#{$elNamespace}-menu-item,
      & > .#{$elNamespace}-sub-menu {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 100%;
        box-sizing: border-box;
      }

      /*
       * menu-item 走 Tooltip，触发区是绝对铺满；sub-menu 走普通 title 行。
       * 两者都要同一套 flex 居中，否则上下看图标会偏左/偏右不一致。
       */
      .#{$elNamespace}-menu-item {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        width: 100%;
        box-sizing: border-box;
      }

      .#{$elNamespace}-menu-tooltip__trigger {
        justify-content: center !important;
        align-items: center !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
      }

      .#{$elNamespace}-sub-menu > .#{$elNamespace}-sub-menu__title {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding-left: 0 !important;
        padding-right: 0 !important;
        width: 100%;
        box-sizing: border-box;
      }

      .#{$elNamespace}-sub-menu__icon-arrow {
        position: absolute !important;
        right: 0 !important;
        width: 0 !important;
        height: 0 !important;
        overflow: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
        margin: 0 !important;
      }

      .#{$elNamespace}-menu-item,
      .#{$elNamespace}-sub-menu > .#{$elNamespace}-sub-menu__title {
        border-radius: 12px;
        margin: 4px 0;
        min-height: 44px;
        overflow: visible;
      }

      /* 选中：左右留白胶囊 + 轻微渐变，避免通栏死板蓝条 */
      .#{$elNamespace}-menu-item.is-active {
        background: linear-gradient(
          145deg,
          rgba(var(--el-color-primary-rgb), 0.82),
          var(--left-menu-bg-active-color)
        ) !important;
        box-shadow:
          0 4px 14px rgba(0, 0, 0, 0.18),
          inset 0 1px 0 rgba(255, 255, 255, 0.12);
        font-weight: 600;
      }

      .#{$elNamespace}-sub-menu.is-active > .#{$elNamespace}-sub-menu__title {
        background: linear-gradient(
          145deg,
          rgba(var(--el-color-primary-rgb), 0.82),
          var(--left-menu-collapse-bg-active-color)
        ) !important;
        box-shadow:
          0 4px 14px rgba(0, 0, 0, 0.18),
          inset 0 1px 0 rgba(255, 255, 255, 0.12);
      }

      .#{$elNamespace}-menu-item.is-active:hover,
      .#{$elNamespace}-sub-menu.is-active > .#{$elNamespace}-sub-menu__title:hover {
        background: linear-gradient(
          145deg,
          rgba(var(--el-color-primary-rgb), 0.88),
          var(--left-menu-bg-active-color)
        ) !important;
      }

      .#{$elNamespace}-menu-item .#{$elNamespace}-icon,
      .#{$elNamespace}-sub-menu__title .#{$elNamespace}-icon {
        font-size: 18px !important;
        line-height: 1 !important;
      }

      /*
       * EP 折叠：.el-menu--collapse > .el-menu-item > span与 sub-menu__title > span
       * 统一 height:0;width:0;visibility:hidden，用于藏标题文案。
       * 我们用 span.v-menu__icon 包图标，也会被藏掉 → 折叠后「图标没了」。
       * 仅恢复图标容器，不动 .v-menu__title。
       */
      .#{$elNamespace}-menu-item > span.v-menu__icon,
      .#{$elNamespace}-sub-menu > .#{$elNamespace}-sub-menu__title > span.v-menu__icon,
      .v-menu__icon {
        display: inline-flex !important;
        align-items: center;
        justify-content: center;
        height: 22px !important;
        width: 22px !important;
        min-height: 22px !important;
        min-width: 22px !important;
        margin-left: auto !important;
        margin-right: auto !important;
        flex-shrink: 0;
        overflow: visible !important;
        visibility: visible !important;
        opacity: 1 !important;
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

/* 二三级弹出层：底色与侧栏一致，避免渐变/泛白；加大层级 z-index 防错位叠影 */
.#{$prefix-cls}--vertical {
  &.el-popper {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
    z-index: var(--menu-popup-z-index) !important;
  }

  &.el-popper.is-light {
    background: transparent !important;
  }

  &.#{$elNamespace}-menu--popup-container,
  .#{$elNamespace}-menu--popup-container {
    padding: 8px !important;
    background: var(--menu-popup-bg) !important;
    border-radius: var(--menu-popup-radius) !important;
    border: 1px solid var(--menu-popup-border) !important;
    box-shadow: var(--menu-popup-shadow) !important;
  }

  .#{$elNamespace}-menu--popup {
    min-width: 216px !important;
    padding: 4px !important;
    border: none !important;
    border-radius: var(--menu-popup-inner-radius) !important;
    background: transparent !important;
    box-shadow: none !important;
  }

  /* 嵌套 SubMenu 的 popper 叠在上一级之上，避免视觉上「糊成一层」 */
  .#{$elNamespace}-menu--popup-container .el-popper.#{$prefix-cls}--vertical {
    z-index: calc(var(--menu-popup-z-index) + 30) !important;
  }

  .#{$elNamespace}-menu-item {
    margin: 3px 6px !important;
    padding: 0 12px !important;
    min-height: 42px !important;
    border-radius: 10px !important;
    color: var(--left-menu-text-color) !important;
    font-size: 14px !important;
    font-weight: 500 !important;
    letter-spacing: 0.02em;
    transition:
      background-color 0.18s ease,
      color 0.18s ease,
      box-shadow 0.18s ease;
  }

  /* 有子级的行：右侧为箭头留足空间，避免三级面板盖住箭头显得乱 */
  .#{$elNamespace}-sub-menu > .#{$elNamespace}-sub-menu__title {
    margin: 3px 6px !important;
    padding: 0 12px !important;
    padding-right: 36px !important;
    min-height: 42px !important;
    border-radius: 10px !important;
    color: var(--left-menu-text-color) !important;
    font-size: 14px !important;
    font-weight: 500 !important;
    letter-spacing: 0.02em;
    transition:
      background-color 0.18s ease,
      color 0.18s ease,
      box-shadow 0.18s ease;
  }

  .#{$elNamespace}-menu-item .#{$elNamespace}-icon,
  .#{$elNamespace}-sub-menu__title .#{$elNamespace}-icon {
    margin-right: 10px !important;
    font-size: 18px !important;
  }

  .#{$elNamespace}-sub-menu__icon-arrow {
    right: 12px !important;
    font-size: 12px !important;
    opacity: 0.55 !important;
  }

  .#{$elNamespace}-menu-item:not(.is-active):hover,
  .#{$elNamespace}-sub-menu:not(.is-disabled) > .#{$elNamespace}-sub-menu__title:hover {
    color: var(--left-menu-text-active-color) !important;
    background-color: rgba(255, 255, 255, 0.08) !important;
  }

  .#{$elNamespace}-menu-item.is-active {
    color: var(--left-menu-text-active-color) !important;
    background: linear-gradient(
      145deg,
      rgba(var(--el-color-primary-rgb), 0.88),
      var(--left-menu-bg-active-color)
    ) !important;
    box-shadow:
      0 4px 16px rgba(0, 0, 0, 0.2),
      inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
    font-weight: 600 !important;
  }

  .#{$elNamespace}-menu-item.is-active:hover {
    background: linear-gradient(
      145deg,
      rgba(var(--el-color-primary-rgb), 0.92),
      var(--left-menu-bg-active-color)
    ) !important;
  }

  .is-active > .#{$elNamespace}-sub-menu__title {
    color: var(--left-menu-text-active-color) !important;
  }

  /* 嵌套子级略缩进，层次更清晰 */
  .#{$elNamespace}-menu .#{$elNamespace}-menu-item,
  .#{$elNamespace}-menu .#{$elNamespace}-sub-menu > .#{$elNamespace}-sub-menu__title {
    margin: 2px 4px !important;
    min-height: 38px !important;
    border-radius: 8px !important;
  }
}

.#{$prefix-cls}--horizontal {
  .is-active {
    & > .el-sub-menu__title {
      color: var(--left-menu-text-active-color) !important;
    }
  }

  .el-sub-menu__title,
  .el-menu-item {
    &:hover {
      color: var(--left-menu-text-active-color) !important;
      background-color: rgba(255, 255, 255, 0.07) !important;
    }
  }

  .el-menu-item.is-active {
    position: relative;
    background-color: var(--left-menu-bg-active-color) !important;

    &:hover {
      background-color: var(--left-menu-bg-active-color) !important;
    }
  }
}
</style>
