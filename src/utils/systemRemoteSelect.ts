import * as DeptApi from '@/api/system/dept'
import type { DeptVO } from '@/api/system/dept'

let simpleDeptCache: DeptVO[] | null = null

/**
 * 部门 ID 下拉：无关键字时仅展示精简列表的前 N 条（并缓存一次全量精简结果）；有 name 时走后端模糊，避免一次塞满下拉。
 */
export async function loadDeptSelectPage(params: {
  pageNo: number
  pageSize: number
  name?: string
}): Promise<{ list: DeptVO[] }> {
  const { pageNo, pageSize, name } = params
  if (name) {
    const raw = await DeptApi.getDeptList({ name, status: 1 })
    const list = Array.isArray(raw) ? raw : []
    return { list: list.slice(0, pageSize) }
  }
  if (!simpleDeptCache) {
    simpleDeptCache = await DeptApi.getSimpleDeptList()
  }
  const start = (pageNo - 1) * pageSize
  return { list: simpleDeptCache.slice(start, start + pageSize) }
}

export function clearDeptSimpleCache() {
  simpleDeptCache = null
}
