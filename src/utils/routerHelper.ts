import type { RouteLocationNormalized, Router, RouteRecordNormalized } from 'vue-router'
import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'
import { isUrl } from '@/utils/is'
import { cloneDeep, omit } from 'lodash-es'
import qs from 'qs'

const modules = import.meta.glob('../views/**/*.{vue,tsx}')
const modulesRoutesKeys = Object.keys(modules)

/** 路径段 kebab-case → camelCase（与 views 目录命名一致，如 work-order → workOrder） */
const kebabSegmentsToCamelPath = (p: string) =>
  p
    .split('/')
    .map((seg) => seg.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()))
    .join('/')

/**
 * 在 views 的 glob 中解析菜单 component/path 对应的模块下标。
 * 多个候选时优先 index.vue，避免同一目录下 *Form.vue 先于 index.vue 被 includes 命中（表单页仅 Dialog，主区域空白）。
 */
const findModuleIndex = (componentPath: string): number => {
  const raw = (componentPath || '').replace(/^\//, '').replace(/\.vue$/, '').trim()
  if (!raw) return -1
  const variants = new Set<string>()
  variants.add(raw)
  const camel = kebabSegmentsToCamelPath(raw)
  if (camel !== raw) variants.add(camel)

  for (const path of variants) {
    const candidates = modulesRoutesKeys
      .map((k, i) => ({ k, i }))
      .filter(({ k }) => k.includes(path))
    if (candidates.length === 0) continue
    const indexVue = candidates.find(({ k }) => k.endsWith('/index.vue'))
    if (indexVue) return indexVue.i
    return candidates[0].i
  }
  return -1
}

/**
 * 注册一个异步组件
 * @param componentPath 例:/bpm/oa/leave/detail
 */
export const registerComponent = (componentPath: string) => {
  const index = findModuleIndex(componentPath)
  if (index < 0) return undefined
  // @ts-ignore
  return defineAsyncComponent(modules[modulesRoutesKeys[index]])
}
/* Layout */
export const Layout = () => import('@/layout/Layout.vue')

export const getParentLayout = () => {
  return () =>
    new Promise((resolve) => {
      resolve({
        name: 'ParentLayout'
      })
    })
}

// 按照路由中meta下的rank等级升序来排序路由
export const ascending = (arr: any[]) => {
  arr.forEach((v) => {
    if (v?.meta?.rank === null) v.meta.rank = undefined
    if (v?.meta?.rank === 0) {
      if (v.name !== 'home' && v.path !== '/') {
        console.warn('rank only the home page can be 0')
      }
    }
  })
  return arr.sort((a: { meta: { rank: number } }, b: { meta: { rank: number } }) => {
    return a?.meta?.rank - b?.meta?.rank
  })
}

export const getRawRoute = (route: RouteLocationNormalized): RouteLocationNormalized => {
  if (!route) return route
  const { matched, ...opt } = route
  return {
    ...opt,
    matched: (matched
      ? matched.map((item) => ({
          meta: item.meta,
          name: item.name,
          path: item.path
        }))
      : undefined) as RouteRecordNormalized[]
  }
}

/** 发起申请：统一为文档+加号，避免后端误配 emoji / 非业务图标 */
const BPM_PROCESS_CREATE_ICON = 'ep:document-add'

/** AI 应用根菜单：后端常配图片或异形图标，侧栏里易显小/变形，统一为矢量图标 */
const AI_ROOT_MENU_ICON = 'ep:magic-stick'

function normalizeMenuIcon(
  metaTitle: string | undefined,
  menuPath: string | undefined,
  componentPath: string | undefined,
  icon: string | undefined
): string | undefined {
  const title = (metaTitle || '').trim()
  const pathRaw = (menuPath || '').trim()
  const path = pathRaw.replace(/\/+$/, '').replace(/^\/+/, '').toLowerCase()
  const comp = (componentPath || '').replace(/^\//, '').toLowerCase()

  const isAiRootMenu =
    title === 'sys.menu.aiRoot' ||
    title === 'AI 应用' ||
    title === 'AI App' ||
    title === 'AIアプリ'

  if (isAiRootMenu) {
    return AI_ROOT_MENU_ICON
  }

  const isProcessCreate =
    title === 'sys.menu.bpmProcessCreate' ||
    title === '发起申请' ||
    path.includes('process-instance/create') ||
    path.includes('processinstance/create') ||
    comp.includes('processinstance/create') ||
    comp.includes('process-instance/create')

  if (isProcessCreate) {
    return BPM_PROCESS_CREATE_ICON
  }
  return icon
}

// 后端控制路由生成
export const generateRoute = (routes: AppCustomRouteRecordRaw[]): AppRouteRecordRaw[] => {
  const res: AppRouteRecordRaw[] = []
  for (const route of routes) {
    // 1. 生成 meta 菜单元数据
    // 后端优先下发多语言 key（i18n_key / i18nKey），没有则回退到菜单名称
    const i18nKey = (route as any).i18n_key ?? (route as any).i18nKey
    const metaTitle = i18nKey ?? route.name
    const meta = {
      title: metaTitle,
      icon: normalizeMenuIcon(metaTitle, route.path, route.component, route.icon),
      hidden: !route.visible,
      noCache: !route.keepAlive,
      alwaysShow:
        route.children &&
        route.children.length > 0 &&
        (route.alwaysShow !== undefined ? route.alwaysShow : true)
    } as any
    // 特殊逻辑：如果后端配置的 MenuDO.component 包含 ?，则表示需要传递参数
    // 此时，我们需要解析参数，并且将参数放到 meta.query 中
    if (route.component && route.component.indexOf('?') > -1) {
      const query = route.component.split('?')[1]
      route.component = route.component.split('?')[0]
      meta.query = qs.parse(query)
    }
    // 同样：path 含 ? 时（如 /dataease/embed?dvId=xxx&busiFlag=dashboard），解析到 meta.query
    if (route.path && route.path.indexOf('?') > -1 && !isUrl(route.path)) {
      const query = route.path.split('?')[1]
      meta.query = { ...(meta.query || {}), ...qs.parse(query) }
    }

    // 2. 生成 data（AppRouteRecordRaw）
    // 路由地址转首字母大写驼峰，作为路由名称，适配keepAlive
    let data: AppRouteRecordRaw = {
      path:
        route.path.indexOf('?') > -1 && !isUrl(route.path) ? route.path.split('?')[0] : route.path, // 注意，需要排除 http 这种 url，避免它带 ? 参数被截取掉
      name:
        route.componentName && route.componentName.length > 0
          ? route.componentName
          : toCamelCase(route.path, true),
      redirect: route.redirect,
      meta: meta
    }
    //处理顶级非目录路由
    if (!route.children && route.parentId == 0 && route.component) {
      data.component = Layout
      data.meta = {
        hidden: meta.hidden
      }
      data.name = toCamelCase(route.path, true) + 'Parent'
      data.redirect = ''
      meta.alwaysShow = true
      const childrenData: AppRouteRecordRaw = {
        path: '',
        name:
          route.componentName && route.componentName.length > 0
            ? route.componentName
            : toCamelCase(route.path, true),
        redirect: route.redirect,
        meta: meta
      }
      const index = findModuleIndex(route?.component || route.path)
      if (import.meta.env.DEV && index < 0) {
        console.warn('[router] 未找到视图:', route?.component || route.path, route)
      }
      childrenData.component = modules[modulesRoutesKeys[index]]
      data.children = [childrenData]
    } else {
      // 目录
      if (route.children?.length) {
        data.component = Layout
        data.redirect = getRedirect(route.path, route.children)
        // 外链（同源 dataease URL 视为内部路由，避免新标签页）
      } else if (isUrl(route.path) && !isSameOriginDataEaseUrl(route.path)) {
        data = {
          path: '/external-link',
          component: Layout,
          meta: {
            name: route.name
          },
          children: [data]
        } as AppRouteRecordRaw
      } else if (isUrl(route.path) && isSameOriginDataEaseUrl(route.path)) {
        try {
          const u = new URL(route.path)
          data.path = u.pathname + u.search + u.hash
          const compIndex = modulesRoutesKeys.findIndex((ev) => ev.includes('dataease/Container'))
          if (compIndex >= 0) data.component = modules[modulesRoutesKeys[compIndex]]
        } catch {
          data = {
            path: '/external-link',
            component: Layout,
            meta: { name: route.name },
            children: [data]
          } as AppRouteRecordRaw
        }
        // 菜单
      } else {
        // 对后端传component组件路径和不传做兼容（如果后端传component组件路径，那么path可以随便写，如果不传，component组件路径会根path保持一致）
        const index = findModuleIndex(route?.component || route.path)
        if (import.meta.env.DEV && index < 0) {
          console.warn('[router] 未找到视图:', route?.component || route.path, route)
        }
        data.component = modules[modulesRoutesKeys[index]]
      }
      if (route.children) {
        data.children = generateRoute(route.children)
      }
    }
    res.push(data as AppRouteRecordRaw)
  }
  return res
}
export const getRedirect = (parentPath: string, children: AppCustomRouteRecordRaw[]) => {
  if (!children || children.length == 0) {
    return parentPath
  }
  const path = generateRoutePath(parentPath, children[0].path)
  // 递归子节点
  if (children[0].children) return getRedirect(path, children[0].children)
}
const generateRoutePath = (parentPath: string, path: string) => {
  if (parentPath.endsWith('/')) {
    parentPath = parentPath.slice(0, -1) // 移除默认的 /
  }
  if (!path.startsWith('/')) {
    path = '/' + path
  }
  return parentPath + path
}
/** 同源或 pathname 含 dataease 的 URL 视为内部路由（端口可能不同） */
export const isSameOriginDataEaseUrl = (path: string): boolean => {
  if (!isUrl(path) || typeof window === 'undefined') return false
  try {
    const u = new URL(path)
    return (
      u.origin === window.location.origin ||
      (u.hostname === window.location.hostname && u.pathname.includes('/dataease'))
    )
  } catch {
    return false
  }
}

/** 标准化 path+query 便于比较（忽略参数顺序） */
const normalizeFullPath = (path: string, queryStr?: string) => {
  const base = path || ''
  if (!queryStr) return base
  const parsed = qs.parse(queryStr)
  const keys = Object.keys(parsed).sort()
  if (keys.length === 0) return base
  return base + '?' + keys.map((k) => `${k}=${parsed[k]}`).join('&')
}

/** 根据 fullPath（含 query）在菜单树中查找对应标题，用于 /dataease/embed 等共用 path 的页面 */
export const getMenuTitleByFullPath = (
  routers: AppRouteRecordRaw[],
  fullPath: string,
  parentPath = ''
): string | undefined => {
  const [targetPath, targetQuery] = fullPath.includes('?') ? fullPath.split('?', 2) : [fullPath, '']
  const targetNorm = normalizeFullPath(targetPath, targetQuery)
  for (const r of routers) {
    if (r.meta?.hidden) continue
    const resolved = pathResolve(parentPath, r.path || '')
    const q = (r.meta as any)?.query
    const builtQuery = q && Object.keys(q).length ? qs.stringify(q) : ''
    const builtNorm = normalizeFullPath(resolved, builtQuery)
    if (!r.children?.length) {
      if (builtNorm === targetNorm) return (r.meta?.title as string)
    } else {
      const found = getMenuTitleByFullPath(r.children, fullPath, resolved)
      if (found) return found
    }
  }
  return undefined
}

export const pathResolve = (parentPath: string, path: string) => {
  if (isUrl(path)) return path
  if (!path) return parentPath // 修复 path 为空时返回 parentPath，避免拼接出错 https://t.zsxq.com/QVr6b
  // 以 / 开头视为绝对路径（如 /dataease/embed），不拼接 parentPath，避免嵌套成 /dataease/data-screen/dataease/embed
  if (path.startsWith('/')) return path
  const childPath = `/${path}`
  return `${parentPath}${childPath}`.replace(/\/+/g, '/')
}

// 路由降级
export const flatMultiLevelRoutes = (routes: AppRouteRecordRaw[]) => {
  const modules: AppRouteRecordRaw[] = cloneDeep(routes)
  for (let index = 0; index < modules.length; index++) {
    const route = modules[index]
    if (!isMultipleRoute(route)) {
      continue
    }
    promoteRouteLevel(route)
  }
  return modules
}

// 层级是否大于2
const isMultipleRoute = (route: AppRouteRecordRaw) => {
  if (!route || !Reflect.has(route, 'children') || !route.children?.length) {
    return false
  }

  const children = route.children

  let flag = false
  for (let index = 0; index < children.length; index++) {
    const child = children[index]
    if (child.children?.length) {
      flag = true
      break
    }
  }
  return flag
}

// 生成二级路由
const promoteRouteLevel = (route: AppRouteRecordRaw) => {
  let router: Router | null = createRouter({
    routes: [route as RouteRecordRaw],
    history: createWebHashHistory()
  })

  const routes = router.getRoutes()
  addToChildren(routes, route.children || [], route)
  router = null

  route.children = route.children?.map((item) => omit(item, 'children'))
}

// 添加所有子菜单
const addToChildren = (
  routes: RouteRecordNormalized[],
  children: AppRouteRecordRaw[],
  routeModule: AppRouteRecordRaw
) => {
  for (let index = 0; index < children.length; index++) {
    const child = children[index]
    const route = routes.find((item) => item.name === child.name)
    if (!route) {
      continue
    }
    routeModule.children = routeModule.children || []
    if (!routeModule.children.find((item) => item.name === route.name)) {
      routeModule.children?.push(route as unknown as AppRouteRecordRaw)
    }
    if (child.children?.length) {
      addToChildren(routes, child.children, routeModule)
    }
  }
}
const toCamelCase = (str: string, upperCaseFirst: boolean) => {
  str = (str || '')
    .replace(/-(.)/g, function (group1: string) {
      return group1.toUpperCase()
    })
    .replaceAll('-', '')

  if (upperCaseFirst && str) {
    str = str.charAt(0).toUpperCase() + str.slice(1)
  }

  return str
}
