<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('hr.training.name')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('hr.training.namePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('hr.training.targetAudience')" prop="targetAudience">
        <el-input v-model="formData.targetAudience" :placeholder="t('hr.training.targetAudiencePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('hr.training.startDate')" prop="startDate">
        <el-date-picker v-model="formData.startDate" type="date" value-format="YYYY-MM-DD" :placeholder="t('hr.training.selectPlaceholder')" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('hr.training.endDate')" prop="endDate">
        <el-date-picker v-model="formData.endDate" type="date" value-format="YYYY-MM-DD" :placeholder="t('hr.training.selectPlaceholder')" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="formData.status" :placeholder="t('hr.training.selectPlaceholder')">
          <el-option :label="t('hr.training.statusPlanning')" :value="0" />
          <el-option :label="t('hr.training.statusOngoing')" :value="1" />
          <el-option :label="t('hr.training.statusCompleted')" :value="2" />
          <el-option :label="t('hr.training.statusCancelled')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.remark')" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="3" :placeholder="t('hr.training.remarkPlaceholder')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { TrainingPlanApi, TrainingPlanVO } from '@/api/system/hr/recruitment'

defineOptions({ name: 'TrainingPlanForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<TrainingPlanVO>>({})
const formRules = reactive({
  name: [{ required: true, message: t('hr.training.form.nameRequired'), trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? t('hr.training.form.createTitle') : t('hr.training.form.editTitle')
  formType.value = type
  formData.value = { status: 0 }
  if (id) {
    formLoading.value = true
    try {
      formData.value = await TrainingPlanApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await TrainingPlanApi.create(formData.value as TrainingPlanVO)
      message.success(t('common.createSuccess'))
    } else {
      await TrainingPlanApi.update(formData.value as TrainingPlanVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
