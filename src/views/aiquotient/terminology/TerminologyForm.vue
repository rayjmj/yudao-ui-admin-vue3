<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="600">
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="100px">
      <el-form-item label="数据源" prop="datasourceId">
        <el-select v-model="formData.datasourceId" placeholder="请选择数据源" clearable class="!w-full">
          <el-option v-for="item in datasourceList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="术语" prop="word">
        <el-input v-model="formData.word" placeholder="请输入术语" />
      </el-form-item>
      <el-form-item label="解释" prop="explanation">
        <el-input v-model="formData.explanation" type="textarea" :rows="3" placeholder="请输入解释" />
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
import { AqTerminologyApi } from '@/api/aiquotient/training'
import { AqDatasourceApi } from '@/api/aiquotient/datasource'

defineOptions({ name: 'AqTerminologyForm' })

const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({ id: undefined, datasourceId: undefined, word: '', explanation: '', status: 0 })
const formRules = reactive({
  datasourceId: [{ required: true, message: '数据源不能为空', trigger: 'blur' }],
  word: [{ required: true, message: '术语不能为空', trigger: 'blur' }],
  explanation: [{ required: true, message: '解释不能为空', trigger: 'blur' }]
})
const formRef = ref()

// 数据源列表
const datasourceList = ref<any[]>([])
const loadDatasourceList = async () => {
  datasourceList.value = await AqDatasourceApi.getDatasourceList()
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增术语' : '编辑术语'
  formType.value = type
  resetForm()
  await loadDatasourceList()
  if (id) {
    formLoading.value = true
    try { formData.value = await AqTerminologyApi.getTerminology(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  const valid = await formRef.value.validate()
  if (!valid) return
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await AqTerminologyApi.createTerminology(formData.value)
      message.success('新增成功')
    } else {
      await AqTerminologyApi.updateTerminology(formData.value)
      message.success('修改成功')
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, datasourceId: undefined, word: '', explanation: '', status: 0 } as any
  formRef.value?.resetFields()
}
</script>
