<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="500px" @opened="handleDialogOpened">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      :validate-on-rule-change="false"
      label-width="100px"
    >
      <!-- 文件夹名（编辑权限时隐藏） -->
      <el-form-item v-if="formType !== 'permission'" :label="t('cloud.folderForm.folderName')" prop="name">
        <el-input
          ref="inputRef"
          v-model="formData.name"
          :placeholder="t('cloud.folderForm.folderNamePlaceholder')"
          maxlength="50"
          show-word-limit
          @keyup.enter="submitForm"
        />
      </el-form-item>

      <!-- 部门空间显示可见范围设置 -->
      <template v-if="showVisibleScope">
        <el-form-item :label="t('cloud.folderForm.visibleScope')" prop="visibleScope">
          <el-radio-group v-model="formData.visibleScope" @change="handleVisibleScopeChange">
            <el-radio :label="1">{{ t('cloud.folderForm.visibleAllDept') }}</el-radio>
            <el-radio :label="2">{{ t('cloud.folderForm.visibleCustomUser') }}</el-radio>
            <el-radio :label="3">{{ t('cloud.folderForm.visibleSelf') }}</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 指定人员选择 - 使用多选下拉 -->
        <el-form-item v-if="formData.visibleScope === 2" :label="t('cloud.folderForm.selectUserLabel')" prop="visibleUserIds">
          <!-- 管理员可以选择部门 -->
          <div v-if="isAdmin" class="dept-selector">
            <el-select
              v-model="selectDeptId"
              :placeholder="t('cloud.folderForm.selectDeptPlaceholder')"
              filterable
              clearable
              style="width: 100%; margin-bottom: 8px"
              @change="handleSelectDeptChange"
            >
              <el-option
                v-for="dept in deptList"
                :key="dept.id"
                :label="dept.name"
                :value="dept.id"
              />
            </el-select>
          </div>
          <el-select
            v-model="formData.visibleUserIds"
            multiple
            filterable
            :placeholder="t('cloud.folderForm.selectUserPlaceholder')"
            style="width: 100%"
            :filter-method="filterUsers"
            @visible-change="handleUserSelectVisibleChange"
          >
            <el-option
              v-for="user in filteredUserList"
              :key="user.id"
              :label="user.nickname"
              :value="user.id"
            />
          </el-select>
        </el-form-item>
      </template>

      <!-- 子文件夹提示 -->
      <el-alert
        v-if="isSubFolder && isDeptSpace && formType === 'create'"
        :title="t('cloud.folderForm.inheritTip')"
        type="info"
        :closable="false"
        show-icon
        style="margin-bottom: 10px"
      />
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" :loading="formLoading" @click="submitForm">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { ElForm, ElInput } from 'element-plus'
import type { CloudFolderVO, CloudFolderCreateReqVO, CloudFolderUpdateReqVO } from '@/api/infra/cloud/types'
import * as CloudFolderApi from '@/api/infra/cloud/folder'
import * as UserApi from '@/api/system/user'
import * as DeptApi from '@/api/system/dept'
import { SPACE_TYPE } from '@/utils/cloudDrive/constants'
import { checkPermi } from '@/utils/permission'
import { useI18n } from '@/hooks/web/useI18n'

defineOptions({ name: 'CloudFolderForm' })

const { t } = useI18n()

const emit = defineEmits<{
  (e: 'success'): void
}>()

// 对话框状态
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref<'create' | 'update' | 'permission'>('create')

// 表单引用
const formRef = ref<InstanceType<typeof ElForm>>()
const inputRef = ref<InstanceType<typeof ElInput>>()

// 表单数据
const formData = ref({
  id: 0,
  name: '',
  parentId: null as number | null,
  spaceType: SPACE_TYPE.PERSONAL,
  deptId: null as number | null,
  visibleScope: 1, // 1-全部门 2-指定人员 3-仅自己
  visibleUserIds: [] as number[]
})

// 用户选择相关
const deptUserList = ref<any[]>([])
const userSearchKeyword = ref('')

// 管理员相关
const isAdmin = computed(() => checkPermi(['system:dept:query']))
const deptList = ref<any[]>([])
const selectDeptId = ref<number | null>(null)

const mergeUsersById = (base: any[], extra: any[]) => {
  const map = new Map(base.map((u) => [u.id, u]))
  for (const u of extra) {
    if (u && !map.has(u.id)) map.set(u.id, u)
  }
  return [...map.values()]
}

