import type { RouteMeta } from 'vue-router'
import { Icon } from '@/components/Icon'
import { useTranslateMenuTitle } from '@/hooks/web/useI18n'

const titleClass =
  'v-menu__title min-w-0 flex-1 text-14px font-medium leading-snug tracking-wide'
const iconWrapClass =
  'v-menu__icon mr-12px flex h-22px w-22px flex-shrink-0 items-center justify-center'

export const useRenderMenuTitle = () => {
  const translateMenuTitle = useTranslateMenuTitle()
  const renderMenuTitle = (meta: RouteMeta) => {
    const { title = 'Please set title', icon } = meta
    const displayTitle = translateMenuTitle(title as string)

    return icon ? (
      <>
        <span class={iconWrapClass}>
          <Icon icon={meta.icon} size={18} />
        </span>
        <span class={titleClass} title={displayTitle}>
          {displayTitle}
        </span>
      </>
    ) : (
      <span class={titleClass} title={displayTitle}>
        {displayTitle}
      </span>
    )
  }

  /**
   * ElMenuItem：须拆成 default(仅图标) + title(文案)，与 Element Plus 折叠态一致。
   * 折叠时 EP 用 Tooltip：触发区只渲染 default，若图标与文字都塞在 default 会导致窄栏布局异常、图标不显示。
   */
  const buildMenuItemSlots = (meta: RouteMeta) => {
    const { title = 'Please set title', icon } = meta
    const displayTitle = translateMenuTitle(title as string)
    const titleSpan = () => (
      <span class={titleClass} title={displayTitle}>
        {displayTitle}
      </span>
    )
    if (icon) {
      return {
        default: () => (
          <span class={iconWrapClass}>
            <Icon icon={icon} size={18} />
          </span>
        ),
        title: titleSpan
      }
    }
    return {
      default: titleSpan
    }
  }

  return {
    renderMenuTitle,
    buildMenuItemSlots
  }
}
