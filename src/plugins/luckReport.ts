import axios from 'axios'
import { getAccessToken } from '@/utils/auth'
import { LuckReportApi } from '@/api/databi/lreport'
import { LreportFolderApi } from '@/api/databi/lreportFolder'

// luck-report servletPrefix 默认是 report，直接对应控制器路径 /report/**
const LUCK_REPORT_API_BASE = '/report'

let initialized = false

/**
 * 创建一个独立的 axios 实例供 Vue3 侧（报表列表页）直接调用 luck-report 后端接口
 */
export const luckReportRequest = axios.create({
  baseURL: LUCK_REPORT_API_BASE,
  timeout: 30000
})

luckReportRequest.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = 'Bearer ' + token
  }
  return config
})

// 响应拦截：非 2xx 不抛出，由各调用方自行处理
luckReportRequest.interceptors.response.use(
  (response) => response,
  (error) => {
    console.warn('[LuckReport] API error:', error?.response?.status, error?.config?.url)
    return Promise.reject(error)
  }
)

/**
 * 动态加载 luck-report UMD 包并初始化适配器
 * 懒加载：仅在用户打开报表相关页面时才加载（避免影响首屏性能）
 */
export function loadLuckReport(): Promise<void> {
  return new Promise((resolve, reject) => {
    // 已初始化，直接返回
    if (initialized) {
      resolve()
      return
    }

    // UMD 包已加载但适配器未初始化
    const lib = (window as any)['luck-report-lib']
    if (lib) {
      initAdapters(lib)
      resolve()
      return
    }

    // 动态插入 script 标签，设置 publicPath 确保字体/图片资源路径正确
    ;(window as any).__luck_report_public_path__ = '/luck-report/'

    const script = document.createElement('script')
    script.src = '/luck-report/luck-report-ui/dist/lib/luck-report-lib.umd.min.js'
    script.onload = () => {
      const loadedLib = (window as any)['luck-report-lib']
      if (loadedLib) {
        initAdapters(loadedLib)
        resolve()
      } else {
        reject(new Error('[LuckReport] UMD 加载后未找到 luck-report-lib 全局变量'))
      }
    }
    script.onerror = () => reject(new Error('[LuckReport] luck-report-lib.umd.min.js 加载失败'))
    document.head.appendChild(script)
  })
}

function initAdapters(lib: any) {
  if (initialized) return

  // 1. 开启 lib 模式（使用外部适配器而不是内部路由/请求）
  lib.setLibMode(true)

  // 2. 配置请求适配器：指向后端地址 + 附加 Bearer Token
  lib.requestAdapter.setBaseURL(LUCK_REPORT_API_BASE)
  lib.requestAdapter.addRequestInterceptor((config: any) => {
    const token = getAccessToken()
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = 'Bearer ' + token
    }
    return config
  })

  // 3. 配置导航适配器：使用 Vue3 路由跳转设计器/预览页
  import('@/router').then(({ default: router }) => {
    lib.navigationAdapter.setVueRouter(router)
    lib.navigationAdapter.setRouteMapping({
      Preview: 'LuckReportPreview',
      Designer: 'LuckReportDesigner'
    })
  })

  // 4. 注册 window bridge：让嵌入库通过 Vue3 的 axios 调用 yudao 后端 API
  //    （避免嵌入库自己拼 URL 时走 nginx SPA fallback 拿到 index.html）
  ;(window as any).__yudaoLuckReport__ = {
    /** 获取报表列表（走 Vue3 axios，有正确 base_url + token + tenant-id） */
    getReportList: () => LuckReportApi.getReportList(),
    /** 将报表移入文件夹 */
    moveReportToFolder: (templateId: number, folderId: number) =>
      LreportFolderApi.moveReport(templateId, folderId)
  }

  initialized = true
}