/** 按部门分页拉取用户（替代全量 simple-list） */
const fetchUsersByDeptId = async (deptId: number) => {
  const res = await UserApi.getUserPage({ pageNo: 1, pageSize: 500, deptId })
  return res.list || []
}

// 过滤后的用户列表（用于多选下拉）
const filteredUserList = computed(() => {
  let list = isAdmin.value ? deptUserList.value : deptUserList.value
  if (userSearchKeyword.value) {
    const keyword = userSearchKeyword.value.toLowerCase()
    list = list.filter((u) => u.nickname?.toLowerCase().includes(keyword))
  }
  return list
})

// 计算属性
const isDeptSpace = computed(() => formData.value.spaceType === SPACE_TYPE.DEPARTMENT)
const isSubFolder = computed(() => formData.value.parentId !== null && formData.value.parentId !== 0)
const showVisibleScope = computed(() => {
  // 编辑权限模式始终显示
  if (formType.value === 'permission') return true
  // 创建模式：部门空间根文件夹显示
  return formType.value === 'create' && isDeptSpace.value && !isSubFolder.value
})

// 表单校验规则（只在提交时校验，trigger 设为空数组禁用自动校验）
const formRules = reactive({
  name: [
    { required: true, message: t('cloud.folderForm.nameRequired'), trigger: [] },
    { min: 1, max: 50, message: t('cloud.folderForm.nameLengthLimit'), trigger: [] },
    {
      pattern: /^[^\\/:*?"<>|]+$/,
      message: t('cloud.folderForm.nameInvalid'),
      trigger: []
    }
  ],
  visibleUserIds: [
    {
      validator: (rule: any, value: any, callback: any) => {
        if (formData.value.visibleScope === 2 && (!value || value.length === 0)) {
          callback(new Error(t('cloud.folderForm.visibleUserRequired')))
        } else {
          callback()
        }
      },
      trigger: []
    }
  ]
})

// 重置表单
const resetForm = () => {
  formData.value = {
    id: 0,
    name: '',
    parentId: null,
    spaceType: SPACE_TYPE.PERSONAL,
    deptId: null,
    visibleScope: 1,
    visibleUserIds: []
  }
  // 重置管理员相关状态
  selectDeptId.value = null
  deptUserList.value = []
  userSearchKeyword.value = ''
}

// 对话框打开后的处理
const handleDialogOpened = () => {
  formRef.value?.clearValidate()
  inputRef.value?.focus()
  if (formType.value === 'update') {
    inputRef.value?.select()
  }
}

// 加载部门用户列表
const loadDeptUsers = async (targetDeptId?: number | null) => {
  const deptId = targetDeptId ?? formData.value.deptId
  if (!deptId) {
    deptUserList.value = []
    return
  }
  try {
    deptUserList.value = await fetchUsersByDeptId(deptId)
  } catch (error) {
    console.error('加载部门用户失败:', error)
  }
}

// 加载部门列表（管理员用）
const loadDeptList = async () => {
  try {
    const data = await DeptApi.getSimpleDeptList()
    deptList.value = data || []
  } catch (error) {
    console.error('加载部门列表失败:', error)
  }
}

// 管理员选择部门变化
const handleSelectDeptChange = async (deptId: number | null) => {
  formData.value.visibleUserIds = []
  if (deptId) {
    try {
      deptUserList.value = await fetchUsersByDeptId(deptId)
    } catch {
      deptUserList.value = []
    }
  } else {
    deptUserList.value = []
  }
}

// 打开创建对话框
const openCreate = async (parentId: number | null, spaceType: number, deptId?: number | null) => {
  resetForm()
  dialogTitle.value = t('cloud.folderForm.createTitle')
  formType.value = 'create'
  formData.value.parentId = parentId
  formData.value.spaceType = spaceType
  formData.value.deptId = deptId || null
  dialogVisible.value = true

  // 部门空间加载数据
  if (spaceType === SPACE_TYPE.DEPARTMENT) {
    if (isAdmin.value) {
      // 管理员加载部门列表
      await loadDeptList()
      // 默认选中当前部门
      selectDeptId.value = deptId || null
    }
    
    // 加载当前部门用户
    if (deptId) {
      await loadDeptUsers(deptId)
    }
  }
}

// 打开重命名对话框
const openRename = (folder: CloudFolderVO) => {
  resetForm()
  dialogTitle.value = t('cloud.folderForm.renameTitle')
  formType.value = 'update'
  formData.value.id = folder.id
  formData.value.name = folder.name
  dialogVisible.value = true
}

// 可见范围变化
const handleVisibleScopeChange = () => {
  if (formData.value.visibleScope !== 2) {
    formData.value.visibleUserIds = []
  }
}

// 用户搜索过滤
const filterUsers = (keyword: string) => {
  userSearchKeyword.value = keyword
}

// 用户下拉显示变化时重置搜索
const handleUserSelectVisibleChange = (visible: boolean) => {
  if (!visible) {
    userSearchKeyword.value = ''
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  
  // 根据表单类型选择要校验的字段
  let valid = true
  if (formType.value === 'permission') {
    // 权限编辑模式只校验 visibleUserIds
    if (formData.value.visibleScope === 2) {
      valid = await formRef.value.validateField('visibleUserIds').catch(() => false)
    }
  } else {
    // 其他模式校验全部
    valid = await formRef.value.validate().catch(() => false)
  }
  if (!valid) return

  formLoading.value = true
  try {
    if (formType.value === 'create') {
      const data: CloudFolderCreateReqVO = {
        name: formData.value.name,
        parentId: formData.value.parentId,
        spaceType: formData.value.spaceType,
        deptId: formData.value.deptId
      }
      // 部门空间根文件夹添加可见范围
      if (showVisibleScope.value) {
        ;(data as any).visibleScope = formData.value.visibleScope
        if (formData.value.visibleScope === 2) {
          ;(data as any).visibleUserIds = formData.value.visibleUserIds
        }
      }
      await CloudFolderApi.createCloudFolder(data)
      ElMessage.success(t('cloud.folderForm.createSuccess'))
    } else if (formType.value === 'update') {
      const data: CloudFolderUpdateReqVO = {
        id: formData.value.id,
        name: formData.value.name
      }
      await CloudFolderApi.updateCloudFolder(data)
      ElMessage.success(t('cloud.folderForm.renameSuccess'))
    } else if (formType.value === 'permission') {
      // 更新权限
      await CloudFolderApi.updateCloudFolderPermission({
        id: formData.value.id,
        visibleScope: formData.value.visibleScope,
        visibleUserIds: formData.value.visibleScope === 2 ? formData.value.visibleUserIds : []
      })
      ElMessage.success(t('cloud.folderForm.permissionSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

// 打开权限编辑对话框
const openEditPermission = async (folder: CloudFolderVO) => {
  resetForm()
  dialogTitle.value = t('cloud.folderForm.permissionTitle')
  formType.value = 'permission'
  formData.value.id = folder.id
  formData.value.name = folder.name
  formData.value.spaceType = folder.spaceType
  formData.value.deptId = folder.deptId || null
  formData.value.visibleScope = folder.permission || 1

  if (isAdmin.value) {
    await loadDeptList()
  }
  
  // 如果是指定人员可见，加载已选用户
  if (folder.permission === 2) {
    const visibleUserIds = await CloudFolderApi.getCloudFolderVisibleUsers(folder.id)
    formData.value.visibleUserIds = visibleUserIds || []
    
    // 获取已选用户
    if (visibleUserIds && visibleUserIds.length > 0) {
      const selectedUsers = (
        await Promise.all(
          visibleUserIds.map(async (id) => {
            try {
              return await UserApi.getUser(id)
            } catch {
              return null
            }
          })
        )
      ).filter(Boolean) as any[]

      const firstUserDeptId = selectedUsers[0]?.deptId
      if (isAdmin.value && firstUserDeptId) {
        selectDeptId.value = firstUserDeptId
        const deptUsers = await fetchUsersByDeptId(firstUserDeptId)
        deptUserList.value = mergeUsersById(deptUsers, selectedUsers)
      } else {
        selectDeptId.value = null
        deptUserList.value = selectedUsers
      }
    }
  } else {
    selectDeptId.value = null
    deptUserList.value = []
  }
  
  dialogVisible.value = true
}

// 暴露方法
defineExpose({
  openCreate,
  openRename,
  openEditPermission
})
</script>

<style lang="scss" scoped>
.dept-selector {
  margin-bottom: 8px;
}
</style>
