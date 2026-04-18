<template>
  <el-dialog v-model="dialogVisible" title="分享" width="600px">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="公开链接" name="public">
        <el-form label-width="100px">
          <el-form-item label="分享链接">
            <el-input v-model="shareUrl" readonly>
              <template #append>
                <el-button @click="copyLink">复制</el-button>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item label="密码保护">
            <el-switch v-model="passwordEnabled"/>
            <el-input
              v-if="passwordEnabled"
              v-model="password"
              class="ml-10px"
              style="width:160px"
              placeholder="设置密码"
            />
          </el-form-item>
          <el-form-item label="过期时间">
            <el-date-picker v-model="expireTime" type="datetime" placeholder="不设置则永久有效"/>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleCreateLink" :loading="saving">生成链接</el-button>
          </el-form-item>
        </el-form>
        <el-table :data="linkList" v-loading="linkLoading" class="mt-10px">
          <el-table-column label="链接" prop="token" min-width="200">
            <template #default="{ row }">
              <span class="text-12px">{{ getShareUrl(row.token) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="密码" prop="password" width="80"/>
          <el-table-column label="状态" width="80">
            <template #default="{ row }">
              <el-tag :type="row.enabled ? 'success' : 'danger'" size="small">{{ row.enabled ? '启用' : '禁用' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ row }">
              <el-button link type="danger" size="small" @click="handleDeleteLink(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="内部分享" name="internal">
        <el-form label-width="100px">
          <el-form-item label="分享对象">
            <el-select v-model="internalGrantType" style="width: 90px" @change="loadGrantOptions">
              <el-option label="用户" value="user"/>
              <el-option label="角色" value="role"/>
              <el-option label="部门" value="dept"/>
            </el-select>
            <el-select
              v-model="internalGrantId"
              filterable
              :loading="grantOptionsLoading"
              placeholder="搜索选择"
              style="width: 200px; margin-left: 8px"
            >
              <el-option
                v-for="opt in grantOptions"
                :key="opt.id"
                :label="opt.name"
                :value="opt.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="权限">
            <el-select v-model="internalPermLevel">
              <el-option label="查看" value="view"/>
              <el-option label="编辑" value="edit"/>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleInternalShare" :loading="internalSaving">添加分享</el-button>
          </el-form-item>
        </el-form>

        <el-table :data="internalList" v-loading="internalLoading" class="mt-10px">
          <el-table-column label="类型" prop="grantType" width="80">
            <template #default="{ row }">
              <el-tag size="small">{{ grantTypeLabel(row.grantType) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="分享对象" prop="grantId" min-width="120">
            <template #default="{ row }">
              {{ getGrantName(row.grantType, row.grantId) || row.grantId }}
            </template>
          </el-table-column>
          <el-table-column label="权限" prop="permissionLevel" width="80">
            <template #default="{ row }">
              <el-tag :type="row.permissionLevel === 'edit' ? 'warning' : 'info'" size="small">
                {{ row.permissionLevel === 'edit' ? '编辑' : '查看' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ row }">
              <el-button link type="danger" size="small" @click="handleDeleteInternal(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
  </el-dialog>
</template>

<script setup lang="ts">
import { ShareApi, type ShareInternalVO } from '@/api/databi/share'
import { useClipboard } from '@vueuse/core'
import { getSimpleUserList } from '@/api/system/user'
import * as RoleApi from '@/api/system/role'
import * as DeptApi from '@/api/system/dept'

const props = defineProps<{ resourceType: number; resourceId: number }>()
const dialogVisible = defineModel<boolean>({ default: false })
const message = useMessage()
const { copy } = useClipboard()

const activeTab = ref('public')
const shareUrl = ref('')
const passwordEnabled = ref(false)
const password = ref('')
const expireTime = ref<Date>()
const saving = ref(false)
const linkLoading = ref(false)
const linkList = ref<any[]>([])

const internalGrantType = ref('user')
const internalGrantId = ref<number>()
const internalPermLevel = ref('view')
const internalSaving = ref(false)
const internalLoading = ref(false)
const internalList = ref<any[]>([])

const grantOptions = ref<{ id: number; name: string }[]>([])
const grantOptionsLoading = ref(false)

const loadGrantOptions = async () => {
  grantOptionsLoading.value = true
  try {
    if (internalGrantType.value === 'user') {
      const list = await getSimpleUserList()
      grantOptions.value = list.map((u: any) => ({ id: u.id, name: u.nickname || u.username }))
    } else if (internalGrantType.value === 'role') {
      const list = await RoleApi.getSimpleRoleList()
      grantOptions.value = (list || []).map((r: any) => ({ id: r.id, name: r.name }))
    } else if (internalGrantType.value === 'dept') {
      const list = await DeptApi.getSimpleDeptList()
      grantOptions.value = (list || []).map((d: any) => ({ id: d.id, name: d.name }))
    }
  } catch {
    grantOptions.value = []
  } finally {
    grantOptionsLoading.value = false
  }
}

watch(internalGrantType, () => {
  internalGrantId.value = undefined
  loadGrantOptions()
})
const getShareUrl = (token: string) => `${window.location.origin}/databi/share/${token}`

const grantTypeLabel = (type: string) => {
  const map: Record<string, string> = { user: '用户', role: '角色', dept: '部门' }
  return map[type] || type
}

const getGrantName = (type: string, id: number): string => {
  const opt = grantOptions.value.find((o) => o.id === id)
  return opt?.name || ''
}

const loadLinks = async () => {
  linkLoading.value = true
  try {
    linkList.value = await ShareApi.getShareLinkList(props.resourceType, props.resourceId)
  } finally {
    linkLoading.value = false
  }
}

const loadInternalList = async () => {
  internalLoading.value = true
  try {
    internalList.value = await ShareApi.getShareInternalList(props.resourceType, props.resourceId)
  } finally {
    internalLoading.value = false
  }
}

const handleCreateLink = async () => {
  saving.value = true
  try {
    const result = await ShareApi.createShareLink({
      resourceType: props.resourceType,
      resourceId: props.resourceId,
      password: passwordEnabled.value ? password.value : undefined,
      expireTime: expireTime.value
    })
    shareUrl.value = getShareUrl(result.token || result)
    message.success('链接已生成')
    await loadLinks()
  } finally {
    saving.value = false
  }
}

const handleDeleteLink = async (id: number) => {
  try {
    await message.confirm('确认删除这个分享链接？删除后已分发的链接将立即失效。')
  } catch {
    return
  }
  await ShareApi.deleteShareLink(id)
  message.success('已删除')
  await loadLinks()
}

const copyLink = () => {
  copy(shareUrl.value)
  message.success('已复制')
}

const handleInternalShare = async () => {
  if (!internalGrantId.value) {
    message.warning('请选择分享对象')
    return
  }
  internalSaving.value = true
  try {
    const item: ShareInternalVO = {
      resourceType: props.resourceType,
      resourceId: props.resourceId,
      grantType: internalGrantType.value,
      grantId: internalGrantId.value,
      permissionLevel: internalPermLevel.value
    }
    await ShareApi.saveShareInternalBatch([item])
    message.success('分享成功')
    internalGrantId.value = undefined
    await loadInternalList()
  } finally {
    internalSaving.value = false
  }
}

const handleDeleteInternal = async (id: number) => {
  await ShareApi.deleteShareInternal(id)
  message.success('已删除')
  await loadInternalList()
}

watch(dialogVisible, (v) => {
  if (v) {
    loadLinks()
    loadInternalList()
    loadGrantOptions()
  }
})
</script>
