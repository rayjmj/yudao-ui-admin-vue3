<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="600px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item :label="t('systemOa.expense.expenseType')" prop="expenseType">
        <el-select v-model="formData.expenseType" :placeholder="t('systemOa.common.pleaseSelect')">
          <el-option v-for="opt in expenseTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('systemOa.expense.amount')" prop="totalAmount">
        <el-input-number v-model="formData.totalAmount" :precision="2" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item :label="t('systemOa.expense.reason')" prop="description">
        <el-input type="textarea" v-model="formData.description" :placeholder="t('systemOa.expense.reason')" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('systemOa.common.cancel') }}</el-button>
      <el-button type="primary" @click="submitForm" :disabled="formLoading">{{ t('systemOa.common.confirm') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ExpenseApi, ExpenseVO } from '@/api/system/oa/expense'
defineOptions({ name: 'ExpenseForm' })
const { t } = useI18n()
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const formData = ref<Partial<ExpenseVO>>({})
const formRules = computed(() => ({
  expenseType: [{ required: true, message: t('systemOa.expense.ruleExpenseType'), trigger: 'change' }],
  totalAmount: [{ required: true, message: t('systemOa.expense.ruleAmount'), trigger: 'blur' }]
}))
const formRef = ref()

const expenseTypeKeys = ['travel', 'transport', 'meal', 'office', 'entertain', 'telecom', 'other'] as const
const expenseTypeOptions = computed(() =>
  expenseTypeKeys.map((key, i) => ({
    value: i + 1,
    label: t(`systemOa.expense.types.${key}`)
  }))
)

const open = async (type: string, id?: number) => {
  dialogVisible.value = true; dialogTitle.value = type === 'create' ? t('systemOa.expense.titleCreate') : t('systemOa.expense.titleEdit'); formType.value = type
  formData.value = { totalAmount: 0, status: 0 }
  if (id) { formLoading.value = true; try { formData.value = await ExpenseApi.get(id) } finally { formLoading.value = false } }
}
defineExpose({ open })

const emit = defineEmits(['success'])
const submitForm = async () => {
  await formRef.value.validate(); formLoading.value = true
  try {
    if (formType.value === 'create') { await ExpenseApi.create(formData.value as ExpenseVO); message.success(t('common.createSuccess')) }
    else { await ExpenseApi.update(formData.value as ExpenseVO); message.success(t('common.updateSuccess')) }
    dialogVisible.value = false; emit('success')
  } finally { formLoading.value = false }
}
</script>
