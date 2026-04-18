import request from '@/config/axios'

export interface ScreenVO {
  id?: number
  name: string
  canvasWidth?: number
  canvasHeight?: number
  backgroundConfig?: any
  globalStyle?: any
  status?: string // 后端是 String 类型: "draft" / "published"
  watermarkEnabled?: boolean
  externalParams?: any[]
  folderId?: number
  coverUrl?: string
  createTime?: Date
}

export interface ScreenComponentVO {
  id?: number
  screenId: number
  componentType: string
  chartId?: number
  title?: string
  posX: number
  posY: number
  width: number
  height: number
  rotation?: number
  zIndex?: number
  groupId?: number
  locked?: boolean
  hidden?: boolean
  config?: any
  styleConfig?: any
  animationConfig?: any
  ordinal?: number
}

export interface ScreenDetailVO {
  screen: ScreenVO
  components: ScreenComponentVO[]
}

// 数据大屏管理 API
export const ScreenApi = {
  // 创建大屏
  createScreen: (data: ScreenVO) => {
    return request.post({ url: '/databi/screen/create', data })
  },
  // 更新大屏
  updateScreen: (data: ScreenVO) => {
    return request.put({ url: '/databi/screen/update', data })
  },
  // 删除大屏
  deleteScreen: (id: number) => {
    return request.delete({ url: '/databi/screen/delete?id=' + id })
  },
  // 获取大屏详情
  getScreen: (id: number) => {
    return request.get({ url: '/databi/screen/get?id=' + id })
  },
  // 获取大屏详情（含组件）
  getScreenDetail: (id: number) => {
    return request.get({ url: '/databi/screen/detail?id=' + id })
  },
  // 分页查询
  getScreenPage: (params: any) => {
    return request.get({ url: '/databi/screen/page', params })
  },
  // 发布大屏 — 后端接收 @RequestParam("id")
  publishScreen: (id: number) => {
    return request.post({ url: '/databi/screen/publish?id=' + id })
  },
  // 回滚到已发布版本
  revertScreen: (id: number) => {
    return request.post({ url: '/databi/screen/revert?id=' + id })
  },
  // 批量保存组件 — 后端: @RequestParam("screenId") + @RequestBody List<Component>
  saveComponentBatch: (screenId: number, components: ScreenComponentVO[]) => {
    return request.post({ url: '/databi/screen/component/save-batch?screenId=' + screenId, data: components })
  },
  // 获取组件列表
  getComponentList: (screenId: number) => {
    return request.get({ url: '/databi/screen/component/list?screenId=' + screenId })
  }
}
