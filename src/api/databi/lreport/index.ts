import { luckReportRequest } from '@/plugins/luckReport'

export interface ReportFile {
  name: string  // 报表文件名，如 "测试.ureport.xml"
  path: string  // 完整路径，如 "file:测试.ureport.xml"
}

export const LuckReportApi = {
  /**
   * 获取所有报表文件列表
   * 原理：传任意 path 参数触发后端返回 {prefix: {name, prefix, reportFiles[]}} 结构，
   *       再从各 provider 的 reportFiles 中提取实际文件
   */
  async getReportList(): Promise<ReportFile[]> {
    try {
      // 传 path='/' 让后端返回包含 reportFiles 的结构
      const res = await luckReportRequest.get('/designer/loadReportProviders', {
        params: { path: '/' }
      })
      const data = res.data
      if (!data || typeof data !== 'object') return []

      const files: ReportFile[] = []
      // 遍历各 provider（key 是 prefix，如 "file:"）
      Object.values(data).forEach((provider: any) => {
        if (provider?.reportFiles && Array.isArray(provider.reportFiles)) {
          const prefix: string = provider.prefix || ''
          provider.reportFiles.forEach((f: any) => {
            if (f?.name) {
              files.push({
                name: f.name,
                // 始终用 prefix + name 拼出 luck-report 内部路径，如 "file:测试.ureport.xml"
                path: `${prefix}${f.name}`
              })
            }
          })
        }
      })
      return files
    } catch {
      return []
    }
  },

  /** 删除报表文件 */
  deleteReport(file: string): Promise<any> {
    const formData = new FormData()
    formData.append('file', file)
    return luckReportRequest.post('/designer/deleteReportFile', formData)
  }
}
