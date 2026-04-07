import type { RouteMeta } from 'vue-router'
import { Icon } from '@/components/Icon'
import { useTranslateMenuTitle } from '@/hooks/web/useI18n'

export const useRenderMenuTitle = () => {
  const translateMenuTitle = useTranslateMenuTitle()
  const renderMenuTitle = (meta: RouteMeta) => {
    const { title = 'Please set title', icon } = meta
    const displayTitle = translateMenuTitle(title as string)

    const titleClass = 'v-menu__title min-w-0 flex-1'
    return icon ? (
      <>
        <Icon icon={meta.icon}></Icon>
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
