<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="方案名称" prop="name">
        <el-input v-model="formData.name" placeholder="如：2026年销售岗绩效方案" />
      </el-form-item>
      <el-form-item label="考核周期" prop="periodType">
        <el-select v-model="formData.periodType" placeholder="请选择">
          <el-option label="月度" :value="1" />
          <el-option label="季度" :value="2" />
          <el-option label="半年度" :value="3" />
          <el-option label="年度" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">草稿</el-radio>
          <el-radio :value="1">启用</el-radio>
          <el-radio :value="2">停用</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="适用岗位" prop="applyPostIds">
        <el-input v-model="formData.applyPostIds" placeholder='JSON格式如: [1,2,3]' />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { PerformanceSchemeApi, PerformanceSchemeVO } from '@/api/system/hr/performance'

defineOptions({ name: 'SchemeForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<PerformanceSchemeVO>>({})
const formRules = reactive({ name: [{ required: true, message: '方案名称不能为空', trigger: 'blur' }], periodType: [{ required: true, message: '考核周期不能为空', trigger: 'change' }] })
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? '新增绩效方案' : '编辑绩效方案'; formType.value = type
  formData.value = { status: 0 }
  if (id) { formLoading.value = true; try { formData.value = await PerformanceSchemeApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await PerformanceSchemeApi.create(formData.value as PerformanceSchemeVO); message.success(t('common.createSuccess')) }
    else { await PerformanceSchemeApi.update(formData.value as PerformanceSchemeVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
