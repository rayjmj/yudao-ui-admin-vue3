<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.jingXiaoShang')" prop="dealerId">
        <GenericRemoteIdSelect
          v-model="formData.dealerId"
          :placeholder="t('crm.ui.compliance.dealerQualification.dealerQualification.qingXuanZeJingXiaoShang')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="DealerApi.getDealerPage"
          :load-one="DealerApi.getDealer"
          :label-formatter="(d) => `${d.name}（${d.dealerNo}）`"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.compliance.dealerQualification.dealerQualification.ziZhiLeiXing')" prop="qualType">
        <el-radio-group v-model="formData.qualType">
          <el-radio :value="1">营业执照</el-radio>
          <el-radio :value="2">经营许可证</el-radio>
          <el-radio :value="3">GSP证书</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.ui.compliance.dealerQualification.dealerQualification.ziZhiBianHao')" prop="qualNo">
        <el-input v-model="formData.qualNo" :placeholder="t('crm.ui.compliance.dealerQualification.dealerQualification.qingShuRuZiZhiBianHao')" />
      </el-form-item>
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
      <el-form-item :label="t('crm.ui.compliance.dealerQualification.dealerQualification.ziZhiWenJian')" prop="fileUrl">
        <el-input v-model="formData.fileUrl" :placeholder="t('crm.ui.compliance.dealerQualification.dealerQualification.qingShuRuZiZhiWenJianDiZhi')" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">有效</el-radio>
          <el-radio :value="1">即将过期</el-radio>
          <el-radio :value="2">已过期</el-radio>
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
import { DealerQualificationApi, DealerQualificationVO } from '@/api/crm/compliance/dealerQualification'
import { DealerApi } from '@/api/crm/dealer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

defineOptions({ name: 'DealerQualificationForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, dealerId: undefined, qualType: 1, qualNo: undefined,
  validFrom: undefined, validTo: undefined, fileUrl: undefined, status: 0
})
const formRules = reactive({
  dealerId: [{ required: true, message: '经销商不能为空', trigger: 'change' }],
  qualType: [{ required: true, message: '资质类型不能为空', trigger: 'change' }],
  qualNo: [{ required: true, message: '资质编号不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await DealerQualificationApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as DealerQualificationVO
    if (formType.value === 'create') {
      await DealerQualificationApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await DealerQualificationApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, dealerId: undefined, qualType: 1, qualNo: undefined,
    validFrom: undefined, validTo: undefined, fileUrl: undefined, status: 0
  }
  formRef.value?.resetFields()
}
</script>
