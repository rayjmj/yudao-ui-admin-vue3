<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="900px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row>
        <el-col :span="12">
          <el-form-item label="银行渠道" prop="channelId">
            <el-select v-model="formData.channelId" placeholder="请选择银行渠道" class="!w-full">
              <el-option v-for="item in channelList" :key="item.id" :label="item.bankName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="付款账户" prop="bankAccountId">
            <el-select v-model="formData.bankAccountId" placeholder="请选择付款账户" class="!w-full">
              <el-option v-for="item in accountList" :key="item.id" :label="`${item.bankAccountName} (${item.bankAccountNo})`" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" placeholder="请输入备注" />
      </el-form-item>
      <el-form-item label="转账明细">
        <el-button type="primary" size="small" @click="addItem">添加收款方</el-button>
      </el-form-item>
      <el-table :data="formData.items" :stripe="true" style="margin-bottom: 10px">
        <el-table-column label="收款账号" min-width="150">
          <template #default="{ row }"><el-input v-model="row.payeeAccountNo" placeholder="收款账号" /></template>
        </el-table-column>
        <el-table-column label="收款人" min-width="120">
          <template #default="{ row }"><el-input v-model="row.payeeName" placeholder="收款人" /></template>
        </el-table-column>
        <el-table-column label="收款行" min-width="120">
          <template #default="{ row }"><el-input v-model="row.payeeBankName" placeholder="收款行" /></template>
        </el-table-column>
        <el-table-column label="金额" width="130">
          <template #default="{ row }"><el-input-number v-model="row.amount" :precision="2" :min="0" :controls="false" /></template>
        </el-table-column>
        <el-table-column label="用途" min-width="120">
          <template #default="{ row }"><el-input v-model="row.purpose" placeholder="用途" /></template>
        </el-table-column>
        <el-table-column label="操作" width="80" align="center">
          <template #default="{ $index }"><el-button link type="danger" @click="removeItem($index)">删除</el-button></template>
        </el-table-column>
      </el-table>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { BankTransferApi, BankTransferVO } from '@/api/erp/finance/banktransfer'
import { BankChannelApi } from '@/api/erp/finance/bankchannel'
import { BankAccountApi } from '@/api/erp/finance/bankaccount'

defineOptions({ name: 'BankTransferForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const channelList = ref<any[]>([])
const accountList = ref<any[]>([])
const formData = ref({
  id: undefined, channelId: undefined, bankAccountId: undefined, remark: undefined, items: [] as any[]
})
const formRules = reactive({
  channelId: [{ required: true, message: '请选择银行渠道', trigger: 'change' }],
  bankAccountId: [{ required: true, message: '请选择付款账户', trigger: 'change' }]
})
const formRef = ref()

const addItem = () => { formData.value.items.push({ payeeAccountNo: '', payeeName: '', payeeBankName: '', payeeBankCode: '', amount: 0, currency: 'CNY', purpose: '' }) }
const removeItem = (index: number) => { formData.value.items.splice(index, 1) }

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = t('action.' + type); formType.value = type; resetForm()
  channelList.value = await BankChannelApi.getBankChannelSimpleList()
  accountList.value = await BankAccountApi.getBankAccountSimpleList()
  if (id) {
    formLoading.value = true
    try { formData.value = await BankTransferApi.getBankTransfer(id) } finally { formLoading.value = false }
  } else { addItem() }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  if (formData.value.items.length === 0) { message.warning('请至少添加一条转账明细'); return }
  formLoading.value = true
  try {
    const data = formData.value as unknown as BankTransferVO
    if (formType.value === 'create') { await BankTransferApi.createBankTransfer(data); message.success(t('common.createSuccess')) }
    else { await BankTransferApi.updateBankTransfer(data); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, channelId: undefined, bankAccountId: undefined, remark: undefined, items: [] }
  formRef.value?.resetFields()
}
</script>
