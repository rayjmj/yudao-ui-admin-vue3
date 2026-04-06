<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('erp.ui.finance.tax.taxTemplate.lbl11d06d')" prop="name">
            <el-input v-model="formData.name" :placeholder="t('erp.ui.finance.tax.taxTemplate.lblfca000')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.ui.finance.tax.taxTemplate.lbl476175')" prop="taxRate">
            <el-input-number v-model="formData.taxRate" :min="0" :max="100" :precision="2" :controls="false"
              class="!w-full" :placeholder="t('erp.ui.finance.tax.taxTemplate.lbl6f3546')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('erp.ui.finance.tax.taxTemplate.lbl6c7235')" prop="type">
            <el-select v-model="formData.type" :placeholder="t('erp.ui.finance.tax.taxTemplate.lbl7b7801')" class="!w-full">
              <el-option :label="t('erp.ui.finance.tax.taxTemplate.lblb7e2ce')" value="sales" />
              <el-option :label="t('erp.ui.finance.tax.taxTemplate.lblf5544c')" value="purchase" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('common.status')" prop="status">
            <el-select v-model="formData.status" class="!w-full">
              <el-option :label="t('crm.ui.incentive.commissionRule.list.lblca3dd4')" :value="0" />
              <el-option :label="t('erp.ui.finance.dimension.dimension.lble55188')" :value="1" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item :label="t('erp.ui.finance.tax.taxTemplate.lbld2e6d9')" prop="taxAccountId">
            <el-select v-model="formData.taxAccountId" :placeholder="t('erp.ui.finance.tax.taxTemplate.lbl893fc0')" clearable filterable class="!w-full">
              <el-option v-for="item in accountList" :key="item.id"
                :label="`${item.accountCode} - ${item.accountName}`" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.lbl1480e3')" prop="remark">
            <el-input v-model="formData.remark" type="textarea" :rows="2" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { TaxTemplateApi } from '@/api/erp/finance/tax'
import { ChartOfAccountApi } from '@/api/erp/finance/chartofaccount'

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const accountList = ref<any[]>([])
const formData = ref({
  id: undefined as any, name: '', taxRate: undefined as any,
  taxAccountId: undefined as any, type: 'sales', status: 0, remark: ''
})
const formRules = reactive({
  name: [{ required: true, message: '请输入模板名称', trigger: 'blur' }],
  taxRate: [{ required: true, message: '请输入税率', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增税率模板' : '编辑税率模板'
  formType.value = type
  resetForm()
  accountList.value = await ChartOfAccountApi.getChartOfAccountSimpleList()
  if (id) {
    formLoading.value = true
    try { formData.value = await TaxTemplateApi.getTaxTemplate(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await TaxTemplateApi.createTaxTemplate(formData.value as any)
      message.success(t('common.createSuccess'))
    } else {
      await TaxTemplateApi.updateTaxTemplate(formData.value as any)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, name: '', taxRate: undefined, taxAccountId: undefined, type: 'sales', status: 0, remark: '' }
  formRef.value?.resetFields()
}
</script>
