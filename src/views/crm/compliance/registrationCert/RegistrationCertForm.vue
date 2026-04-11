<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="110px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.registrationCert.registrationCert.zhuCeZhengBianHao')" prop="certNo">
            <el-input v-model="formData.certNo" :placeholder="t('crm.ui.compliance.registrationCert.registrationCert.qingShuRuZhuCeZhengBianHao')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.registrationCert.registrationCert.zhuCeZhengMingCheng')" prop="certName">
            <el-input v-model="formData.certName" :placeholder="t('crm.ui.compliance.registrationCert.registrationCert.qingShuRuZhuCeZhengMingCheng')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.ui.compliance.registrationCert.registrationCert.qiXieFenLei')" prop="deviceClass">
        <el-radio-group v-model="formData.deviceClass">
          <el-radio v-for="dict in getIntDictOptions(DICT_TYPE.CRM_REGISTRATION_CERT_DEVICE_CLASS)" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.registrationCert.registrationCert.zhuCeRen')" prop="registrant">
            <el-input v-model="formData.registrant" :placeholder="t('crm.ui.compliance.registrationCert.registrationCert.qingShuRuZhuCeRenBeiAnRen')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.registrationCert.registrationCert.shengChanQiYe')" prop="manufacturer">
            <el-input v-model="formData.manufacturer" :placeholder="t('crm.ui.compliance.registrationCert.registrationCert.qingShuRuShengChanQiYe')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.dealerQualification.dealerQualification.youXiaoQiKaiShi')" prop="validFrom">
            <el-date-picker v-model="formData.validFrom" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.dealerQualification.dealerQualification.youXiaoQiJieZhi')" prop="validTo">
            <el-date-picker v-model="formData.validTo" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.ui.compliance.registrationCert.registrationCert.shiYongFanWei')" prop="scope">
        <el-input type="textarea" v-model="formData.scope" :placeholder="t('crm.ui.compliance.registrationCert.registrationCert.qingShuRuChanPinShiYongFanWei')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.compliance.registrationCert.registrationCert.zhengShuWenJian')" prop="fileUrl">
        <el-input v-model="formData.fileUrl" :placeholder="t('crm.ui.compliance.registrationCert.registrationCert.qingShuRuZhengShuWenJianDiZhi')" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio v-for="dict in getIntDictOptions(DICT_TYPE.CRM_REGISTRATION_CERT_STATUS)" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { RegistrationCertApi, RegistrationCertVO } from '@/api/crm/compliance/registrationCert'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'

defineOptions({ name: 'RegistrationCertForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, productId: undefined, certNo: undefined, certName: undefined,
  deviceClass: 2, registrant: undefined, manufacturer: undefined,
  validFrom: undefined, validTo: undefined, scope: undefined, fileUrl: undefined, status: 0
})
const formRules = reactive({
  certNo: [{ required: true, message: '注册证编号不能为空', trigger: 'blur' }],
  certName: [{ required: true, message: '注册证名称不能为空', trigger: 'blur' }],
  deviceClass: [{ required: true, message: '器械分类不能为空', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await RegistrationCertApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as RegistrationCertVO
    if (formType.value === 'create') {
      await RegistrationCertApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await RegistrationCertApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, productId: undefined, certNo: undefined, certName: undefined,
    deviceClass: 2, registrant: undefined, manufacturer: undefined,
    validFrom: undefined, validTo: undefined, scope: undefined, fileUrl: undefined, status: 0
  }
  formRef.value?.resetFields()
}
</script>
