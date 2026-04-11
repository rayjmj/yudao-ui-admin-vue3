import type { RouteMeta } from 'vue-router'
import { Icon } from '@/components/Icon'
import { useTranslateMenuTitle } from '@/hooks/web/useI18n'

export const useRenderMenuTitle = () => {
  const translateMenuTitle = useTranslateMenuTitle()
  const renderMenuTitle = (meta: RouteMeta) => {
    const { title = 'Please set title', icon } = meta
    const displayTitle = translateMenuTitle(title as string)

    const titleClass =
      'v-menu__title min-w-0 flex-1 text-14px font-medium leading-snug tracking-wide'
    const iconWrapClass =
      'v-menu__icon mr-12px flex h-22px w-22px flex-shrink-0 items-center justify-center'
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

  return {
    renderMenuTitle
  }
}
