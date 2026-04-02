<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="经销商ID" prop="dealerId">
        <el-input-number v-model="formData.dealerId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="返利政策ID" prop="policyId">
        <el-input-number v-model="formData.policyId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="周期值" prop="periodValue">
        <el-input v-model="formData.periodValue" placeholder="如2026、2026-Q1" />
      </el-form-item>
      <el-form-item label="采购金额" prop="purchaseAmount">
        <el-input-number v-model="formData.purchaseAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="返利金额" prop="rebateAmount">
        <el-input-number v-model="formData.rebateAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="结算方式" prop="settleType">
        <el-radio-group v-model="formData.settleType">
          <el-radio :value="1">现金</el-radio>
          <el-radio :value="2">抵扣货款</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="审核状态" prop="auditStatus">
        <el-select v-model="formData.auditStatus" placeholder="请选择">
          <el-option label="待审核" :value="0" />
          <el-option label="审核中" :value="1" />
          <el-option label="已通过" :value="2" />
          <el-option label="已驳回" :value="3" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { RebateRecordApi, RebateRecordVO } from '@/api/crm/incentive'

defineOptions({ name: 'RebateRecordForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<RebateRecordVO>>({})
const formRules = reactive({
  dealerId: [{ required: true, message: '经销商ID不能为空', trigger: 'blur' }],
  periodValue: [{ required: true, message: '周期值不能为空', trigger: 'blur' }],
  purchaseAmount: [{ required: true, message: '采购金额不能为空', trigger: 'blur' }],
  rebateAmount: [{ required: true, message: '返利金额不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增返利核算' : '编辑返利核算'
  formType.value = type
  formData.value = { purchaseAmount: 0, rebateAmount: 0, settleType: 1, auditStatus: 0 }
  if (id) {
    formLoading.value = true
    try { formData.value = await RebateRecordApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await RebateRecordApi.create(formData.value as RebateRecordVO)
      message.success(t('common.createSuccess'))
    } else {
      await RebateRecordApi.update(formData.value as RebateRecordVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}
</script>
