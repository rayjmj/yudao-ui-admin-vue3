import request from '@/config/axios'
import axios from 'axios'

// 公开接口（无需登录）使用 /app-api 前缀，不走 admin-api 认证路径
const APP_API_BASE = (import.meta.env.VITE_BASE_URL as string) + '/app-api'
const appRequest = axios.create({ baseURL: APP_API_BASE, timeout: 30000 })

export interface ShareCreateReqVO {
  password?: string
  expireTime?: string
  fixedParams?: Record<string, any>
}

export interface ShareRespVO {
  id: number
  templateId: number
  token: string
  hasPassword: boolean
  expireTime?: string
  fixedParams?: Record<string, any>
  viewCount: number
  createTime: string
  expired: boolean
}

export interface ShareInfoRespVO {
  reportName: string
  requirePassword: boolean
  reportPath?: string
  fixedParams?: Record<string, any>
  expired: boolean
}

export const LreportShareApi = {
  /** 创建分享链接 */
  createShare(templateId: number, data: ShareCreateReqVO): Promise<ShareRespVO> {
    return request.post({ url: `/report/lreport/template/${templateId}/shares`, data })
  },

  /** 查询报表的所有分享链接 */
  getShareList(templateId: number): Promise<ShareRespVO[]> {
    return request.get({ url: `/report/lreport/template/${templateId}/shares` })
  },

  /** 删除分享链接 */
  deleteShare(shareId: number): Promise<boolean> {
    return request.delete({ url: `/report/lreport/template/shares/${shareId}` })
  },

  /** 公开访问：获取分享信息（无需登录，走 /app-api） */
  async getShareInfo(token: string): Promise<ShareInfoRespVO> {
    const res = await appRequest.get(`/report/lreport/share/${token}`)
    if (res.data?.code !== 0 && res.data?.code !== undefined) {
      throw new Error(res.data?.msg || '链接无效')
    }
    return res.data?.data ?? res.data
  },

  /** 公开访问：验证密码（无需登录，走 /app-api，password 用 @RequestParam 传） */
  async verifyPassword(token: string, password: string): Promise<ShareInfoRespVO> {
    const res = await appRequest.post(`/report/lreport/share/${token}/verify`, null, { params: { password } })
    if (res.data?.code !== 0 && res.data?.code !== undefined) {
      throw new Error(res.data?.msg || '密码错误')
    }
    return res.data?.data ?? res.data
  }
}
