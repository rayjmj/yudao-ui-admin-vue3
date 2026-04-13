<template>
  <Dialog :title="t('hr.resume.statusDialog.title')" v-model="dialogVisible" width="500px">
    <el-form ref="formRef" :model="formData" label-width="80px">
      <el-form-item :label="t('hr.resume.statusDialog.currentStatus')">
        <dict-tag :type="DICT_TYPE.HR_RESUME_STATUS" :value="currentStatus" />
      </el-form-item>
      <el-form-item :label="t('hr.resume.statusDialog.advanceTo')" prop="status">
        <el-select v-model="formData.status" :placeholder="t('hr.resume.statusDialog.targetPlaceholder')" class="!w-full">
          <el-option v-for="opt in availableStatuses" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="formData.status === 5" :label="t('hr.resume.statusDialog.eliminateReasonLabel')" prop="eliminateReason">
        <el-input v-model="formData.eliminateReason" type="textarea" :rows="3" :placeholder="t('hr.resume.statusDialog.eliminateReasonPlaceholder')" />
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
import { ResumeApi, ResumeVO } from '@/api/hr/resume'

const { t } = useI18n()
const { getLocalizedDictOptions } = useLocalizedDict()
const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const currentStatus = ref(0)
const resumeId = ref(0)
const formRef = ref()
const formData = reactive({
  status: undefined as number | undefined,
  eliminateReason: ''
})

/** 状态推进规则 — 定义每种状态可以推进到哪些状态 */
const statusFlowMap: Record<number, number[]> = {
  0: [1, 5, 6],      // 待筛选 → 筛选通过/淘汰/人才库
  1: [2, 5, 6],      // 筛选通过 → 面试中/淘汰/人才库
  2: [3, 5, 6],      // 面试中 → 已发Offer/淘汰/人才库
  3: [4, 5, 6],      // 已发Offer → 已入职/淘汰/人才库
  5: [0, 6],          // 已淘汰 → 待筛选(重新激活)/人才库
  6: [0]              // 人才库 → 待筛选(激活)
}

const availableStatuses = computed(() => {
  const targets = statusFlowMap[currentStatus.value] || []
  const allOptions = getLocalizedDictOptions(DICT_TYPE.HR_RESUME_STATUS)
  return allOptions.filter((opt: any) => targets.includes(opt.value as number))
})

const open = (row: ResumeVO) => {
  dialogVisible.value = true
  currentStatus.value = row.status
  resumeId.value = row.id
  formData.status = undefined
  formData.eliminateReason = ''
}
defineExpose({ open })

const handleSubmit = async () => {
  if (formData.status == null) {
    message.warning(t('hr.resume.statusDialog.selectTarget'))
    return
  }
  loading.value = true
  try {
    await ResumeApi.updateStatus({
      id: resumeId.value,
      status: formData.status,
      eliminateReason: formData.status === 5 ? formData.eliminateReason : undefined
    })
    message.success(t('hr.resume.statusDialog.updateSuccess'))
    dialogVisible.value = false
    emit('success')
  } finally {
    loading.value = false
  }
}

const emit = defineEmits(['success'])
</script>
