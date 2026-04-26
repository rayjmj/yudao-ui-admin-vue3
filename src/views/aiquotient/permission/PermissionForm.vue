<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="700">
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="100px">
      <el-form-item label="数据源" prop="datasourceId">
        <el-select v-model="formData.datasourceId" placeholder="请选择数据源" clearable class="!w-full">
          <el-option v-for="item in datasourceList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入权限名称" />
      </el-form-item>
      <el-form-item label="类型" prop="type">
        <el-select v-model="formData.type" placeholder="请选择权限类型" class="!w-full">
          <el-option label="行级权限" :value="0" />
          <el-option label="列级权限" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="表名" prop="tableName">
        <el-input v-model="formData.tableName" placeholder="请输入表名" />
      </el-form-item>
      <el-form-item label="过滤表达式" prop="filterExpr">
        <el-input v-model="formData.filterExpr" type="textarea" :rows="3"
          placeholder="如：dept_id = 5 或 user_id = {{userId}}&#10;支持占位符：{{userId}} 会替换为当前用户ID" />
      </el-form-item>
      <el-form-item label="适用用户" prop="userIds">
        <el-select
          v-model="selectedUserIds"
          multiple filterable placeholder="留空表示对所有人生效" class="!w-full"
        >
          <el-option
            v-for="u in userList"
            :key="u.id"
            :label="u.deptName ? `${u.nickname}（${u.deptName}）` : u.nickname"
            :value="u.id"
          />
        </el-select>
        <div class="text-12px text-gray-400 mt-4px">留空表示对所有用户生效</div>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="formData.status" placeholder="请选择状态">
          <el-option label="启用" :value="0" />
          <el-option label="禁用" :value="1" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { AqPermissionApi } from '@/api/aiquotient/permission'
import { AqDatasourceApi } from '@/api/aiquotient/datasource'
import { getSimpleUserList } from '@/api/system/user'

defineOptions({ name: 'AqPermissionForm' })

const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({ id: undefined, datasourceId: undefined, name: '', type: 0, tableName: '', filterExpr: '', userIds: '', status: 0 })
const formRules = reactive({
  datasourceId: [{ required: true, message: '数据源不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  type: [{ required: true, message: '类型不能为空', trigger: 'change' }],
  tableName: [{ required: true, message: '表名不能为空', trigger: 'blur' }]
})
const formRef = ref()

// 用户多选（UI 层，存 number[]，提交时转为逗号字符串）
const selectedUserIds = ref<number[]>([])

// 数据源列表
const datasourceList = ref<any[]>([])
const userList = ref<any[]>([])

const loadDatasourceList = async () => {
  datasourceList.value = await AqDatasourceApi.getDatasourceList()
}
const loadUserList = async () => {
  userList.value = (await getSimpleUserList()) || []
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增权限规则' : '编辑权限规则'
  formType.value = type
  resetForm()
  await Promise.all([loadDatasourceList(), loadUserList()])
  if (id) {
    formLoading.value = true
    try {
      const data = await AqPermissionApi.getPermission(id)
      formData.value = data
      // 将逗号字符串还原为数字数组
      selectedUserIds.value = data.userIds
        ? data.userIds.split(',').map((s: string) => Number(s.trim())).filter(Boolean)
        : []
    } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return
  formLoading.value = true
  try {
    // 提交时将数字数组转回逗号字符串
    const payload = {
      ...formData.value,
      userIds: selectedUserIds.value.length > 0 ? selectedUserIds.value.join(',') : ''
    }
    if (formType.value === 'create') {
      await AqPermissionApi.createPermission(payload)
      message.success('新增成功')
    } else {
      await AqPermissionApi.updatePermission(payload)
      message.success('修改成功')
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, datasourceId: undefined, name: '', type: 0, tableName: '', filterExpr: '', userIds: '', status: 0 } as any
  selectedUserIds.value = []
  formRef.value?.resetFields()
}
</script>
