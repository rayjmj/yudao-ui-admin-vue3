import request from '@/config/axios'

export interface FolderNode {
  id: number
  name: string
  parentId: number
  sort: number
  children?: FolderNode[]
}

export const LreportFolderApi = {
  list(): Promise<FolderNode[]> {
    return request.get({ url: '/report/lreport/folder/list' })
  },
  create(data: { name: string; parentId?: number }): Promise<FolderNode> {
    return request.post({ url: '/report/lreport/folder', data })
  },
  rename(id: number, name: string): Promise<boolean> {
    return request.put({ url: `/report/lreport/folder/${id}`, params: { name } })
  },
  delete(id: number): Promise<boolean> {
    return request.delete({ url: `/report/lreport/folder/${id}` })
  },
  moveReport(templateId: number, folderId?: number | null): Promise<boolean> {
    return request.put({
      url: `/report/lreport/folder/move-report/${templateId}`,
      params: folderId != null ? { folderId } : {}
    })
  }
}

/** 将平铺列表转为树形结构 */
export function buildFolderTree(list: FolderNode[]): FolderNode[] {
  const map = new Map<number, FolderNode>()
  const roots: FolderNode[] = []
  list.forEach(n => { map.set(n.id, { ...n, children: [] }) })
  map.forEach(n => {
    if (n.parentId === 0) roots.push(n)
    else map.get(n.parentId)?.children?.push(n)
  })
  return roots
}
