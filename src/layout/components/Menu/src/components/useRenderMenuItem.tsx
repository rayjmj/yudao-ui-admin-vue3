import { ElSubMenu, ElMenuItem } from 'element-plus'
import qs from 'qs'
import { hasOneShowingChild } from '../helper'
import { isUrl } from '@/utils/is'
import { useRenderMenuTitle } from './useRenderMenuTitle'
import { pathResolve } from '@/utils/routerHelper'

const { renderMenuTitle } = useRenderMenuTitle()

/** 将 path 与 meta.query 拼接为完整导航路径（用于菜单 index） */
const buildMenuIndex = (path: string, meta?: Recordable) => {
  if (!path) return path
  const query = meta?.query
  if (!query || typeof query !== 'object' || Object.keys(query).length === 0) return path
  const sep = path.includes('?') ? '&' : '?'
  return path + sep + qs.stringify(query)
}

export const useRenderMenuItem = () =>
  // allRouters: AppRouteRecordRaw[] = [],
  {
    const renderMenuItem = (routers: AppRouteRecordRaw[], parentPath = '/') => {
      return routers
        .filter((v) => !v.meta?.hidden)
        .map((v) => {
          const meta = v.meta ?? {}
          const { oneShowingChild, onlyOneChild } = hasOneShowingChild(v.children, v)
          const fullPath = isUrl(v.path) ? v.path : pathResolve(parentPath, v.path) // getAllParentPath<AppRouteRecordRaw>(allRouters, v.path).join('/')

          if (
            oneShowingChild &&
            (!onlyOneChild?.children || onlyOneChild?.noShowingChildren) &&
            !meta?.alwaysShow
          ) {
            const itemPath = onlyOneChild ? pathResolve(fullPath, onlyOneChild.path) : fullPath
            const itemMeta = onlyOneChild ? onlyOneChild?.meta : meta
            return (
              <ElMenuItem index={buildMenuIndex(itemPath, itemMeta)}>
                {{
                  default: () => renderMenuTitle(onlyOneChild ? onlyOneChild?.meta : meta)
                }}
              </ElMenuItem>
            )
          } else {
            return (
              <ElSubMenu index={fullPath}>
                {{
                  title: () => renderMenuTitle(meta),
                  default: () => renderMenuItem(v.children!, fullPath)
                }}
              </ElSubMenu>
            )
          }
        })
    }

    return {
      renderMenuItem
    }
  }
