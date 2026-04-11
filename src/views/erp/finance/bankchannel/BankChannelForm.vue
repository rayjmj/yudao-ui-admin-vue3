<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="700">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.ui.finance.bankchannel.bankChannel.yinHangBianMa')" prop="bankCode">
            <el-input v-model="formData.bankCode" :placeholder="t('erp.ui.finance.bankchannel.bankChannel.iCBCCMB')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.ui.finance.bankchannel.bankChannel.yinHangMingCheng')" prop="bankName">
            <el-input v-model="formData.bankName" :placeholder="t('erp.ui.finance.bankchannel.bankChannel.ruGongShangYinHang')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.ui.finance.bankchannel.bankChannel.shangHuHao')" prop="merchantId">
            <el-input v-model="formData.merchantId" :placeholder="t('erp.ui.finance.bankchannel.bankChannel.yinQiZhiLianShangHuHao')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('common.status')" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('erp.ui.finance.bankchannel.bankChannel.aPI')" prop="apiBaseUrl">
        <el-input v-model="formData.apiBaseUrl" :placeholder="t('erp.ui.finance.bankchannel.bankChannel.httpsApiBankComV1')" />
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="API Key" prop="apiKey">
            <el-input v-model="formData.apiKey" :placeholder="t('erp.ui.finance.bankchannel.bankChannel.aPIKey')" show-password />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="API Secret" prop="apiSecret">
            <el-input v-model="formData.apiSecret" :placeholder="t('erp.ui.finance.bankchannel.bankChannel.aPISecret')" show-password />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :placeholder="t('crm.ui.business.business.qingShuRuBeiZhu')" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { BankChannelApi, BankChannelVO } from '@/api/erp/finance/bankchannel'

defineOptions({ name: 'BankChannelForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined as any, bankCode: undefined as any, bankName: undefined as any,
  merchantId: undefined as any, apiBaseUrl: undefined as any,
  apiKey: undefined as any, apiSecret: undefined as any, status: 0, remark: undefined as any
})
const formRules = reactive({
  bankCode: [{ required: true, message: '银行编码不能为空', trigger: 'blur' }],
  bankName: [{ required: true, message: '银行名称不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = t('action.' + type); formType.value = type; resetForm()
  if (id) { formLoading.value = true; try { formData.value = await BankChannelApi.getBankChannel(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    const data = formData.value as unknown as BankChannelVO
    if (formType.value === 'create') { await BankChannelApi.createBankChannel(data); message.success(t('common.createSuccess')) }
    else { await BankChannelApi.updateBankChannel(data); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, bankCode: undefined, bankName: undefined, merchantId: undefined, apiBaseUrl: undefined, apiKey: undefined, apiSecret: undefined, status: 0, remark: undefined }
  formRef.value?.resetFields()
}
</script>
