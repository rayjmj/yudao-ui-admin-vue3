<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="维度类型" prop="dimensionType">
        <el-select v-model="formData.dimensionType" placeholder="请选择">
          <el-option label="公司" :value="1" />
          <el-option label="大区" :value="2" />
          <el-option label="个人" :value="3" />
          <el-option label="经销商" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item label="维度ID" prop="dimensionId" v-if="formData.dimensionType && formData.dimensionType !== 1">
        <el-input-number v-model="formData.dimensionId" placeholder="大区ID/用户ID/经销商ID" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="产品线" prop="productLine">
        <el-select v-model="formData.productLine" placeholder="请选择">
          <el-option label="全部" :value="0" />
          <el-option label="OK镜" :value="1" />
          <el-option label="RGP" :value="2" />
          <el-option label="护理液" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="周期类型" prop="periodType">
        <el-select v-model="formData.periodType" placeholder="请选择">
          <el-option label="年度" :value="1" />
          <el-option label="季度" :value="2" />
          <el-option label="月度" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="周期值" prop="periodValue">
        <el-input v-model="formData.periodValue" placeholder="如2026、2026-Q1、2026-03" />
      </el-form-item>
      <el-form-item label="目标金额" prop="targetAmount">
        <el-input-number v-model="formData.targetAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="实际金额" prop="actualAmount">
        <el-input-number v-model="formData.actualAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="完成率(%)" prop="completionRate">
        <el-input-number v-model="formData.completionRate" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SalesTargetApi, SalesTargetVO } from '@/api/crm/incentive'

defineOptions({ name: 'SalesTargetForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<SalesTargetVO>>({})
const formRules = reactive({
  dimensionType: [{ required: true, message: '维度类型不能为空', trigger: 'change' }],
  periodType: [{ required: true, message: '周期类型不能为空', trigger: 'change' }],
  periodValue: [{ required: true, message: '周期值不能为空', trigger: 'blur' }],
  targetAmount: [{ required: true, message: '目标金额不能为空', trigger: 'blur' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增销售目标' : '编辑销售目标'
  formType.value = type
  formData.value = { productLine: 0, targetAmount: 0, actualAmount: 0, completionRate: 0 }
  if (id) {
    formLoading.value = true
    try { formData.value = await SalesTargetApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await SalesTargetApi.create(formData.value as SalesTargetVO)
      message.success(t('common.createSuccess'))
    } else {
      await SalesTargetApi.update(formData.value as SalesTargetVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}
</script>
