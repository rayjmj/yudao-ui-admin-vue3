<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="700">
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="100px">
      <el-form-item label="数据源" prop="datasourceId">
        <el-select v-model="formData.datasourceId" placeholder="请选择数据源" clearable class="!w-full">
          <el-option v-for="item in datasourceList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="问题" prop="question">
        <el-input v-model="formData.question" placeholder="请输入训练问题" />
      </el-form-item>
      <el-form-item label="SQL" prop="sql">
        <el-input v-model="formData.sql" type="textarea" :rows="5" placeholder="请输入对应的SQL语句" />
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
import { AqTrainingApi } from '@/api/aiquotient/training'
import { AqDatasourceApi } from '@/api/aiquotient/datasource'

defineOptions({ name: 'AqTrainingForm' })

const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({ id: undefined, datasourceId: undefined, question: '', sql: '', status: 0 })
const formRules = reactive({
  datasourceId: [{ required: true, message: '数据源不能为空', trigger: 'blur' }],
  question: [{ required: true, message: '问题不能为空', trigger: 'blur' }],
  sql: [{ required: true, message: 'SQL不能为空', trigger: 'blur' }]
})
const formRef = ref()

// 数据源列表
const datasourceList = ref<any[]>([])
const loadDatasourceList = async () => {
  datasourceList.value = await AqDatasourceApi.getDatasourceList()
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增训练样本' : '编辑训练样本'
  formType.value = type
  resetForm()
  await loadDatasourceList()
  if (id) {
    formLoading.value = true
    try { formData.value = await AqTrainingApi.getTraining(id) } finally { formLoading.value = false }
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
      await AqTrainingApi.createTraining(formData.value)
      message.success('新增成功')
    } else {
      await AqTrainingApi.updateTraining(formData.value)
      message.success('修改成功')
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, datasourceId: undefined, question: '', sql: '', status: 0 } as any
  formRef.value?.resetFields()
}
</script>
