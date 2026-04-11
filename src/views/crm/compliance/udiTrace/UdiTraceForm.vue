<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.udiTrace.udiTrace.uDI')" prop="udiCode">
            <el-input v-model="formData.udiCode" :placeholder="t('crm.ui.compliance.udiTrace.udiTrace.uDI2')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.udiTrace.udiTrace.xuLieHao')" prop="serialNo">
            <el-input v-model="formData.serialNo" :placeholder="t('crm.ui.compliance.udiTrace.udiTrace.qingShuRuXuLieHao')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.adverseEvent.adverseEvent.piCiHao')" prop="batchNo">
            <el-input v-model="formData.batchNo" :placeholder="t('crm.ui.compliance.adverseEvent.adverseEvent.qingShuRuPiCiHao')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.udiTrace.udiTrace.zhuiSuZhuangTai')" prop="traceStatus">
            <el-select v-model="formData.traceStatus" :placeholder="t('common.selectText')" class="!w-1/1">
              <el-option :label="t('crm.ui.compliance.udiTrace.udiTrace.zaiKu')" :value="1" />
              <el-option :label="t('crm.ui.compliance.udiTrace.udiTrace.yiChuKu')" :value="2" />
              <el-option :label="t('crm.ui.compliance.udiTrace.udiTrace.yiDaoYuan')" :value="3" />
              <el-option :label="t('crm.ui.compliance.udiTrace.udiTrace.yiZhaoHui')" :value="4" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.udiTrace.udiTrace.shengChanRiQi')" prop="manufactureDate">
            <el-date-picker v-model="formData.manufactureDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.compliance.udiTrace.udiTrace.youXiaoQiZhi')" prop="expiryDate">
            <el-date-picker v-model="formData.expiryDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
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
import { UdiTraceApi, UdiTraceVO } from '@/api/crm/compliance/udiTrace'

defineOptions({ name: 'UdiTraceForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref({
  id: undefined, productId: undefined, udiCode: undefined, batchNo: undefined,
  serialNo: undefined, manufactureDate: undefined, expiryDate: undefined,
  supplierId: undefined, dealerId: undefined, customerId: undefined,
  saleOrderId: undefined, stockOutId: undefined, traceStatus: 1
})
const formRules = reactive({
  udiCode: [{ required: true, message: 'UDI码不能为空', trigger: 'blur' }],
  batchNo: [{ required: true, message: '批次号不能为空', trigger: 'blur' }],
  traceStatus: [{ required: true, message: '追溯状态不能为空', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  if (id) {
    formLoading.value = true
    try { formData.value = await UdiTraceApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = formData.value as unknown as UdiTraceVO
    if (formType.value === 'create') {
      await UdiTraceApi.create(data)
      message.success(t('common.createSuccess'))
    } else {
      await UdiTraceApi.update(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}

const resetForm = () => {
  formData.value = {
    id: undefined, productId: undefined, udiCode: undefined, batchNo: undefined,
    serialNo: undefined, manufactureDate: undefined, expiryDate: undefined,
    supplierId: undefined, dealerId: undefined, customerId: undefined,
    saleOrderId: undefined, stockOutId: undefined, traceStatus: 1
  }
  formRef.value?.resetFields()
}
</script>
