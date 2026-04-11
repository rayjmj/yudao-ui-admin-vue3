<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('erp.ui.finance.bankaccount.bankAccount.yinHangQuDao')" prop="channelId">
        <el-select v-model="formData.channelId" :placeholder="t('erp.ui.finance.bankaccount.bankAccount.qingXuanZeYinHangQuDao')" class="!w-full">
          <el-option v-for="item in channelList" :key="item.id" :label="item.bankName" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.bankaccount.bankAccount.zhangHuHao')" prop="bankAccountNo">
        <el-input v-model="formData.bankAccountNo" :placeholder="t('erp.ui.finance.bankaccount.bankAccount.qingShuRuYinHangZhangHuHao')" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.bankaccount.bankAccount.zhangHuMingCheng')" prop="bankAccountName">
        <el-input v-model="formData.bankAccountName" :placeholder="t('erp.ui.finance.bankaccount.bankAccount.qingShuRuZhangHuMingCheng')" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.bankaccount.bankAccount.kaiHuHang')" prop="bankName">
        <el-input v-model="formData.bankName" :placeholder="t('erp.ui.finance.bankaccount.bankAccount.qingShuRuKaiHuHangMingCheng')" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.bankaccount.bankAccount.zhiHangMingCheng')" prop="bankBranchName">
        <el-input v-model="formData.bankBranchName" :placeholder="t('erp.ui.finance.bankaccount.bankAccount.qingShuRuZhiHangMingCheng')" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.bankaccount.bankAccount.biZhong')" prop="currency">
        <el-input v-model="formData.currency" :placeholder="t('erp.ui.finance.bankaccount.bankAccount.cNY')" />
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.bankaccount.bankAccount.guanLianKeMu')" prop="chartAccountId">
        <el-select v-model="formData.chartAccountId" :placeholder="t('erp.ui.finance.bankaccount.bankAccount.qingXuanZeGuanLianKuaiJiKeMu')" clearable filterable class="!w-full">
          <el-option v-for="item in accountList" :key="item.id" :label="`${item.accountCode} - ${item.accountName}`" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)" :key="dict.value" :value="dict.value">{{ dict.label }}</el-radio>
        </el-radio-group>
      </el-form-item>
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
import { BankAccountApi, BankAccountVO } from '@/api/erp/finance/bankaccount'
import { BankChannelApi } from '@/api/erp/finance/bankchannel'
import { ChartOfAccountApi } from '@/api/erp/finance/chartofaccount'

defineOptions({ name: 'BankAccountForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const channelList = ref<any[]>([])
const accountList = ref<any[]>([])
const formData = ref({
  id: undefined, channelId: undefined, bankAccountNo: undefined, bankAccountName: undefined,
  bankName: undefined, bankBranchName: undefined, currency: 'CNY', chartAccountId: undefined, status: 0, remark: undefined
})
const formRules = reactive({
  bankAccountNo: [{ required: true, message: '账户号不能为空', trigger: 'blur' }],
  bankAccountName: [{ required: true, message: '账户名称不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = t('action.' + type); formType.value = type; resetForm()
  channelList.value = await BankChannelApi.getBankChannelSimpleList()
  accountList.value = await ChartOfAccountApi.getChartOfAccountSimpleList()
  if (id) { formLoading.value = true; try { formData.value = await BankAccountApi.getBankAccount(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    const data = formData.value as unknown as BankAccountVO
    if (formType.value === 'create') { await BankAccountApi.createBankAccount(data); message.success(t('common.createSuccess')) }
    else { await BankAccountApi.updateBankAccount(data); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, channelId: undefined, bankAccountNo: undefined, bankAccountName: undefined, bankName: undefined, bankBranchName: undefined, currency: 'CNY', chartAccountId: undefined, status: 0, remark: undefined }
  formRef.value?.resetFields()
}
</script>
