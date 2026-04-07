<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('systemOa.certificate.name')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('systemOa.certificate.placeholderName')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.certificate.certNo')" prop="certNo">
        <el-input v-model="formData.certNo" :placeholder="t('systemOa.certificate.placeholderCertNo')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.certificate.certType')" prop="certType">
        <el-select v-model="formData.certType" :placeholder="t('systemOa.common.pleaseSelect')" clearable>
          <el-option v-for="opt in certTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('systemOa.certificate.issueDate')" prop="issueDate">
        <el-date-picker v-model="formData.issueDate" type="date" value-format="x" :placeholder="t('systemOa.certificate.selectDate')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.certificate.expiryDate')" prop="expiryDate">
        <el-date-picker v-model="formData.expiryDate" type="date" value-format="x" :placeholder="t('systemOa.certificate.selectDate')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.certificate.issueAuthority')" prop="issueAuthority">
        <el-input v-model="formData.issueAuthority" :placeholder="t('systemOa.certificate.placeholderAuthority')" />
      </el-form-item>
      <el-form-item :label="t('systemOa.certificate.fileUrl')" prop="fileUrl">
        <UploadFile v-model="formData.fileUrl" :limit="1" />
      </el-form-item>
      <el-form-item :label="t('systemOa.certificate.custodian')" prop="custodianId">
        <GenericRemoteIdSelect
          v-model="formData.custodianId"
          :placeholder="t('systemOa.common.pleaseSelect')"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="userLabel"
        />
      </el-form-item>
      <el-form-item :label="t('systemOa.common.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">{{ t('systemOa.common.certNormal') }}</el-radio>
          <el-radio :value="1">{{ t('systemOa.common.certExpiring') }}</el-radio>
          <el-radio :value="2">{{ t('systemOa.common.certExpired') }}</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('systemOa.common.confirm') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('systemOa.common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { CertificateApi, CertificateVO } from '@/api/system/oa/asset'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'CertificateForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<CertificateVO>({
  name: '',
  status: 0
})
const formRules = computed(() => ({
  name: [{ required: true, message: t('systemOa.certificate.ruleName'), trigger: 'blur' }],
  certType: [{ required: true, message: t('systemOa.certificate.ruleCertType'), trigger: 'change' }]
}))
const formRef = ref()

const certTypeKeys = ['businessLicense', 'license', 'gsp', 'registration', 'other'] as const
const certTypeOptions = computed(() =>
  certTypeKeys.map((key, i) => ({
    value: i + 1,
    label: t(`systemOa.certificate.types.${key}`)
  }))
)

const userLabel = (u: { nickname?: string; username?: string }) =>
  `${u.nickname ?? ''}（${u.username ?? ''}）`

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? t('systemOa.certificate.titleCreate') : t('systemOa.certificate.titleEdit')
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      formData.value = await CertificateApi.get(id)
    } finally {
      formLoading.value = false
    }
  }
}

const resetForm = () => {
  formData.value = { name: '', status: 0 }
  formRef.value?.clearValidate()
}

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await CertificateApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await CertificateApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

defineExpose({ open })
const emit = defineEmits(['success'])
</script>
