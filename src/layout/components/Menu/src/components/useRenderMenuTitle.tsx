import type { RouteMeta } from 'vue-router'
import { Icon } from '@/components/Icon'
import { useTranslateMenuTitle } from '@/hooks/web/useI18n'

export const useRenderMenuTitle = () => {
  const translateMenuTitle = useTranslateMenuTitle()
  const renderMenuTitle = (meta: RouteMeta) => {
    const { title = 'Please set title', icon } = meta
    const displayTitle = translateMenuTitle(title as string)

    return icon ? (
      <>
        <Icon icon={meta.icon}></Icon>
        <span class="v-menu__title overflow-hidden overflow-ellipsis whitespace-nowrap">
          {displayTitle}
        </span>
      </>
    ) : (
      <span class="v-menu__title overflow-hidden overflow-ellipsis whitespace-nowrap">
        {displayTitle}
      </span>
    )
  }

  return {
    renderMenuTitle
  }
}
