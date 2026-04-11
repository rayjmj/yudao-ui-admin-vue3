<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="650px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('crm.ui.incentive.commissionRule.commissionRule.guiZeMingCheng')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('crm.ui.incentive.commissionRule.commissionRule.qingShuRuGuiZeMingCheng')" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commissionRule.commissionRule.jiShuLeiXing')" prop="baseType">
        <el-radio-group v-model="formData.baseType">
          <el-radio :value="1">按回款</el-radio>
          <el-radio :value="2">按出货</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.ui.dealer.pricePolicy.pricePolicy.shengXiaoRiQi')" prop="effectiveDate">
        <el-date-picker v-model="formData.effectiveDate" type="date" value-format="YYYY-MM-DD" :placeholder="t('common.selectText')" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.dealer.pricePolicy.pricePolicy.shiXiaoRiQi')" prop="expiryDate">
        <el-date-picker v-model="formData.expiryDate" type="date" value-format="YYYY-MM-DD" :placeholder="t('common.selectText')" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio :value="0">启用</el-radio>
          <el-radio :value="1">禁用</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('crm.ui.incentive.commissionRule.commissionRule.jieTiGuiZe')" prop="ladderRules">
        <el-input v-model="formData.ladderRules" type="textarea" :rows="5" placeholder='[{"min":0,"max":100000,"rate":0.03},{"min":100000,"max":500000,"rate":0.05}]' />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { CommissionRuleApi, CommissionRuleVO } from '@/api/crm/incentive'

defineOptions({ name: 'CommissionRuleForm' })

const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<CommissionRuleVO>>({})
const formRules = reactive({
  name: [{ required: true, message: '规则名称不能为空', trigger: 'blur' }],
  baseType: [{ required: true, message: '基数类型不能为空', trigger: 'change' }]
})
const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增提成规则' : '编辑提成规则'
  formType.value = type
  formData.value = { baseType: 1, status: 0 }
  if (id) {
    formLoading.value = true
    try { formData.value = await CommissionRuleApi.get(id) } finally { formLoading.value = false }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await CommissionRuleApi.create(formData.value as CommissionRuleVO)
      message.success(t('common.createSuccess'))
    } else {
      await CommissionRuleApi.update(formData.value as CommissionRuleVO)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally { formLoading.value = false }
}
</script>
