<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="UDI码" prop="udiCode">
            <el-input v-model="formData.udiCode" placeholder="请输入UDI码" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="序列号" prop="serialNo">
            <el-input v-model="formData.serialNo" placeholder="请输入序列号" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="批次号" prop="batchNo">
            <el-input v-model="formData.batchNo" placeholder="请输入批次号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="追溯状态" prop="traceStatus">
            <el-select v-model="formData.traceStatus" placeholder="请选择" class="!w-1/1">
              <el-option label="在库" :value="1" />
              <el-option label="已出库" :value="2" />
              <el-option label="已到院" :value="3" />
              <el-option label="已召回" :value="4" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="生产日期" prop="manufactureDate">
            <el-date-picker v-model="formData.manufactureDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="有效期至" prop="expiryDate">
            <el-date-picker v-model="formData.expiryDate" type="date" value-format="YYYY-MM-DD" class="!w-1/1" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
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
