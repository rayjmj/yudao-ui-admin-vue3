<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="员工ID" prop="userId">
        <el-input-number v-model="formData.userId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="周期值" prop="periodValue">
        <el-input v-model="formData.periodValue" placeholder="如2026-03" />
      </el-form-item>
      <el-form-item label="提成规则ID" prop="ruleId">
        <el-input-number v-model="formData.ruleId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="基数金额" prop="baseAmount">
        <el-input-number v-model="formData.baseAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="提成金额" prop="commissionAmount">
        <el-input-number v-model="formData.commissionAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="审核状态" prop="auditStatus">
        <el-select v-model="formData.auditStatus" placeholder="请选择">
          <el-option label="待审核" :value="0" />
          <el-option label="审核中" :value="1" />
          <el-option label="已通过" :value="2" />
          <el-option label="已驳回" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="发放状态" prop="paymentStatus">
        <el-radio-group v-model="formData.paymentStatus">
          <el-radio :value="0">未发放</el-radio>
          <el-radio :value="1">已发放</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { CommissionRecordApi, CommissionRecordVO } from '@/api/crm/incentive'

defineOptions({ name: 'CommissionRecordForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<CommissionRecordVO>>({})
const formRules = reactive({
  userId: [{ required: true, message: '员工ID不能为空', trigger: 'blur' }],
  periodValue: [{ required: true, message: '周期值不能为空', trigger: 'blur' }],
  baseAmount: [{ required: true, message: '基数金额不能为空', trigger: 'blur' }],
  commissionAmount: [{ required: true, message: '提成金额不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增提成明细' : '编辑提成明细'
  formType.value = type
  formData.value = { baseAmount: 0, commissionAmount: 0, auditStatus: 0, paymentStatus: 0 }
  if (id) {
    formLoading.value = true
    try { formData.value = await CommissionRecordApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await CommissionRecordApi.create(formData.value as CommissionRecordVO)
      message.success(t('common.createSuccess'))
    } else {
      await CommissionRecordApi.update(formData.value as CommissionRecordVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}
</script>
