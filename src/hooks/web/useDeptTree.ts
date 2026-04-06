import { ref } from 'vue'
import * as DeptApi from '@/api/system/dept'
import { handleTree } from '@/utils/tree'

/**
 * 部门树（与招聘需求、用户管理等页保持同一数据源与展示方式）
 */
export function useDeptTree() {
  const deptTree = ref<any[]>([])
  const deptTreeLoading = ref(false)

  const loadDeptTree = async () => {
    deptTreeLoading.value = true
    try {
      const data = await DeptApi.getSimpleDeptList()
      deptTree.value = handleTree(data)
    } finally {
      deptTreeLoading.value = false
    }
  }

  return { deptTree, deptTreeLoading, loadDeptTree }
}
