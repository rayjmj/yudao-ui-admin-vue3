<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('pageLabels.p98b7a91101')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('pageLabels.p8860ced650')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p829ee16e2f')" prop="certNo">
        <el-input v-model="formData.certNo" :placeholder="t('pageLabels.pad9f949b85')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p7e8c7b3495')" prop="certType">
        <el-select v-model="formData.certType" :placeholder="t('pageLabels.p382f4b5559')" clearable>
          <el-option :label="t('pageLabels.p910994b03b')" :value="1" />
          <el-option :label="t('pageLabels.p0f53b8afca')" :value="2" />
          <el-option label="GSP" :value="3" />
          <el-option :label="t('pageLabels.pfc643a372a')" :value="4" />
          <el-option :label="t('pageLabels.p1a26edf94a')" :value="5" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.pfd0604e6d1')" prop="issueDate">
        <el-date-picker v-model="formData.issueDate" type="date" value-format="x" :placeholder="t('pageLabels.p8be21651e3')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.pe3e6269d95')" prop="expiryDate">
        <el-date-picker v-model="formData.expiryDate" type="date" value-format="x" :placeholder="t('pageLabels.p8be21651e3')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p59dd609579')" prop="issueAuthority">
        <el-input v-model="formData.issueAuthority" :placeholder="t('pageLabels.p9633c030a6')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p8e17f0d17d')" prop="fileUrl">
        <UploadFile v-model="formData.fileUrl" :limit="1" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p819327eace')" prop="custodianId">
        <GenericRemoteIdSelect
          v-model="formData.custodianId"
          :placeholder="t('pageLabels.pc69c882e62')"
          :build-params="(kw) => ({ keyword: kw || undefined })"
          :load-page="UserApi.getUserPage"
          :load-one="UserApi.getUser"
          :label-formatter="(u) => `${u.nickname}（${u.username}）`"
        />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">正常</el-radio>
          <el-radio :value="1">即将到期</el-radio>
          <el-radio :value="2">已过期</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('pageLabels.p31f9d85693') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('pageLabels.pd54aeadcbe') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { CertificateApi, CertificateVO } from '@/api/system/oa/asset'
import * as UserApi from '@/api/system/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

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
const formRules = reactive({
  name: [{ required: true, message: '证照名称不能为空', trigger: 'blur' }],
  certType: [{ required: true, message: '证照类型不能为空', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增证照' : '编辑证照'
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
