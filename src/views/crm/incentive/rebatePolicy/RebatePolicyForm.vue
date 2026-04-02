<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="650px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="政策名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入政策名称" />
      </el-form-item>
      <el-form-item label="经销商ID" prop="dealerId">
        <el-input-number v-model="formData.dealerId" :min="0" placeholder="空=通用" class="!w-full" />
      </el-form-item>
      <el-form-item label="经销商级别" prop="dealerLevel">
        <el-input v-model="formData.dealerLevel" placeholder="如：金牌、银牌" />
      </el-form-item>
      <el-form-item label="返利类型" prop="rebateType">
        <el-radio-group v-model="formData.rebateType">
          <el-radio :value="1">年返</el-radio>
          <el-radio :value="2">季返</el-radio>
          <el-radio :value="3">达量奖</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="生效日期" prop="effectiveDate">
        <el-date-picker v-model="formData.effectiveDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择" class="!w-full" />
      </el-form-item>
      <el-form-item label="失效日期" prop="expiryDate">
        <el-date-picker v-model="formData.expiryDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择" class="!w-full" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">启用</el-radio>
          <el-radio :value="1">禁用</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="阶梯规则" prop="ladderRules">
        <el-input v-model="formData.ladderRules" type="textarea" :rows="5" placeholder='[{"min":0,"max":500000,"rate":0.02},{"min":500000,"max":1000000,"rate":0.03}]' />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { RebatePolicyApi, RebatePolicyVO } from '@/api/crm/incentive'

defineOptions({ name: 'RebatePolicyForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<RebatePolicyVO>>({})
const formRules = reactive({
  name: [{ required: true, message: '政策名称不能为空', trigger: 'blur' }],
  rebateType: [{ required: true, message: '返利类型不能为空', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增返利政策' : '编辑返利政策'
  formType.value = type
  formData.value = { rebateType: 1, status: 0 }
  if (id) {
    formLoading.value = true
    try { formData.value = await RebatePolicyApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await RebatePolicyApi.create(formData.value as RebatePolicyVO)
      message.success(t('common.createSuccess'))
    } else {
      await RebatePolicyApi.update(formData.value as RebatePolicyVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}
</script>
