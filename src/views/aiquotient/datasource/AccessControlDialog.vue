<template>
  <Dialog v-model="dialogVisible" title="访问控制" width="560">
    <el-form ref="formRef" v-loading="formLoading" :model="formData" label-width="90px">
      <el-form-item label="授权范围" prop="subjectType">
        <el-select v-model="formData.subjectType" class="!w-full" @change="handleSubjectTypeChange">
          <el-option label="全部用户可访问" :value="0" />
          <el-option label="指定用户" :value="1" />
          <el-option label="指定角色" :value="2" />
          <el-option label="指定部门" :value="3" />
        </el-select>
      </el-form-item>

      <el-form-item v-if="formData.subjectType === 1" label="授权用户">
        <el-select
          v-model="formData.subjectIds"
          multiple filterable placeholder="请选择用户" class="!w-full"
        >
          <el-option
            v-for="u in userOptions"
            :key="u.id"
            :label="u.deptName ? `${u.nickname}（${u.deptName}）` : u.nickname"
            :value="u.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item v-if="formData.subjectType === 2" label="授权角色">
        <el-select v-model="formData.subjectIds" multiple filterable placeholder="请选择角色" class="!w-full">
          <el-option v-for="r in roleOptions" :key="r.id" :label="r.name" :value="r.id" />
        </el-select>
      </el-form-item>

      <el-form-item v-if="formData.subjectType === 3" label="授权部门">
        <el-tree-select
          v-model="formData.subjectIds"
          :data="deptTree"
          multiple check-strictly show-checkbox
          node-key="id" :props="{ label: 'name', children: 'children' }"
          placeholder="请选择部门" class="!w-full"
        />
      </el-form-item>

      <el-alert
        v-if="formData.subjectType === 0"
        type="info" :closable="false" show-icon
        title="所有登录用户均可使用该数据源提问"
        class="mt-4px"
      />
    </el-form>

    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">保 存</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { AqDatasourceApi } from '@/api/aiquotient/datasource'
import { getSimpleRoleList } from '@/api/system/role'
import { getSimpleDeptList } from '@/api/system/dept'
import { getSimpleUserList } from '@/api/system/user'
import { handleTree } from '@/utils/tree'

defineOptions({ name: 'AqAccessControlDialog' })

const message = useMessage()
const dialogVisible = ref(false)
const formLoading = ref(false)
const datasourceId = ref<number>()

const formData = ref<{ subjectType: number; subjectIds: number[] }>({
  subjectType: 0,
  subjectIds: []
})
const formRef = ref()

const userOptions = ref<any[]>([])
const roleOptions = ref<any[]>([])
const deptTree = ref<any[]>([])

const loadUsers = async () => {
  userOptions.value = (await getSimpleUserList()) || []
}

const handleSubjectTypeChange = () => {
  formData.value.subjectIds = []
  if (formData.value.subjectType === 1) loadUsers()
  if (formData.value.subjectType === 2) loadRoles()
  if (formData.value.subjectType === 3) loadDepts()
}

const loadRoles = async () => {
  roleOptions.value = (await getSimpleRoleList()) || []
}

const loadDepts = async () => {
  const list = (await getSimpleDeptList()) || []
  deptTree.value = handleTree(list, 'id', 'parentId')
}

const open = async (id: number) => {
  datasourceId.value = id
  dialogVisible.value = true
  formLoading.value = true
  try {
    const data = await AqDatasourceApi.getDatasourceAccess(id)
    formData.value = {
      subjectType: data.subjectType ?? 0,
      subjectIds: data.subjectIds ?? []
    }
    if (formData.value.subjectType === 1) await loadUsers()
    if (formData.value.subjectType === 2) await loadRoles()
    if (formData.value.subjectType === 3) await loadDepts()
  } finally {
    formLoading.value = false
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  formLoading.value = true
  try {
    await AqDatasourceApi.saveDatasourceAccess({
      datasourceId: datasourceId.value!,
      subjectType: formData.value.subjectType,
      subjectIds: formData.value.subjectType === 0 ? [] : formData.value.subjectIds
    })
    message.success('保存成功')
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
