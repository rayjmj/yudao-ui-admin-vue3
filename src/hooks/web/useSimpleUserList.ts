import { ref } from 'vue'
import * as UserApi from '@/api/system/user'
import type { UserVO } from '@/api/system/user'

/**
 * 兼容旧代码：拉取一页用户（默认 500 条），非全量。
 * 新页面请使用 GenericRemoteIdSelect + UserApi.getUserPage（keyword 远程检索）。
 */
export function useSimpleUserList() {
  const userList = ref<UserVO[]>([])
  const userListLoading = ref(false)

  const loadUserList = async () => {
    userListLoading.value = true
    try {
      const data = await UserApi.getUserPage({ pageNo: 1, pageSize: 500 })
      userList.value = data.list || []
    } finally {
      userListLoading.value = false
    }
  }

  return { userList, userListLoading, loadUserList }
}
