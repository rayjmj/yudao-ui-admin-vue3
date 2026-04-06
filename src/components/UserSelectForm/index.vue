<template>
  <Dialog v-model="dialogVisible" :title="t('system.userSelect.title')" width="800">
    <el-row class="gap2" v-loading="formLoading">
      <el-col :span="6">
        <ContentWrap class="h-1/1">
          <div class="mb-2">
            <el-button link type="primary" @click="onShowAllUsers">{{ t('pageLabels.p4b4fbae991') }}</el-button>
          </div>
          <el-tree
            ref="treeRef"
            :data="deptTree"
            :expand-on-click-node="false"
            :props="defaultProps"
            default-expand-all
            highlight-current
            node-key="id"
            @node-click="handleNodeClick"
          />
        </ContentWrap>
      </el-col>
      <el-col :span="17">
        <el-transfer
          v-model="selectedUserIdList"
          :titles="[t('system.userSelect.unselected'), t('system.userSelect.selected')]"
          filterable
          :filter-placeholder="t('system.userSelect.filterPlaceholder')"
          :data="transferUserList"
          :props="{ label: 'nickname', key: 'id' }"
        />
        <div v-if="hasMoreUsers" class="mt-2 text-center">
          <el-button link type="primary" @click="loadMoreUsers">{{ t('pageLabels.p3a0fab4978') }}</el-button>
        </div>
      </el-col>
    </el-row>
    <template #footer>
      <el-button
        :disabled="formLoading || !selectedUserIdList?.length"
        type="primary"
        @click="submitForm"
      >
        {{ t('common.ok') }}
      </el-button>
      <el-button @click="dialogVisible = false">
        {{ t('common.cancel') }}
      </el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { defaultProps, handleTree } from '@/utils/tree'
import * as DeptApi from '@/api/system/dept'
import * as UserApi from '@/api/system/user'

defineOptions({ name: 'UserSelectForm' })
const emit = defineEmits<{
  confirm: [id: any, userList: any[]]
}>()
const { t } = useI18n()
const message = useMessage()
const treeRef = ref()
const deptTree = ref<Tree[]>([])
const userCache = ref(new Map<number, UserApi.UserVO>())
const filteredUserList = ref<UserApi.UserVO[]>([])
const selectedUserIdList: any = ref([])
const dialogVisible = ref(false)
const formLoading = ref(false)
const activityId = ref()
const currentDeptId = ref<number | undefined>()
const userPage = ref(1)
const hasMoreUsers = ref(false)

const transferUserList = computed(() => {
  const selIds = new Set(selectedUserIdList.value as number[])
  const selectedUsers = (selectedUserIdList.value as number[])
    .map((id) => userCache.value.get(id))
    .filter(Boolean) as UserApi.UserVO[]
  const filteredUnselected = filteredUserList.value.filter((u) => !selIds.has(u.id))
  return [...selectedUsers, ...filteredUnselected]
})

const mergeUsersToCache = (list: UserApi.UserVO[]) => {
  const m = new Map(userCache.value)
  list.forEach((u) => m.set(u.id, u))
  userCache.value = m
}

const loadUsersPage = async (reset: boolean) => {
  formLoading.value = true
  try {
    const pageNo = reset ? 1 : userPage.value
    const res = await UserApi.getUserPage({
      pageNo,
      pageSize: 50,
      deptId: currentDeptId.value
    })
    const list = res.list || []
    mergeUsersToCache(list)
    if (reset) {
      filteredUserList.value = list
      userPage.value = 2
    } else {
      filteredUserList.value = [...filteredUserList.value, ...list]
      userPage.value = pageNo + 1
    }
    hasMoreUsers.value = list.length >= 50
  } finally {
    formLoading.value = false
  }
}

const loadMoreUsers = () => loadUsersPage(false)

const onShowAllUsers = () => {
  currentDeptId.value = undefined
  treeRef.value?.setCurrentKey?.(null)
  loadUsersPage(true)
}

const open = async (id: number, selectedList?: any[]) => {
  activityId.value = id
  resetForm()

  const deptData = await DeptApi.getSimpleDeptList()
  deptTree.value = handleTree(deptData)

  currentDeptId.value = undefined
  selectedUserIdList.value = selectedList?.map((item: any) => item.id) || []
  dialogVisible.value = true

  await loadUsersPage(true)

  for (const uid of selectedUserIdList.value as number[]) {
    if (!userCache.value.has(uid)) {
      try {
        const u = await UserApi.getUser(uid)
        mergeUsersToCache([u])
      } catch {
        /* ignore */
      }
    }
  }
}

const handleNodeClick = (row: { [key: string]: any }) => {
  currentDeptId.value = row.id
  loadUsersPage(true)
}

const submitForm = async () => {
  try {
    message.success(t('common.updateSuccess'))
    dialogVisible.value = false
    const emitUserList = (selectedUserIdList.value as number[])
      .map((id) => userCache.value.get(id))
      .filter(Boolean)
    emit('confirm', activityId.value, emitUserList)
  } finally {
    /* noop */
  }
}

const resetForm = () => {
  deptTree.value = []
  userCache.value = new Map()
  filteredUserList.value = []
  selectedUserIdList.value = []
  currentDeptId.value = undefined
  userPage.value = 1
  hasMoreUsers.value = false
}

defineExpose({ open })
</script>

<style lang="scss" scoped>
:deep() {
  .el-transfer {
    display: flex;
  }
  .el-transfer__buttons {
    display: flex !important;
    flex-direction: column-reverse;
    justify-content: center;
    gap: 20px;
    .el-transfer__button:nth-child(2) {
      margin: 0;
    }
  }
}
</style>
