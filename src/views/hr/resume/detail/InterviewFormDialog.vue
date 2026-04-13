<template>
  <Dialog :title="isEdit ? t('hr.resume.interview.editTitle') : t('hr.resume.interview.createTitle')" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.resume.interview.round')" prop="round">
            <el-input-number v-model="formData.round" :min="1" :max="10" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.resume.interview.roundName')" prop="roundName">
            <el-select v-model="formData.roundName" :placeholder="t('common.selectText')" class="!w-full" allow-create filterable>
              <el-option :label="t('hr.resume.interview.firstInterview')" :value="t('hr.resume.interview.firstInterview')" />
              <el-option :label="t('hr.resume.interview.secondInterview')" :value="t('hr.resume.interview.secondInterview')" />
              <el-option :label="t('hr.resume.interview.finalInterview')" :value="t('hr.resume.interview.finalInterview')" />
              <el-option :label="t('hr.resume.interview.hrInterview')" :value="t('hr.resume.interview.hrInterview')" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('hr.resume.interview.interviewTime')" prop="interviewTime">
        <el-date-picker
v-model="formData.interviewTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss"
          :placeholder="t('hr.resume.interview.interviewTimePlaceholder')" class="!w-full" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('hr.resume.interview.duration')" prop="duration">
            <el-input-number v-model="formData.duration" :min="0" :placeholder="t('hr.resume.interview.durationPlaceholder')" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('hr.resume.interview.result')" prop="result">
            <el-select v-model="formData.result" :placeholder="t('common.selectText')" class="!w-full">
              <el-option
v-for="dict in getLocalizedDictOptions(DICT_TYPE.HR_INTERVIEW_RESULT)" :key="dict.value"
                :label="dict.label" :value="dict.value" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('hr.resume.interview.scoreLabel')" prop="score">
        <el-rate v-model="formData.score" show-text :texts="rateTexts" />
      </el-form-item>
      <el-form-item :label="t('hr.resume.interview.evaluation')" prop="evaluation">
        <el-input v-model="formData.evaluation" type="textarea" :rows="4" :placeholder="t('hr.resume.interview.evaluationPlaceholder')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { useLocalizedDict } from '@/hooks/web/useLocalizedDict'
import { InterviewApi, InterviewRecordVO } from '@/api/hr/interview'

const { t, tm } = useI18n()
const { getLocalizedDictOptions } = useLocalizedDict()
const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const isEdit = ref(false)
const formRef = ref()
const formData = ref<InterviewRecordVO>({} as InterviewRecordVO)

const rateTexts = computed(() => tm('hr.resume.interview.rateTexts') as string[])

const rules = computed(() => ({
  round: [{ required: true, message: t('hr.resume.interview.roundRequired'), trigger: 'blur' }],
  interviewTime: [{ required: true, message: t('hr.resume.interview.timeRequired'), trigger: 'change' }]
}))

const open = (resumeId: number, row?: InterviewRecordVO) => {
  dialogVisible.value = true
  isEdit.value = !!row
  if (row) {
    formData.value = { ...row }
  } else {
    formData.value = {
      resumeId,
      round: 1,
      roundName: t('hr.resume.interview.firstInterview'),
      interviewTime: '',
      duration: 60,
      result: 0,
      score: 0,
      evaluation: ''
    } as InterviewRecordVO
  }
}
defineExpose({ open })

const handleSubmit = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    if (isEdit.value) {
      await InterviewApi.update(formData.value)
      message.success(t('hr.resume.interview.updateSuccess'))
    } else {
      await InterviewApi.create(formData.value)
      message.success(t('hr.resume.interview.createSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    loading.value = false
  }
}

const emit = defineEmits(['success'])
</script>
