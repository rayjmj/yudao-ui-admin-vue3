import { luckReportRequest } from '@/plugins/luckReport'
import request from '@/config/axios'

// ======================== 类型定义 ========================

export interface ReportTemplate {
  id: number
  name: string
  path: string              // db:报表名称（数据库存储标识）
  version: number
  visibility: 'public' | 'private'
  description?: string
  creator: string
  creatorName: string
  updateTime: string
  createTime: string
  recentViewCount?: number
  folderId?: number | null
}

export interface ReportVersion {
  id: number
  templateId: number
  version: number
  changeLog?: string
  creatorName: string
  createTime: string
  isCurrent: boolean
}

export interface ReportPermission {
  id: number
  templateId: number
  subjectType: 'user' | 'role' | 'dept'
  subjectId: number
  subjectName: string
  permission: 'view' | 'edit' | 'manage'
}

export interface ReportQueryParams {
  keyword?: string
  visibility?: string
  mine?: string
}

// ======================== 报表模板 API ========================

export const LuckReportApi = {

  /** 获取报表列表（分页+权限过滤）*/
  async getReportList(params?: ReportQueryParams): Promise<ReportTemplate[]> {
    try {
      const res = await request.get({
        url: '/report/lreport/template/list',
        params
      })
      return res || []
    } catch {
      // 降级：兼容旧的文件系统模式
      return await getReportListFromFile()
    }
  },

  /** 更新可见性 */
  updateVisibility(id: number, visibility: 'public' | 'private') {
    return request.put({
      url: `/report/lreport/template/${id}/visibility`,
      data: { visibility }
    })
  },

  /** 删除报表 */
  deleteReport(id: number) {
    return request.delete({ url: `/report/lreport/template/${id}` })
  },

  // -------- 导入 --------

  /** 检测同名冲突 */
  async checkImport(reportName: string): Promise<any> {
    const res = await request.get({
      url: '/report/lreport/template/import/check',
      params: { reportName }
    })
    return res  // res 已是 LreportImportCheckRespVO，不需要再取 .data
  },

  /** 导入报表 */
  async importTemplate(data: {
    reportName: string
    xmlContent: string
    strategy: 'create_new' | 'update'
  }): Promise<number> {
    const res = await request.post({
      url: '/report/lreport/template/import',
      data
    })
    return res?.data
  },

  // -------- 导出 --------

  /** 导出当前版本（触发下载）*/
  async exportTemplate(id: number, name: string) {
    const blob = await request.download({
      url: `/report/lreport/template/${id}/export`
    })
    // 保证文件名有 .ureport.xml 后缀
    const filename = name.endsWith('.ureport.xml') ? name : `${name}.ureport.xml`
    triggerBlobDownload(blob as unknown as Blob, filename)
  },

  /** 导出历史版本（触发下载）*/
  async exportTemplateVersion(id: number, version: number, name: string) {
    const blob = await request.download({
      url: `/report/lreport/template/${id}/versions/${version}/export`
    })
    const filename = name.endsWith('.ureport.xml') ? name : `${name}.ureport.xml`
    triggerBlobDownload(blob as unknown as Blob, filename)
  },

  /** 批量导出 ZIP */
  async batchExport(ids: number[]) {
    const res = await request.post({
      url: '/report/lreport/template/batch-export',
      data: { ids },
      responseType: 'blob'
    })
    const blob = new Blob([res as any], { type: 'application/zip' })
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    triggerBlobDownload(blob, `reports_${date}.zip`)
  },

  // -------- 版本管理 --------

  /** 获取版本历史 */
  async getVersionList(templateId: number): Promise<ReportVersion[]> {
    const res = await request.get({
      url: `/report/lreport/template/${templateId}/versions`
    })
    return res || []
  },

  /** 回滚到指定版本 */
  rollbackVersion(templateId: number, version: number) {
    return request.post({
      url: `/report/lreport/template/${templateId}/rollback`,
      data: { version }
    })
  },

  // -------- 权限管理 --------

  /** 获取报表权限列表 */
  async getPermissions(templateId: number): Promise<ReportPermission[]> {
    const res = await request.get({
      url: `/report/lreport/template/${templateId}/permissions`
    })
    return res || []
  },

  /** 新增授权 */
  addPermission(
    templateId: number,
    data: { subjectType: string; subjectId: number; permission: string }
  ) {
    return request.post({
      url: `/report/lreport/template/${templateId}/permissions`,
      data
    })
  },

  /** 更新权限级别（直接 UPDATE，不删/加） */
  updatePermission(templateId: number, permId: number, permission: string) {
    return request.put({
      url: `/report/lreport/template/${templateId}/permissions/${permId}`,
      params: { permission }
    })
  },

  /** 撤销授权 */
  removePermission(templateId: number, permId: number) {
    return request.delete({
      url: `/report/lreport/template/${templateId}/permissions/${permId}`
    })
  },

  // -------- 搜索授权对象 --------

  /** 记录访问日志 */
  logAccess(id: number, accessType = 'preview') {
    return request.post({ url: `/report/lreport/template/${id}/access-log`, params: { accessType } })
  },

  /** 搜索用户/角色/部门（用于权限管理添加授权） */
  async searchSubjects(
    type: 'user' | 'role' | 'dept',
    keyword: string
  ): Promise<Array<{ id: number; name: string }>> {
    const urlMap = {
      user: '/system/user/simple-list',
      role: '/system/role/simple-list',
      dept: '/system/dept/simple-list'
    }
    const res = await request.get({ url: urlMap[type], params: { name: keyword } })
    return (res || []).map((item: any) => ({
      id: item.id,
      name: item.nickname || item.name
    }))
  }
}

// ======================== 兼容降级（文件系统模式）========================

async function getReportListFromFile(): Promise<ReportTemplate[]> {
  try {
    const res = await luckReportRequest.get('/designer/loadReportProviders', {
      params: { path: '/' }
    })
    const data = res.data
    if (!data || typeof data !== 'object') return []

    const files: ReportTemplate[] = []
    Object.values(data).forEach((provider: any) => {
      if (provider?.reportFiles && Array.isArray(provider.reportFiles)) {
        const prefix: string = provider.prefix || ''
        provider.reportFiles.forEach((f: any, index: number) => {
          if (f?.name) {
            files.push({
              id: index,
              name: f.name,
              path: `${prefix}${f.name}`,
              version: 1,
              visibility: 'private',
              creator: '',
              creatorName: '未知',
              updateTime: new Date().toISOString(),
              createTime: new Date().toISOString()
            })
          }
        })
      }
    })
    return files
  } catch {
    return []
  }
}

// ======================== 下载工具函数 ========================

function triggerDownload(url: string, filename: string) {
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  triggerDownload(url, filename)
  URL.revokeObjectURL(url)
}
