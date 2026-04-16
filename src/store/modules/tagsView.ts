import router from '@/router'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import { getRawRoute, getMenuTitleByFullPath } from '@/utils/routerHelper'
import { defineStore } from 'pinia'
import { store } from '../index'
import { findIndex } from '@/utils'
import { useUserStoreWithOut } from './user'
import { usePermissionStore } from './permission'
import { cloneDeep } from 'lodash-es'

/** sessionStorage 键：切换语言整页刷新前保存的标签 fullPath 列表，用于恢复 */
export const LOCALE_SWITCH_VISITED_PATHS_KEY = 'YUDAO_LOCALE_SWITCH_VISITED_PATHS'

/** sessionStorage 键：浏览器刷新时保存的标签 fullPath 列表，用于恢复 */
export const VISITED_VIEWS_PATHS_KEY = 'YUDAO_VISITED_VIEWS_PATHS'

export interface TagsViewState {
  visitedViews: RouteLocationNormalizedLoaded[]
  cachedViews: Set<string>
  selectedTag?: RouteLocationNormalizedLoaded
}

export const useTagsViewStore = defineStore('tagsView', {
  state: (): TagsViewState => ({
    visitedViews: [],
    cachedViews: new Set(),
    selectedTag: undefined
  }),
  getters: {
    getVisitedViews(): RouteLocationNormalizedLoaded[] {
      return this.visitedViews
    },
    getCachedViews(): string[] {
      return Array.from(this.cachedViews)
    },
    getSelectedTag(): RouteLocationNormalizedLoaded | undefined {
      return this.selectedTag
    }
  },
  actions: {
    /** 将当前标签的 fullPath 列表保存到 sessionStorage，刷新时恢复 */
    _saveVisitedPaths() {
      const paths = this.visitedViews
        .filter((v) => !v.meta?.affix) // affix 标签由 initTags 恢复，无需持久化
        .map((v) => v.fullPath)
      sessionStorage.setItem(VISITED_VIEWS_PATHS_KEY, JSON.stringify(paths))
    },
    // 新增缓存和tag
    addView(view: RouteLocationNormalizedLoaded): void {
      this.addVisitedView(view)
      this.addCachedView()
      this._saveVisitedPaths()
    },
    // 新增tag
    addVisitedView(view: RouteLocationNormalizedLoaded) {
      if (view.meta?.noTagsView) return
      // /dataease/embed 等多 path 共用页面需按 fullPath 匹配菜单标题
      let title = view.meta?.title as string
      if (view.path === '/dataease/embed' && view.fullPath) {
        const permStore = usePermissionStore(store)
        const menuTitle = getMenuTitleByFullPath(permStore.getRouters, view.fullPath)
        if (menuTitle) title = menuTitle
      }
      const resolvedTitle = title || 'no-name'
      const existing = this.visitedViews.find((v) => v.fullPath === view.fullPath)
      if (existing) {
        // 已存在则更新标题（修复共用 path 时标题错误）
        if (existing.meta?.title !== resolvedTitle) {
          existing.meta = { ...existing.meta, title: resolvedTitle }
          existing.title = resolvedTitle
        }
        return
      }
      const visitedView = Object.assign({}, view, {
        title: resolvedTitle,
        meta: { ...view.meta, title: resolvedTitle }
      })

      if (visitedView.meta) {
        const titleSuffixList: string[] = []
        this.visitedViews.forEach((v) => {
          if (v.path === visitedView.path && v.meta?.title === visitedView.meta?.title) {
            titleSuffixList.push(v.meta?.titleSuffix || '1')
          }
        })
        if (titleSuffixList.length) {
          let titleSuffix = 1
          while (titleSuffixList.includes(`${titleSuffix}`)) {
            titleSuffix += 1
          }
          visitedView.meta.titleSuffix = titleSuffix === 1 ? undefined : `${titleSuffix}`
        }
      }

      this.visitedViews.push(visitedView)
    },
    // 新增缓存
    addCachedView() {
      const cacheMap: Set<string> = new Set()
      for (const v of this.visitedViews) {
        const item = getRawRoute(v)
        const needCache = !item.meta?.noCache
        if (!needCache) {
          continue
        }
        const name = item.name as string
        cacheMap.add(name)
      }
      if (Array.from(this.cachedViews).sort().toString() === Array.from(cacheMap).sort().toString())
        return
      this.cachedViews = cacheMap
    },
    // 删除某个
    delView(view: RouteLocationNormalizedLoaded) {
      this.delVisitedView(view)
      this.delCachedView()
      this._saveVisitedPaths()
    },
    // 删除tag
    delVisitedView(view: RouteLocationNormalizedLoaded) {
      for (const [i, v] of this.visitedViews.entries()) {
        if (v.fullPath === view.fullPath) {
          this.visitedViews.splice(i, 1)
          break
        }
      }
    },
    // 删除缓存
    delCachedView() {
      const route = router.currentRoute.value
      const index = findIndex<string>(this.getCachedViews, (v) => v === route.name)
      for (const v of this.visitedViews) {
        if (v.name === route.name) {
          return
        }
      }
      if (index > -1) {
        this.cachedViews.delete(this.getCachedViews[index])
      }
    },
    // 删除所有缓存和tag
    delAllViews() {
      this.delAllVisitedViews()
      this.delCachedView()
      this._saveVisitedPaths()
    },
    // 删除所有tag
    delAllVisitedViews() {
      const userStore = useUserStoreWithOut()

      // const affixTags = this.visitedViews.filter((tag) => tag.meta.affix)
      this.visitedViews = userStore.getUser
        ? this.visitedViews.filter((tag) => tag?.meta?.affix)
        : []
    },
    // 删除其他
    delOthersViews(view: RouteLocationNormalizedLoaded) {
      this.delOthersVisitedViews(view)
      this.addCachedView()
      this._saveVisitedPaths()
    },
    // 删除其他tag
    delOthersVisitedViews(view: RouteLocationNormalizedLoaded) {
      this.visitedViews = this.visitedViews.filter((v) => {
        return v?.meta?.affix || v.fullPath === view.fullPath
      })
    },
    // 删除左侧
    delLeftViews(view: RouteLocationNormalizedLoaded) {
      const index = findIndex<RouteLocationNormalizedLoaded>(
        this.visitedViews,
        (v) => v.fullPath === view.fullPath
      )
      if (index > -1) {
        this.visitedViews = this.visitedViews.filter((v, i) => {
          return v?.meta?.affix || v.fullPath === view.fullPath || i > index
        })
        this.addCachedView()
        this._saveVisitedPaths()
      }
    },
    // 删除右侧
    delRightViews(view: RouteLocationNormalizedLoaded) {
      const index = findIndex<RouteLocationNormalizedLoaded>(
        this.visitedViews,
        (v) => v.fullPath === view.fullPath
      )
      if (index > -1) {
        this.visitedViews = this.visitedViews.filter((v, i) => {
          return v?.meta?.affix || v.fullPath === view.fullPath || i < index
        })
        this.addCachedView()
        this._saveVisitedPaths()
      }
    },
    updateVisitedView(view: RouteLocationNormalizedLoaded) {
      for (let v of this.visitedViews) {
        if (v.fullPath === view.fullPath) {
          v = Object.assign(v, view)
          break
        }
      }
    },
    // 设置当前选中的 tag
    setSelectedTag(tag: RouteLocationNormalizedLoaded) {
      this.selectedTag = tag
    },
    setTitle(title: string, path?: string) {
      for (const v of this.visitedViews) {
        if (v.path === (path ?? this.selectedTag?.path)) {
          v.meta.title = title
          break
        }
      }
    },
    /**
     * 语言切换会 window.location.reload()，visitedViews 丢失；按刷新前保存的 fullPath 顺序恢复标签。
     */
    restoreVisitedViewsOrder(fullPaths: string[]) {
      if (!fullPaths?.length) return
      const prev = [...this.visitedViews]
      this.visitedViews = []
      for (const fp of fullPaths) {
        try {
          const r = router.resolve(fp)
          if (!r.matched.length) continue
          this.addVisitedView(cloneDeep(r) as RouteLocationNormalizedLoaded)
        } catch {
          /* 无效路由跳过 */
        }
      }
      if (this.visitedViews.length === 0) {
        this.visitedViews = prev
      }
      this.addCachedView()
      this._saveVisitedPaths()
      const cur = router.currentRoute.value
      const match = this.visitedViews.find((v) => v.fullPath === cur.fullPath)
      if (match) {
        this.selectedTag = match
      }
    }
  },
  persist: false
})

export const useTagsViewStoreWithOut = () => {
  return useTagsViewStore(store)
}
