<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('hr.recruitment.positionName')" prop="positionName">
        <el-input v-model="formData.positionName" :placeholder="t('hr.recruitment.positionNamePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('hr.recruitment.dept')" prop="deptId">
        <el-tree-select
          v-model="formData.deptId"
          :data="deptList"
          :props="defaultProps"
          check-strictly
          node-key="id"
          :placeholder="t('hr.recruitment.deptPlaceholder')"
          class="!w-full"
        />
      </el-form-item>
      <el-form-item :label="t('hr.recruitment.count')" prop="count">
        <el-input-number v-model="formData.count" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('hr.recruitment.requirements')" prop="requirements">
        <el-input v-model="formData.requirements" type="textarea" :rows="3" />
      </el-form-item>
      <el-form-item :label="t('hr.recruitment.deadline')" prop="deadline">
        <el-date-picker v-model="formData.deadline" type="date" value-format="YYYY-MM-DD" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('hr.recruitment.form.recruiter')" prop="recruiterId">
        <GenericRemoteIdSelect
          v-model="formData.recruiterId"
          :placeholder="t('hr.recruitment.form.recruiterSelectPlaceholder')"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="(u) => `${u.nickname}（${u.username}）`"
        />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="formData.status" :placeholder="t('hr.recruitment.selectPlaceholder')">
          <el-option :label="t('hr.recruitment.statusDraft')" :value="0" />
          <el-option :label="t('hr.recruitment.statusApproving')" :value="1" />
          <el-option :label="t('hr.recruitment.statusRecruiting')" :value="2" />
          <el-option :label="t('hr.recruitment.statusCompleted')" :value="3" />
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
import { RecruitmentDemandApi, RecruitmentDemandVO } from '@/api/system/hr/recruitment'
import * as DeptApi from '@/api/system/dept'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import { defaultProps, handleTree } from '@/utils/tree'

defineOptions({ name: 'DemandForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<RecruitmentDemandVO>>({})
const formRules = reactive({ positionName: [{ required: true, message: t('hr.recruitment.form.positionNameRequired'), trigger: 'blur' }] })
const formRef = ref()
const deptList = ref<Tree[]>([])

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? t('hr.recruitment.form.createTitle') : t('hr.recruitment.form.editTitle'); formType.value = type
  formData.value = { status: 0, count: 1 }
  deptList.value = handleTree(await DeptApi.getSimpleDeptList())
  if (id) { formLoading.value = true; try { formData.value = await RecruitmentDemandApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await RecruitmentDemandApi.create(formData.value as RecruitmentDemandVO); message.success(t('common.createSuccess')) }
    else { await RecruitmentDemandApi.update(formData.value as RecruitmentDemandVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
