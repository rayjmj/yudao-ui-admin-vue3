<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('erp.ui.finance.fiscalyear.fiscalYear.nianDuMingCheng')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('erp.ui.finance.fiscalyear.fiscalYear.fY2025')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.statistics.customer.list.kaiShiRiQi')" prop="startDate">
        <el-date-picker v-model="formData.startDate" type="date" value-format="YYYY-MM-DD" :placeholder="t('erp.ui.finance.fiscalyear.fiscalYear.qingXuanZeKaiShiRiQi')" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.statistics.customer.list.jieShuRiQi')" prop="endDate">
        <el-date-picker v-model="formData.endDate" type="date" value-format="YYYY-MM-DD" :placeholder="t('erp.ui.finance.fiscalyear.fiscalYear.qingXuanZeJieShuRiQi')" class="!w-full" />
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
import { FiscalYearApi, FiscalYearVO } from '@/api/erp/finance/fiscalyear'

defineOptions({ name: 'FiscalYearForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, name: undefined, startDate: undefined, endDate: undefined, remark: undefined
})
const formRules = reactive({
  name: [{ required: true, message: '年度名称不能为空', trigger: 'blur' }],
  startDate: [{ required: true, message: '开始日期不能为空', trigger: 'change' }],
  endDate: [{ required: true, message: '结束日期不能为空', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await FiscalYearApi.getFiscalYear(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as FiscalYearVO
    if (formType.value === 'create') {
      await FiscalYearApi.createFiscalYear(data)
      message.success(t('common.createSuccess'))
    } else {
      await FiscalYearApi.updateFiscalYear(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = { id: undefined, name: undefined, startDate: undefined, endDate: undefined, remark: undefined }
  formRef.value?.resetFields()
}
</script>
