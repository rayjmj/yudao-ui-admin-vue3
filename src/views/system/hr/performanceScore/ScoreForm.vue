<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('hr.performance.score.schemeId')" prop="schemeId">
        <GenericRemoteIdSelect
          v-model="formData.schemeId"
          :placeholder="t('hr.performance.score.selectPlaceholder')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="PerformanceSchemeApi.getPage"
          :load-one="PerformanceSchemeApi.get"
          :label-formatter="(s) => s.name"
        />
      </el-form-item>
      <el-form-item :label="t('hr.performance.score.employeeId')" prop="userId">
        <GenericRemoteIdSelect
          v-model="formData.userId"
          :placeholder="t('hr.performance.score.employeeIdPlaceholder')"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="(u) => `${u.nickname}（${u.username} #${u.id}）`"
        />
      </el-form-item>
      <el-form-item :label="t('hr.performance.score.period')" prop="periodValue">
        <el-input v-model="formData.periodValue" :placeholder="t('hr.performance.score.periodValuePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('hr.performance.score.totalScore')" prop="totalScore">
        <el-input-number v-model="formData.totalScore" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('hr.performance.score.grade')" prop="grade">
        <el-select v-model="formData.grade" :placeholder="t('hr.performance.score.selectPlaceholder')">
          <el-option label="S" value="S" />
          <el-option label="A" value="A" />
          <el-option label="B" value="B" />
          <el-option label="C" value="C" />
          <el-option label="D" value="D" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('hr.performance.score.selfComment')" prop="selfComment">
        <el-input v-model="formData.selfComment" type="textarea" :rows="3" />
      </el-form-item>
      <el-form-item :label="t('hr.performance.score.managerComment')" prop="managerComment">
        <el-input v-model="formData.managerComment" type="textarea" :rows="3" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="formData.status" :placeholder="t('hr.performance.score.selectPlaceholder')">
          <el-option :label="t('hr.performance.score.statusSelfEval')" :value="0" />
          <el-option :label="t('hr.performance.score.statusManagerEval')" :value="1" />
          <el-option :label="t('hr.performance.score.statusHrConfirm')" :value="2" />
          <el-option :label="t('hr.performance.score.statusCompleted')" :value="3" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { PerformanceSchemeApi, PerformanceScoreApi, PerformanceScoreVO } from '@/api/system/hr/performance'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'ScoreForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<PerformanceScoreVO>>({})
const formRules = reactive({
  schemeId: [{ required: true, message: t('hr.performance.score.schemeRequired'), trigger: 'blur' }],
  userId: [{ required: true, message: t('hr.performance.score.employeeRequired'), trigger: 'blur' }],
  periodValue: [{ required: true, message: t('hr.performance.score.periodRequired'), trigger: 'blur' }]
})
const formRef = ref()
const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? t('hr.performance.score.createTitle') : t('hr.performance.score.editTitle'); formType.value = type
  formData.value = { status: 0, totalScore: 0 }
  if (id) {
    formLoading.value = true
    try {
      formData.value = await PerformanceScoreApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await PerformanceScoreApi.create(formData.value as PerformanceScoreVO); message.success(t('common.createSuccess')) }
    else { await PerformanceScoreApi.update(formData.value as PerformanceScoreVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
