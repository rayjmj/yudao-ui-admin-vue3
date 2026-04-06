<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('hr.performance.schemeName')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('hr.performance.form.schemePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('hr.performance.periodType')" prop="periodType">
        <el-select v-model="formData.periodType" :placeholder="t('hr.performance.form.selectPlaceholder')">
          <el-option :label="t('hr.performance.periodMonthly')" :value="1" />
          <el-option :label="t('hr.performance.periodQuarterly')" :value="2" />
          <el-option :label="t('hr.performance.periodSemiAnnual')" :value="3" />
          <el-option :label="t('hr.performance.periodAnnual')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">{{ t('hr.performance.statusDraft') }}</el-radio>
          <el-radio :value="1">{{ t('hr.performance.statusEnabled') }}</el-radio>
          <el-radio :value="2">{{ t('hr.performance.statusDisabled') }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('hr.performance.applyPost')" prop="applyPostIds">
        <el-input v-model="formData.applyPostIds" :placeholder="t('hr.performance.applyPostPlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('common.remark')" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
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
const formRules = reactive({ name: [{ required: true, message: t('hr.performance.form.nameRequired'), trigger: 'blur' }], periodType: [{ required: true, message: t('hr.performance.form.periodTypeRequired'), trigger: 'change' }] })
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? t('hr.performance.form.createTitle') : t('hr.performance.form.editTitle'); formType.value = type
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
